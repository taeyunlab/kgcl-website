#!/usr/bin/env bash
set -euo pipefail

# DB 복구
#   확인만:   ./scripts/restore-db.sh --check <백업파일>   (임시 DB에 되살려 건수만 보고 지움)
#   실제 복구: ./scripts/restore-db.sh <백업파일>          (지금 DB를 백업 내용으로 바꿈)

cd "$(dirname "$0")/.."

CHECK=0
if [ "${1:-}" = "--check" ]; then CHECK=1; shift; fi
FILE="${1:-}"
if [ ! -f "$FILE" ]; then
  echo "사용법: $0 [--check] <백업파일의 전체 경로>" >&2
  exit 1
fi

counts() {
  docker exec kgcl-db psql -U kgcl -d "$1" -At -F ': ' -c "
    SELECT '회원', count(*) FROM members UNION ALL
    SELECT '문의와 답변', count(*) FROM inquiries UNION ALL
    SELECT '공지', count(*) FROM notices UNION ALL
    SELECT '방문 상세', count(*) FROM visits UNION ALL
    SELECT '방문 일수', count(*) FROM visit_daily"
}

if [ "$CHECK" -eq 1 ]; then
  TMP_DB=kgcl_restore_check
  trap 'docker exec kgcl-db dropdb -U kgcl --if-exists "$TMP_DB"' EXIT
  docker exec kgcl-db dropdb -U kgcl --if-exists "$TMP_DB"
  docker exec kgcl-db createdb -U kgcl "$TMP_DB"
  docker exec -i kgcl-db pg_restore -U kgcl -d "$TMP_DB" --single-transaction < "$FILE"
  echo "== 백업 파일"; counts "$TMP_DB"
  echo "== 지금 DB";   counts kgcl
  exit 0
fi

echo "지금 DB:"; counts kgcl
echo "위 내용을 $FILE 의 내용으로 바꿉니다. 백업 이후에 쓴 글은 사라집니다."
read -r -p "계속하려면 '복구'라고 입력하세요: " ANSWER
[ "$ANSWER" = "복구" ] || { echo "취소했습니다."; exit 1; }

# 되돌릴 수 있도록 지금 상태를 먼저 백업합니다.
BACKUP_REMOTE="" ./scripts/backup-db.sh

# 실패하면 전체가 취소되어 기존 DB가 그대로 남고, 사이트는 어느 경우든 다시 켭니다.
trap 'docker start kgcl-web >/dev/null' EXIT
docker stop kgcl-web >/dev/null
docker exec -i kgcl-db pg_restore -U kgcl -d kgcl --clean --if-exists --single-transaction < "$FILE"
echo "복구 완료:"; counts kgcl
