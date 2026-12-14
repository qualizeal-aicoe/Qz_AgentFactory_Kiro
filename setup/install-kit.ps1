# Copies the Agent Factory kit (kit\.kiro, kit\mobile, kit\.github) into a test repository.
# It never overwrites a file that already exists: it lists what it skipped, so you can compare by hand.
#
#   powershell -File setup\install-kit.ps1 C:\path\to\your-test-repo
param([Parameter(Mandatory = $true)][string]$Target)
$ErrorActionPreference = 'Stop'

$kit = Resolve-Path (Join-Path $PSScriptRoot '..\kit')
if (-not (Test-Path $Target -PathType Container)) { Write-Error "The folder $Target does not exist."; exit 1 }
$Target = (Resolve-Path $Target).Path

$copied = 0; $skipped = 0
foreach ($part in '.kiro', 'mobile', '.github') {
    $root = Join-Path $kit $part
    if (-not (Test-Path $root)) { continue }
    Get-ChildItem -Path $root -Recurse -File -Force |
        Where-Object { $_.FullName -notmatch '[\\/](node_modules|reports|screenshots)[\\/]' } |
        ForEach-Object {
            $rel = $_.FullName.Substring($kit.Path.Length + 1)
            $dest = Join-Path $Target $rel
            if (Test-Path $dest) { Write-Host "skip (exists)  $rel"; $skipped++ }
            else {
                New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
                Copy-Item $_.FullName $dest
                Write-Host "copied         $rel"; $copied++
            }
        }
}
Write-Host ""
Write-Host "Done: $copied copied, $skipped skipped (already there)."
Write-Host "Next: fill in .kiro\steering\product.md, then: cd mobile; npm install; npm run check"
