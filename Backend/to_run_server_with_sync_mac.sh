#!/bin/bash

BACKUP_FILE="ustaadonline_backup.dump"

# Check if the backup file exists
if [ ! -f "$BACKUP_FILE" ]; then
    echo "Backup file not found: $BACKUP_FILE. Skipping restore."
    echo "Starting the server..."
    node server.js
    read -p "Press any key to exit..." -n 1 -s
    exit 0
fi

# If the backup file exists, run pg_restore command
echo "Running pg_restore for ustaadonline with --clean and --if-exists..."
pg_restore -U postgres -d ustaadonline --clean --if-exists -v "$BACKUP_FILE"

if [ $? -ne 0 ]; then
    echo "Error during pg_restore."
    read -p "Press any key to exit..." -n 1 -s
    exit 1
fi

# After restore, start the server
echo "Starting the server..."
node server.js
read -p "Press any key to exit..." -n 1 -s
exit 0
