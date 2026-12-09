const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "inventory_user",
    password: "ChooseYourNewStrongPassword",
    database: "inventory_db",
    allowPublicKeyRetrieval: true
});

db.connect((err) => {
    if (err) {
        console.error("MySQL connection failed:", err.message);
        return;
    }
    console.log("MySQL Connected");
});

app.get("/products", (req, res) => {
    db.query("SELECT * FROM products", (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

app.post("/products", (req, res) => {
    const p = req.body;
    db.query(
        "INSERT INTO products VALUES (?, ?, ?, ?, ?)",
        [p.id, p.name, p.category, p.price, p.quantity],
        (err) => {
            if (err) return res.status(500).json(err);
            res.json({ message: "Product added" });
        }
    );
});

app.put("/products/:id", (req, res) => {
    const p = req.body;
    db.query(
        "UPDATE products SET name=?, category=?, price=?, quantity=? WHERE id=?",
        [p.name, p.category, p.price, p.quantity, req.params.id],
        (err) => {
            if (err) return res.status(500).json(err);
            res.json({ message: "Product updated" });
        }
    );
});

app.delete("/products/:id", (req, res) => {
    db.query(
        "DELETE FROM products WHERE id=?",
        [req.params.id],
        (err) => {
            if (err) return res.status(500).json(err);
            res.json({ message: "Product deleted" });
        }
    );
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});
