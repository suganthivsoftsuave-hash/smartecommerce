import { skipToken } from "@reduxjs/toolkit/query";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import type { ReactNode } from "react";
import { useGetMeQuery } from "./api/authApi";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";
import ChatbotWidget from "./components/ChatbotWidget";
import { setUser } from "./features/auth/authSlice";
import AdminProducts from "./pages/AdminProducts";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Favorites from "./pages/Favorites";
import Home from "./pages/Home";
import Login from "./pages/Login";
import ProductDetails from "./pages/ProductDetails";
import Profile from "./pages/Profile";
import Signup from "./pages/Signup";
import Orders from "./pages/Orders";
import AdminOrders from "./pages/AdminOrders";

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuthenticated = useSelector((state: any) => Boolean(state.auth.accessToken));

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function PublicOnly({ children }: { children: ReactNode }) {
  const isAuthenticated = useSelector((state: any) => Boolean(state.auth.accessToken));

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AuthBootstrap() {
  const dispatch = useDispatch();
  const token = useSelector((state: any) => state.auth.accessToken) as string | null;
  const { data } = useGetMeQuery(token ? undefined : skipToken);

  useEffect(() => {
    if (data) {
      dispatch(setUser(data));
    }
  }, [data, dispatch]);

  return null;
}

export default function App() {
  const isAuthenticated = useSelector((state: any) => Boolean(state.auth.accessToken));
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <BrowserRouter>
      <AuthBootstrap />
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 p-4 md:p-6">
          {isAuthenticated ? (
            <div className="space-y-4">
              <div className="min-w-0">
                <Routes>
                  <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
                  <Route path="/product/:id" element={<RequireAuth><ProductDetails /></RequireAuth>} />
                  <Route path="/cart" element={<RequireAuth><Cart /></RequireAuth>} />
                  <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
                  <Route path="/favorites" element={<RequireAuth><Favorites /></RequireAuth>} />
                  <Route path="/orders" element={<RequireAuth><Orders /></RequireAuth>} />
                  <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
                  <Route path="/admin/products" element={<RequireAuth><AdminProducts /></RequireAuth>} />
                  <Route path="/admin/orders" element={<RequireAuth><AdminOrders /></RequireAuth>} />
                  <Route path="/login" element={<Navigate to="/" replace />} />
                  <Route path="/signup" element={<Navigate to="/" replace />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </div>
          ) : (
            <Routes>
              <Route
                path="/"
                element={
                  <Navigate to="/login" replace />
                }
              />
              <Route
                path="/login"
                element={
                  <PublicOnly>
                    <Login />
                  </PublicOnly>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicOnly>
                    <Signup />
                  </PublicOnly>
                }
              />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          )}
        </main>

        <Footer />
        {isAuthenticated && <ChatbotWidget />}
      </div>
    </BrowserRouter>
  );
}
