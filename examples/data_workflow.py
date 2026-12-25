"""Reproduce the portfolio's sample cleaning and visualization workflow.

Install pandas, numpy and matplotlib, then run this file from any directory.
The input is synthetic and the output is saved beside this script.
"""
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

HERE = Path(__file__).resolve().parent
raw = pd.read_csv(HERE / "retail-sample.csv")
clean = raw.copy()
clean["category"] = clean["category"].str.strip().str.title()
clean["amount"] = pd.to_numeric(clean["amount"], errors="coerce")
clean = clean.dropna(subset=["category", "amount"]).drop_duplicates(subset=["id"])
totals = clean.groupby("category", as_index=False)["amount"].sum().sort_values("amount", ascending=False)
values = totals["amount"].to_numpy()
assert np.isclose(values.sum(), clean["amount"].sum())
fig, ax = plt.subplots(figsize=(7, 4), facecolor="#0c1522")
ax.set_facecolor("#0c1522")
ax.tick_params(colors="#a8b7cb")
for spine in ax.spines.values():
    spine.set_color("#34465e")
ax.grid(axis="y", color="#253449", linewidth=0.8)
ax.set_axisbelow(True)
ax.bar(totals["category"], values, color="#50e5ff")
ax.set(title="Synthetic retail sample: total by category", xlabel="Category", ylabel="Amount")
ax.title.set_color("#eef5ff")
ax.xaxis.label.set_color("#a8b7cb")
ax.yaxis.label.set_color("#a8b7cb")
fig.tight_layout()
fig.savefig(HERE / "retail-summary.png", dpi=150)
plt.close(fig)
print(totals.to_string(index=False))

