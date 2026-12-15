$ErrorActionPreference = "Stop"

$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$WorkspaceParent = Split-Path -Parent $ProjectDir
$VenvPython = Join-Path $WorkspaceParent "_runtime_cache\.venv\Scripts\python.exe"
$BackendDir = Join-Path $ProjectDir "backend"
$FrontendDir = Join-Path $ProjectDir "frontend"

if (-not (Test-Path $VenvPython)) {
    Write-Error "Python virtual environment not found at $VenvPython"
}

Write-Host "Starting WheatSense Leaf Doctor AI Backend on http://127.0.0.1:8000 ..." -ForegroundColor Green
$BackendProc = Start-Process -FilePath $VenvPython `
    -ArgumentList "-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000" `
    -WorkingDirectory $BackendDir `
    -PassThru

try {
    Write-Host "Starting WheatSense Farmer UI on http://127.0.0.1:5173 ..." -ForegroundColor Yellow
    Set-Location $FrontendDir
    npm run dev
} finally {
    if ($BackendProc -and -not $BackendProc.HasExited) {
        Write-Host "Stopping WheatSense AI Backend..." -ForegroundColor Cyan
        Stop-Process -Id $BackendProc.Id -Force
    }
}
