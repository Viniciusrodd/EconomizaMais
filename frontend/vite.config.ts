
// imports
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path';


// configs
export default defineConfig({
   plugins: [react()],
   resolve: {
      alias: {
         '@images': path.resolve(__dirname, 'src/images'),
         '@assets': path.resolve(__dirname, 'src/assets'),
         '@components': path.resolve(__dirname, 'src/components'),
         '@contexts': path.resolve(__dirname, 'src/contexts'),
         '@pages': path.resolve(__dirname, 'src/pages'),
         '@routes': path.resolve(__dirname, 'src/routes'),
         '@services': path.resolve(__dirname, 'src/services'),
         '@styles': path.resolve(__dirname, 'src/styles'),
         '@hooks': path.resolve(__dirname, 'src/hooks'),
         '@interfaces': path.resolve(__dirname, '../shared/interfaces'),
         '@DTOs': path.resolve(__dirname, '../shared/dtos'),

         '@root': path.resolve(__dirname, 'src')
      }
   },
   test: {
      globals: true, // to use describe/it/expect without import
      environment: 'jsdom', // simulates DOM
      setupFiles: ['./src/setupTests.ts'], // global setup file
      css: true, // process CSS in tests
      coverage: {
         provider: 'v8',
         reporter: ['text', 'html', 'lcov'],
         include: ['src/**/*.{ts,tsx}'],
         exclude: [
            'src/main.tsx',
            'src/**/*.d.ts',
            'src/**/*.stories.{ts,tsx}',
            'src/types/**',
         ]
      },
   }
});