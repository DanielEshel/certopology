---
trigger: always_on
description: Certopology dev-first Cloud Run deployment workflow.
---

# Certopology Deployment Workflow

- **GCP Project:** `glossy-scene-z4flp` (Starter Tier, region `europe-west2`)
- **Dev URL:** https://certopology-dev.cloud.run (service: `certopology-dev`)
- **Prod URL:** https://certopology.cloud.run (service: `certopology`)

1. Pushing to GitHub does not auto-deploy to Cloud Run.
2. Whenever you finish confirmed code or content changes in this repo, deploy them to **dev** using `npm run ship:dev` (pushes to GitHub + deploys to dev in parallel) or `npm run deploy:dev`, and share `https://certopology-dev.cloud.run` for the user to verify.
3. Do **not** deploy to **prod** until the user has reviewed dev and approved promotion. When the user asks to push/ship to prod (e.g., "ship prod" from mobile or desktop), run `npm run ship:prod` (or `npm run deploy:prod`) immediately with no prompts.
