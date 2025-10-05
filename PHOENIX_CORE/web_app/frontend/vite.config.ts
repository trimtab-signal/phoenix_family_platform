import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Manual chunking to keep main bundles smaller.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    // Enable production sourcemaps when BUILD_SOURCEMAP=1 or running in CI.
    // This keeps normal local builds small but allows deterministic
    // sourcemap-enabled builds for debugging E2E failures (set BUILD_SOURCEMAP=1).
    sourcemap: process.env.BUILD_SOURCEMAP === '1' || process.env.CI === '1',
    chunkSizeWarningLimit: 1000, // increase to 1MB to reduce noisy warnings
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (id.includes('react')) return 'vendor_react';
            if (id.includes('@tanstack')) return 'vendor_tanstack';
            if (id.includes('mui') || id.includes('@mui')) return 'vendor_mui';
            if (id.includes('axios')) return 'vendor_axios';
            return 'vendor_misc';
          }
          // chunk large internal feature modules separately
          if (id.includes('/src/components/EnhancedMainContent')) return 'enhanced_main';
          return null;
        },
      },
    },
  },
});
