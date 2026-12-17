# Loupoo — Dental Supplies Store

![Loupoo product](static/images/mirror.jpg)

**Live demo:** https://wajihnaem-lgtm.github.io/Loupoo_stor-project/

Loupoo (لوبو) is an Arabic RTL e-commerce project for dental supplies, built by
**Wajih Naeim**. It includes product search, category filters, a cart drawer with
quantities and totals, and a checkout form.

The full application uses **Flask + SQLite**: products are seeded from
`Products.CSV`, served through a Jinja template, exposed at `/api/products`, and
orders can be saved through `POST /api/orders` into the customers/orders/order_items
tables defined in `schema.sql`.

The GitHub Pages link above is a static live demo of the storefront (same products,
images, search, filters and cart), because GitHub Pages cannot run Flask.

## Run the Flask app

```bash
python -m venv venv
pip install -r requirements.txt
python app.py
```

Then open http://127.0.0.1:5000

## Project structure

```text
app.py              Flask routes, DB init/seeding, products API, orders API
import_csv.py       Safe re-import of Products.CSV
schema.sql          products, customers, orders, order_items
Products.CSV        Seed product data
templates/          Jinja storefront template
static/             CSS, JavaScript and product images
index.html          Static live-demo storefront for GitHub Pages
```
