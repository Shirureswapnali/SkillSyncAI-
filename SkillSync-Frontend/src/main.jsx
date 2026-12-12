
import React from "react";
import ReactDOM from "react-dom/client";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import {
  QueryClient,
  QueryClientProvider
} from "@tanstack/react-query";

import "./index.css";

import Layout from "./components/Layout";
import { AppProvider, useApp } from "./context/AppContext";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import Bids from "./pages/Bids";
import Messages from "./pages/Messages";
import Developers from "./pages/Developers";
import Settings from "./pages/Settings";
import Reviews from "./pages/Reviews";

import Login from "./pages/Login";
import Register from "./pages/Register";

const qc = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 20000,
      retry: 1
    }
  }
});

// Protect all private routes
function Protected() {
  const { role } = useApp();

  const isLoggedIn =
    localStorage.getItem("skillsync_logged_in") === "true";

  // Redirect users who are not logged in
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // Validate role
  if (role !== "Client" && role !== "Developer") {
    return <Navigate to="/login" replace />;
  }

  return (
    <Layout>
      <Routes>

        {/* Shared pages: Client and Developer */}

        <Route
          path="/overview"
          element={<Dashboard />}
        />

        <Route
          path="/projects"
          element={<Projects />}
        />

        <Route
          path="/projects/:id"
          element={<ProjectDetail />}
        />

        <Route
          path="/messages"
          element={<Messages />}
        />

        <Route
          path="/reviews"
          element={<Reviews />}
        />

        <Route
          path="/settings"
          element={<Settings />}
        />

        {/* Developer-only page */}

        <Route
          path="/bids"
          element={
            role === "Developer" ? (
              <Bids />
            ) : (
              <Navigate to="/overview" replace />
            )
          }
        />

        {/* Client-only page */}

        <Route
          path="/developers"
          element={
            role === "Client" ? (
              <Developers />
            ) : (
              <Navigate to="/overview" replace />
            )
          }
        />

        {/* Redirect unknown routes */}

        <Route
          path="*"
          element={<Navigate to="/overview" replace />}
        />

      </Routes>
    </Layout>
  );
}

// Main application
function App() {
  return (
    <QueryClientProvider client={qc}>
      <AppProvider>

        <Routes>

          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/*"
            element={<Protected />}
          />

        </Routes>

      </AppProvider>
    </QueryClientProvider>
  );
}

// Render application
ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
