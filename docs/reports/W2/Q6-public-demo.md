# Q6 public HTTPS demo — A6 integration handoff

Date: 2026-12-09. Owner: Tran Ha Anh Quan (24127228).

## Deployment and verification

- Isolated Compose project unilib-q6-public: Node 22 in production mode, PostgreSQL 16, nginx API gateway, bound to 127.0.0.1:18083 only.
- Temporary Cloudflare Quick Tunnel exposes HTTPS /api only. The active URL and randomized synthetic demo password are supplied directly to teammates, not committed. This is not an always-on managed hosting deployment.
- PostgreSQL and Node ports stay private; new JWT secret (8h expiry), DB password and demo password; gateway rate limits login and API requests and disables response caching.
- Original local Q6 stack and W1 workspace untouched.
- Actual public HTTPS health returned status ok, db up. Explicit CORS allowlist returned 204 with the configured test origin; unrelated origin did not receive Access-Control-Allow-Origin. A6's real Vercel hostname is not yet known.
- Actual public HTTP smoke: F1-F5 PASS, including 3-role login/RBAC, catalog/FIFO, checkout/return/hold, dashboard/renew/cancel, admin lifecycle; TC-09/10 PASS. Reset and seed verification afterwards restored 10 users (one inactive), 30 titles, 80 copies, five active loans, two reservations and one overdue loan. Public health rechecked.
- A6's deployed Vercel browser flow and PA4 screenshots remain A6 acceptance; no claim that Vercel itself has been deployed.

## Vercel consumer

Use same-origin proxy to avoid opening CORS to all Vercel tenants. Set VITE_USE_MOCK=false, VITE_API_URL=/api, VITE_API_BASE_URL=/api at build time. In the frontend project vercel.json, insert the following rewrite before the SPA fallback; replace PUBLIC_TUNNEL_HOST with the live hostname from the handoff. Preserve any existing Vercel configuration.

    {
      "rewrites": [
        { "source": "/api/:path*", "destination": "https://PUBLIC_TUNNEL_HOST/api/:path*" },
        { "source": "/(.*)", "destination": "/index.html" }
      ]
    }

Alternatively use the actual public base URL including /api for both VITE variables after the backend operator sets PUBLIC_CORS_ORIGIN to the exact HTTPS Vercel frontend origin and recreates API and gateway. No wildcard. Do not include credentials or server secrets in VITE variables. Redeploy the frontend after changing build-time variables.

Synthetic login usernames: reader6, librarian1, admin; reader1 is the overdue fixture and reader7 is inactive. Share the new demo password privately; the previous loopback password is not valid here.

## Reproduce and operate (backend operator)

1. Copy .env.public-demo.example to .env.public-demo and replace placeholders with strong random secrets (DB password URL-safe hex); set exact HTTPS CORS origin.
2. docker compose --env-file .env.public-demo -f deployment/docker-compose.public-demo.yml up -d --build --wait
3. On the fresh isolated public DB only: docker compose --env-file .env.public-demo -f deployment/docker-compose.public-demo.yml exec -T -e ALLOW_DEMO_SEED=true api npm run db:seed
4. docker compose --env-file .env.public-demo -f deployment/docker-compose.public-demo.yml exec -T api npm run seed:check
5. cloudflared tunnel --url http://127.0.0.1:18083 --protocol http2
6. Check HTTPS /api/health. Run smoke-demo.js only on the operator-owned isolated demo with ALLOW_DEMO_SMOKE=true, ALLOW_PUBLIC_DEMO_SMOKE=true, DEMO_BASE_URL and PUBLIC_DEMO_ORIGIN set to the exact Quick Tunnel origin, DEMO_PASSWORD set to the generated password. It mutates fixtures. Stop gateway before resetting only the disposable public DB; migrate reset --force --skip-seed, seed with ALLOW_DEMO_SEED=true, seed:check, then start gateway and recheck health. Never run reset against development/shared DB.
7. Shut down the dedicated tunnel process and docker compose --env-file .env.public-demo -f deployment/docker-compose.public-demo.yml down when the team finishes. Keep the volume unless intentionally deleting disposable data.

Quick Tunnel depends on the operator computer, Docker and Internet, has no SLA, and gets a new URL if restarted. For long-term uptime, provision managed hosting with its own credentials and stable domain. Do not publish demo credentials in screenshots, Git, or PA4.
