import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    // Allow requests arriving through the custom domain (reverse proxy / hosts file)
    allowedHosts: ['omega-orbital.the-space.tv', '.the-space.tv'],
  },
  preview: {
    allowedHosts: ['omega-orbital.the-space.tv', '.the-space.tv'],
  },
});
