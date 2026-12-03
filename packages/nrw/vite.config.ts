import { ValidateEnv as validateEnv } from '@julr/vite-plugin-validate-env';
import reactSwc from '@vitejs/plugin-react-swc';
import { existsSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import svgr from 'vite-plugin-svgr';
import webfontDownload from 'vite-plugin-webfont-dl';

import envConfig from './env';

// NOTE: This builds the standalone app. The GO app compiles the package from
// its source (see `exports` in package.json), so no library build is needed.
export default defineConfig(({ mode }) => {
    const isProd = mode === 'production';
    const isTest = mode === 'test';
    const env = loadEnv(mode, process.cwd(), '');

    const environmentFaviconPath = `/nrw-favicons/${env.APP_ENVIRONMENT}.svg`;
    const faviconPath = existsSync(new URL(`./public${environmentFaviconPath}`, import.meta.url))
        ? environmentFaviconPath
        : '/nrw-favicons/production.svg';

    return {
        plugins: [
            svgr(),
            reactSwc(),
            webfontDownload(),
            // The tests do not read the environment.
            isTest ? undefined : validateEnv(envConfig),
            {
                name: 'nrw-environment-favicon',
                transformIndexHtml: (html) => html.replace('/nrw-favicon.svg', faviconPath),
            },
        ],
        css: {
            devSourcemap: isProd,
            modules: {
                scopeBehaviour: 'local',
                localsConvention: 'camelCaseOnly',
            },
        },
        envPrefix: 'APP_',
        server: {
            // The GO app uses 3000, so both can run side by side.
            port: 3001,
            strictPort: true,
        },
        build: {
            outDir: 'build',
            sourcemap: isProd,
            emptyOutDir: true,
            rollupOptions: {
                output: {
                    manualChunks: {
                        'mapbox-gl': ['mapbox-gl-v3'],
                    },
                },
            },
        },
        test: {
            environment: 'happy-dom',
            setupFiles: ['./vitest.setup.ts'],
            coverage: {
                enabled: true,
                reporter: 'html',
            },
        },
    };
});
