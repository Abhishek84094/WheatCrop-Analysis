"""Model loading, image preprocessing, confidence gating, and Grad-CAM generation."""

from __future__ import annotations

import base64
import io
import json
import threading
from pathlib import Path
from typing import Any

import cv2
import numpy as np
import torch
import torch.nn as nn
import torchvision.models as models
import torchvision.transforms as T
from PIL import Image, ImageOps
from pytorch_grad_cam import GradCAM
from pytorch_grad_cam.utils.image import show_cam_on_image
from pytorch_grad_cam.utils.model_targets import ClassifierOutputTarget

from advisory import CLASS_DISPLAY_NAMES, DISEASE_GUIDANCE, SEVERITY_STAGES

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]

DEFAULT_DISEASE_CLASSES = [
    "healthy",
    "yellow_rust",
    "septoria",
    "other_wheat_condition",
]
DEFAULT_SEVERITY_CLASSES = ["Immune", "R", "MR", "MR-MS", "MS", "S"]


def letterbox_with_mask(img: Image.Image, size: int = 224) -> tuple[Image.Image, np.ndarray]:
    """EXIF-transpose and aspect-preserving square letterbox returning padded image + active mask."""
    rgb = ImageOps.exif_transpose(img).convert("RGB")
    w, h = rgb.size
    if w <= 0 or h <= 0:
        raise ValueError("Uploaded image has invalid dimensions.")

    scale = min(size / w, size / h)
    new_w = max(1, int(round(w * scale)))
    new_h = max(1, int(round(h * scale)))
    resized = rgb.resize((new_w, new_h), Image.Resampling.BILINEAR)

    canvas = Image.new("RGB", (size, size), (0, 0, 0))
    left = (size - new_w) // 2
    top = (size - new_h) // 2
    canvas.paste(resized, (left, top))

    active_mask = np.zeros((size, size), dtype=bool)
    active_mask[top : top + new_h, left : left + new_w] = True
    return canvas, active_mask


def encode_rgb_png_data_url(rgb_uint8: np.ndarray) -> str:
    """Encode an HxWx3 uint8 RGB numpy array into a base64 PNG data URI."""
    pil_img = Image.fromarray(rgb_uint8, mode="RGB")
    buf = io.BytesIO()
    pil_img.save(buf, format="PNG")
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


def build_convnext_tiny(num_classes: int) -> nn.Module:
    model = models.convnext_tiny(weights=None)
    in_features = model.classifier[-1].in_features
    model.classifier[-1] = nn.Linear(in_features, num_classes)
    return model


