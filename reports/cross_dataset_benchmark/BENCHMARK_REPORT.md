# WheatSense Cross-Dataset Benchmark Report

**Generated:** 2026-12-14  
**Notebook:** [`notebooks/04_Cross_Dataset_Benchmark.ipynb`](../../notebooks/04_Cross_Dataset_Benchmark.ipynb)  
**Disease Classifier Tested:** `models/kaggle_wheat_plant_diseases/convnext_tiny_kaggle_four_class_v1/best_val_macro_f1.pt` (ConvNeXt-Tiny, 4-class, `224x224` EXIF-transposed square letterbox)  
**Severity Model Tested:** `models/yellowrust19/convnext_tiny_class_weighted_v1/best_macro_f1.pt` (ConvNeXt-Tiny, 6-class, `448x64` leaf strip)

---

## Executive Summary

When evaluated inside its original multi-source split (**Kaggle Test Split**, `2,634` unseen test images), the 4-class WheatSense disease classifier achieved **97.00% raw accuracy**, **0.971 Macro F1**, and an **Expected Calibration Error (ECE) of 0.407%**. Adding a `0.75` confidence abstention gate lifted answered accuracy to **98.73%** across **95.63%** of images, with **99.43% recall** on Yellow Rust (`F1 = 0.991`).

However, rigorous zero-leakage testing on two completely unseen external benchmarks reveals severe **domain-shift collapse**:

- **LeafW (Ethiopia, 407 Canon EOS 5D whole-leaf field photos):** Raw accuracy dropped to **0.98% (`4 / 407`)**, Macro F1 to **2.60%**, and Yellow Rust recall to **0.00%**. The model misclassified **`401 / 407` images (98.5%)** as `other_wheat_condition` with **94.56% mean confidence** (`ECE = 93.840%`), resulting in **0.00% accuracy** on the **94.84%** of images that cleared the `0.75` confidence threshold.
- **YellowRust-19 Raw (Turkey, 1,205 balanced cropped field strips from `5,421` raw images):** Raw accuracy dropped to **0.08% (`1 / 1,205`)**, with **0.00% (`0 / 205`)** healthy recall on `Immune` leaves and **0.10% (`1 / 1,000`)** Yellow Rust recall across stages `R` through `S` (**0.25% / `1 / 400`** even on severe `MS + S` stages). Again, confidence stayed dangerously high (`ECE = 85.040%`, coverage at `0.75` = **80.75%**).

**Why this happened (verified via ablation, dataset metadata, and Grad-CAM):**
1. **Severe Class Imbalance:** `other_wheat_condition` accounts for **77.6% (`10,071 / 12,972`)** of the Kaggle training/evaluation split across more than 10 distinct diseases/pests, creating a dominant fallback prior whenever an input looks unfamiliar.
2. **Source & Aspect-Ratio Confounding ("Shortcut Learning"):** In the Kaggle split, **100.0% (`0.0%` non-square, `256x256` median)** of the `881` `yellow_rust` rows are 1:1 square crops, whereas `healthy` (**98.0%** non-square), `septoria` (**99.7%** non-square), and `other_wheat_condition` (**78.9%** non-square) come from different aspect ratios and camera sources.
3. **Background & Letterbox Shortcut Attention (Grad-CAM Proof):** `CenterCrop` ablation (`30` LeafW images) proved letterbox borders alone were not responsible (`0.0%` accuracy, `29/30` `other_wheat_condition`, `95.4%` mean confidence). Grad-CAM heatmaps directly showed the model focusing on **red Ethiopian soil corners, jeans/background clutter, and black letterbox bars** instead of leaf blades and rust pustules.

In contrast, the **6-class YellowRust-19 severity model** (`70.44%` validation accuracy across `812` strips, `best_val_macro_f1 = 0.6522`) showed healthy uncertainty awareness when stress-tested on `208` whole-leaf LeafW `stripe_rust` photos: mean confidence dropped to **53.2%**, and **92.3% (`192 / 208`)** were correctly flagged as low confidence (`< 0.75`).

---

## 1. Unified 4-Class Cross-Dataset Benchmark Summary

Values below match [`benchmark_summary_v1.csv`](benchmark_summary_v1.csv) and [`cross_dataset_comparison_chart_v1.png`](cross_dataset_comparison_chart_v1.png):

