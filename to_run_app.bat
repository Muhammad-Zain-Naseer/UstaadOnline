@echo off

:: Function to check if node_modules exists and run npm install if it doesn't
call :check_and_install "backend"
call :check_and_install "frontend"

:: Start Node.js server in a new terminal
start cmd /k "cd backend && nodemon server.js"

:: Start frontend development in a new terminal
start cmd /k "cd frontend && npm run dev"

:: End of script
goto :eof

:: Function to check node_modules and install if needed
:check_and_install
set folder=%1
if not exist "%folder%\node_modules" (
    echo node_modules not found in %folder%. Running npm install...
    cd %folder%
    npm install
    cd ..
    echo npm install complete in %folder%.
) else (
    echo node_modules found in %folder%. Skipping npm install.
)
goto :eof
