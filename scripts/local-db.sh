#!/usr/bin/env bash
# Local MySQL (MariaDB) for development in this VM.
#
#   scripts/local-db.sh start     download the server if needed, init, start
#   scripts/local-db.sh stop      stop the server
#   scripts/local-db.sh status    show if it is running
#
# The data lives in .localdb/data (git-ignored). The server binaries live in
# /tmp, so this script downloads them again after a restart of the VM.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VERSION="11.4.4"
URL="https://archive.mariadb.org/mariadb-${VERSION}/bintar-linux-systemd-x86_64/mariadb-${VERSION}-linux-systemd-x86_64.tar.gz"
BASE="/tmp/mdb"
DATA="$ROOT/.localdb/data"
SOCKET="/tmp/axi-mysql.sock"
PORT=3306

install_server() {
  if [ -x "$BASE/bin/mariadbd" ]; then return; fi
  echo "Downloading MariaDB ${VERSION} ..."
  mkdir -p "$BASE"
  curl -sL "$URL" -o /tmp/mdb.tar.gz
  tar -xzf /tmp/mdb.tar.gz -C "$BASE" --strip-components=1
  rm -f /tmp/mdb.tar.gz
}

init_data() {
  if [ -d "$DATA/mysql" ]; then return; fi
  mkdir -p "$DATA"
  "$BASE/scripts/mariadb-install-db" --no-defaults --basedir="$BASE" --datadir="$DATA" \
    --auth-root-authentication-method=normal >/dev/null
}

server_pid() {
  lsof -ti "tcp:$PORT" 2>/dev/null | head -1 || true
}

start() {
  install_server
  init_data
  if [ -n "$(server_pid)" ]; then echo "MySQL already runs on port $PORT."; return; fi
  nohup "$BASE/bin/mariadbd" --no-defaults --basedir="$BASE" --datadir="$DATA" \
    --port="$PORT" --bind-address=127.0.0.1 --socket="$SOCKET" \
    --skip-name-resolve >/tmp/mariadbd.log 2>&1 &
  for _ in $(seq 1 20); do
    sleep 1
    if "$BASE/bin/mariadb-admin" --no-defaults -uroot --socket="$SOCKET" ping >/dev/null 2>&1; then
      "$BASE/bin/mariadb" --no-defaults -uroot --socket="$SOCKET" -e "
        CREATE DATABASE IF NOT EXISTS axi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
        CREATE USER IF NOT EXISTS 'axi'@'127.0.0.1' IDENTIFIED BY 'axi_local_pw_2026';
        GRANT ALL PRIVILEGES ON axi.* TO 'axi'@'127.0.0.1';
        FLUSH PRIVILEGES;"
      echo "MySQL is ready on 127.0.0.1:$PORT (database axi, user axi)."
      echo "Next: npm run db:migrate-local"
      return
    fi
  done
  echo "MySQL did not start. Read /tmp/mariadbd.log" >&2
  exit 1
}

case "${1:-start}" in
  start) start ;;
  stop)
    pid="$(server_pid)"
    if [ -n "$pid" ]; then kill "$pid"; echo "Stopped MySQL (pid $pid)."; else echo "MySQL is not running."; fi
    ;;
  status)
    if [ -n "$(server_pid)" ]; then echo "MySQL runs on port $PORT."; else echo "MySQL is not running."; fi
    ;;
  *) echo "Use: $0 start|stop|status" >&2; exit 2 ;;
esac
