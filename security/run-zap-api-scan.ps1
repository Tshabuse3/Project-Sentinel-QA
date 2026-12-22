# Runs the authenticated ZAP API active scan against the LOCAL Juice Shop only.
# Creates two throw-away test users, fills them into a temporary copy of zap-api-plan.yaml
# (security/.runtime/, git-ignored), runs ZAP in Docker, then deletes the temporary copy.
# Usage (from the project folder):  powershell -ExecutionPolicy Bypass -File security\run-zap-api-scan.ps1
param([string]$Base = "http://localhost:3000")

$root = Split-Path $PSScriptRoot -Parent
$pw = "ZapTest" + (Get-Random -Maximum 99999)

function New-TestUser {
  $e = "zap$(Get-Random)@juice.local"
  $body = @{ email = $e; password = $pw; passwordRepeat = $pw; securityQuestion = @{ id = 1 }; securityAnswer = "test" } | ConvertTo-Json
  Invoke-RestMethod -Method Post "$Base/api/Users" -ContentType application/json -Body $body | Out-Null
  $auth = (Invoke-RestMethod -Method Post "$Base/rest/user/login" -ContentType application/json -Body (@{ email = $e; password = $pw } | ConvertTo-Json)).authentication
  return @{ email = $e; token = $auth.token; bid = "$($auth.bid)" }
}

$a = New-TestUser
$b = New-TestUser
$itemBody = @{ ProductId = 1; BasketId = [int]$a.bid; quantity = 1 } | ConvertTo-Json
$item = "$((Invoke-RestMethod -Method Post "$Base/api/BasketItems" -Headers @{ Authorization = "Bearer $($a.token)" } -ContentType application/json -Body $itemBody).data.id)"
if (-not $a.token -or -not $b.bid -or -not $item) { Write-Error "Could not prepare test users - is Juice Shop running on $Base ?"; exit 1 }
Write-Host "Test data ready: basket A=$($a.bid), basket B=$($b.bid), item=$item"

$plan = Get-Content "$PSScriptRoot\zap-api-plan.yaml" -Raw
$values = @{
  'ZAP_AUTH_TOKEN' = $a.token; 'ZAP_EMAIL' = $a.email; 'ZAP_EMAIL_B' = $b.email; 'ZAP_PW' = $pw
  'ZAP_BID' = $a.bid; 'ZAP_BID_B' = $b.bid; 'ZAP_ITEM' = $item
}
foreach ($k in $values.Keys) { $plan = $plan.Replace('${' + $k + '}', $values[$k]) }

$runtime = Join-Path $PSScriptRoot ".runtime"
New-Item -ItemType Directory -Force $runtime | Out-Null
[IO.File]::WriteAllText((Join-Path $runtime "zap-api-plan.runtime.yaml"), $plan)

try {
  docker run --rm -v "${root}:/zap/wrk:rw" -t ghcr.io/zaproxy/zaproxy:stable zap.sh -cmd -autorun /zap/wrk/security/.runtime/zap-api-plan.runtime.yaml
}
finally {
  Remove-Item -Recurse -Force $runtime
  Write-Host "Temporary plan with test credentials deleted."
}
