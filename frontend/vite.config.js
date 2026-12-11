import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig(({ mode }) => {
  const frontendDir = fileURLToPath(new URL(".", import.meta.url));
  const rootDir = fileURLToPath(new URL("..", import.meta.url));
  const backendDir = fileURLToPath(new URL("../backend/", import.meta.url));
  const frontendEnv = loadEnv(mode, frontendDir, "VITE_");
  const rootEnv = loadEnv(mode, rootDir, "");
  const backendEnv = loadEnv(mode, backendDir, "");
  const proxyTarget =
    frontendEnv.VITE_API_PROXY_TARGET ||
    rootEnv.VITE_API_PROXY_TARGET ||
    `http://localhost:${backendEnv.PORT || rootEnv.PORT || 4000}`;

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
    resolve: {
      dedupe: ["react", "react-dom"],
    },
  };
});