class WheatSenseModelService:
    """Holds both PyTorch ConvNeXt-Tiny models and serves thread-safe inference + Grad-CAM."""

    def __init__(self, project_root: Path):
        self.project_root = project_root
        self.device = torch.device("cpu")
        self._cam_lock = threading.Lock()

        self.confidence_threshold = 0.75
        threshold_cfg = (
            self.project_root
            / "reports"
            / "confidence_calibration"
            / "threshold_config_v1.json"
        )
        if threshold_cfg.exists():
            with open(threshold_cfg, "r", encoding="utf-8") as f:
                cfg = json.load(f)
            self.confidence_threshold = float(cfg.get("confidence_threshold", 0.75))

        # 1. Load 4-class Disease Classifier
        disease_ckpt_path = (
            self.project_root
            / "models"
            / "kaggle_wheat_plant_diseases"
            / "convnext_tiny_kaggle_four_class_v1"
            / "best_val_macro_f1.pt"
        )
        if not disease_ckpt_path.exists():
            raise FileNotFoundError(f"Disease checkpoint not found: {disease_ckpt_path}")

        d_ckpt = torch.load(disease_ckpt_path, map_location=self.device, weights_only=False)
        d_cfg = d_ckpt.get("config", {}) if isinstance(d_ckpt, dict) else {}
        self.disease_classes = list(d_cfg.get("classes", DEFAULT_DISEASE_CLASSES))
        self.disease_image_size = int(d_cfg.get("image_size", 224))
        d_state = d_ckpt.get("model_state_dict", d_ckpt.get("state_dict", d_ckpt))

        self.disease_model = build_convnext_tiny(len(self.disease_classes))
        self.disease_model.load_state_dict(d_state, strict=True)
        self.disease_model.to(self.device)
        self.disease_model.eval()
        for param in self.disease_model.parameters():
            param.requires_grad_(True)

        self.disease_cam = GradCAM(
            model=self.disease_model,
            target_layers=[self.disease_model.features[-1]],
        )

        # 2. Load 6-class YellowRust-19 Severity Grader
        severity_ckpt_path = (
            self.project_root
            / "models"
            / "yellowrust19"
            / "convnext_tiny_class_weighted_v1"
            / "best_macro_f1.pt"
        )
        self.severity_classes = list(DEFAULT_SEVERITY_CLASSES)
        self.severity_wh = (448, 64)
        self.severity_model: nn.Module | None = None
        self.severity_cam: GradCAM | None = None

        if severity_ckpt_path.exists():
            s_ckpt = torch.load(severity_ckpt_path, map_location=self.device, weights_only=False)
            s_cfg = s_ckpt.get("config", {}) if isinstance(s_ckpt, dict) else {}
            wh = s_cfg.get("input_width_height", [448, 64])
            self.severity_wh = (int(wh[0]), int(wh[1]))
            s_state = s_ckpt.get("model_state_dict", s_ckpt.get("state_dict", s_ckpt))

            self.severity_model = build_convnext_tiny(len(self.severity_classes))
            self.severity_model.load_state_dict(s_state, strict=True)
            self.severity_model.to(self.device)
            self.severity_model.eval()
            for param in self.severity_model.parameters():
                param.requires_grad_(True)

            self.severity_cam = GradCAM(
                model=self.severity_model,
                target_layers=[self.severity_model.features[-1]],
            )

        self.tensor_tf = T.Compose(
            [
                T.ToTensor(),
                T.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
            ]
        )

    def analyze_image(self, image_bytes: bytes, filename: str = "upload.jpg") -> dict[str, Any]:
        """Run 4-class disease model, Grad-CAM explainability, and 6-class severity model."""
        with Image.open(io.BytesIO(image_bytes)) as raw_im:
            orig_rgb = ImageOps.exif_transpose(raw_im).convert("RGB")
            orig_w, orig_h = orig_rgb.size

        # Disease model preprocessing: exact 224x224 square letterbox
        letterboxed_pil, active_mask = letterbox_with_mask(
            orig_rgb, size=self.disease_image_size
        )
        disease_rgb_float = np.asarray(letterboxed_pil, dtype=np.float32) / 255.0
        disease_tensor = self.tensor_tf(letterboxed_pil).unsqueeze(0).to(self.device)

        with self._cam_lock:
            with torch.no_grad():
                d_logits = self.disease_model(disease_tensor)
                d_probs = torch.softmax(d_logits, dim=1)[0].cpu().numpy()

            d_pred_idx = int(np.argmax(d_probs))
            d_raw_class = self.disease_classes[d_pred_idx]
            d_confidence = float(d_probs[d_pred_idx])
            abstained = d_confidence < self.confidence_threshold

            # Grad-CAM on top predicted disease class
            grayscale_cam = self.disease_cam(
                input_tensor=disease_tensor,
                targets=[ClassifierOutputTarget(d_pred_idx)],
            )[0]

        disease_overlay = show_cam_on_image(
            disease_rgb_float,
            grayscale_cam,
            use_rgb=True,
            colormap=cv2.COLORMAP_JET,
            image_weight=0.5,
        )

        # Measure how much heatmap focus fell outside the actual leaf area (padding bars or outer border)
        cam_sum = float(grayscale_cam.sum()) + 1e-8
        padding_mask = ~active_mask
        padding_attention_pct = (
            float(grayscale_cam[padding_mask].sum() / cam_sum) * 100.0
            if padding_mask.any()
            else 0.0
        )

        # Also check outer 10% border of active crop for wide field backgrounds
        border_mask = np.ones_like(grayscale_cam, dtype=bool)
        margin = int(round(self.disease_image_size * 0.12))
        border_mask[margin:-margin, margin:-margin] = False
        outer_attention_pct = float(grayscale_cam[border_mask].sum() / cam_sum) * 100.0

        focus_warning = None
        if padding_attention_pct >= 28.0 or outer_attention_pct >= 52.0:
            focus_warning = (
                "The highlight shows the AI paid extra attention near the photo edges "
                "or borders. Cropping closer to the wheat leaf can make the check more accurate."
            )

        # Severity model inference + Grad-CAM
        severity_payload: dict[str, Any] | None = None
        if self.severity_model is not None and self.severity_cam is not None:
            sw, sh = self.severity_wh
            sev_pil = orig_rgb.resize((sw, sh), Image.Resampling.BILINEAR)
            sev_rgb_float = np.asarray(sev_pil, dtype=np.float32) / 255.0
            sev_tensor = self.tensor_tf(sev_pil).unsqueeze(0).to(self.device)

            with self._cam_lock:
                with torch.no_grad():
                    s_logits = self.severity_model(sev_tensor)
                    s_probs = torch.softmax(s_logits, dim=1)[0].cpu().numpy()

                s_pred_idx = int(np.argmax(s_probs))
                s_cam = self.severity_cam(
                    input_tensor=sev_tensor,
                    targets=[ClassifierOutputTarget(s_pred_idx)],
                )[0]

            sev_overlay = show_cam_on_image(
                sev_rgb_float,
                s_cam,
                use_rgb=True,
                colormap=cv2.COLORMAP_JET,
                image_weight=0.5,
            )
            # Upscale height 2x for clearer horizontal strip display on screen
            sev_overlay_disp = cv2.resize(
                sev_overlay, (sw, sh * 2), interpolation=cv2.INTER_CUBIC
            )

            s_conf = float(s_probs[s_pred_idx])
            stage_info = SEVERITY_STAGES[s_pred_idx]
            aspect_ratio = max(orig_w / max(1, orig_h), orig_h / max(1, orig_w))
            severity_payload = {
                "stage_code": stage_info["code"],
                "stage_step": stage_info["step"],
                "stage_label": stage_info["label"],
                "plain_description": stage_info["plain_desc"],
                "tone": stage_info["tone"],
                "confidence": round(s_conf, 4),
                "confidence_pct": round(s_conf * 100.0, 1),
                "low_confidence": s_conf < self.confidence_threshold,
                "framing_note": (
                    "The severity checker was trained on narrow close-up leaf strips, so full-leaf "
                    "or wide-angle photos naturally lower its certainty."
                    if (s_conf < self.confidence_threshold or aspect_ratio < 2.2)
                    else None
                ),
                "gradcam_strip_url": encode_rgb_png_data_url(sev_overlay_disp),
                "stages": [
                    {
                        **st,
                        "probability_pct": round(float(s_probs[idx]) * 100.0, 1),
                    }
                    for idx, st in enumerate(SEVERITY_STAGES)
                ],
            }

        # Render user preview (224x224 active crop or crisp thumbnail preserving proportions)
        preview_pil = orig_rgb.copy()
        preview_pil.thumbnail((720, 720), Image.Resampling.LANCZOS)
        preview_url = encode_rgb_png_data_url(np.asarray(preview_pil, dtype=np.uint8))

        guidance_key = "uncertain" if abstained else d_raw_class
        guidance = DISEASE_GUIDANCE.get(guidance_key, DISEASE_GUIDANCE["other_wheat_condition"])

        scores = [
            {
                "class_id": cls_name,
                "label": CLASS_DISPLAY_NAMES.get(cls_name, cls_name),
                "probability_pct": round(float(d_probs[idx]) * 100.0, 1),
                "is_top": idx == d_pred_idx,
            }
            for idx, cls_name in enumerate(self.disease_classes)
        ]
        scores.sort(key=lambda item: item["probability_pct"], reverse=True)

        return {
            "filename": filename,
            "image_dimensions": {"width": orig_w, "height": orig_h},
            "status_level": guidance["status_level"],
            "short_badge": guidance["short_badge"],
            "farmer_title": guidance["farmer_title"],
            "summary": guidance["summary"],
            "what_to_look_for": guidance["what_to_look_for"],
            "recommended_actions": guidance["recommended_actions"],
            "predicted_class": d_raw_class,
            "predicted_class_label": CLASS_DISPLAY_NAMES.get(d_raw_class, d_raw_class),
            "confidence": round(d_confidence, 4),
            "confidence_pct": round(d_confidence * 100.0, 1),
            "confidence_threshold_pct": round(self.confidence_threshold * 100.0, 1),
            "abstained": abstained,
            "focus_warning": focus_warning,
            "padding_attention_pct": round(padding_attention_pct, 1),
            "outer_attention_pct": round(outer_attention_pct, 1),
            "images": {
                "uploaded_preview_url": preview_url,
                "model_view_url": encode_rgb_png_data_url(
                    np.asarray(letterboxed_pil, dtype=np.uint8)
                ),
                "gradcam_overlay_url": encode_rgb_png_data_url(disease_overlay),
            },
            "class_scores": scores,
            "severity": severity_payload,
        }
