import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';import tailwind from '@tailwindcss/vite';
export default defineConfig({plugins:[react(),tailwind()],server:{host:true,proxy:{'/api':'http://localhost:4000','/ws':{target:'ws://localhost:4000',ws:true}}}});