| Dataset | Domain | Unseen Images | Raw Accuracy (%) | ECE (%) | Coverage at 0.75 Gate (%) | Answered Accuracy (%) | Yellow Rust Recall Raw (%) | Yellow Rust Recall Answered (%) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Kaggle Test Split** | In-domain multi-source | `2,634` | **97.00%** | **0.407%** | **95.63%** (`2,519/2,634`) | **98.73%** | **97.78%** | **99.43%** |
| **LeafW (Ethiopia)** | External field (whole leaf, Canon 5D) | `407` | **0.98%** (`4/407`) | **93.840%** | **94.84%** (`386/407`) | **0.00%** | **0.00%** | **0.00%** |
| **YellowRust-19 Raw (Turkey)** | External trial (cropped leaf strips) | `1,205` | **0.08%** (`1/1,205`) | **85.040%** | **80.75%** (`973/1,205`) | **0.00%** | **0.10%** | **0.00%** |

> [!NOTE]
> For Kaggle Test Split, `reports/independent_kaggle_wheat_plant_diseases/convnext_tiny_kaggle_four_class_v1/kaggle_test_metrics.json` recorded `97.49%` accuracy / `0.9496` Macro F1 on the original Colab evaluation run; local full-split re-evaluation in Notebooks `03` and `04` with exact checkpoint EXIF+letterbox preprocessing measured `97.00%` raw accuracy, `0.971` Macro F1, `0.407%` ECE, and `98.73%` answered accuracy at the saved `0.75` threshold.

![Cross-Dataset Performance Comparison](cross_dataset_comparison_chart_v1.png)

---

## 2. Zero-Leakage & Duplicate Audits

Before trusting external evaluation metrics, both external datasets were audited using exact **SHA-256** cryptographic hashing and perceptual hashing (**pHash**, threshold `<= 4` Hamming distance) against the Kaggle split (`kaggle_group_split_v1.csv`, `12,972` rows) and raw Kaggle manifest (`kaggle_wheat_plant_manifest_v1.csv`, `14,154` rows):

### LeafW (Ethiopia — `407` Photos)
- **Raw `14,154`-row Kaggle Manifest Match:** `632` rows in the raw unsplit Kaggle manifest matched LeafW SHA-256 hashes across classes (e.g., `Brown Rust: 208`, `Black Rust: 111`, `Healthy: 102`, `Leaf Blight: 97`, `Septoria: 97`). **All `632` had already been excluded** during Kaggle dataset curation before creating `kaggle_group_split_v1.csv`.
- **Training/Val/Test Split Overlap (`12,972` rows):** **`0` exact SHA-256 matches** and **`0` perceptual near-duplicates (`pHash <= 4`)** (`min_phash_distance = 12`).
- **YellowRust-19 Overlap (`cross_dataset_overlap_exclusions_v1.csv`):** **`0` exclusions** across all `407` images (`min_phash_distance` between `10` and `20`).
- **Audit Log:** [`leafw_leakage_audit_v1.csv`](leafw_leakage_audit_v1.csv).

### YellowRust-19 Raw (Turkey — `5,421` Raw Strips / `1,205` Sampled Benchmark)
- **Raw Kaggle Manifest (`14,154` rows) & Split (`12,972` rows) SHA-256 Check:** **`0` exact matches** across all `5,421` `RAW/` images in `yellowrust19-yellow-rust-disease-in-wheat.zip`.
- **Perceptual Near-Duplicate Check (`1,205` sampled benchmark strips vs `12,972` split):** **`0` near-duplicate matches (`pHash <= 4`)** (`min_phash_distance = 6`).

**Conclusion:** Both external datasets are **100% leak-free** and genuinely unseen by the Kaggle disease classifier.

---

## 3. Dataset-by-Dataset Breakdown

### A. In-Domain Baseline (`Kaggle Test Split`, `2,634` Images)
- **Raw Accuracy / Macro F1:** `97.00%` / `0.971`
- **Calibration (ECE):** `0.407%` (near-ideal alignment between predicted probability and true accuracy)
- **Abstention Gate (`confidence >= 0.75`):**
  - Answered: `2,519 / 2,634` (**95.63% coverage**) — `115` uncertain images abstained (`ABSTAIN`)
  - Answered Accuracy: **98.73%**
  - Yellow Rust (`yellow_rust`) Performance: Precision **0.989**, Recall **0.994** (`99.43%`), F1 **0.991** (vs `97.78%` raw recall)

