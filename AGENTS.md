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

## Authentication & Environment Separation (Firebase Auth + Firestore)

- **Firebase Auth Provider:** Google accounts only (`signInWithPopup` + `GoogleAuthProvider`).
- **Firestore Database:** `certopology-db` (`europe-west2`, Enterprise free-tier-limited), configured in `firebase-applet-config.json`.
- **Same code across `dev` and `main` (zero branch-specific auth edits):**
  - `scripts/deploy/deploy.sh dev` sets `NEXT_PUBLIC_APP_ENV=dev` and `APP_ENV=dev` (and `src/lib/app-env.ts` also enforces `'dev'` on `certopology-dev*` hosts). Dev always requires an approved Google account (no guest access); only `esheld23@gmail.com` can approve/revoke accounts via the in-app **Dev Access** manager.
  - `scripts/deploy/deploy.sh prod` sets `NEXT_PUBLIC_APP_ENV=prod` and `APP_ENV=prod` (and `src/lib/app-env.ts` also enforces `'prod'` on `certopology.cloud.run` / `certopology-*` hosts). Production always allows guests with optional Google Sign-In to sync study progress to Firestore.
  - Merging `dev` into `main` via `npm run ship:prod` never alters dev vs. prod auth behavior.
- **Security Rules:** Stored in `firestore.rules` (data model in `firebase-blueprint.json`). Deploy updates via:
  ```bash
  gcloud alpha firebase security-rules release "cloud.firestore/certopology-db" \
    --source=firestore.rules --project="glossy-scene-z4flp" --quiet
  ```
