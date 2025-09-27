import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ConfigProvider, theme as antdTheme, App } from "antd";
import HomePage from "./pages/HomePage";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Register from "./pages/register";
import Login from "./pages/login";
import ErrorBoundary from "./com/ErrorBoundary";
import { ThemeProvider } from "./com/ThemeContext";
import PWAInstall from "./com/PWAInstall";
import "./App.css"
import "./theme.css"

function AppComponent() {
  return (
    <ConfigProvider
      theme={{
        algorithm: antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: "#6366f1",
          colorInfo: "#8b5cf6",
          colorSuccess: "#10b981",
          colorWarning: "#f59e0b",
          colorError: "#ef4444",
          borderRadius: 10,
          fontSize: 14
        },
        components: {
          Button: { controlHeight: 40, borderRadius: 10 },
          Card: { borderRadiusLG: 12 },
          Modal: { borderRadiusLG: 12 },
          Input: { borderRadius: 10 },
          Select: { borderRadius: 10 }
        }
      }}
    >
      <App>
        <ThemeProvider>
          <ErrorBoundary>
            <Routes>
              {/* Protected Route → only logged in users can access */}
              <Route
                path="/"
                element={
                  <ProtectedRoutes>
                    <HomePage />
                  </ProtectedRoutes>
                }
              />

              {/* Also allow /home to show HomePage */}
              <Route
                path="/home"
                element={
                  <ProtectedRoutes>
                    <HomePage />
                  </ProtectedRoutes>
                }
              />

              {/* Dashboard Route */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoutes>
                    <Dashboard />
                  </ProtectedRoutes>
                }
              />

              {/* Profile Route */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoutes>
                    <Profile />
                  </ProtectedRoutes>
                }
              />

              {/* Public Routes → only NOT logged in users can access */}
              <Route
                path="/login"
                element={
                  <PublicRoutes>
                    <Login />
                  </PublicRoutes>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicRoutes>
                    <Register />
                  </PublicRoutes>
                }
              />
            </Routes>
            <PWAInstall />
          </ErrorBoundary>
        </ThemeProvider>
      </App>
    </ConfigProvider>
  );
}

// ✅ Protect private pages
export function ProtectedRoutes({ children }) {
  const userData = localStorage.getItem("user");
  if (userData) {
    try {
      JSON.parse(userData);
      return children;
    } catch (parseError) {
      console.error("Error parsing user data:", parseError);
      localStorage.removeItem("user");
      return <Navigate to="/login" />;
    }
  } else {
    return <Navigate to="/login" />;
  }
}

// ✅ Protect public pages (login/register)
export function PublicRoutes({ children }) {
  const userData = localStorage.getItem("user");
  if (!userData) {
    return children;
  } else {
    try {
      JSON.parse(userData);
      return <Navigate to="/" />;
    } catch (parseError) {
      console.error("Error parsing user data:", parseError);
      localStorage.removeItem("user");
      return children;
    }
  }
}

export default AppComponent;