### B. External Field Benchmark (`LeafW Ethiopia`, `407` Whole-Leaf Canon 5D Photos)
- **Class Mapping:** `Healthy` -> `healthy` (`102`), `septoria` -> `septoria` (`97`), `stripe_rust` -> `yellow_rust` (`208`)
- **Prediction Collapse:** **`401 / 407` images (98.5%)** were predicted as `other_wheat_condition` (`healthy: 2`, `septoria: 3`, `yellow_rust: 1` total across non-catch-all classes, yielding only `4 / 407 = 0.98%` correct)
- **Balanced Accuracy / Macro F1:** `1.34%` / `2.60%`
- **Confidence & Abstention Paradox:**
  - Mean Confidence: **94.56%** (Median Confidence: **97.91%**)
  - Coverage at `0.75` threshold: **94.84%** (`386 / 407` accepted, only `21` abstained)
  - Answered Accuracy: **0.00%** (all `4` lucky raw matches had confidence `< 0.75` and were abstained)
  - Calibration Error (ECE): **93.840%**
- **Supporting Charts & CSV:** [`leafw_confusion_matrix_v1.png`](leafw_confusion_matrix_v1.png), [`leafw_reliability_diagram_v1.png`](leafw_reliability_diagram_v1.png), [`leafw_abstention_report_v1.csv`](leafw_abstention_report_v1.csv)

### C. External Cropped-Strip Benchmark (`YellowRust-19 Raw Turkey`, `1,205` Balanced Images)
Sampled uniformly across the `5,421` untouched `RAW/` strips inside the YellowRust-19 archive (`205` `Immune`, `200` each from `R`, `MR`, `MR-MS`, `MS`, `S`). Ground-truth mapping: `Immune -> healthy` (`205`), stages `R..S -> yellow_rust` (`1,000`).

| YellowRust-19 True Stage | Sampled Count | Expected 4-Class Label | Predicted `other_wheat_condition` | Predicted `septoria` | Predicted `yellow_rust` | Predicted `healthy` |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: |
| **Immune** | `205` | `healthy` | `204` | `1` | `0` | **`0`** |
| **R** (Resistant) | `200` | `yellow_rust` | `195` | `5` | **`0`** | `0` |
| **MR** (Mod. Resistant) | `200` | `yellow_rust` | `192` | `8` | **`0`** | `0` |
| **MR-MS** (Intermediate) | `200` | `yellow_rust` | `191` | `9` | **`0`** | `0` |
| **MS** (Mod. Susceptible) | `200` | `yellow_rust` | `198` | `1` | **`1`** | `0` |
| **S** (Susceptible) | `200` | `yellow_rust` | `199` | `1` | **`0`** | `0` |
| **Total** | **`1,205`** | — | **`1,179` (`97.8%`)** | **`25` (`2.1%`)** | **`1` (`0.08%`)** | **`0` (`0.0%`)** |

- **Overall Raw Accuracy:** **0.08%** (`1 / 1,205`)
- **Stage Subgroup Recall:** `Immune -> healthy`: **0.00% (`0 / 205`)**; `R..S -> yellow_rust`: **0.10% (`1 / 1,000`)**; severe `MS + S -> yellow_rust`: **0.25% (`1 / 400`)**
- **Abstention & Calibration:** Coverage at `0.75` = **80.75%** (`973 / 1,205`), Answered Accuracy = **0.00%**, **ECE = 85.040%**
- **Supporting Charts & CSV:** [`yellowrust19_stage_breakdown_v1.png`](yellowrust19_stage_breakdown_v1.png), [`yellowrust19_cross_benchmark_v1.csv`](yellowrust19_cross_benchmark_v1.csv)

![YellowRust-19 Stage Breakdown](yellowrust19_stage_breakdown_v1.png)

---

## 4. Root-Cause Diagnosis: Why Did Kaggle's `97%` Model Fail Outside Kaggle?

