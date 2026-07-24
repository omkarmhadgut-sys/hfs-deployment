import { Suspense } from "react";
import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes,
} from "react-router-dom";
import "./App.css";
import LoadingSpinner from "./components/common/LoadingSpinner";
import Layout from "./components/Layout/Layout";
import { AuthProvider } from "./context/AuthContext";
import ErrorBoundary from "./components/common/ErrorBoundary";
import Login from "./pages/Login";
import PortalDashboard from "./pages/PortalDashboard";
import { Toaster } from "sonner";
import UsersManagementTable from "./pages/UsersManagementTable";
import DashboardKPIs from "./pages/DashboardKPIs";
import DisbursementFlowStream from "./pages/DisbursementFlowStream";
import IngestionVelocity from "./pages/IngestionVelocity";
import UserWorkload from "./pages/UserWorkload";

const portalRoutes = [
  { path: "/", page: "dashboard" },
  { path: "/dashboard", page: "dashboard" },
  // { path: "/manual-pull", page: "manualPull" },
  { path: "/my-pulled-cases", page: "myPulledCases" },
  { path: "/archive-cases", page: "archive-cases" },
  { path: "/audit", page: "audit" },
];

function App() {
  return (
    <>
      <Router>
        <AuthProvider>
          <ErrorBoundary>
            <Suspense
              fallback={
                <LoadingSpinner size="lg" text="Loading page..." center />
              }
            >
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route
                  path="/*"
                  element={
                    <Layout>
                      <Toaster position="top-right" richColors closeButton />
                      <Routes>
                        {portalRoutes.map((route) => (
                          <Route
                            key={route.path}
                            path={route.path}
                            element={<PortalDashboard page={route.page} />}
                          />
                        ))}
                        {/* <Route path="/dashboard" element={<DashboardKPIs />} /> */}
                        {/* <Route
                          path="/dashboard"
                          element={
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                              <DisbursementFlowStream />

                              <IngestionVelocity />

                              <UserWorkload />
                            </div>
                          }
                        /> */}
                        <Route
                          path="/user-management"
                          element={<UsersManagementTable />}
                        />
                        <Route
                          path="*"
                          element={<Navigate to="/dashboard" replace />}
                        />
                      </Routes>
                    </Layout>
                  }
                />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </AuthProvider>
      </Router>
    </>
  );
}

export default App;
