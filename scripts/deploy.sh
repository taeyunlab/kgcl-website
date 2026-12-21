#!/usr/bin/env bash
set -euo pipefail

# KGCL 미니PC(Ubuntu Server) Docker Compose 배포 스크립트
# 실행 위치: kgcl-web 저장소 루트

BRANCH="${DEPLOY_BRANCH:-develop}"
HOST_PORT="${HOST_PORT:-3001}"
HEALTH_URL="http://127.0.0.1:${HOST_PORT}/"

echo "[1/5] 최신 코드 동기화 (branch: ${BRANCH})"
PREV_TAG="$(git rev-parse --short HEAD 2>/dev/null || echo 'local')"
git fetch origin "${BRANCH}"
git checkout "${BRANCH}"
git pull --ff-only origin "${BRANCH}"

NEW_TAG="$(git rev-parse --short HEAD)"
export IMAGE_TAG="${NEW_TAG}"
export HOST_PORT="${HOST_PORT}"

echo "[2/5] Docker 이미지 빌드 (kgcl-web:${IMAGE_TAG})"
docker compose build

echo "[3/5] 컨테이너 무중단/재시작 기동 (port: 127.0.0.1:${HOST_PORT} -> 3000)"
docker compose up -d --no-build

echo "[4/5] 헬스체크 대기 (${HEALTH_URL})"
OK=0
for i in $(seq 1 20); do
  if curl -fsS --max-time 3 "${HEALTH_URL}" >/dev/null 2>&1; then
    OK=1
    break
  fi
  sleep 2
done

if [ "${OK}" -eq 1 ]; then
  echo "[5/5] 배포 성공! 현재 이미지 태그: kgcl-web:${IMAGE_TAG}"
  docker compose ps
  exit 0
fi

echo "[ERROR] 헬스체크 실패 (${HEALTH_URL})"
echo "최근 컨테이너 로그:"
docker compose logs --tail=50 kgcl-web || true
echo ""
echo "=== 롤백 명령 안내 ==="
echo "  IMAGE_TAG=${PREV_TAG} HOST_PORT=${HOST_PORT} docker compose up -d --no-build"
exit 1