| Hypothesis Tested | Diagnostic Result | Verdict |
| :--- | :--- | :--- |
| **Preprocessing / Letterbox Bug?** (`224x224` EXIF + square padding vs checkpoint) | Checked checkpoint config (`EXIF transpose; aspect-preserving square letterbox; ImageNet normalization`). Ran a **`CenterCrop` 30-image ablation** on LeafW to strip black bars: **0.0% accuracy** (`29/30` `other_wheat_condition`, `1/30` `yellow_rust`, `95.4%` mean confidence). | **Ruled out** as primary cause (black bars worsen Grad-CAM on thin strips, but removing them does not fix classification). |
| **Catch-All Class Imbalance?** | In `kaggle_group_split_v1.csv` (`12,972` rows), `other_wheat_condition` has **`10,071` images (`77.6%`)** pooling 10+ diseases/pests. | **Major cause** — unknown textures collapse into the majority fallback prior (`98.5%` on LeafW, `97.8%` on YellowRust-19). |
| **Source / Aspect-Ratio Confounding?** | In `kaggle_group_split_v1.csv`, **`100.0%` (`0.0%` non-square, `256x256` median)** of all `881` `yellow_rust` images are 1:1 square crops, whereas `healthy` (`98.0%` non-square), `septoria` (`99.7%` non-square), and `other_wheat_condition` (`78.9%` non-square) follow different capture aspect ratios. LeafW uses rectangular Canon 5D photos (`6000x4000`, `4000x6000`, `1741x3931`) and YellowRust-19 uses narrow horizontal strips. | **Critical cause** — the model learned dataset/framing cues alongside disease features. |
| **Background Shortcut Attention (Grad-CAM)?** | Inspected [`leafw_gradcam_samples_v1.png`](leafw_gradcam_samples_v1.png) and [`yellowrust19_gradcam_samples_v1.png`](yellowrust19_gradcam_samples_v1.png): red hotspots land on **red Ethiopian soil corners, jeans/background clutter, and the black letterbox padding above/below thin strips**, ignoring rust pustules on the leaf surface. | **Confirmed visually** via Grad-CAM. |

> [!IMPORTANT]
> **Why `0.75` Confidence Calibration Failed to Protect Users:**  
> Temperature scaling or Softmax thresholding (`0.75`) aligns probabilities for images drawn from the **same camera/framing distribution** (`ECE = 0.407%` on Kaggle Test). Under **Out-of-Distribution (OOD)** shifts (different soil, leaf framing, or aspect ratio), Softmax outputs stay overly peaked around wrong fallback logits (`93.84%` ECE on LeafW, `85.04%` ECE on YellowRust-19 Raw). Softmax thresholds alone are **not** OOD detectors.

| LeafW Grad-CAM (Soil/Background Focus) | YellowRust-19 Grad-CAM (Letterbox Bar Focus) |
| :---: | :---: |
| ![LeafW Grad-CAM Samples](leafw_gradcam_samples_v1.png) | ![YellowRust-19 Grad-CAM Samples](yellowrust19_gradcam_samples_v1.png) |

---

## 5. 6-Class Severity Model Validation & Stress Test (`YellowRust-19`)

The second model (`models/yellowrust19/convnext_tiny_class_weighted_v1/best_macro_f1.pt`, `[448, 64]` input) grades Yellow Rust severity across `Immune`, `R`, `MR`, `MR-MS`, `MS`, and `S`:

- **In-Domain Validation Set (`812` strips, `validation_confusion_matrix.csv`):** **`572 / 812 = 70.44%` accuracy**, `best_val_macro_f1 = 0.6522`.
- **Notebook `02` Grad-CAM Check (`36` raw strips, 6/class):** **`25 / 36 = 69.4%` accuracy** (`86.2%` average confidence); red Grad-CAM hotspots cleanly follow yellow rust pustules along the leaf blade (`reports/gradcam/severity_contact_sheet_v1.png`).
- **Cross-Domain Stress Test (`208` whole-leaf `stripe_rust` photos from LeafW):**
  - Predicted class distribution: `MR: 118`, `MR-MS: 46`, `R: 18`, `Immune: 10`, `MS: 8`, `S: 8` (`95.2%` detected some level of rust `R`–`S`, only `10 / 208` predicted `Immune`).
  - **Confidence Behavior:** Mean confidence dropped appropriately from `86.2%` (in-domain strips) to **53.2%** (whole-leaf photos). Using a `0.75` gate, **`192 / 208` (`92.3%`)** were flagged as uncertain (`only 16 / 208 = 7.7% >= 0.75`).
  - **Takeaway:** Unlike the overconfident 4-class Kaggle classifier, the severity model **recognized framing mismatch and lowered its confidence** when whole-leaf Canon photos were resized into a `448x64` strip tensor. Detailed CSV: [`leafw_severity_stress_test_v1.csv`](leafw_severity_stress_test_v1.csv).

---

## 6. Recommended Action Plan

