import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/register";
import Dashboard from "./pages/Dashboard";

import ProductsPage from "./pages/ProductsPage";
import StockPage from "./pages/StockPage";
import PosPage from "./pages/POSPages";


import PrivateRoute from "./routes/PrivateRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ======================
            Public Routes
        ====================== */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ======================
            Protected Routes
        ====================== */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/products"
          element={
            <PrivateRoute>
              <ProductsPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/stock"
          element={
            <PrivateRoute>
              <StockPage />
            </PrivateRoute>
          }
        />

        {/* ✅ POS ต้อง Protected */}
        <Route
          path="/pos"
          element={
            <PrivateRoute>
              <PosPage />
            </PrivateRoute>
          }
        />

        {/* ======================
            Default Redirect
        ====================== */}
        <Route path="*" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}
