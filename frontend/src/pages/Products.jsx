import { useState, useEffect } from "react";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../api";
import { Plus, Pencil, Trash2, Package, CheckCircle, AlertTriangle, XCircle } from "lucide-react";

const empty = { name: "", sku: "", price: "", quantity: "" };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(true);

  const load = () => getProducts().then((r) => { setProducts(r.data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const notify = (text, type = "success") => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3000);
  };

  const openAdd = () => { setEditing(null); setForm(empty); setShowModal(true); };
  const openEdit = (p) => { setEditing(p.id); setForm({ name: p.name, sku: p.sku, price: p.price, quantity: p.quantity }); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditing(null); setForm(empty); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, price: parseFloat(form.price), quantity: parseInt(form.quantity) };
    try {
      if (editing) { await updateProduct(editing, payload); notify("Product updated successfully"); }
      else { await createProduct(payload); notify("Product created successfully"); }
      closeModal();
      load();
    } catch (err) {
      notify(err.response?.data?.detail || "An error occurred", "error");
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This action cannot be undone.`)) return;
    try {
      await deleteProduct(id);
      notify("Product deleted");
      load();
    } catch (err) {
      notify(err.response?.data?.detail || "Error deleting product", "error");
    }
  };

  const getStockBadge = (qty) => {
    if (qty === 0) return <span className="badge badge-red"><XCircle size={11} style={{ marginRight: 3 }} />Out of Stock</span>;
    if (qty <= 5) return <span className="badge badge-yellow"><AlertTriangle size={11} style={{ marginRight: 3 }} />Low Stock</span>;
    return <span className="badge badge-green"><CheckCircle size={11} style={{ marginRight: 3 }} />In Stock</span>;
  };

  return (
    <div>
      {msg.text && (
        <div className={`alert ${msg.type === "error" ? "alert-error" : "alert-success"}`}>
          {msg.type === "error" ? <XCircle size={15} /> : <CheckCircle size={15} />} {msg.text}
        </div>
      )}

      <div className="page-header">
        <div>
          <div className="page-title">Products</div>
          <div className="page-subtitle">{products.length} products in inventory</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={15} /> Add Product</button>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading"><div className="spinner" /><span>Loading products...</span></div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <Package size={36} strokeWidth={1.2} color="var(--text-muted)" style={{ margin: "0 auto 0.75rem" }} />
            <p>No products yet. Add your first product.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>#</th><th>Product Name</th><th>SKU</th><th>Price</th><th>Quantity</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td style={{ color: "var(--text-muted)" }}>{p.id}</td>
                    <td><strong>{p.name}</strong></td>
                    <td><span className="badge badge-gray">{p.sku}</span></td>
                    <td><strong style={{ color: "var(--primary)" }}>${p.price.toFixed(2)}</strong></td>
                    <td>{p.quantity} units</td>
                    <td>{getStockBadge(p.quantity)}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button className="btn-icon" onClick={() => openEdit(p)} title="Edit"><Pencil size={14} /></button>
                        <button className="btn-icon danger" onClick={() => handleDelete(p.id, p.name)} title="Delete"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">{editing ? "Edit Product" : "Add New Product"}</span>
              <button className="btn-icon" onClick={closeModal}><XCircle size={16} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group full">
                    <label className="form-label">Product Name</label>
                    <input className="form-input" required placeholder="e.g. Wireless Mouse" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">SKU / Code</label>
                    <input className="form-input" required placeholder="e.g. WM-001" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price ($)</label>
                    <input className="form-input" required type="number" step="0.01" min="0" placeholder="0.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Quantity in Stock</label>
                    <input className="form-input" required type="number" min="0" placeholder="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? "Update Product" : "Add Product"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
