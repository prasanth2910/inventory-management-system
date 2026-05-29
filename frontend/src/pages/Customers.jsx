import { useState, useEffect } from "react";
import { getCustomers, createCustomer, deleteCustomer } from "../api";
import { Plus, Trash2, Users, CheckCircle, XCircle } from "lucide-react";

const empty = { full_name: "", email: "", phone: "" };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(empty);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(true);

  const load = () => getCustomers().then((r) => { setCustomers(r.data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const notify = (text, type = "success") => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createCustomer(form);
      notify("Customer added successfully");
      setForm(empty);
      setShowModal(false);
      load();
    } catch (err) {
      notify(err.response?.data?.detail || "An error occurred", "error");
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete customer "${name}"? This cannot be undone.`)) return;
    try {
      await deleteCustomer(id);
      notify("Customer deleted");
      load();
    } catch (err) {
      notify(err.response?.data?.detail || "Error deleting customer", "error");
    }
  };

  const getInitials = (name) => name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const colors = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];
  const getColor = (id) => colors[id % colors.length];

  return (
    <div>
      {msg.text && (
        <div className={`alert ${msg.type === "error" ? "alert-error" : "alert-success"}`}>
          {msg.type === "error" ? <XCircle size={15} /> : <CheckCircle size={15} />} {msg.text}
        </div>
      )}

      <div className="page-header">
        <div>
          <div className="page-title">Customers</div>
          <div className="page-subtitle">{customers.length} registered customers</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={15} /> Add Customer</button>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading"><div className="spinner" /><span>Loading customers...</span></div>
        ) : customers.length === 0 ? (
          <div className="empty-state">
            <Users size={36} strokeWidth={1.2} color="var(--text-muted)" style={{ margin: "0 auto 0.75rem" }} />
            <p>No customers yet. Add your first customer.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>#</th><th>Customer</th><th>Email</th><th>Phone</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td style={{ color: "var(--text-muted)" }}>{c.id}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div style={{ width: 34, height: 34, borderRadius: "50%", background: getColor(c.id), color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, flexShrink: 0 }}>
                          {getInitials(c.full_name)}
                        </div>
                        <strong>{c.full_name}</strong>
                      </div>
                    </td>
                    <td style={{ color: "var(--text-muted)" }}>{c.email}</td>
                    <td>{c.phone}</td>
                    <td>
                      <button className="btn-icon danger" onClick={() => handleDelete(c.id, c.full_name)} title="Delete"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Add New Customer</span>
              <button className="btn-icon" onClick={() => setShowModal(false)}><XCircle size={16} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group full">
                    <label className="form-label">Full Name</label>
                    <input className="form-input" required placeholder="e.g. John Smith" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input className="form-input" required type="email" placeholder="john@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input className="form-input" required placeholder="+1 234 567 8900" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
