import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./Pages/Landing";
import Auth from "./Pages/Auth";
import AdminLayout from "./Pages/AdminLayout";
import AdminMenu from "./Pages/AdminMenu";
import AdminAdmins from "./Pages/AdminAdmins";
import "./App.css";

function PrivateRoute({ children }) {
  const token = localStorage.getItem("adminToken");
  const user = JSON.parse(localStorage.getItem("adminUser") || "null");
  const isAdmin = user?.role === "admin";
  return token && isAdmin ? children : <Navigate to="/" />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth />} />
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<AdminMenu />} />
          <Route path="menu" element={<AdminMenu />} />
          <Route path="admins" element={<AdminAdmins />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
