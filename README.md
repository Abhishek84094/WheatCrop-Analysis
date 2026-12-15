# WheatSense — Wheat Crop Disease & Yellow Rust Analysis

End-to-end wheat leaf disease classification, Yellow Rust severity grading, explainability (Grad-CAM), confidence calibration & abstention, cross-dataset generalization benchmarking, and a farmer-friendly React + Tailwind web app powered by FastAPI.

## Project Structure

- `backend/` — FastAPI server loading both ConvNeXt-Tiny PyTorch models, computing calibrated confidence checks (`75%` abstention gate), Grad-CAM visual heatmaps, and plain-English farmer guidance (`advisory.py`), plus 6 small sample wheat leaves (`sample_leaves/`).
- `frontend/` — React + Vite + Tailwind CSS farmer-friendly web interface (**WheatSense Leaf Doctor**).
- `notebooks/` — Reproducible training, lineage/deduplication, Grad-CAM (`02`), confidence calibration (`03`), and cross-dataset benchmark (`04`) notebooks.
- `reports/` — Saved evaluation metrics, Grad-CAM contact sheets, reliability diagrams, and [`reports/cross_dataset_benchmark/BENCHMARK_REPORT.md`](reports/cross_dataset_benchmark/BENCHMARK_REPORT.md).
- `artifacts/` — Dataset manifests, group-aware train/val/test splits, and SHA-256 / pHash leakage audit CSVs (raw multi-GB image archives are excluded via `.gitignore`).
- `models/` — Model metadata (`class_map.json`). Trained `.pt` / `.pth` checkpoints are excluded via `.gitignore` because they exceed GitHub's 100 MB file limit.

## Key Benchmark Findings (Current v1 Models)

Evaluated with zero data leakage against `kaggle_group_split_v1.csv` (`12,972` rows):

| Dataset | Images | Raw Accuracy | Calibration Error (ECE) | Answered Accuracy (`>= 75%`) | Coverage (`>= 75%`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Kaggle Test Split** (in-domain) | 2,634 | **97.00%** | 0.407% | 98.73% | 95.63% |
| **LeafW (Ethiopia)** (external whole leaf) | 407 | **0.98%** | 93.840% | 0.00% | 94.84% |
| **YellowRust-19 Raw (Turkey)** (external strips) | 1,205 | **0.08%** | 85.040% | 0.00% | 80.75% |

- **Root causes:** `other_wheat_condition` imbalance (`77.6%` of Kaggle split), aspect-ratio/source confounding (`100%` of Kaggle `yellow_rust` training images are 1:1 square), and Grad-CAM background/border shortcut attention.
- **6-class Severity Model (`YellowRust-19`):** `70.44%` validation accuracy (`best_val_macro_f1 = 0.6522`) on `812` strips; on `208` whole-leaf LeafW `stripe_rust` photos its mean confidence dropped appropriately to `53.2%`, flagging `92.3%` below the `75%` gate.

See full details in [`reports/cross_dataset_benchmark/BENCHMARK_REPORT.md`](reports/cross_dataset_benchmark/BENCHMARK_REPORT.md).

## Running the Web App Locally

### 1. Place Model Checkpoints
Download the trained checkpoints from your shared Drive/storage and place them at:
- `models/kaggle_wheat_plant_diseases/convnext_tiny_kaggle_four_class_v1/best_val_macro_f1.pt`
- `models/yellowrust19/convnext_tiny_class_weighted_v1/best_macro_f1.pt`

### 2. Install & Start Backend (FastAPI)
```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

### 3. Install & Start Frontend (React + Tailwind)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://127.0.0.1:5173` in your browser. *(If using the existing workspace `_runtime_cache\.venv`, you can also launch both with `.\start_app.ps1`.)*
