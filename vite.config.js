import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function offlineShellPlugin() {
    return {
        name: 'focusdesk-offline-shell',
        apply: 'build',
        generateBundle(_outputOptions, bundle) {
            const precacheFiles = Object.keys(bundle).filter((fileName) => {
                const output = bundle[fileName];
                return output.type === 'chunk' ||
                    (output.type === 'asset' && /\.(?:html|css|woff2?|svg|png|webp|ico)$/i.test(fileName));
            });
            precacheFiles.push('index.html', 'manifest.webmanifest', 'focusdesk.svg', 'focusdesk-external.svg');
            const uniqueFiles = [...new Set(precacheFiles)];
            const hashSource = uniqueFiles.join('|');
            let buildHash = 0;
            for (let index = 0; index < hashSource.length; index += 1) {
                buildHash = ((buildHash << 5) - buildHash + hashSource.charCodeAt(index)) | 0;
            }

            const worker = `
const CACHE_NAME = 'focusdesk-shell-${Math.abs(buildHash)}';
const PRECACHE_URLS = ${JSON.stringify(uniqueFiles.map((file) => `./${file}`))};

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(
            PRECACHE_URLS.map((file) => new URL(file, self.registration.scope).href)
        )).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        Promise.all([
            caches.keys().then((cacheNames) => Promise.all(
                cacheNames
                    .filter((name) => name.startsWith('focusdesk-shell-') && name !== CACHE_NAME)
                    .map((name) => caches.delete(name))
            )),
            self.clients.claim()
        ])
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    const requestUrl = new URL(request.url);
    if (request.method !== 'GET' || requestUrl.origin !== self.location.origin) return;

    event.respondWith((async () => {
        const cached = await caches.match(request);
        if (cached) return cached;

        try {
            return await fetch(request);
        } catch (error) {
            if (request.mode === 'navigate') {
                const appShell = await caches.match(new URL('./index.html', self.registration.scope).href);
                if (appShell) return appShell;
            }
            throw error;
        }
    })());
});
`;
            this.emitFile({ type: 'asset', fileName: 'sw.js', source: worker });
        }
    };
}

export default defineConfig({
    plugins: [react(), tailwindcss(), offlineShellPlugin()],
    base: './'
});
