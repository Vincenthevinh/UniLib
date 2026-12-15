# Deployment layout

Compose files live here; run from the repository root with docker compose -f deployment/docker-compose.yml. The public demo uses deployment/nginx/public-demo.conf. The frontend image keeps its own nginx.demo.conf inside its build context. Vercel config remains in frontend/vercel.json because the Vercel project root must be frontend; update that project root during team deployment. Render blueprint and stable public deployment belong to VC4. No external deployment settings were changed by QC1.
