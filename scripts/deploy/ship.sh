#!/usr/bin/env bash
set -euo pipefail

# Simultaneously commits/pushes to GitHub and deploys to Google Cloud Run (dev or prod).
# Branch mapping:
#   dev  -> GitHub 'dev' branch  + Cloud Run 'certopology-dev'
#   prod -> GitHub 'main' branch + Cloud Run 'certopology'
# Non-interactive (zero prompts) — designed to be run directly or via Antigravity on mobile.
# Usage: scripts/deploy/ship.sh <dev|prod> [commit message]

TARGET="${1:-}"
shift || true
COMMIT_MSG="${*:-}"

case "${TARGET}" in
  dev)  TARGET_BRANCH="dev" ;;
  prod) TARGET_BRANCH="main" ;;
  *)
    echo "Usage: $0 <dev|prod> [commit message]" >&2
    exit 1
    ;;
esac

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "${REPO_ROOT}"

SOURCE_BRANCH="$(git rev-parse --abbrev-ref HEAD)"

if [ "${TARGET}" = "dev" ]; then
  # Ensure we are on the 'dev' branch (never push dev builds to 'main')
  if [ "${SOURCE_BRANCH}" != "dev" ]; then
    if git show-ref --verify --quiet refs/heads/dev; then
      echo "==> Switching from '${SOURCE_BRANCH}' to 'dev'..."
      git checkout dev
    elif git show-ref --verify --quiet refs/remotes/origin/dev; then
      echo "==> Creating local 'dev' tracking 'origin/dev'..."
      git checkout -b dev origin/dev
    else
      echo "==> Creating 'dev' branch from '${SOURCE_BRANCH}'..."
      git checkout -b dev
    fi
  fi

  # 1. Stage and commit any local changes on 'dev' before building/pruning
  if [ -n "$(git status --porcelain)" ]; then
    if [ -z "${COMMIT_MSG}" ]; then
      COMMIT_MSG="chore: ship to dev ($(date -u '+%Y-%m-%d %H:%M UTC'))"
    fi
    echo "==> Committing local changes on 'dev': ${COMMIT_MSG}"
    git add -A
    git commit -m "${COMMIT_MSG}"
  else
    echo "==> Working tree clean on 'dev'; pushing any unpushed commits."
  fi

  # 2. Push 'dev' to GitHub and deploy to Cloud Run (dev) in parallel
  echo "==> Pushing 'dev' to GitHub and deploying to Cloud Run (dev) in parallel..."
  git push -u origin dev &
  GIT_PID=$!

  bash "${REPO_ROOT}/scripts/deploy/deploy.sh" dev &
  DEPLOY_PID=$!

  STATUS=0
  wait "${GIT_PID}" || { echo "ERROR: git push origin dev failed." >&2; STATUS=1; }
  wait "${DEPLOY_PID}" || { echo "ERROR: Cloud Run deploy (dev) failed." >&2; STATUS=1; }
  exit "${STATUS}"
fi

# TARGET == prod
# 1. Commit any uncommitted local changes on the current branch first
if [ -n "$(git status --porcelain)" ]; then
  if [ -z "${COMMIT_MSG}" ]; then
    COMMIT_MSG="chore: ship to prod ($(date -u '+%Y-%m-%d %H:%M UTC'))"
  fi
  echo "==> Committing local changes on '${SOURCE_BRANCH}': ${COMMIT_MSG}"
  git add -A
  git commit -m "${COMMIT_MSG}"
fi

# 2. Promote current branch (typically 'dev') into 'main'
if [ "${SOURCE_BRANCH}" != "main" ]; then
  echo "==> Promoting '${SOURCE_BRANCH}' into 'main'..."
  git checkout main
  git merge --no-edit "${SOURCE_BRANCH}"
fi

# 3. Push 'main' (and 'dev' if promoting from 'dev') to GitHub and deploy to Cloud Run (prod) in parallel
if [ "${SOURCE_BRANCH}" = "dev" ]; then
  echo "==> Pushing 'main' and 'dev' to GitHub and deploying to Cloud Run (prod) in parallel..."
  git push origin main dev &
  GIT_PID=$!
else
  echo "==> Pushing 'main' to GitHub and deploying to Cloud Run (prod) in parallel..."
  git push origin main &
  GIT_PID=$!
fi

bash "${REPO_ROOT}/scripts/deploy/deploy.sh" prod &
DEPLOY_PID=$!

STATUS=0
wait "${GIT_PID}" || { echo "ERROR: git push failed." >&2; STATUS=1; }
wait "${DEPLOY_PID}" || { echo "ERROR: Cloud Run deploy (prod) failed." >&2; STATUS=1; }

# Return to 'dev' if we started there so future work stays off 'main'
if [ "${SOURCE_BRANCH}" = "dev" ]; then
  git checkout dev
fi

exit "${STATUS}"
