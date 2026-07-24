const trimTrailingSlash = (value = "") => value.replace(/\/$/, "");

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export const BACKEND_ORIGIN = trimTrailingSlash(
    import.meta.env.VITE_BACKEND_ORIGIN || window.location.origin
);

// export const buildBackendUrl = (path = "") => {
//     if (!path) return "";
//     if (/^https?:\/\//i.test(path)) return path;

//     const normalizedPath = path.startsWith("/") ? path : `/${path}`;
//     return `${BACKEND_ORIGIN}${normalizedPath}`;
// };

export const buildBackendUrl = (path = "") => {
    if (!path) return "";

    let normalizedPath = path;

    if (/^https?:\/\//i.test(path)) {
        const url = new URL(path);
        normalizedPath = `${url.pathname}${url.search}${url.hash}`;
    }

    normalizedPath = normalizedPath.startsWith("/")
        ? normalizedPath
        : `/${normalizedPath}`;

    if (normalizedPath.startsWith("/uploads/")) {
        // return normalizedPath;
        return normalizedPath.replace(/^\/uploads\//, `/uploaded-files/`);
    }

    return `${BACKEND_ORIGIN}${normalizedPath}`;
};