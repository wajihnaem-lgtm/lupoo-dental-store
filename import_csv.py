"""Re-import products from Products.CSV (safe to run more than once)."""
import csv
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
connection = sqlite3.connect(BASE_DIR / "loupo_store.db")
connection.executescript((BASE_DIR / "schema.sql").read_text(encoding="utf-8"))
with (BASE_DIR / "Products.CSV").open(encoding="utf-8", newline="") as file:
    rows = list(csv.DictReader(file))
connection.executemany(
    "INSERT OR REPLACE INTO products (id, name, category, price, description, image_url)"
    " VALUES (:id, :name, :category, :price, :description, :image_url)",
    rows,
)
connection.commit()
connection.close()
print(f"Imported {len(rows)} products.")
