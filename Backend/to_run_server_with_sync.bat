@echo off
set BACKUP_FILE=ustaadonline_backup.dump

:: Check if the backup file exists
if not exist "%BACKUP_FILE%" (
    echo Backup file not found: %BACKUP_FILE%. Skipping restore.
    echo Starting the server...
    start cmd /k "node server.js"
    pause
    exit /b 0
)

:: If the backup file exists, run pg_restore command
echo Running pg_restore for ustaadonline with --clean and --if-exists...
pg_restore -U postgres -d ustaadonline --clean --if-exists -v "%BACKUP_FILE%"
if %errorlevel% neq 0 (
    echo Error during pg_restore.
    pause
    exit /b 1
)

:: After restore, start the server
echo Starting the server...
start cmd /k "node server.js"
pause
exit /b 0
