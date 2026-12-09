
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/products";

function App() {
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState("All");
  const [editId, setEditId] = useState(null);

  const emptyForm = {
    id: "",
    name: "",
    category: "",
    price: "",
    quantity: ""
  };

  const [form, setForm] = useState(emptyForm);

  const loadProducts = async () => {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error("Failed");
      setProducts(await response.json());
    } catch (error) {
      console.error(error);
      alert("Backend connection failed!");
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const product = {
      ...form,
      id: Number(form.id),
      price: Number(form.price),
      quantity: Number(form.quantity)
    };

    try {
      const response = await fetch(
        editId ? `${API}/${editId}` : API,
        {
          method: editId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(product)
        }
      );

      if (!response.ok) {
        alert("Unable to save product. Check the ID.");
        return;
      }

      setForm(emptyForm);
      setEditId(null);
      loadProducts();
    } catch {
      alert("Server connection error!");
    }
  };

  const editProduct = (p) => {
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      quantity: p.quantity
    });
    setEditId(p.id);
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    const response = await fetch(`${API}/${id}`, {
      method: "DELETE"
    });

    if (response.ok) loadProducts();
    else alert("Delete failed!");
  };

  const categories = [
    "All",
    ...new Set(products.map(p => p.category))
  ];

  const filteredProducts = filter === "All"
    ? products
    : products.filter(p => p.category === filter);

  const totalValue = products.reduce(
    (sum, p) => sum + Number(p.price) * Number(p.quantity), 0
  );

  const lowStock = products.filter(
    p => Number(p.quantity) < 5
  ).length;

  return (
    <div className="container">
      <header>
        <h1>📦 Inventory Management System</h1>
        <p>Product and Stock Management Dashboard</p>
      </header>

      <div className="stats">
        <div className="stat">
          <h3>Total Products</h3>
          <h2>{products.length}</h2>
        </div>

        <div className="stat">
          <h3>Inventory Value</h3>
          <h2>₹{totalValue.toLocaleString("en-IN")}</h2>
        </div>

        <div className="stat">
          <h3>Low Stock Products</h3>
          <h2>{lowStock}</h2>
        </div>
      </div>

      <section>
        <h2>{editId ? "Update Product" : "Add Product"}</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="number"
            placeholder="Product ID"
            required
            disabled={editId !== null}
            value={form.id}
            onChange={e =>
              setForm({ ...form, id: e.target.value })
            }
          />

          <input
            placeholder="Product Name"
            required
            value={form.name}
            onChange={e =>
              setForm({ ...form, name: e.target.value })
            }
          />

          <input
            placeholder="Category"
            required
            value={form.category}
            onChange={e =>
              setForm({ ...form, category: e.target.value })
            }
          />

          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Unit Price"
            required
            value={form.price}
            onChange={e =>
              setForm({ ...form, price: e.target.value })
            }
          />

          <input
            type="number"
            min="0"
            placeholder="Quantity"
            required
            value={form.quantity}
            onChange={e =>
              setForm({ ...form, quantity: e.target.value })
            }
          />

          <button type="submit">
            {editId ? "Update Product" : "Add Product"}
          </button>

          {editId && (
            <button
              type="button"
              className="cancel"
              onClick={() => {
                setForm(emptyForm);
                setEditId(null);
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      <section>
        <div className="table-heading">
          <h2>Product List</h2>

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Total Value</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map(p => (
                <tr
                  key={p.id}
                  className={p.quantity < 5 ? "low" : ""}
                >
                  <td>{p.id}</td>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>₹{Number(p.price).toLocaleString("en-IN")}</td>
                  <td>
                    {p.quantity}
                    {p.quantity < 5 && " ⚠ Low Stock"}
                  </td>
                  <td>
                    ₹{(
                      Number(p.price) * Number(p.quantity)
                    ).toLocaleString("en-IN")}
                  </td>
                  <td>
                    <button onClick={() => editProduct(p)}>
                      Edit
                    </button>
                    <button
                      className="delete"
                      onClick={() => deleteProduct(p.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="7">No products found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default App;
