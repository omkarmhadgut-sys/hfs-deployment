import axios from "axios";
import { API_BASE_URL } from "../config/env";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Include cookies in requests
});

const csrfClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// api.interceptors.request.use(
//     (config) => {
//         let tabId = sessionStorage.getItem('tab_id');

//         // If no tab_id exists, generate one immediately
//         if (!tabId) {
//             console.warn('⚠️ [API Request] No tab_id found, generating new one');
//             tabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
//             sessionStorage.setItem('tab_id', tabId);
//             window.__TAB_ID__ = tabId;
//         }

//         config.headers['X-Tab-ID'] = tabId;
//         console.log(`📤 [API Request] ${config.method?.toUpperCase()} ${config.url} | Tab ID: ${tabId}`);

//         if (import.meta.env.DEV) {

//         }
//         return config;
//     },
//     (error) => {
//         console.error("❌ Request Error:", error);
//         return Promise.reject(error);
//     }
// );

api.interceptors.request.use(
  async (config) => {
    // const csrfToken = localStorage.getItem("csrfToken");

    // // const csrfResponse = await api.get("/auth/csrf-token", {
    // //         withCredentials: true,
    // //       });

    // // const csrfResponse = await api.get("/auth/csrf-token", {
    // //   withCredentials: true,
    // // });
    // // const csrfToken =
    // //   csrfResponse?.data?.csrfToken || localStorage.getItem("csrfToken") || "";

    // if (csrfToken) {
    //   config.headers["X-CSRF-Token"] = csrfToken;
    // }

    const methodsRequiringCsrf = ["post", "put", "patch", "delete"];

    if (methodsRequiringCsrf.includes(config.method?.toLowerCase())) {
      const { data } = await csrfClient.get("/auth/csrf-token");

      config.headers["X-CSRF-Token"] = data.csrfToken;
    }

    let tabId = sessionStorage.getItem("tab_id");

    if (!tabId) {
      console.warn("⚠️ [API Request] No tab_id found, generating new one");
      tabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem("tab_id", tabId);
      window.__TAB_ID__ = tabId;
    }

    config.headers["X-Tab-ID"] = tabId;

    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    console.error("Request Error:", error);
    return Promise.reject(error);
  },
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log(
        `✅ API Response: ${response.config.method?.toUpperCase()} ${
          response.config.url
        }`,
        response.data,
      );
    }

    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    // Handle common errors
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;

      if (status === 401 && originalRequest && !originalRequest._retry) {
        originalRequest._retry = true;

        // try {
        //     console.log('🔄 [API Response] Unauthorized, attempting token refresh...');
        //     await api.post('/auth/refresh');
        //     return api(originalRequest); // Retry original request
        // } catch (refreshError) {
        console.log(
          "🚫 [API Response] Token refresh failed, redirecting to login",
        );
        // sessionStorage.clear();
        // localStorage.clear();
        if (!window.location.pathname.includes("/login")) {
          window.location.href = "/login";
        }
        // return Promise.reject(refreshError);
        console.log({ errorResponseInIndex: error });
        return error.response;
        // }
      }

      switch (status) {
        case 401:
          // Unauthorized - redirect to login only if not already on login page
          // if (!window.location.pathname.includes('/login')) {
          //     window.location.href = "/login";
          // }
          break;
        case 403:
          console.error("❌ Forbidden: Insufficient permissions");
          // If module access was revoked, redirect to login
          if (data?.code === "MODULE_ACCESS_REVOKED") {
            console.log(
              "🚫 [API Response] Module access revoked, redirecting to login",
            );
            sessionStorage.clear();
            const csrf = localStorage.getItem("csrf");
            localStorage.clear();
            localStorage.setItem("csrf", csrf);
            if (!window.location.pathname.includes("/login")) {
              window.location.href = "/login";
            }
          }
          break;
        case 404:
          console.error("❌ Not Found: Resource does not exist");
          break;
        case 500:
          console.error("❌ Server Error: Internal server error");
          break;
        default:
          console.error(
            `❌ API Error ${status}:`,
            data?.message || error.message,
          );
      }

      console.log({ errorInIndex: error });
      console.log({ errorResponseInIndex: error?.response });
      // Return standardized error format
      // return Promise.reject({
      //   status,
      //   message: data?.message || error?.response || "An error occurred",
      //   data: data,
      //   error: data?.error || error || "Unknown Error",
      //   details: data,
      // });
      return error.response;
    } else if (error.request) {
      // Network error
      console.error("❌ Network Error:", error.message);
      return Promise.reject({
        status: 0,
        message: "Network error. Please check your connection.",
        error: "Network Error",
        details: error,
      });
    } else {
      // Something else happened
      console.error("❌ Request Setup Error:", error.message);
      return Promise.reject({
        status: -1,
        message: error.message || "Request failed",
        error: "Request Error",
        details: error,
      });
    }
  },
);

export default api;
