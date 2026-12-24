# Certopology Agent Guide

## Deployment Environments (Google Cloud Run — Starter Tier)

- **GCP Project:** `glossy-scene-z4flp`
- **Region:** `europe-west2`
- **Dev (Preview / Staging):**
  - GitHub Branch: `dev`
  - Service: `certopology-dev`
  - URL: https://certopology-dev.cloud.run
- **Production:**
  - GitHub Branch: `main`
  - Service: `certopology`
  - URL: https://certopology.cloud.run

> **Note:** Pushing to GitHub does **not** auto-deploy to Cloud Run on Starter Tier. Deployments are triggered via the local scripts below. Keep `dev` matching the dev site and `main` matching production — never push unapproved dev changes to `main`.

## Agent Deployment Workflow

1. **Always work on `dev` and deploy confirmed changes to Dev first.**
   - After implementing and verifying changes (tests/typecheck/build) that the user has confirmed, push them to the **`dev`** branch and deploy to **dev** automatically with `ship:dev`:
     ```bash
     npm run ship:dev     # commits & pushes to GitHub 'dev' branch + deploys to dev in parallel
     # or deploy only:
     npm run deploy:dev
     ```
   - Never push dev-only changes to `main`.
   - Share `https://certopology-dev.cloud.run` with the user so they can inspect the live preview.
2. **Never deploy directly to Production (or push to `main`) without user sign-off.**
   - Wait for the user to check the dev URL.
   - Once the user approves (e.g., says "ship prod" / "push to prod" from desktop or phone), promote `dev` into `main` and deploy to production with zero interactive prompts:
     ```bash
     npm run ship:prod    # merges 'dev' into 'main', pushes to GitHub + deploys to prod in parallel
     # or deploy only:
     npm run deploy:prod
     ```
3. **Starter Tier deployment rules:**
   - Always deploy using `scripts/deploy/deploy-*.sh` or `scripts/deploy/ship-*.sh` (which build locally, prune `devDependencies`, and upload via `gcloud alpha run deploy --no-build --run-upload --max=1 --no-cpu-boost`).
   - Do not add a `Dockerfile`, run `gcloud services enable`, or change the region away from `europe-west2` while on Starter Tier.
