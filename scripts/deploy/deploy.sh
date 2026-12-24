#!/usr/bin/env bash
set -euo pipefail

# Non-interactive Cloud Run deploy script for Certopology (Google Cloud Starter Tier).
# Usage: scripts/deploy/deploy.sh <dev|prod>

TARGET="${1:-}"
case "${TARGET}" in
  dev)
    APP_ENV="dev"
    SERVICE_NAME="certopology-dev"
    CUSTOM_URL="https://certopology-dev.cloud.run"
    ;;
  prod)
    APP_ENV="prod"
    SERVICE_NAME="certopology"
    CUSTOM_URL="https://certopology.cloud.run"
    ;;
  *)
    echo "Usage: $0 <dev|prod>" >&2
    exit 1
    ;;
esac

PROJECT_ID="${GCP_PROJECT_ID:-glossy-scene-z4flp}"
REGION="${GCP_REGION:-europe-west2}"

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "${REPO_ROOT}"

echo "==> Installing dependencies..."
npm install --no-audit --no-fund

echo "==> Building Next.js production bundle (NEXT_PUBLIC_APP_ENV=${APP_ENV})..."
NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_APP_ENV="${APP_ENV}" npm run build

echo "==> Pruning devDependencies for --no-build upload..."
npm prune --omit=dev

BILLING_ARGS=()
if [ -n "${CLOUDSDK_AUTH_ACCESS_TOKEN:-}${CLOUDSDK_AUTH_ACCESS_TOKEN_FILE:-}" ]; then
  BILLING_ARGS=(--billing-project="${PROJECT_ID}")
fi

echo "==> Deploying ${SERVICE_NAME} to Cloud Run (${PROJECT_ID} / ${REGION}, APP_ENV=${APP_ENV})..."
CLOUDSDK_CORE_INTERACTIVE_UX_STYLE=OFF gcloud alpha run deploy "${SERVICE_NAME}" \
  --project="${PROJECT_ID}" \
  "${BILLING_ARGS[@]}" \
  --source . \
  --no-build \
  --base-image=nodejs22 \
  --run-upload \
  --region="${REGION}" \
  --allow-unauthenticated \
  --set-env-vars="APP_ENV=${APP_ENV},NEXT_PUBLIC_APP_ENV=${APP_ENV}" \
  --max=1 \
  --no-cpu-boost \
  --labels=managed-by=antigravity \
  --quiet

echo "==> Done! ${SERVICE_NAME} is live at: ${CUSTOM_URL}"
