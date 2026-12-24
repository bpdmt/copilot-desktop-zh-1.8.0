#Requires -Version 5.1
<#
  把汉化词典（zh-CN.js）原生植入 github.exe
  用法（Windows PowerShell 5.1 / PowerShell 7 均可）：
        powershell -ExecutionPolicy Bypass -File ".\原生植入-重打.ps1"
        可选参数：-InstallDir "D:\GitHub Copilot"（默认自动查找安装目录）
  说明：按 github.exe 1.8.0 的资源表布局定位；应用升级后若资源表区间变化需先复核 _work\probe_table.js。
#>
param(
    [string]$InstallDir = ''
)
$ErrorActionPreference = 'Stop'

function Find-CopilotInstallDir {
    param([string]$Hint)
    $candidates = New-Object System.Collections.ArrayList
    $add = {
        param([string]$d)
        if ($d) {
            $d = $d.Trim().Trim('"')
            if ($d -and -not $candidates.Contains($d)) { [void]$candidates.Add($d) }
        }
    }
    & $add $Hint
    # 1) 正在运行的 Copilot 进程
    Get-Process -Name github -ErrorAction SilentlyContinue | ForEach-Object {
        if ($_.Path) { & $add (Split-Path -Parent $_.Path) }
    }
    # 2) 脚本旁的 config.json
    $cfg = Join-Path $PSScriptRoot 'config.json'
    if (Test-Path -LiteralPath $cfg) {
        try {
            $j = Get-Content -LiteralPath $cfg -Raw -Encoding UTF8 | ConvertFrom-Json
            if ($j.appPath) { & $add (Split-Path -Parent $j.appPath) }
        } catch { }
    }
    # 3) 桌面 / 开始菜单快捷方式
    $sh = New-Object -ComObject WScript.Shell
    $lnks = @(
        (Join-Path $env:USERPROFILE 'Desktop\GitHub Copilot.lnk'),
        (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\GitHub Copilot.lnk'),
        (Join-Path $env:ProgramData 'Microsoft\Windows\Start Menu\Programs\GitHub Copilot.lnk')
    )
    foreach ($lnk in $lnks) {
        if (Test-Path -LiteralPath $lnk) {
            try {
                $t = $sh.CreateShortcut($lnk).TargetPath
                if ($t) { & $add (Split-Path -Parent $t) }
            } catch { }
        }
    }
    # 4) 注册表卸载项
    $regRoots = @(
        'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'
    )
    foreach ($r in $regRoots) {
        try {
            Get-ItemProperty -Path $r -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -like '*GitHub Copilot*' } | ForEach-Object {
                if ($_.InstallLocation) { & $add $_.InstallLocation }
                if ($_.DisplayIcon) { & $add (Split-Path -Parent ($_.DisplayIcon -replace ',\s*\d+$', '')) }
            }
        } catch { }
    }
    # 5) 常见安装位置
    $common = @(
        'D:\GitHub Copilot',
        (Join-Path $env:LOCALAPPDATA 'GitHub Copilot'),
        (Join-Path $env:LOCALAPPDATA 'Programs\GitHub Copilot'),
        (Join-Path $env:LOCALAPPDATA 'Programs\github-copilot'),
        (Join-Path $env:ProgramFiles 'GitHub Copilot')
    )
    if (${env:ProgramFiles(x86)}) { $common += (Join-Path ${env:ProgramFiles(x86)} 'GitHub Copilot') }
    foreach ($d in $common) { & $add $d }
    foreach ($d in $candidates) {
        if (Test-Path -LiteralPath (Join-Path $d 'github.exe')) { return $d }
    }
    return $null
}

$root = $PSScriptRoot
if (-not $InstallDir) { $InstallDir = Find-CopilotInstallDir } else { $InstallDir = Find-CopilotInstallDir $InstallDir }
if (-not $InstallDir) {
    throw "找不到 GitHub Copilot 安装目录（github.exe）。可用 -InstallDir 手动指定，例如：powershell -ExecutionPolicy Bypass -File `"$PSCommandPath`" -InstallDir 'D:\GitHub Copilot'"
}
$exe = Join-Path $InstallDir 'github.exe'
if (-not (Test-Path -LiteralPath $exe)) { throw "找不到 $exe" }

# 词典优先取脚本同目录（汉化包内自带），其次本机外置词典 / 工作目录
$zhCandidates = @(
    (Join-Path $PSScriptRoot 'zh-CN.js'),
    (Join-Path $env:LOCALAPPDATA 'GitHubCopilotChinese\zh-CN.js'),
    (Join-Path $root '_work\build\zh-CN.js'),
    (Join-Path $root 'zh-CN.js')
)
$zh = $null
foreach ($c in $zhCandidates) { if ($c -and (Test-Path -LiteralPath $c)) { $zh = $c; break } }
if (-not $zh) { throw "找不到词典 zh-CN.js（应位于脚本同目录：$PSScriptRoot）" }

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) { throw '未找到 node，请先安装 Node.js 并加入 PATH 后重试' }

$work = Join-Path $root '_work'
$stage = Join-Path $work 'native_patch'
New-Item -ItemType Directory -Force -Path $stage | Out-Null
$toolDir = Join-Path $PSScriptRoot '原生植入工具'
if (-not (Test-Path -LiteralPath (Join-Path $toolDir 'patch_native.js'))) { $toolDir = $work }
$patchScript = Join-Path $toolDir 'patch_native.js'
$verifyScript = Join-Path $toolDir 'verify_native.js'
if (-not (Test-Path -LiteralPath $patchScript)) { throw "找不到 patch_native.js（$toolDir）" }
if (-not (Test-Path -LiteralPath $verifyScript)) { throw "找不到 verify_native.js（$toolDir）" }

# 已经是原生植入版就不重复处理（避免二次注入）
$prevEap = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
& node $verifyScript $exe 2>$null | Out-Null
$verifyCode = $LASTEXITCODE
$ErrorActionPreference = $prevEap
if ($verifyCode -eq 0) {
    Write-Host '当前 github.exe 已是原生植入版（含汉化），无需重打。' -ForegroundColor Green
    exit 0
}

# 结束正在运行的应用
Get-Process -Name github,GitHubCopilotChinese,copilot-runtime -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

# 备份“当前官方版”
$bkDir = Join-Path $root ("backup\native-repatch-" + (Get-Date -Format 'yyyyMMdd_HHmmss'))
New-Item -ItemType Directory -Force -Path $bkDir | Out-Null
Copy-Item -LiteralPath $exe -Destination (Join-Path $bkDir 'github.exe.before') -Force
Write-Host "已备份当前 exe -> $bkDir\github.exe.before"

# 打补丁到临时副本
$tmpOut = Join-Path $stage 'github.exe'
if (Test-Path -LiteralPath $tmpOut) { Remove-Item -LiteralPath $tmpOut -Force }
$prevEap = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
& node $patchScript $exe $tmpOut $zh
$patchCode = $LASTEXITCODE
$ErrorActionPreference = $prevEap
if ($patchCode -ne 0) { throw '补丁脚本失败' }

# 静态校验
$prevEap = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
& node $verifyScript $tmpOut
$verifyCode = $LASTEXITCODE
$ErrorActionPreference = $prevEap
if ($verifyCode -ne 0) { throw '静态校验失败，未写回安装目录' }

# 写回
Copy-Item -LiteralPath $tmpOut -Destination $exe -Force
$shaNew = (Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash
Write-Host "已写回 $exe" -ForegroundColor Green
Write-Host "SHA-256: $shaNew"
Write-Host '完成。直接双击 GitHub Copilot 图标即为中文。' -ForegroundColor Green