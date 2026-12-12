#requires -Version 5.1
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
Set-Location -LiteralPath $root
$compose = Join-Path $root 'docker-compose.demo.yml'
$envFile = Join-Path $root '.env.demo'
$dump = Join-Path $root 'database\human_firewall_demo.sql'
$configFile = Join-Path $root 'data\hf-content-db.json'
$keyFile = Join-Path $root 'data\hf-content-mysql-public-key.pem'
if (-not (Test-Path -LiteralPath $dump)) { throw 'Missing database/human_firewall_demo.sql' }
foreach($cmd in @('node','npm','docker')) { if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { throw ('Missing program: ' + $cmd) } }
if (-not (Test-Path -LiteralPath $envFile)) {
    $bytes = New-Object byte[] 24
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $secret = [BitConverter]::ToString($bytes).Replace('-','').ToLowerInvariant()
    [IO.File]::WriteAllText($envFile, "HF_DEMO_MYSQL_ROOT_PASSWORD=$secret`n", (New-Object Text.UTF8Encoding($false)))
    Write-Host '[HF-DOCTOR] Generated local-only MySQL root password.'
}
Write-Host '[HF-DOCTOR] Starting MySQL demo container...'
& docker compose --env-file $envFile -f $compose up -d
if ($LASTEXITCODE -ne 0) { throw 'Docker compose failed. Port 3308 might already be in use.' }
$ready = $false
for($i=0; $i -lt 45; $i++) {
    $state = (& docker compose --env-file $envFile -f $compose ps --format json 2>$null | Out-String)
    if ($state -match 'healthy') { $ready = $true; break }
    Start-Sleep -Seconds 3
}
if(-not $ready) { throw 'MySQL is not healthy. Run docker compose -f docker-compose.demo.yml logs mysql' }
# The SQL dump is imported automatically by Docker on first creation of the data volume.
Write-Host '[HF-DOCTOR] MySQL healthy. Checking restored demo content...'
$sqlCheck = 'SELECT COUNT(*) AS total FROM hf_content;'
$sqlCheck | & docker compose --env-file $envFile -f $compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -u root human_firewall_db'
if ($LASTEXITCODE -ne 0) { throw 'Database import check failed. For existing volumes, initialization does not re-run automatically.' }
New-Item -ItemType Directory -Path (Join-Path $root 'data') -Force | Out-Null
if (-not (Test-Path -LiteralPath $configFile)) {
    $bytes = New-Object byte[] 24
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $pw = [BitConverter]::ToString($bytes).Replace('-','').ToLowerInvariant()
    $sql = "CREATE USER IF NOT EXISTS 'hf_content'@'%' IDENTIFIED BY '$pw'; ALTER USER 'hf_content'@'%' IDENTIFIED BY '$pw'; GRANT SELECT, INSERT, UPDATE ON human_firewall_db.hf_content TO 'hf_content'@'%';"
    $sql | & docker compose --env-file $envFile -f $compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -u root human_firewall_db'
    if ($LASTEXITCODE -ne 0) { throw 'Creating restricted content user failed.' }
    $json = @{user='hf_content';password=$pw} | ConvertTo-Json -Compress
    [IO.File]::WriteAllText($configFile, $json, (New-Object Text.UTF8Encoding($false)))
}
& docker compose --env-file $envFile -f $compose cp mysql:/var/lib/mysql/public_key.pem $keyFile
if ($LASTEXITCODE -ne 0) { throw 'Could not copy the MySQL public key.' }
Write-Host '[HF-DOCTOR] Installing Node dependencies...'
& npm ci
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed.' }
Write-Host '[HF-DOCTOR] Setup finished. Start server and Vite in TWO PowerShell windows:' -ForegroundColor Green
Write-Host '  Window 1: node server/index.cjs'
Write-Host '  Window 2: npm run dev -- --host 127.0.0.1 --port 5180'
Write-Host '  Browser:  http://localhost:5180'
Write-Host '[HF-DOCTOR] No real MySQL passwords were committed to Git.'