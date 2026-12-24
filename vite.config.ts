import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Ativa a integração do React com o Vite para transformar JSX e atualizar componentes durante o desenvolvimento.
export default defineConfig({
  plugins: [react()],
})
