import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [react(), VitePWA({ registerType: 'autoUpdate', includeAssets: ['favicon.svg', 'push-worker.js'], manifest: { name: 'Forensic Academy 2027', short_name: 'Forensic 2027', description: 'Osobný plán štúdia digitálnej forenziky', theme_color: '#07111f', background_color: '#07111f', display: 'standalone', start_url: '/', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }] }, workbox: { importScripts: ['/push-worker.js'], navigateFallback: '/index.html', globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] } })],
})
