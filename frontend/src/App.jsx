import { BrowserRouter, Routes, Route, useLocation, NavLink } from "react-router-dom";
import { LayoutDashboard, Package, Users, ShoppingCart, Box } from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";

const links = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/products", icon: Package, label: "Products" },
  { to: "/customers", icon: Users, label: "Customers" },
  { to: "/orders", icon: ShoppingCart, label: "Orders" },
];

const titles = {
  "/": { title: "Dashboard", sub: "Overview of your business" },
  "/products": { title: "Products", sub: "Manage your inventory" },
  "/customers": { title: "Customers", sub: "Manage your customers" },
  "/orders": { title: "Orders", sub: "Track and manage orders" },
};

function Layout() {
  const { pathname } = useLocation();
  const current = titles[pathname] || { title: "InventoryMS", sub: "" };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Box size={22} strokeWidth={2} color="var(--primary)" />
          <span className="brand-name">InventoryMS</span>
          <span className="brand-sub">Management System</span>
        </div>
        <nav className="sidebar-nav">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
              <Icon size={16} strokeWidth={2} className="nav-icon" />
              {label}
            </NavLink>
          ))}
        </nav>

      </aside>

      <div className="main-content">
        <header className="topbar">
          <div>
            <div className="topbar-title">{current.title}</div>
            <div className="topbar-sub">{current.sub}</div>
          </div>
          <span className="topbar-badge">System Online</span>
        </header>
        <div className="page">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/orders" element={<Orders />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
