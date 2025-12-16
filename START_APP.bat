@echo off
REM ============================================
REM CovoiturAmis - Application Launcher
REM Lance le Backend et Frontend automatiquement
REM ============================================

echo.
echo ╔═══════════════════════════════════════════╗
echo ║  🚀 CovoiturAmis - Lancement de l'App     ║
echo ╚═══════════════════════════════════════════╝
echo.

REM Get the current directory
cd /d "%~dp0"

echo ✓ Répertoire: %CD%
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERREUR: Python n'est pas installé ou non trouvé dans PATH
    echo    Installez Python ou ajoutez-le à votre PATH
    pause
    exit /b 1
)
echo ✓ Python détecté

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERREUR: Node.js n'est pas installé ou non trouvé dans PATH
    echo    Installez Node.js depuis https://nodejs.org
    pause
    exit /b 1
)
echo ✓ Node.js détecté

echo.
echo ════════════════════════════════════════════
echo 📦 Installation des dépendances React...
echo ════════════════════════════════════════════
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo 📥 Installation des packages npm...
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ Erreur lors de l'installation npm
        pause
        exit /b 1
    )
) else (
    echo ✓ node_modules trouvé
)

echo.
echo ════════════════════════════════════════════
echo 🎯 Démarrage de l'application...
echo ════════════════════════════════════════════
echo.
echo 🔵 Terminal 1: Backend Python (Port 5000)
echo 🔴 Terminal 2: Frontend React (Port 3000)
echo.
echo Attendez 5-10 secondes pour l'initialisation...
echo.

REM Start Backend (Terminal 1)
echo Lancement du Backend...
start "CovoiturAmis - Backend (Python)" cmd /k "cd /d "%CD%" && python main.py"

timeout /t 3 /nobreak

REM Start Frontend (Terminal 2)
echo Lancement du Frontend...
start "CovoiturAmis - Frontend (React)" cmd /k "cd /d "%CD%" && npm start"

echo.
echo ✅ Application lancée!
echo.
echo 📍 Accédez à: http://localhost:3000
echo.
echo Fenêtres ouvertes:
echo   • Backend: http://localhost:5000 (API)
echo   • Frontend: http://localhost:3000 (UI)
echo.
echo 💡 Les deux terminaux doivent rester ouverts
echo 💡 Ctrl+C pour arrêter chaque service
echo.
timeout /t 2 /nobreak

