"""Rebuild the dataset from TCGA primary tumours, retrain, and export metrics.

Run from the model/ folder. Needs both Toil files in data/raw/.
"""

import runpy
import shutil
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split

RAW = Path("data/raw")
OUT = Path("data/processed")
OUT.mkdir(parents=True, exist_ok=True)
LABEL = "primary disease or tissue"

# 1. Primary tumours only
runpy.run_path("build_dataset.py", run_name="__main__")
pheno = pd.read_csv(OUT / "phenotype_filtered.csv").set_index("sample")

# 2. Read only the samples we need, in chunks, to keep memory low
path = RAW / "TcgaTargetGtex_rsem_gene_tpm.gz"
header = pd.read_csv(path, sep="\t", nrows=0).columns
id_col = header[0]
keep = [c for c in header[1:] if c in pheno.index]
print(f"Reading {len(keep)} samples (several minutes)...")
chunks = pd.read_csv(
    path,
    sep="\t",
    usecols=[id_col, *keep],
    index_col=id_col,
    dtype={c: np.float32 for c in keep},
    chunksize=5000,
)
X = pd.concat(chunks).T

# Shuffle once, so row 1 and the first 100 rows are a mix of cancer types
X = X.sample(frac=1, random_state=7)
y = pheno.loc[X.index, LABEL]

# Put a test-set sample first: it is used as the demo sample
_, test_pos = train_test_split(
    np.arange(len(X)), test_size=0.2, random_state=42, stratify=y
)
# 3. Choose genes using the training samples only
train_mask = np.ones(len(X), dtype=bool)
train_mask[test_pos] = False
genes = list(X.loc[train_mask].var().nlargest(5000).index)

X[genes].to_csv(OUT / "X_selected.csv", index=False)
y.to_csv(OUT / "y.csv", index=False)
joblib.dump(genes, OUT / "selected_genes.pkl")
print(y.value_counts())
demo_row = int(test_pos.min())
del X

# 4. Train, map gene names, export the numbers shown on the site
for script in (
    "train_neural_network.py",
    "train_logistic.py",
    "create_gene_mapping.py",
    "export_metrics.py",
):
    print(f"\n>>> {script}")
    runpy.run_path(str(Path(script).resolve()), run_name="__main__")

# 5. Keep a small expression file for the API (demo sample + SHAP background)
full = pd.read_csv(OUT / "X_selected.csv")
rows = [demo_row] + [i for i in range(len(full)) if i != demo_row][:99]
full.iloc[rows].to_csv(OUT / "X_selected.csv", index=False)

# 6. Bundle everything that changed
bundle = Path("../retrain_results")
shutil.rmtree(bundle, ignore_errors=True)
shutil.copytree("saved_models", bundle / "model/saved_models")
(bundle / "model/data/processed").mkdir(parents=True)
for name in ("X_selected.csv", "selected_genes.pkl", "gene_mapping.csv"):
    shutil.copy(OUT / name, bundle / "model/data/processed" / name)
shutil.copytree("../src/data", bundle / "src/data")

from importlib.metadata import version

libs = ("tensorflow", "keras", "scikit-learn", "numpy", "pandas", "shap", "joblib")
(bundle / "versions.txt").write_text("".join(f"{n}=={version(n)}\n" for n in libs))
shutil.make_archive("../retrain_results", "zip", bundle)
print("\nDone: retrain_results.zip")
