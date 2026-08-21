// FILE 6
// frontend/src/App.jsx
//
// Attack Simulation, Recommendations and Reports routes removed.

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Sidebar from "./components/common/Sidebar";
import Navbar from "./components/common/Navbar";

import Dashboard from "./pages/Dashboard";
import Devices from "./pages/Devices";
import Discovery from "./pages/Discovery";
import Traffic from "./pages/Traffic";
import Threats from "./pages/Threats";
import Alerts from "./pages/Alerts";
import AIInsights from "./pages/AIInsights";
import Analytics from "./pages/Analytics";
import MLPerformance from "./pages/MLPerformance";
import SecurityScore from "./pages/SecurityScore";
import Topology from "./pages/Topology";
import Logs from "./pages/Logs";
import DeviceHistory from "./pages/DeviceHistory";
import IPAnalysis from "./pages/IPAnalysis";
import PortMonitoring from "./pages/PortMonitoring";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import DeviceSecurity from "./pages/DeviceSecurity";

import "./App.css";


const publicRoutes = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
];


function ProtectedLayout() {

  const location =
    useLocation();

  const loggedIn =
    !!localStorage.getItem(
      "iotGuardianUser"
    );


  if (
    publicRoutes.includes(
      location.pathname
    )
  ) {

    return (

      <Routes>

        <Route
          path="/login"
          element={
            <Login />
          }
        />

        <Route
          path="/signup"
          element={
            <Signup />
          }
        />

        <Route
          path="/forgot-password"
          element={
            <ForgotPassword />
          }
        />

        <Route
          path="/reset-password"
          element={
            <ResetPassword />
          }
        />

      </Routes>
    );
  }


  if (!loggedIn) {

    return (
      <Navigate
        to="/login"
        replace
        state={{
          from:
            location.pathname,
        }}
      />
    );
  }


  return (

    <div className="app-shell">

      <Sidebar />

      <main className="main-area">

        <Navbar />

        <section className="content">

          <Routes>

            <Route
              path="/"
              element={
                <Navigate
                  to="/dashboard"
                  replace
                />
              }
            />

            <Route
              path="/dashboard"
              element={
                <Dashboard />
              }
            />

            <Route
              path="/devices"
              element={
                <Devices />
              }
            />

            <Route
              path="/device-security"
              element={
                <DeviceSecurity />
              }
            />

            <Route
              path="/discovery"
              element={
                <Discovery />
              }
            />

            <Route
              path="/traffic"
              element={
                <Traffic />
              }
            />

            <Route
              path="/threats"
              element={
                <Threats />
              }
            />

            <Route
              path="/alerts"
              element={
                <Alerts />
              }
            />

            <Route
              path="/ai-insights"
              element={
                <AIInsights />
              }
            />

            <Route
              path="/analytics"
              element={
                <Analytics />
              }
            />

            <Route
              path="/ml-performance"
              element={
                <MLPerformance />
              }
            />

            <Route
              path="/security-score"
              element={
                <SecurityScore />
              }
            />

            <Route
              path="/topology"
              element={
                <Topology />
              }
            />

            <Route
              path="/logs"
              element={
                <Logs />
              }
            />

            <Route
              path="/device-history"
              element={
                <DeviceHistory />
              }
            />

            <Route
              path="/ip-analysis"
              element={
                <IPAnalysis />
              }
            />

            <Route
              path="/port-monitoring"
              element={
                <PortMonitoring />
              }
            />

            <Route
              path="/notifications"
              element={
                <Notifications />
              }
            />

            <Route
              path="/profile"
              element={
                <Profile />
              }
            />

            <Route
              path="/settings"
              element={
                <Settings />
              }
            />

            <Route
              path="*"
              element={
                <Navigate
                  to="/dashboard"
                  replace
                />
              }
            />

          </Routes>

        </section>

      </main>

    </div>
  );
}


export default function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="*"
          element={
            <ProtectedLayout />
          }
        />

      </Routes>

    </BrowserRouter>
  );
}