1. **Do Not Deploy the Current 4-Class Kaggle Model on Unconstrained Field Photos Without Retraining:** High Kaggle accuracy (`97.00%`) masks extreme fragility (`< 1%` accuracy) outside Kaggle's curated square-crop/source distribution.
2. **Fix Data Shortcuts Before Retraining:**
   - **Balance & Split the Catch-All Class:** Subsample or stratify `other_wheat_condition` (`10,071` rows) so it no longer dominates class priors (`77.6%`).
   - **Standardize Leaf Framing Across Sources:** Avoid pairing `100%` square `yellow_rust` crops with rectangular field photos of `healthy`/`septoria`. Crop leaf regions consistently or apply randomized aspect/background augmentations (and resize strips without giant black letterbox bars).
   - **Multi-Domain Training:** Include `LeafW`, `YellowRust-19`, `WFD2020`, and `WheatRust21` training splits (with strict SHA-256 + `pHash` leakage guards across train/val/test) so field soil, lighting, and camera diversity are represented during training.
3. **Add Explicit Feature-Space OOD Detection:** Combine the `0.75` Softmax confidence threshold with a backbone feature-distance check (e.g., **Mahalanobis distance**, **cosine distance to class centroids**, or **energy score** on ConvNeXt penultimate embeddings) to reject foreign domains even when Softmax is >95% confident.
4. **Integrate Leaf Segmentation / Cropping Between Classification & Severity Grading:** Use tight leaf-blade detection or user-guided crop boxes so whole-leaf photos match the `448x64` strip geometry expected by the severity grader.

---

## 7. Complete Output & Artifact Index

All files generated during this benchmark live in `reports/cross_dataset_benchmark/`:

| Artifact | Purpose |
| :--- | :--- |
| [`BENCHMARK_REPORT.md`](BENCHMARK_REPORT.md) | This complete benchmark report (Kaggle vs LeafW vs YellowRust-19 Raw + root-cause diagnosis) |
| [`benchmark_summary_v1.csv`](benchmark_summary_v1.csv) | Unified 3-dataset metrics table (Accuracy, ECE, Coverage @ `0.75`, Answered Accuracy, Yellow Rust Recall) |
| [`cross_dataset_comparison_chart_v1.png`](cross_dataset_comparison_chart_v1.png) | Side-by-side comparison bar chart across Kaggle, LeafW, and YellowRust-19 Raw |
| [`leafw_leakage_audit_v1.csv`](leafw_leakage_audit_v1.csv) | Exact SHA-256 & perceptual `pHash` overlap log for all `407` LeafW photos |
| [`leafw_abstention_report_v1.csv`](leafw_abstention_report_v1.csv) | Per-image predictions, confidences, and `0.75` abstention outcomes on LeafW |
| [`leafw_confusion_matrix_v1.png`](leafw_confusion_matrix_v1.png) | Confusion matrix illustrating the `other_wheat_condition` collapse on LeafW |
| [`leafw_reliability_diagram_v1.png`](leafw_reliability_diagram_v1.png) | Reliability diagram documenting the `93.840%` ECE overconfidence gap on LeafW |
| [`leafw_gradcam_samples_v1.png`](leafw_gradcam_samples_v1.png) | LeafW Grad-CAM evidence showing background soil/border shortcut attention |
| [`leafw_severity_stress_test_v1.csv`](leafw_severity_stress_test_v1.csv) | 6-class severity model stress-test outputs on `208` LeafW `stripe_rust` photos |
| [`yellowrust19_cross_benchmark_v1.csv`](yellowrust19_cross_benchmark_v1.csv) | Per-image 4-class evaluation across all `1,205` sampled YellowRust-19 Raw strips |
| [`yellowrust19_stage_breakdown_v1.png`](yellowrust19_stage_breakdown_v1.png) | Stage-by-stage breakdown (`Immune`, `R`, `MR`, `MR-MS`, `MS`, `S`) on YellowRust-19 Raw |
| [`yellowrust19_gradcam_samples_v1.png`](yellowrust19_gradcam_samples_v1.png) | YellowRust-19 Grad-CAM evidence showing attention on black letterbox padding bars |

Related Executed Notebooks & Reports:
- [`notebooks/02_GradCAM_Explainability.ipynb`](../../notebooks/02_GradCAM_Explainability.ipynb) & [`reports/gradcam/`](../gradcam/)
- [`notebooks/03_Confidence_Calibration_and_Abstention.ipynb`](../../notebooks/03_Confidence_Calibration_and_Abstention.ipynb) & [`reports/confidence_calibration/`](../confidence_calibration/)
- [`notebooks/04_Cross_Dataset_Benchmark.ipynb`](../../notebooks/04_Cross_Dataset_Benchmark.ipynb)
