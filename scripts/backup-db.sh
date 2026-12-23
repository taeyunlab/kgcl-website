#!/usr/bin/env bash
set -euo pipefail

# DB 백업: 압축 파일을 만들고, BACKUP_REMOTE가 있으면 R2에도 암호화해서 올립니다.
# 매일 실행하는 방법은 docs/DEPLOYMENT.md 참고

cd "$(dirname "$0")/.."
umask 077

env_value() { sed -n "s/^$1=//p" .env 2>/dev/null | tail -n 1 | tr -d '\r'; }

BACKUP_DIR="${BACKUP_DIR:-$HOME/backups/kgcl}"
BACKUP_REMOTE="${BACKUP_REMOTE-$(env_value BACKUP_REMOTE)}"
KEEP_DAYS=14

mkdir -p "$BACKUP_DIR"
FILE="$BACKUP_DIR/kgcl-$(date +%Y%m%d-%H%M%S).dump"
trap 'rm -f "$FILE.tmp"' EXIT
trap 'echo "[$(date "+%F %T")] [ERROR] 백업 실패" >&2' ERR

docker exec kgcl-db pg_dump -U kgcl -Fc kgcl > "$FILE.tmp"
# 끝까지 읽히는 파일인지 확인한 뒤에만 정식 이름을 붙입니다.
docker exec -i kgcl-db pg_restore -f /dev/null < "$FILE.tmp"
mv "$FILE.tmp" "$FILE"
echo "[$(date "+%F %T")] 백업 완료: $FILE ($(du -h "$FILE" | cut -f1))"

# 새 백업에 성공했을 때만 여기까지 오므로, 실패가 이어져도 옛 백업은 남습니다.
find "$BACKUP_DIR" -maxdepth 1 -name 'kgcl-*.dump' -mtime +"$KEEP_DAYS" -delete

if [ -z "$BACKUP_REMOTE" ]; then
  echo "[경고] BACKUP_REMOTE가 없어 이 서버에만 저장했습니다."
  exit 0
fi

# 개인정보가 들어 있으므로 암호화(crypt) 저장소가 아니면 올리지 않습니다.
if ! rclone listremotes --long | grep -Eq "^${BACKUP_REMOTE%%:*}:[[:space:]]+crypt([[:space:]]|$)"; then
  echo "[ERROR] BACKUP_REMOTE(${BACKUP_REMOTE})가 rclone crypt 저장소가 아니어서 올리지 않았습니다." >&2
  exit 1
fi
rclone copy "$FILE" "$BACKUP_REMOTE"
rclone delete "$BACKUP_REMOTE" --include 'kgcl-*.dump' --min-age "${KEEP_DAYS}d"
echo "[$(date "+%F %T")] 외부 저장소 업로드 완료"
