"""Loupoo — dental supplies store (Flask + SQLite)."""
import csv
import os
import sqlite3
from pathlib import Path

from flask import Flask, jsonify, render_template, request

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "loupo_store.db"
CSV_PATH = BASE_DIR / "Products.CSV"
SCHEMA_PATH = BASE_DIR / "schema.sql"

app = Flask(__name__)


def get_db_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def init_db():
    """Create tables and seed products from CSV when the table is empty."""
    connection = get_db_connection()
    connection.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
    count = connection.execute("SELECT COUNT(*) FROM products").fetchone()[0]
    if count == 0 and CSV_PATH.exists():
        with CSV_PATH.open(encoding="utf-8", newline="") as file:
            rows = list(csv.DictReader(file))
        connection.executemany(
            "INSERT INTO products (id, name, category, price, description, image_url)"
            " VALUES (:id, :name, :category, :price, :description, :image_url)",
            rows,
        )
    connection.commit()
    connection.close()


def fetch_products():
    connection = get_db_connection()
    rows = connection.execute("SELECT * FROM products ORDER BY id").fetchall()
    connection.close()
    return [dict(row) for row in rows]


@app.route("/")
def home():
    return render_template("index.html", products=fetch_products())


@app.route("/api/products")
def api_products():
    return jsonify(fetch_products())


@app.route("/api/orders", methods=["POST"])
def create_order():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    phone = str(data.get("phone", "")).strip()
    items = data.get("items") or []
    if not name or not phone or not items:
        return jsonify(error="name, phone and items are required"), 400

    connection = get_db_connection()
    try:
        cursor = connection.cursor()
        cursor.execute(
            "INSERT INTO customers (name, phone, address) VALUES (?, ?, ?)",
            (name, phone, str(data.get("address", "")).strip()),
        )
        customer_id = cursor.lastrowid
        cursor.execute(
            "INSERT INTO orders (customer_id, order_date, status)"
            " VALUES (?, datetime('now'), 'new')",
            (customer_id,),
        )
        order_id = cursor.lastrowid
        for item in items:
            product = cursor.execute(
                "SELECT price FROM products WHERE id = ?", (item.get("id"),)
            ).fetchone()
            if product is None:
                raise ValueError("unknown product")
            cursor.execute(
                "INSERT INTO order_items (order_id, product_id, quantity, price_at_order)"
                " VALUES (?, ?, ?, ?)",
                (order_id, item["id"], int(item.get("quantity", 1)), product["price"]),
            )
        connection.commit()
    except (ValueError, sqlite3.Error):
        connection.rollback()
        return jsonify(error="could not create order"), 400
    finally:
        connection.close()
    return jsonify(order_id=order_id, status="new"), 201


init_db()

if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")
