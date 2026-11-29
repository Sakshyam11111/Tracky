import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import DashboardLayout from "./layouts/DashboardLayout";
import { Spinner } from "./components/ui";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Links from "./pages/Links";
import Visitors from "./pages/Visitors";
import Consent from "./pages/Consent";

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login mode="login" />} />
        <Route path="/register" element={<Login mode="register" />} />
        <Route path="/t/:code" element={<Consent />} />
        <Route element={<Protected><DashboardLayout /></Protected>}>
          <Route index element={<Overview />} />
          <Route path="links" element={<Links />} />
          <Route path="visitors" element={<Visitors />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>;
}
