Write-Host "=== Testing API Endpoints ===" -ForegroundColor Yellow

# Test 1: Health check
Write-Host "`n1. Testing health check..." -ForegroundColor Cyan
try {
    $health = Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method Get
    Write-Host "   ✅ Health: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Health check failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Register user
Write-Host "`n2. Testing registration..." -ForegroundColor Cyan
$registerData = @{
    name = "Test User"
    email = "test@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
                                          -Method Post `
                                          -ContentType "application/json" `
                                          -Body $registerData
    Write-Host "   ✅ Registration: $($registerResponse.message)" -ForegroundColor Green
    Write-Host "   User: $($registerResponse.user.name)" -ForegroundColor Gray
} catch {
    Write-Host "   ❌ Registration failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Login
Write-Host "`n3. Testing login..." -ForegroundColor Cyan
$loginData = @{
    email = "test@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
                                       -Method Post `
                                       -ContentType "application/json" `
                                       -Body $loginData
    Write-Host "   ✅ Login: $($loginResponse.message)" -ForegroundColor Green
    Write-Host "   Token received: $($loginResponse.token.Substring(0, 20))..." -ForegroundColor Gray
} catch {
    Write-Host "   ❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Get complaints
Write-Host "`n4. Testing complaints API..." -ForegroundColor Cyan
try {
    $complaintsResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/complaints" -Method Get
    Write-Host "   ✅ Complaints: $($complaintsResponse.complaints.Count) found" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Complaints API failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Get categories
Write-Host "`n5. Testing categories API..." -ForegroundColor Cyan
try {
    $categoriesResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/categories" -Method Get
    Write-Host "   ✅ Categories: $($categoriesResponse.categories.Count) found" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Categories API failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Tests Complete ===" -ForegroundColor Yellow
