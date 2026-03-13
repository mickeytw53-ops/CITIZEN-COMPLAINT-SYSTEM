# diagnostics.ps1
Write-Host "=== Backend Server Diagnostics ===" -ForegroundColor Yellow

Write-Host "`n1. Checking current directory..." -ForegroundColor Cyan
Write-Host "Directory: $(Get-Location)"

Write-Host "`n2. Checking backend files..." -ForegroundColor Cyan
if (Test-Path "server.js") {
    Write-Host "✓ server.js exists" -ForegroundColor Green
} else {
    Write-Host "✗ server.js missing" -ForegroundColor Red
}

if (Test-Path "package.json") {
    Write-Host "✓ package.json exists" -ForegroundColor Green
    $pkg = Get-Content package.json -Raw | ConvertFrom-Json
    Write-Host "  Scripts: $($pkg.scripts | ConvertTo-Json)"
} else {
    Write-Host "✗ package.json missing" -ForegroundColor Red
}

Write-Host "`n3. Checking port 5000..." -ForegroundColor Cyan
$portCheck = netstat -ano | findstr :5000
if ($portCheck) {
    Write-Host "✗ Port 5000 is in use:" -ForegroundColor Red
    Write-Host $portCheck
} else {
    Write-Host "✓ Port 5000 is free" -ForegroundColor Green
}

Write-Host "`n4. Testing server..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -TimeoutSec 2
    Write-Host "✓ Server is running" -ForegroundColor Green
    Write-Host "Response: $($response.Content)"
} catch {
    Write-Host "✗ Server is not running or not responding" -ForegroundColor Red
}

Write-Host "`n=== End Diagnostics ===" -ForegroundColor Yellow