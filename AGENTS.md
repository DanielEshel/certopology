# Certopology Agent Guide

## Deployment Environments (Google Cloud Run — Starter Tier)

- **GCP Project:** `glossy-scene-z4flp`
- **Region:** `europe-west2`
- **Dev (Preview / Staging):**
  - Service: `certopology-dev`
  - URL: https://certopology-dev.cloud.run
- **Production:**
  - Service: `certopology`
  - URL: https://certopology.cloud.run

> **Note:** Pushing to GitHub does **not** auto-deploy to Cloud Run on Starter Tier. Deployments are triggered via the local scripts below.

## Agent Deployment Workflow

1. **Always deploy confirmed changes to Dev first.**
   - After implementing and verifying changes (tests/typecheck/build) that the user has confirmed, push them to **dev** automatically (or push to GitHub + dev simultaneously with `ship:dev`):
     ```bash
     npm run ship:dev     # commits & pushes to GitHub + deploys to dev in parallel
     # or deploy only:
     npm run deploy:dev
     ```
   - Share `https://certopology-dev.cloud.run` with the user so they can inspect the live preview.
2. **Never deploy directly to Production without user sign-off.**
   - Wait for the user to check the dev URL.
   - Once the user approves (e.g., says "ship prod" / "push to prod" from desktop or phone), promote to production and sync GitHub with zero interactive prompts:
     ```bash
     npm run ship:prod    # commits & pushes to GitHub + deploys to prod in parallel
     # or deploy only:
     npm run deploy:prod
     ```
3. **Starter Tier deployment rules:**
   - Always deploy using `scripts/deploy/deploy-*.sh` or `scripts/deploy/ship-*.sh` (which build locally, prune `devDependencies`, and upload via `gcloud alpha run deploy --no-build --run-upload --max=1 --no-cpu-boost`).
   - Do not add a `Dockerfile`, run `gcloud services enable`, or change the region away from `europe-west2` while on Starter Tier.
