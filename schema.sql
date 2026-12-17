CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    name text NOT NULL,
    category text,
    price real,
    description text,
    image_url text
);

CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY,
    name text NOT NULL,
    phone text,
    address text
);

CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY,
    customer_id int,
    order_date text,
    status text,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY,
    order_id int,
    product_id int,
    quantity int,
    price_at_order real,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE INDEX IF NOT EXISTS idx_category ON products (category);