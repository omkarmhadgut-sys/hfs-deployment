import { createContext, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthAPI from "../api/authApi";
import useIdleTimeout from "../hooks/useIdleTimeout";
import IdleWarningModal from "../components/common/IdleWarningModal";
import api from "../api";

const AuthContext = createContext();

export { AuthContext };
export default AuthContext;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  // Check if user is authenticated on app load
  useEffect(() => {
    const checkAuth = async () => {
      console.log("csrf");
      const csrfResponse = await api.get("/auth/csrf-token", {
        withCredentials: true,
        headers: {
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
        params: {
          t: Date.now(),
        },
      });

      localStorage.setItem("csrfToken", csrfResponse?.data?.csrfToken || "");
      // localStorage.setItem("csrfToken", csrfResponse?.csrfToken || "");

      // Skip auth check for /respond/ route
      if (location.pathname.includes("/respond/")) {
        setLoading(false);
        return;
      }
      try {
        // First verify the token (fetches fresh permissions from database)
        const tokenResponse = await AuthAPI.verifyToken();
        console.log({ tokenResponse });
        if (tokenResponse.success) {
          setUser(tokenResponse.data);

          if (location.pathname.includes("/user-management")) {
            if (tokenResponse.data?.role === "Admin") {
            } else {
              navigate("/");
            }
          }
        } else {
          // No valid session, clear user state
          // ! TODO Uncomment this
          setUser(null);
          localStorage.removeItem("token");
          navigate("/login");
        }
      } catch (error) {
        console.error("Auth verification failed:", error);
        // Navigate to login on auth failure
        setUser(null);
        localStorage.removeItem("token");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (credentials) => {
    setLoading(true);
    const response = await AuthAPI.login(credentials);
    if (response.success) {
      const { user: userData } = response.data;
      setUser(userData);
    } else {
    }
    setLoading(false);
    return response;
  };

  const logout = async () => {
    // Stop idle timeout when logging out
    if (idleTimeoutControls) {
      idleTimeoutControls.stop();
    }
    await AuthAPI.logout();
    setUser(null);
  };

  const handleIdleLogout = async () => {
    await logout();
  };

  // Handle stay logged in (refresh token)
  const handleStayLoggedIn = async () => {
    try {
      const response = await AuthAPI.refreshToken();
      if (response.success) {
        // Reset idle timer
        if (idleTimeoutControls) {
          idleTimeoutControls.resetTimer();
        }
      } else {
        console.error("Token refresh failed:", response.error);
        await logout();
      }
    } catch (error) {
      console.error("Token refresh error:", error);
      await logout();
    }
  };

  // Idle timeout configuration
  const idleTimeoutControls = useIdleTimeout({
    timeout: 15 * 60 * 1000, // 15 minutes
    warningTime: 2 * 60 * 1000, // 2 minutes warning
    onIdle: handleIdleLogout,
    enabled: !!user, // Only enable when user is logged in
  });

  const switchModule = async (newModule) => {
    setLoading(true);
    const response = await AuthAPI.switchModule(newModule);
    if (response.success) {
      const { user: userData } = response.data;
      setUser(userData);
    }
    setLoading(false);
    return response;
  };

  const hasPermission = (permission) => {
    if (
      permission === "canRead" ||
      permission === "canWrite" ||
      permission === "isMaker"
    ) {
      return true;
    }
    if (permission === "isChecker") {
      return user?.permissions?.isChecker === true;
    }
    return user?.permissions?.[permission] || false;
  };

  const hasModule = (module) => {
    return user?.module === module;
  };

  const isMaker = () => true;
  const canRead = () => true;
  const canWrite = () => true;

  const canSwitchModules = () => {
    return user?.permissions?.canSwitchModules || false;
  };

  const getAvailableModules = () => {
    return user?.permissions?.availableModules || [];
  };

  const getOtherModule = () => {
    const current = user?.module;
    const available = getAvailableModules();
    return available.find((module) => module !== current);
  };

  const isAuthenticated = () => {
    return !!user;
  };

  const value = {
    user,
    loading,
    login,
    logout,
    hasPermission,
    hasModule,
    isAuthenticated,
    isMaker,
    canRead,
    canWrite,
    switchModule,
    canSwitchModules,
    getAvailableModules,
    getOtherModule,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      {/* Idle Warning Modal */}
      <IdleWarningModal
        isOpen={idleTimeoutControls?.showWarning || false}
        timeLeft={idleTimeoutControls?.timeLeftFormatted || "0:00"}
        onStayLoggedIn={handleStayLoggedIn}
        onLogoutNow={logout}
        disabled={loading}
      />
    </AuthContext.Provider>
  );
};
