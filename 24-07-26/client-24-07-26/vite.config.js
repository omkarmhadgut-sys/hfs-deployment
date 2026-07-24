import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: env.VITE_FRONTEND_PORT || "5173",
      strictPort: true,
      proxy: {
        "/api": {
          target: env.VITE_BACKEND_ORIGIN || "http://localhost:5000",
          changeOrigin: true,
        },
        "/uploaded-files/": {
          target: env.VITE_BACKEND_ORIGIN || "http://localhost:5000",
          changeOrigin: true,
        },
      },
    },
  };
});

// import { defineConfig, loadEnv } from 'vite'
// import react from '@vitejs/plugin-react'
// // import tailwindcss from '@tailwindcss/vite'

// // https://vite.dev/config/
// export default defineConfig(({ mode }) => {
//   const env = loadEnv(mode, process.cwd(), "");

//   return {
//     plugins: [react()],
//     server: {
//       proxy: {
//         "/api": {
//           target: env.VITE_BACKEND_ORIGIN || "http://localhost:5000",
//           changeOrigin: true,
//         },
//         "/uploaded-files/": {
//           target: env.VITE_BACKEND_ORIGIN || "http://localhost:5000",
//           changeOrigin: true,
//         },
//       },
//     },
//   };
// });
