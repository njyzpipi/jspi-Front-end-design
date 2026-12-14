$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$orbitUrl = 'http://127.0.0.1:4173/'

function Test-OrbitServer {
  try {
    $response = Invoke-WebRequest -UseBasicParsing -Uri $orbitUrl -TimeoutSec 2
    return ($response.StatusCode -ge 200 -and $response.StatusCode -lt 500)
  } catch {
    return $false
  }
}

if (-not (Test-OrbitServer)) {
  Write-Host '正在启动 ORBIT 开发服务器...'
  Start-Process -FilePath 'npm.cmd' `
    -ArgumentList 'run', 'dev' `
    -WorkingDirectory $root `
    -WindowStyle Minimized

  for ($i = 0; $i -lt 60; $i++) {
    Start-Sleep -Milliseconds 500
    if (Test-OrbitServer) { break }
  }
}

if (-not (Test-OrbitServer)) {
  Write-Host ''
  Write-Host 'ORBIT 开发服务器没有启动成功。'
  Write-Host '请在项目目录运行 "npm run dev" 查看具体报错。'
  Start-Sleep -Seconds 5
  exit 1
}

Start-Process $orbitUrl
exit 0
