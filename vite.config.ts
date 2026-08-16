import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  assetsInclude: ['**/*.glb', '**/*.gltf'],
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react/jsx-runtime',
      'react-reconciler',
      'react-reconciler/constants',
      '@react-three/fiber',
      '@react-three/drei',
      'three',
      'gsap',
      'gsap/ScrollTrigger',
    ],
  },
})
