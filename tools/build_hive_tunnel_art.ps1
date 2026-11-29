param([string]$PixelForge = 'C:\Users\user\Downloads\PixelForge.exe')
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$source = Join-Path $root 'art_sources\hive\tunnel_soil_source.png'
$output = Join-Path $root 'assets\hive_shared\tunnel_soil_pf128.png'
$manifest = Join-Path $root 'assets\hive_shared\tunnel_soil_pf128.manifest.json'
$expectedExe = 'C00B3D0A99256B48E02B9AC9A294674B2F5D32F3829E2DDAA4CD583119D5DBB0'
if (!(Test-Path -LiteralPath $PixelForge) -or !(Test-Path -LiteralPath $source)) { throw 'PixelForge or tunnel source is missing.' }
if ((Get-FileHash -LiteralPath $PixelForge -Algorithm SHA256).Hash -ne $expectedExe) { throw 'PixelForge version changed.' }
& $PixelForge --input $source --output $output --width 128 --height 128 --strength 100 --cell 2 --colors 12 --fit cover --alpha 110 --brightness 0 --contrast 16 --saturation 55
if ($LASTEXITCODE -ne 0) { throw 'PixelForge conversion failed.' }
Add-Type -AssemblyName System.Drawing
$bitmap = [Drawing.Bitmap]::new($output)
try { if ($bitmap.Width -ne 128 -or $bitmap.Height -ne 128) { throw 'Unexpected tunnel texture dimensions.' } } finally { $bitmap.Dispose() }
$data = [ordered]@{
  contract = 'AZ-HIVE-TUNNEL-SOIL-V1'
  source = 'art_sources/hive/tunnel_soil_source.png'
  sourceSha256 = (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash
  converterSha256 = $expectedExe
  command = 'PixelForge --width 128 --height 128 --strength 100 --cell 2 --colors 12 --fit cover --alpha 110 --brightness 0 --contrast 16 --saturation 55'
  output = 'assets/hive_shared/tunnel_soil_pf128.png'
  outputSha256 = (Get-FileHash -LiteralPath $output -Algorithm SHA256).Hash
  runtimeUse = '22% blend over native expedition floor in hub tunnel mask'
  approval = 'MANUAL_PENDING'
}
[IO.File]::WriteAllText($manifest,($data | ConvertTo-Json -Depth 3),[Text.UTF8Encoding]::new($false))
Write-Output 'Tunnel PixelForge contract OK: 128x128'
