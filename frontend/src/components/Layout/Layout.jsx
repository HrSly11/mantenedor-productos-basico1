import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import styles from "./Layout.module.css";

const navigation = [
  { path: "/dashboard", label: "Dashboard", short: "DB" },
  { path: "/products", label: "Productos", short: "PR" },
  { path: "/categories", label: "Categorias", short: "CT" },
  { path: "/currencies", label: "Monedas", short: "MN" },
  { path: "/reports", label: "Reportes", short: "RP" },
];

function Layout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={styles.shell}>
      <aside className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ""}`}>
        <div className={styles.brandBlock}>
          <div className={styles.brandMark}>SGP</div>
          {!collapsed && (
            <div>
              <h1 className={styles.brandTitle}>Sistema de Gestion</h1>
              <p className={styles.brandText}>Inventario para PYMES</p>
            </div>
          )}
        </div>

        <nav className={styles.nav}>
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
            >
              <span className={styles.navBadge}>{item.short}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <button type="button" className={styles.toggleButton} onClick={() => setCollapsed((value) => !value)}>
          {collapsed ? ">>" : "Colapsar"}
        </button>
      </aside>

      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <h2 className={styles.headerTitle}>Sistema de Gestion de Productos</h2>
            <p className={styles.headerText}>Control operativo, analisis y reportes del inventario.</p>
          </div>
        </header>
        <div className={styles.content}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default Layout;
