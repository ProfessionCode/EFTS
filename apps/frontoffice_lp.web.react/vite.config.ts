import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { defineConfig } from 'vite';
import plugin from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        plugin(),
        paraglideVitePlugin({
            project: "./project.inlang",
            outdir: "./src/paraglide",
            emitTsDeclarations: true,
            strategy: ["cookie", "baseLocale"],
        })
        ],
    server: {
        port: 64287,
    }
})
