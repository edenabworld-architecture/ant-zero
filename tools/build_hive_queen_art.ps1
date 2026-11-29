param([string]$PixelForge = 'C:\Users\user\Downloads\PixelForge.exe')
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$source = Join-Path $root 'art_sources\hive\queen_brood_source.png'
$output = Join-Path $root 'assets\hive_shared\queen_brood_pf80.png'
$manifest = Join-Path $root 'assets\hive_shared\queen_brood_pf80.manifest.json'
if (!(Test-Path -LiteralPath $PixelForge) -or !(Test-Path -LiteralPath $source)) { throw 'PixelForge or source PNG is missing.' }
$expectedExe = 'C00B3D0A99256B48E02B9AC9A294674B2F5D32F3829E2DDAA4CD583119D5DBB0'
if ((Get-FileHash -LiteralPath $PixelForge -Algorithm SHA256).Hash -ne $expectedExe) { throw 'PixelForge version changed; review the art contract before rebuilding.' }
& $PixelForge --input $source --output $output --width 80 --height 64 --strength 100 --cell 3 --colors 12 --fit contain --alpha 110 --brightness -10 --contrast 8 --saturation 80
if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $output)) { throw 'PixelForge conversion failed.' }
Add-Type -AssemblyName System.Drawing
$bitmap = [Drawing.Bitmap]::new($output)
try {
  if ($bitmap.Width -ne 80 -or $bitmap.Height -ne 64) { throw 'Output dimensions differ from the art contract.' }
  $colors = [Collections.Generic.HashSet[int]]::new()
  $opaque = 0
  for ($y=0; $y -lt 64; $y++) { for ($x=0; $x -lt 80; $x++) {
    $pixel = $bitmap.GetPixel($x,$y)
    if ($pixel.A -ge 128) { $opaque++; [void]$colors.Add($pixel.ToArgb() -band 0xFFFFFF) }
  }}
  if ($colors.Count -gt 12 -or $opaque -lt 1200 -or $opaque -gt 2200) { throw "Pixel count/palette out of contract: $opaque opaque, $($colors.Count) colors." }
} finally { $bitmap.Dispose() }
$data = [ordered]@{
  contract = 'AZ-HIVE-EXPEDITION-ART-V1'
  source = 'art_sources/hive/queen_brood_source.png'
  sourceSha256 = (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash
  converterSha256 = $expectedExe
  command = 'PixelForge --width 80 --height 64 --strength 100 --cell 3 --colors 12 --fit contain --alpha 110 --brightness -10 --contrast 8 --saturation 80'
  output = 'assets/hive_shared/queen_brood_pf80.png'
  outputSha256 = (Get-FileHash -LiteralPath $output -Algorithm SHA256).Hash
  opaquePixels = $opaque
  opaqueRgbColors = $colors.Count
  gameAnchor = 'queen room center, top-left (-40,-32) at native 640x360'
  approval = 'MANUAL_PENDING'
}
[IO.File]::WriteAllText($manifest,($data | ConvertTo-Json -Depth 4),[Text.UTF8Encoding]::new($false))
Write-Output "Queen art contract OK: 80x64, $($colors.Count) colors, $opaque opaque pixels"
