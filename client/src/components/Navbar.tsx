import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";

type NavbarProps = {
  onMenuClick?: () => void;
};

export default function Navbar({ onMenuClick }: NavbarProps) {
  const dispatch = useDispatch();

  const user = useSelector((state: any) => state.auth.user);

  return (
    <nav className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 text-slate-900 backdrop-blur">
      <div className="flex items-center gap-3">
        {user && (
          <button
            onClick={onMenuClick}
            className="rounded border border-slate-300 p-2"
            aria-label="Open menu"
          >
            <span className="block h-0.5 w-4 bg-slate-900" />
            <span className="mt-1 block h-0.5 w-4 bg-slate-900" />
            <span className="mt-1 block h-0.5 w-4 bg-slate-900" />
          </button>
        )}
        <Link to="/" className="text-lg font-extrabold tracking-tight">
          ShopSphere
        </Link>
      </div>

      <div className="flex items-center gap-4 text-sm">
        {!user && <Link to="/login">Login</Link>}
        {!user && <Link to="/signup">Signup</Link>}

        {user && (
          <Link to="/profile" className="flex items-center gap-2">
            <img
              src={user.profileImageUrl || "https://placehold.co/28x28?text=U"}
              alt={user.name}
              className="h-7 w-7 rounded-full object-cover"
            />
            <span className="text-sm">{user.name}</span>
          </Link>
        )}

        {user && (
          <button
            className="rounded border border-slate-300 px-2 py-1 text-sm"
            onClick={() => dispatch(logout())}
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}
