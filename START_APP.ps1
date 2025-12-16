# ============================================
# CovoiturAmis - Application Launcher (PowerShell)
# Lance le Backend et Frontend automatiquement
# ============================================

$ErrorActionPreference = "Stop"

# Se placer dans le dossier du script
$scriptPath = Split-Path -Parent $PSCommandPath
Set-Location $scriptPath

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  CovoiturAmis - Lancement de l'App" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "OK Répertoire : $((Get-Location).Path)" -ForegroundColor Green
Write-Host ""

function Require-Command {
    param(
        [Parameter(Mandatory)][string]$CommandName,
        [Parameter(Mandatory)][string]$FriendlyName
    )

    if (-not (Get-Command $CommandName -ErrorAction SilentlyContinue)) {
        Write-Host "ERREUR: $FriendlyName introuvable (commande '$CommandName')." -ForegroundColor Red
        Write-Host "Vérifie l'installation et le PATH." -ForegroundColor Yellow
        Read-Host "Appuyez sur Entrée pour quitter"
        exit 1
    }
}

# Vérifs outils
Require-Command -CommandName "python" -FriendlyName "Python"
Require-Command -CommandName "node"   -FriendlyName "Node.js"
Require-Command -CommandName "npm"    -FriendlyName "npm"

# Affiche versions
Write-Host "OK Python : $(python --version 2>&1)" -ForegroundColor Green
Write-Host "OK Node   : $(node --version 2>&1)" -ForegroundColor Green
Write-Host ""

# Dépendances React
Write-Host "Installation des dépendances React..." -ForegroundColor Cyan
if (-not (Test-Path -LiteralPath "node_modules")) {
    Write-Host "npm install (node_modules absent)..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERREUR: npm install a échoué." -ForegroundColor Red
        Read-Host "Appuyez sur Entrée pour quitter"
        exit 1
    }
} else {
    Write-Host "OK node_modules trouvé" -ForegroundColor Green
}

Write-Host ""
Write-Host "Démarrage de l'application..." -ForegroundColor Cyan
Write-Host " - Backend  : Python (http://localhost:5000)" -ForegroundColor Blue
Write-Host " - Frontend : React  (http://localhost:3000)" -ForegroundColor Red
Write-Host ""

# Commandes à lancer dans deux consoles séparées
$cwd = (Get-Location).Path

# Backend
Write-Host "Lancement du Backend..." -ForegroundColor Blue
Start-Process -FilePath "powershell.exe" -ArgumentList @(
    "-NoExit",
    "-ExecutionPolicy", "Bypass",
    "-Command", "cd `"$cwd`"; python main.py"
) -WindowStyle Normal

Start-Sleep -Seconds 3

# Frontend
Write-Host "Lancement du Frontend..." -ForegroundColor Blue
Start-Process -FilePath "powershell.exe" -ArgumentList @(
    "-NoExit",
    "-ExecutionPolicy", "Bypass",
    "-Command", "cd `"$cwd`"; npm start"
) -WindowStyle Normal

Write-Host ""
Write-Host "OK Application lancée !" -ForegroundColor Green
Write-Host "UI : http://localhost:3000" -ForegroundColor Cyan
Write-Host "API: http://localhost:5000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Garde les deux fenêtres ouvertes. Ctrl+C pour stopper chaque service." -ForegroundColor Yellow
