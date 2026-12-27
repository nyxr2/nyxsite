
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

// Railway / public hosting
const publicHost =
  process.env.NYXHOST_ALLOWED_HOST ||
  "nyxsite-production.up.railway.app";

const isPublic = Boolean(
  process.env.NYXHOST_ALLOWED_HOST ||
  process.env.RAILWAY_ENVIRONMENT ||
  process.env.RAILWAY_PROJECT_ID
);

const port = Number(process.env.PORT || 8080);

const apiProxy = {
  "/auth/v1": {
    target: "http://127.0.0.1:54321",
    xfwd: true,
  },
  "/rest/v1": {
    target: "http://127.0.0.1:54321",
    xfwd: true,
  },
};

const hosts = [
  publicHost,
  "nyxsite-production.up.railway.app",
  "localhost",
  "127.0.0.1",
];

const warmup = {
  clientFiles: [
    "./src/routes/__root.tsx",
    "./src/routes/login.tsx",
    "./src/routes/_authenticated/route.tsx",
    "./src/routes/_authenticated/dashboard.tsx",
    "./src/components/owlcast/*.tsx",
    "./src/integrations/supabase/client.ts",
  ],
  ssrFiles: [
    "./src/server/dashboard.functions.ts",
    "./src/integrations/supabase/auth-middleware.ts",
  ],
};

export default defineConfig({
  plugins: [
    tanstackStart(),
    viteReact(),
    tailwindcss(),
  ],

  resolve: {
    tsconfigPaths: true,
    alias: {
      "@": fileURLToPath(
        new URL("./src", import.meta.url)
      ),
    },
  },

  server: {
    host: "0.0.0.0",
    port,
    strictPort: true,
    warmup,
    allowedHosts: hosts,
    ...(isPublic
      ? {
          hmr: false,
          proxy: apiProxy,
        }
      : {}),
  },

  preview: {
    host: "0.0.0.0",
    port,
    allowedHosts: hosts,
    proxy: apiProxy,
  },
});
