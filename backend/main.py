"""FastAPI server exposing WheatSense farmer leaf diagnosis and Grad-CAM."""

from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from PIL import UnidentifiedImageError

from advisory import SAMPLE_PRESETS
from model_service import WheatSenseModelService

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
SAMPLE_DIR = BACKEND_DIR / "sample_leaves"
MAX_UPLOAD_BYTES = 15 * 1024 * 1024  # 15 MB

SAMPLE_LOOKUP = {item["id"]: item for item in SAMPLE_PRESETS}
_service: WheatSenseModelService | None = None


@asynccontextmanager
async def lifespan(_app: FastAPI):
    global _service
    _service = WheatSenseModelService(project_root=PROJECT_ROOT)
    yield
    _service = None


app = FastAPI(
    title="WheatSense Leaf Doctor API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    loaded = _service is not None
    available_samples = [
        item["id"] for item in SAMPLE_PRESETS if (SAMPLE_DIR / item["filename"]).exists()
    ]
    return {
        "status": "ok" if loaded else "starting",
        "disease_model_loaded": loaded,
        "severity_model_loaded": bool(loaded and _service.severity_model is not None),
        "confidence_threshold_pct": (
            round(_service.confidence_threshold * 100.0, 1) if loaded else 75.0
        ),
        "available_samples": available_samples,
    }


@app.get("/api/samples")
def list_samples():
    items = []
    for item in SAMPLE_PRESETS:
        path = SAMPLE_DIR / item["filename"]
        if path.exists():
            items.append(
                {
                    "id": item["id"],
                    "title": item["title"],
                    "subtitle": item["subtitle"],
                    "source_note": item["source_note"],
                    "image_url": f"/api/samples/{item['id']}/image",
                }
            )
    return {"samples": items}


@app.get("/api/samples/{sample_id}/image")
def get_sample_image(sample_id: str):
    item = SAMPLE_LOOKUP.get(sample_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Sample leaf preset not found.")
    path = SAMPLE_DIR / item["filename"]
    if not path.exists():
        raise HTTPException(status_code=404, detail="Sample image file is missing on disk.")
    return FileResponse(path, media_type="image/jpeg", filename=item["filename"])


@app.post("/api/analyze")
async def analyze_leaf(
    file: Optional[UploadFile] = File(default=None),
    sample_id: Optional[str] = Form(default=None),
):
    if _service is None:
        raise HTTPException(status_code=503, detail="Models are still warming up. Try again.")

    if file is not None:
        raw_bytes = await file.read()
        if not raw_bytes:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")
        if len(raw_bytes) > MAX_UPLOAD_BYTES:
            raise HTTPException(
                status_code=413,
                detail="Photo is too large. Please upload a leaf photo smaller than 15 MB.",
            )
        filename = file.filename or "leaf_photo.jpg"
    elif sample_id:
        item = SAMPLE_LOOKUP.get(sample_id)
        if item is None:
            raise HTTPException(status_code=404, detail="Unknown sample leaf preset.")
        sample_path = SAMPLE_DIR / item["filename"]
        if not sample_path.exists():
            raise HTTPException(status_code=404, detail="Sample file is missing on disk.")
        raw_bytes = sample_path.read_bytes()
        filename = item["filename"]
    else:
        raise HTTPException(
            status_code=400,
            detail="Please choose a leaf photo to upload or select a sample leaf.",
        )

    try:
        return _service.analyze_image(raw_bytes, filename=filename)
    except (UnidentifiedImageError, ValueError) as exc:
        raise HTTPException(
            status_code=400,
            detail=f"That file could not be opened as an image ({exc}). Please use JPG or PNG.",
        ) from exc
