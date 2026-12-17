import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const apiProxy = process.env.VITE_API_PROXY || "http://localhost:4000";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // allow access from outside the container (Docker)
    port: 5173,
    proxy: { "/api": apiProxy },
  },
});
