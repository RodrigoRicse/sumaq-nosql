#!/usr/bin/env bash
set -euo pipefail

KEYFILE="/etc/mongo-keyfile/keyfile"

if [[ ! -s "${KEYFILE}" ]]; then
  umask 077
  openssl rand -base64 756 > "${KEYFILE}"
fi

chown 999:999 "${KEYFILE}"
chmod 400 "${KEYFILE}"
