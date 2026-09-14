import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig, Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

function figuresApiPlugin(): Plugin {
  return {
    name: 'figures-api-plugin',
    configureServer(server) {
      server.middlewares.use('/api/figures', async (req, res, next) => {
        const figuresDir = path.resolve(__dirname, 'public/assets/figures');
        if (!fs.existsSync(figuresDir)) {
          fs.mkdirSync(figuresDir, { recursive: true });
        }

        if (req.method === 'GET') {
          try {
            const files = fs.readdirSync(figuresDir);
            const figureList = files
              .filter(f => f !== '.gitkeep' && !f.startsWith('.'))
              .map(filename => {
                const stat = fs.statSync(path.join(figuresDir, filename));
                return {
                  filename,
                  url: `/assets/figures/${filename}`,
                  size: stat.size,
                  mtime: stat.mtime
                };
              });
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ figures: figureList }));
          } catch (err: any) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err.message }));
          }
          return;
        }

        if (req.method === 'POST') {
          let body = '';
          req.on('data', chunk => {
            body += chunk.toString();
          });
          req.on('end', () => {
            try {
              const data = JSON.parse(body);
              let filename = (data.filename || `fig_${Date.now()}.png`).replace(/[^a-zA-Z0-9_\.\- ]/g, '_');
              if (!/\.(png|jpg|jpeg|svg|webp|gif)$/i.test(filename)) {
                filename += '.png';
              }

              let buffer: Buffer;
              if (data.content && data.content.includes('base64,')) {
                const base64Data = data.content.split('base64,')[1];
                buffer = Buffer.from(base64Data, 'base64');
              } else if (data.content) {
                buffer = Buffer.from(data.content, 'utf-8');
              } else {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'No content provided' }));
                return;
              }

              const targetPath = path.join(figuresDir, filename);
              fs.writeFileSync(targetPath, buffer);

              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({
                success: true,
                filename,
                url: `/assets/figures/${filename}`
              }));
            } catch (err: any) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        if (req.method === 'DELETE') {
          const urlObj = new URL(req.url || '', `http://${req.headers.host || 'localhost'}`);
          const qFilename = urlObj.searchParams.get('filename');

          const performDelete = (targetFilename: string) => {
            if (!targetFilename) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Filename missing' }));
              return;
            }

            const safeName = path.basename(targetFilename);
            const targetPath = path.join(figuresDir, safeName);
            if (fs.existsSync(targetPath)) {
              try {
                fs.unlinkSync(targetPath);
              } catch (unlinkErr: any) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: unlinkErr.message || 'Failed to delete file' }));
                return;
              }
            }

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, filename: safeName }));
          };

          if (qFilename) {
            performDelete(qFilename);
            return;
          }

          const getBody = () => new Promise<string>((resolve) => {
            if (req.readableEnded || req.complete) return resolve('');
            let body = '';
            req.on('data', chunk => { body += chunk.toString(); });
            req.on('end', () => resolve(body));
            req.on('error', () => resolve(''));
            setTimeout(() => resolve(body), 200);
          });

          getBody().then((body) => {
            try {
              let data: any = {};
              if (body) {
                try { data = JSON.parse(body); } catch(e) {}
              }
              performDelete(data.filename);
            } catch (err: any) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        next();
      });
    }
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      figuresApiPlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'CSEGuide - UPSC CSE Study Companion',
          short_name: 'CSEGuide',
          description: 'Personal UPSC CSE smart reader and study companion with direct Gemini AI features.',
          theme_color: '#0B132B',
          background_color: '#0B132B',
          display: 'standalone',
          orientation: 'portrait-primary',
          icons: [
            {
              src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="192" height="192"><rect width="512" height="512" rx="100" fill="%230B132B"/><path d="M150 150 L362 150 L362 200 L280 200 L280 362 L220 362 L220 200 L150 200 Z" fill="%23C9A227"/></svg>',
              sizes: '192x192',
              type: 'image/svg+xml',
              purpose: 'any maskable'
            },
            {
              src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" rx="100" fill="%230B132B"/><path d="M150 150 L362 150 L362 200 L280 200 L280 362 L220 362 L220 200 L150 200 Z" fill="%23C9A227"/></svg>',
              sizes: '512x512',
              type: 'image/svg+xml',
              purpose: 'any maskable'
            }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          cleanupOutdatedCaches: true,
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
