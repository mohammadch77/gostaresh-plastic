#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/var/backups/gostaresh-plastic"
mkdir -p "$BACKUP_DIR"

if [ -f /opt/gostaresh-plastic/.env ]; then
  set -a
  # shellcheck disable=SC1091
  source /opt/gostaresh-plastic/.env
  set +a
fi

STAMP=$(date +"%Y-%m-%d_%H-%M")
FILE="$BACKUP_DIR/gostaresh_plastic_${STAMP}.sql.gz"

pg_dump "$DATABASE_URL" | gzip > "$FILE"

# Keep only last 7 daily backups to preserve disk space
find "$BACKUP_DIR" -type f -name "*.sql.gz" -mtime +7 -delete
echo "Backup saved: $FILE"
