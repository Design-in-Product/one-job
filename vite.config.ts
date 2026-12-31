/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };

const { version } = pkg;
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // 'capacitor' mode builds the native (app store) bundle: relative asset
  // paths for the WebView's local files, separate output dir, no service
  // worker (assets are already on-device).
  base: mode === 'production' ? '/app/' : mode === 'capacitor' ? './' : '/',
  build: {
    outDir: mode === 'capacitor' ? 'dist-native' : 'app',
  },
  server: {
    // This machine only, by default (2026-12-28). Vite 5's dev server
    // has a critical advisory when reachable from the network
    // (GHSA-p4f5-76q4-ffq7), and Amber is a shared machine on a LAN.
    // To test from a phone, opt in for that run: `ONEJOB_DEV_LAN=1 npm
    // run dev` binds all interfaces (IPv4 + IPv6), as `host: true` did
    // before. Never "::" alone: that was IPv6-only and unreachable from
    // browsers hitting 127.0.0.1.
    host: process.env.ONEJOB_DEV_LAN === '1' ? true : '127.0.0.1',
    // 8081 is One Job's port on Amber; 8080 is mediajunkie's. Ask for
    // 8081 outright and refuse to start elsewhere. With a loopback-only
    // host, asking for 8080 no longer falls back: it binds 127.0.0.1:8080
    // in front of the other service (it did, for about ten seconds, on
    // 2026-12-28).
    port: 8081,
    strictPort: true,
  },
  plugins: [
    react(),
    mode !== 'capacitor' &&
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "icons/apple-touch-icon.png"],
      manifest: {
        name: "One Job",
        short_name: "One Job",
        description: "See one task. Do one task. Feel accomplished.",
        // One continuous surface: chrome and splash match the app's
        // gray-50 background so the app never sits inside a colored frame
        theme_color: "#f9fafb",
        background_color: "#f9fafb",
        display: "standalone",
        orientation: "portrait",
        start_url: ".",
        scope: ".",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png}"],
      },
    }),
  ].filter(Boolean),
  // Scan only the app's own page for dependencies. Vite 8's default
  // scans every .html under the repo, which includes the old phone
  // archives in build/ and fails on what their bundles import.
  optimizeDeps: {
    entries: ["index.html"],
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  test: {
    environment: "jsdom",
    // jsdom defers localStorage to the platform, and Node 26's built-in is
    // inert without --localstorage-file. setup.ts installs a deterministic
    // in-memory Storage so the suite is Node-version independent.
    setupFiles: ["./src/test/setup.ts"],
  },
}));
