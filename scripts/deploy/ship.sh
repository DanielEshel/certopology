#!/usr/bin/env bash
set -euo pipefail

# Simultaneously commits/pushes to GitHub and deploys to Google Cloud Run (dev or prod).
# Non-interactive (zero prompts) — designed to be run directly or via Antigravity on mobile.
# Usage: scripts/deploy/ship.sh <dev|prod> [commit message]

TARGET="${1:-}"
shift || true
COMMIT_MSG="${*:-}"

case "${TARGET}" in
  dev|prod) ;;
  *)
    echo "Usage: $0 <dev|prod> [commit message]" >&2
    exit 1
    ;;
esac

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "${REPO_ROOT}"

BRANCH="$(git rev-parse --abbrev-ref HEAD)"

# 1. Stage and commit any local changes before building/pruning
if [ -n "$(git status --porcelain)" ]; then
  if [ -z "${COMMIT_MSG}" ]; then
    COMMIT_MSG="chore: ship to ${TARGET} ($(date -u '+%Y-%m-%d %H:%M UTC'))"
  fi
  echo "==> Committing local changes on '${BRANCH}': ${COMMIT_MSG}"
  git add -A
  git commit -m "${COMMIT_MSG}"
else
  echo "==> Working tree clean on '${BRANCH}'; pushing any unpushed commits."
fi

# 2. Push to GitHub and deploy to Google Cloud Run simultaneously
echo "==> Pushing '${BRANCH}' to GitHub and deploying to Cloud Run (${TARGET}) in parallel..."
git push origin "${BRANCH}" &
GIT_PID=$!

bash "${REPO_ROOT}/scripts/deploy/deploy.sh" "${TARGET}" &
DEPLOY_PID=$!

STATUS=0
wait "${GIT_PID}" || { echo "ERROR: git push failed." >&2; STATUS=1; }
wait "${DEPLOY_PID}" || { echo "ERROR: Cloud Run deploy (${TARGET}) failed." >&2; STATUS=1; }

exit "${STATUS}"
