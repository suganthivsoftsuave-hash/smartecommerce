import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

export default function Sidebar({ open, onClose }: SidebarProps) {
  const [openSection, setOpenSection] = useState<"account" | "shop" | "admin" | null>(null);
  const role = useSelector((state: any) => state.auth.user?.role);
  const isAdmin = role === "admin";

  const baseLinkClass =
    "block rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100";

  return (
    <>
      {open && (
        <button
          className="fixed inset-0 z-40 bg-black/40"
          onClick={onClose}
          aria-label="Close sidebar overlay"
        />
      )}
      <aside
        className={`fixed left-0 top-0 z-50 h-full w-72 transform border-r border-slate-200 bg-white p-3 shadow-xl transition-transform ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <p className="font-semibold text-slate-900">Menu</p>
          <button onClick={onClose} className="rounded border border-slate-300 px-2 py-1 text-sm">
            Close
          </button>
        </div>

      <button
        className="mb-2 w-full rounded bg-slate-900 px-3 py-2 text-left text-sm font-semibold text-white"
        onClick={() => setOpenSection((prev) => (prev === "shop" ? null : "shop"))}
      >
        Shopping
      </button>
      {openSection === "shop" && (
        <div className="mb-3 space-y-1">
          <NavLink to="/" className={baseLinkClass} onClick={onClose}>Home</NavLink>
          <NavLink to="/cart" className={baseLinkClass} onClick={onClose}>Cart</NavLink>
          <NavLink to="/checkout" className={baseLinkClass} onClick={onClose}>Checkout</NavLink>
        </div>
      )}

      <button
        className="mb-2 w-full rounded bg-blue-700 px-3 py-2 text-left text-sm font-semibold text-white"
        onClick={() => setOpenSection((prev) => (prev === "account" ? null : "account"))}
      >
        Account
      </button>
      {openSection === "account" && (
        <div className="mb-3 space-y-1">
          <NavLink to="/profile" className={baseLinkClass} onClick={onClose}>Profile</NavLink>
          <NavLink to="/favorites" className={baseLinkClass} onClick={onClose}>Favorites</NavLink>
          <NavLink to="/orders" className={baseLinkClass} onClick={onClose}>Orders</NavLink>
        </div>
      )}

      {isAdmin && (
        <>
          <button
            className="mb-2 w-full rounded bg-emerald-700 px-3 py-2 text-left text-sm font-semibold text-white"
            onClick={() => setOpenSection((prev) => (prev === "admin" ? null : "admin"))}
          >
            Admin
          </button>
          {openSection === "admin" && (
            <div className="space-y-1">
              <NavLink to="/admin/products" className={baseLinkClass} onClick={onClose}>Products</NavLink>
              <NavLink to="/admin/orders" className={baseLinkClass} onClick={onClose}>Orders</NavLink>
            </div>
          )}
        </>
      )}
      </aside>
    </>
  );
}
