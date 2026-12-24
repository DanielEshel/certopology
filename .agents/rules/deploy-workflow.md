---
trigger: always_on
description: Certopology dev-first Cloud Run deployment workflow.
---

# Certopology Deployment Workflow

- **GCP Project:** `glossy-scene-z4flp` (Starter Tier, region `europe-west2`)
- **Dev:** https://certopology-dev.cloud.run (service: `certopology-dev`, GitHub branch: `dev`)
- **Prod:** https://certopology.cloud.run (service: `certopology`, GitHub branch: `main`)

1. Pushing to GitHub does not auto-deploy to Cloud Run. Keep the `dev` branch matching the dev site and `main` matching production.
2. Whenever you finish confirmed code or content changes in this repo, deploy them to **dev** using `npm run ship:dev` (commits & pushes to the `dev` branch + deploys to dev in parallel) or `npm run deploy:dev`, and share `https://certopology-dev.cloud.run` for the user to verify. Never push dev changes to `main`.
3. Do **not** deploy to **prod** or push to `main` until the user has reviewed dev and approved promotion. When the user asks to push/ship to prod (e.g., "ship prod" from mobile or desktop), run `npm run ship:prod` (merges `dev` into `main`, pushes to GitHub, and deploys to prod in parallel) or `npm run deploy:prod` immediately with no prompts.
