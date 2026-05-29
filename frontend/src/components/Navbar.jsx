import { NavLink, useLocation } from "react-router-dom";

const links = [
  { to: "/", icon: "🏠", label: "Dashboard" },
  { to: "/products", icon: "📦", label: "Products" },
  { to: "/customers", icon: "👥", label: "Customers" },
  { to: "/orders", icon: "🛒", label: "Orders" },
];

const titles = {
  "/": { title: "Dashboard", sub: "Overview of your business" },
  "/products": { title: "Products", sub: "Manage your inventory" },
  "/customers": { title: "Customers", sub: "Manage your customers" },
  "/orders": { title: "Orders", sub: "Track and manage orders" },
};

export default function Navbar() {
  const { pathname } = useLocation();
  const current = titles[pathname] || { title: "InventoryMS", sub: "" };

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">📦</span>
          <span className="brand-name">InventoryMS</span>
          <span className="brand-sub">Management System</span>
        </div>
        <nav className="sidebar-nav">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === "/"} className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
              <span className="nav-icon">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">v1.0.0 · Production Ready</div>
      </aside>
      <div className="main-content">
        <header className="topbar">
          <div>
            <div className="topbar-title">{current.title}</div>
            <div className="topbar-sub">{current.sub}</div>
          </div>
          <span className="topbar-badge">🟢 System Online</span>
        </header>
      </div>
    </>
  );
}
