param([string]$SourceRoot = 'art_sources/thorn20_v2', [string]$OutputRoot = 'assets/targets_v202/thorn20')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$sourceDir = Join-Path $repo $SourceRoot
$outputDir = Join-Path $repo $OutputRoot
$palette = @(
  [System.Drawing.Color]::FromArgb(42,26,16),
  [System.Drawing.Color]::FromArgb(128,83,33),
  [System.Drawing.Color]::FromArgb(226,166,75),
  [System.Drawing.Color]::FromArgb(255,227,160),
  [System.Drawing.Color]::FromArgb(255,242,187)
)
$sizes = [ordered]@{
  worker = @(44,38)
  soldier = @(52,44)
  commander = @(57,49)
  elite = @(57,49)
  midboss = @(70,60)
  queen = @(83,55)
}
function Find-Bounds($bmp) {
  $minX=$bmp.Width; $minY=$bmp.Height; $maxX=-1; $maxY=-1
  for($y=0;$y -lt $bmp.Height;$y++) { for($x=0;$x -lt $bmp.Width;$x++) {
    if($bmp.GetPixel($x,$y).A -ge 200) {
      $minX=[Math]::Min($minX,$x);$minY=[Math]::Min($minY,$y)
      $maxX=[Math]::Max($maxX,$x);$maxY=[Math]::Max($maxY,$y)
    }
  }}
  if($maxX -lt 0) { throw 'No opaque pixels' }
  return [System.Drawing.Rectangle]::new($minX,$minY,$maxX-$minX+1,$maxY-$minY+1)
}
function Palette-Color($c) {
  $best=$palette[0];$score=[double]::PositiveInfinity
  foreach($p in $palette) {
    $d=($c.R-$p.R)*($c.R-$p.R)+($c.G-$p.G)*($c.G-$p.G)+($c.B-$p.B)*($c.B-$p.B)
    if($d -lt $score) {$score=$d;$best=$p}
  }
  return $best
}
New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
foreach($rank in $sizes.Keys) {
  $source = Join-Path $sourceDir ($rank+'_source.png')
  $bmp = [System.Drawing.Bitmap]::new($source)
  $bounds = Find-Bounds $bmp
  $w=$sizes[$rank][0];$h=$sizes[$rank][1]
  $scaled=[System.Drawing.Bitmap]::new($w,$h,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g=[System.Drawing.Graphics]::FromImage($scaled)
  $g.Clear([System.Drawing.Color]::Transparent)
  $g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
  $g.PixelOffsetMode=[System.Drawing.Drawing2D.PixelOffsetMode]::Half
  $g.DrawImage($bmp,[System.Drawing.Rectangle]::new(0,0,$w,$h),$bounds,[System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose();$bmp.Dispose()
  $frame=[System.Drawing.Bitmap]::new(96,96,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $ox=[int][Math]::Floor((96-$w)/2);$oy=[int][Math]::Floor((96-$h)/2)
  for($y=0;$y -lt $h;$y++) { for($x=0;$x -lt $w;$x++) {
    $c=$scaled.GetPixel($x,$y)
    if($c.A -ge 200) {$frame.SetPixel($x+$ox,$y+$oy,(Palette-Color $c))}
  }}
  $scaled.Dispose()
  $rankDir=Join-Path $outputDir $rank
  New-Item -ItemType Directory -Path $rankDir -Force | Out-Null
  $frame.Save((Join-Path $rankDir 'idle.png'),[System.Drawing.Imaging.ImageFormat]::Png)
  $actual=Find-Bounds $frame
  Write-Output "$rank : $($actual.Width)x$($actual.Height) at $($actual.X),$($actual.Y)"
  $frame.Dispose()
}
