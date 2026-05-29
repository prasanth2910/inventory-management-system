import { useState, useEffect } from "react";
import { getDashboard } from "../api";
import { Link } from "react-router-dom";
import { Package, Users, ShoppingCart, AlertTriangle, CheckCircle, Plus, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboard()
      .then((r) => setData(r.data))
      .catch(() => setError("Failed to load dashboard data"));
  }, []);

  if (error) return <div className="alert alert-error"><AlertTriangle size={16} /> {error}</div>;
  if (!data) return <div className="loading"><div className="spinner" /><span>Loading dashboard...</span></div>;

  const stats = [
    { label: "Total Products", value: data.total_products, Icon: Package, color: "blue", trend: "In inventory" },
    { label: "Total Customers", value: data.total_customers, Icon: Users, color: "green", trend: "Registered" },
    { label: "Total Orders", value: data.total_orders, Icon: ShoppingCart, color: "purple", trend: "All time" },
    { label: "Low Stock Items", value: data.low_stock_products.length, Icon: AlertTriangle, color: "red", trend: data.low_stock_products.length > 0 ? "Needs attention" : "All good", trendType: data.low_stock_products.length > 0 ? "warn" : "up" },
  ];

  const quickActions = [
    { to: "/products", Icon: Package, label: "Add New Product", sub: "Add product to inventory", color: "var(--primary)" },
    { to: "/customers", Icon: Users, label: "Add New Customer", sub: "Register a new customer", color: "var(--success)" },
    { to: "/orders", Icon: ShoppingCart, label: "Create New Order", sub: "Place a customer order", color: "var(--warning)" },
  ];

  const summary = [
    { label: "Products in Stock", value: data.total_products, Icon: Package, color: "#6366f1" },
    { label: "Active Customers", value: data.total_customers, Icon: Users, color: "#10b981" },
    { label: "Orders Placed", value: data.total_orders, Icon: ShoppingCart, color: "#8b5cf6" },
    { label: "Items Need Restock", value: data.low_stock_products.length, Icon: AlertTriangle, color: "#f59e0b" },
  ];

  return (
    <div>
      <div className="stats-grid">
        {stats.map((s) => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.color}`}><s.Icon size={22} strokeWidth={1.8} /></div>
            <div className="stat-info">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div className={`stat-trend ${s.trendType || ""}`}>{s.trend}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Low Stock Alert */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <AlertTriangle size={15} strokeWidth={2} />
              Low Stock Alert
              <span className="badge badge-red">{data.low_stock_products.length}</span>
            </span>
            <Link to="/products" style={{ fontSize: "0.8rem", color: "var(--primary)", textDecoration: "none", fontWeight: 500, display: "flex", alignItems: "center", gap: "0.25rem" }}>
              View all <ArrowRight size={13} />
            </Link>
          </div>
          {data.low_stock_products.length === 0 ? (
            <div className="empty-state">
              <CheckCircle size={32} strokeWidth={1.5} color="var(--success)" style={{ margin: "0 auto 0.75rem" }} />
              <p>All products are well stocked</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Product</th><th>SKU</th><th>Stock</th><th>Status</th></tr></thead>
                <tbody>
                  {data.low_stock_products.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.name}</strong></td>
                      <td><span className="badge badge-gray">{p.sku}</span></td>
                      <td>
                        <div>{p.quantity} units</div>
                        <div className="stock-bar">
                          <div className="stock-bar-fill" style={{ width: `${Math.min((p.quantity / 5) * 100, 100)}%`, background: p.quantity === 0 ? "var(--danger)" : "var(--warning)" }} />
                        </div>
                      </td>
                      <td><span className={`badge ${p.quantity === 0 ? "badge-red" : "badge-yellow"}`}>{p.quantity === 0 ? "Out of Stock" : "Low Stock"}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <span className="card-title"><Plus size={15} strokeWidth={2} /> Quick Actions</span>
          </div>
          <div className="card-body" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {quickActions.map((a) => (
              <Link key={a.to} to={a.to} style={{ textDecoration: "none" }}>
                <div className="quick-action-item"
                  onMouseEnter={e => e.currentTarget.style.borderColor = a.color}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}>
                  <div className="quick-action-icon" style={{ background: `${a.color}15`, color: a.color }}>
                    <a.Icon size={18} strokeWidth={1.8} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "var(--text)" }}>{a.label}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{a.sub}</div>
                  </div>
                  <ArrowRight size={16} style={{ marginLeft: "auto", color: "var(--text-muted)" }} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Inventory Summary */}
        <div className="card full-width">
          <div className="card-header">
            <span className="card-title">Inventory Summary</span>
          </div>
          <div className="card-body">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1.25rem" }}>
              {summary.map((item) => (
                <div key={item.label} style={{ textAlign: "center", padding: "1.25rem 1rem", borderRadius: "var(--radius-sm)", background: "var(--bg)", border: "1px solid var(--border)" }}>
                  <div style={{ display: "flex", justifyContent: "center", marginBottom: "0.6rem" }}>
                    <item.Icon size={24} strokeWidth={1.5} color={item.color} />
                  </div>
                  <div style={{ fontSize: "1.75rem", fontWeight: 700, color: item.color }}>{item.value}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
