import { useState, useEffect } from "react";
import { getOrders, getOrder, createOrder, deleteOrder, getCustomers, getProducts } from "../api";
import { Plus, Eye, Trash2, ShoppingCart, CheckCircle, XCircle, X } from "lucide-react";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([{ product_id: "", quantity: 1 }]);
  const [detail, setDetail] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(true);

  const load = () => getOrders().then((r) => { setOrders(r.data); setLoading(false); });

  useEffect(() => {
    load();
    getCustomers().then((r) => setCustomers(r.data));
    getProducts().then((r) => setProducts(r.data));
  }, []);

  const notify = (text, type = "success") => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3000);
  };

  const addItem = () => setItems([...items, { product_id: "", quantity: 1 }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, val) => {
    const updated = [...items];
    updated[i][field] = val;
    setItems(updated);
  };

  const resetForm = () => { setCustomerId(""); setItems([{ product_id: "", quantity: 1 }]); setShowForm(false); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createOrder({
        customer_id: parseInt(customerId),
        items: items.map((it) => ({ product_id: parseInt(it.product_id), quantity: parseInt(it.quantity) })),
      });
      notify("Order placed successfully");
      resetForm();
      load();
      getProducts().then((r) => setProducts(r.data));
    } catch (err) {
      notify(err.response?.data?.detail || "An error occurred", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Cancel this order? Stock will be restored.")) return;
    try {
      await deleteOrder(id);
      notify("Order cancelled and stock restored");
      setDetail(null);
      load();
      getProducts().then((r) => setProducts(r.data));
    } catch (err) {
      notify(err.response?.data?.detail || "Error cancelling order", "error");
    }
  };

  const viewDetail = async (id) => {
    const r = await getOrder(id);
    setDetail(r.data);
  };

  const getCustomerName = (id) => customers.find((c) => c.id === id)?.full_name || `Customer #${id}`;
  const getProductName = (id) => products.find((p) => p.id === id)?.name || `Product #${id}`;

  return (
    <div>
      {msg.text && (
        <div className={`alert ${msg.type === "error" ? "alert-error" : "alert-success"}`}>
          {msg.type === "error" ? <XCircle size={15} /> : <CheckCircle size={15} />} {msg.text}
        </div>
      )}

      <div className="page-header">
        <div>
          <div className="page-title">Orders</div>
          <div className="page-subtitle">{orders.length} total orders</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> New Order</button>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading"><div className="spinner" /><span>Loading orders...</span></div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={36} strokeWidth={1.2} color="var(--text-muted)" style={{ margin: "0 auto 0.75rem" }} />
            <p>No orders yet. Create your first order.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><span className="badge badge-blue">#{o.id}</span></td>
                    <td><strong>{getCustomerName(o.customer_id)}</strong></td>
                    <td><span className="badge badge-gray">{o.items.length} item{o.items.length !== 1 ? "s" : ""}</span></td>
                    <td><strong style={{ color: "var(--success)" }}>${o.total_amount.toFixed(2)}</strong></td>
                    <td style={{ color: "var(--text-muted)" }}>{new Date(o.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button className="btn-icon" onClick={() => viewDetail(o.id)} title="View Details"><Eye size={14} /></button>
                        <button className="btn-icon danger" onClick={() => handleDelete(o.id)} title="Cancel Order"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Order Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && resetForm()}>
          <div className="modal" style={{ maxWidth: 580 }}>
            <div className="modal-header">
              <span className="modal-title">Create New Order</span>
              <button className="btn-icon" onClick={resetForm}><XCircle size={16} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <div className="form-group">
                  <label className="form-label">Customer</label>
                  <select className="form-input" required value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                    <option value="">Select a customer...</option>
                    {customers.map((c) => <option key={c.id} value={c.id}>{c.full_name} — {c.email}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label" style={{ display: "block", marginBottom: "0.75rem" }}>Order Items</label>
                  {items.map((item, i) => (
                    <div key={i} className="order-item-row">
                      <div className="form-group" style={{ margin: 0 }}>
                        <select className="form-input" required value={item.product_id} onChange={(e) => updateItem(i, "product_id", e.target.value)}>
                          <option value="">Select product...</option>
                          {products.map((p) => <option key={p.id} value={p.id}>{p.name} — ${p.price.toFixed(2)} (Stock: {p.quantity})</option>)}
                        </select>
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <input className="form-input" type="number" min="1" required value={item.quantity} onChange={(e) => updateItem(i, "quantity", e.target.value)} placeholder="Qty" />
                      </div>
                      <button type="button" className="btn-icon danger" onClick={() => removeItem(i)} disabled={items.length === 1} style={{ alignSelf: "center" }}><X size={13} /></button>
                    </div>
                  ))}
                  <button type="button" className="btn btn-secondary btn-sm" onClick={addItem} style={{ marginTop: "0.5rem" }}><Plus size={13} /> Add Item</button>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn btn-primary">Place Order</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {detail && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setDetail(null)}>
          <div className="modal" style={{ maxWidth: 560 }}>
            <div className="modal-header">
              <span className="modal-title">Order #{detail.id} — Details</span>
              <button className="btn-icon" onClick={() => setDetail(null)}><XCircle size={16} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
                {[
                  { label: "Customer", value: getCustomerName(detail.customer_id) },
                  { label: "Order Date", value: new Date(detail.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) },
                  { label: "Total Amount", value: `$${detail.total_amount.toFixed(2)}` },
                  { label: "Items Count", value: `${detail.items.length} item${detail.items.length !== 1 ? "s" : ""}` },
                ].map((f) => (
                  <div key={f.label} style={{ padding: "0.75rem", background: "var(--bg)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>{f.label}</div>
                    <div style={{ fontWeight: 600, marginTop: "0.25rem" }}>{f.value}</div>
                  </div>
                ))}
              </div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr></thead>
                  <tbody>
                    {detail.items.map((it) => (
                      <tr key={it.id}>
                        <td>{getProductName(it.product_id)}</td>
                        <td>{it.quantity}</td>
                        <td>${it.unit_price.toFixed(2)}</td>
                        <td><strong>${(it.quantity * it.unit_price).toFixed(2)}</strong></td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={3} style={{ textAlign: "right", fontWeight: 700, color: "var(--text-muted)" }}>Total</td>
                      <td><strong style={{ color: "var(--success)" }}>${detail.total_amount.toFixed(2)}</strong></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(detail.id)}>Cancel Order</button>
              <button className="btn btn-secondary" onClick={() => setDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
