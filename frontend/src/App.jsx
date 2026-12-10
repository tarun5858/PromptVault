import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { axiosInstance } from "./lib/axios";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Login from './pages/Login';
import Register from './pages/Register';
import "./App.css";
import ExplorePage from "./pages/ExplorePage";
import AnalyticsPage from "./pages/AnalyticsPage";

function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const chechAuth = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          axiosInstance.defaults.headers.common["Authorization"] =
            `Bearer ${token}`;
          const res = await axiosInstance.get("/auth/me");
          setUser(res.data.user);
        }
      } catch (err) {
        console.error("Session verification failed:", err);
        localStorage.removeItem("token");
        delete axiosInstance.defaults.headers.common["Authorization"];
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    chechAuth();
  },[]);

  const handleLoginSuccess = (userData, token) => {
    localStorage.setItem('token', token);
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    delete axiosInstance.defaults.headers.common['Authorization'];
    setUser(null)
  }

  return (
   <BrowserRouter>
   <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
        <Navbar user={user} onLogout={handleLogout} />

        <main className="flex-1">
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={
                user ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <Login onLoginSuccess={handleLoginSuccess} />
                )
              }
            />
            <Route
              path="/register"
              element={
                user ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <Register onLoginSuccess={handleLoginSuccess} />
                )
              }
            />
            <Route path="/explore" element={<ExplorePage />} /> {/* 2. Register Route */}

            {/* Protected Routes */}
            <Route
              element={
                <ProtectedRoute isAuthenticated={!!user} isLoading={isLoading} />
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/analytics" element={<AnalyticsPage />} /> 

            </Route>

            {/* Default Catch-all Redirect */}
            <Route
              path="*"
              element={<Navigate to={user ? '/dashboard' : '/login'} replace />}
            />
          </Routes>
        </main>
      </div>
   </BrowserRouter>
  );
}

export default App;
