#!/usr/bin/env bash
# Safe guided SSD signature wipe — never guesses disk or wipes mounted/root drives.
set -euo pipefail

lsblk -o NAME,SIZE,MODEL,TRAN,MOUNTPOINTS
echo ""
read -r -p "Target disk name ONLY (e.g. nvme1n1 or sdb): " DISK_NAME
TARGET="/dev/${DISK_NAME}"

[[ -b "$TARGET" ]] || { echo "Error: $TARGET not a block device."; exit 1; }
if lsblk -no MOUNTPOINTS "$TARGET" | grep -qE '^/'; then
  echo "ABORTING: $TARGET is currently mounted (e.g. /, /boot, /home)!"
  exit 1
fi

lsblk -o NAME,SIZE,MODEL,FSTYPE,MOUNTPOINTS "$TARGET"
read -r -p "Erase ALL partition signatures on $TARGET? Type WIPE: " CONFIRM
[[ "$CONFIRM" == "WIPE" ]] || { echo "Cancelled cleanly."; exit 0; }

sudo wipefs --all "${TARGET}"* || true
sudo wipefs --all "$TARGET"
echo "Done: $TARGET cleared for fresh Windows install."
