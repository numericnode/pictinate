/**
 * next.config.ts — Pictinate production configuration
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * WRITE THIS FILE FIRST — before testing any @jsquash codec or WASM module.
 * Without asyncWebAssembly + correct output paths, WASM imports silently fail
 * or throw "Module parse failed" during build. (Bug #9)
 *
 * Next.js 16 notes:
 *  - next.config.ts is natively supported (no require('next').NextConfig workaround)
 *  - turbopack config lives at TOP LEVEL (not under experimental) (Bug #119)
 *  - middleware.ts replaced by proxy.ts for Node.js runtime routing (Bug #116)
 *  - React Compiler is opt-in via reactCompiler flag
 */

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /**
   * React Compiler — DISABLED globally.
   * It breaks components that use useRef + Web Worker postMessage patterns
   * because the compiler hoists/memoizes refs incorrectly. (Bug #126)
   * If you enable per-component, add 'use no memo' directive to any
   * component that communicates with a Worker via useRef.
   */
  reactCompiler: false,

  /**
   * Trailing slash consistency — all canonical URLs are without trailing slash.
   * Prevents Google Search Console "Duplicate without canonical" warnings. (Bug #142)
   */
  trailingSlash: false,

  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * TURBOPACK — Default bundler in Next.js 16
   * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * Must be top-level, NOT under `experimental`. (Bug #119)
   * Turbopack does NOT support webpack plugins, only loaders. (Bug #118)
   * If Turbopack fails on a specific codec, fall back:
   *   npm run build:webpack
   */
  turbopack: {
    resolveExtensions: ['.wasm', '.tsx', '.ts', '.jsx', '.js', '.mjs', '.json'],
    // If Sass tilde imports are ever needed (Bug #127):
    // resolveAlias: { '~*': '*' },
  },

  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * WEBPACK — Fallback only, used with: next build --webpack
   * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * Required for WASM support when Turbopack can't handle a codec. (Bug #117)
   * asyncWebAssembly: lets @jsquash/* import .wasm files as ES modules.
   * layers: required by asyncWebAssembly experiment.
   * webassemblyModuleFilename: places .wasm in the correct static dir
   *   so Vercel/Cloudflare serves them (server vs client paths differ).
   */
  webpack: (config, { isServer }) => {
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
      layers: true,
    };

    // Server-side WASM goes to ../ because it's relative to .next/server/
    // Client-side WASM goes directly into the static output directory
    config.output.webassemblyModuleFilename = isServer
      ? '../static/wasm/[modulehash].wasm'
      : 'static/wasm/[modulehash].wasm';

    return config;
  },

  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * SECURITY + PERFORMANCE HEADERS
   * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
  async headers() {
    return [
      /* ── Background removal: SharedArrayBuffer isolation ──
       * COOP + COEP required for SharedArrayBuffer (used by ONNX Runtime).
       * Set ONLY on this route — other pages don't need isolation and
       * 'require-corp' would break AdSense iframes. (Bug #29, #144)
       * Using 'credentialless' instead of 'require-corp' to allow
       * cross-origin resources (ads, fonts) without explicit CORP headers.
       */
      {
        source: '/tools/remove-background',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'credentialless' },
        ],
      },

      /* ── WASM files: correct MIME type + immutable cache ──
       * Some CDN configs (especially Cloudflare) don't auto-detect .wasm
       * MIME type, causing 3-4x slower loading via generic octet-stream. (Bug #143)
       */
      {
        source: '/_next/static/wasm/:path*.wasm',
        headers: [
          { key: 'Content-Type', value: 'application/wasm' },
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },

      /* ── Background removal model files (~80MB total) ──
       * Self-hosted from /public/bg-removal/ to avoid unpkg CDN uptime
       * risk and CSP connect-src issues. (Bug #145)
       * Immutable cache: models are versioned, never change in-place.
       */
      {
        source: '/bg-removal/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
          { key: 'Content-Type', value: 'application/octet-stream' },
        ],
      },

      /* ── Global headers: security + hydration fix ──
       * Applied to ALL pages.
       */
      {
        source: '/(.*)',
        headers: [
          // Prevent MIME sniffing attacks
          { key: 'X-Content-Type-Options', value: 'nosniff' },

          // iOS Safari auto-detects phone numbers in text and wraps them in
          // <a> tags, which breaks React hydration checksums. (Bug #75 note)
          { key: 'format-detection', value: 'telephone=no' },

          /* ── Content Security Policy ──
           * Balances three competing needs: (Bug #76)
           *  1. WASM execution ('wasm-unsafe-eval')
           *  2. AdSense scripts + iframes (googlesyndication, doubleclick)
           *  3. Web Workers from blob: URLs
           *
           * 'unsafe-inline' in script-src-elem is required by AdSense — it
           * injects inline scripts we cannot control. Scoped to script-src-elem
           * only (not script-src) to limit blast radius.
           */
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // 'wasm-unsafe-eval' allows WASM without full 'unsafe-eval'
              "script-src 'self' 'wasm-unsafe-eval' https://pagead2.googlesyndication.com https://partner.googleadservices.com https://*.googletagservices.com",
              // AdSense injects inline scripts — 'unsafe-inline' required here only
              "script-src-elem 'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://partner.googleadservices.com",
              "img-src 'self' data: blob: https://*.google.com https://*.googlesyndication.com",
              "frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com",
              // Plausible analytics proxy
              "connect-src 'self' https://plausible.io",
              // Web Workers created from blob: URLs (image.worker.ts)
              "worker-src 'self' blob:",
            ].join('; '),
          },
        ],
      },
    ];
  },

  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * PLAUSIBLE ANALYTICS PROXY (Bug #49)
   * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * Proxies Plausible through our own domain so ad blockers that
   * block plausible.io don't kill analytics. The script loads from
   * /stats/js/script.js and sends events to /stats/api/event.
   * Rate limiting is handled in src/app/proxy.ts (Bug #100).
   */
  async rewrites() {
    return [
      {
        source: '/stats/js/script.js',
        destination: 'https://plausible.io/js/script.js',
      },
      {
        source: '/stats/api/event',
        destination: 'https://plausible.io/api/event',
      },
    ];
  },

  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * IMAGE OPTIMIZATION (Bug #120)
   * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * Local images with query strings (e.g. OG image routes) need
   * explicit patterns or Next.js Image rejects them.
   */
  images: {
    localPatterns: [
      { pathname: '/og/**', search: '' },
      { pathname: '/tools/**', search: '(quality|format|width|height)=*' },
    ],
  },

  /**
   * Required for Plausible proxy to work correctly with proxy.ts.
   * Without this, Next.js normalizes /stats/api/event URLs and the
   * rewrite destination doesn't match.
   */
  skipProxyUrlNormalize: true,
};

export default nextConfig;