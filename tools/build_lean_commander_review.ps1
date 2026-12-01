$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$bg=[System.Drawing.Bitmap]::new((Join-Path $repo 'art_sources/thorn20_v2/game_scale_sand_preview_640x360.png'))
$out=[System.Drawing.Bitmap]::new(640,360)
$g=[System.Drawing.Graphics]::FromImage($out)
$g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.DrawImage($bg,[System.Drawing.Rectangle]::new(0,0,640,360),[System.Drawing.Rectangle]::new(125,140,92,92),[System.Drawing.GraphicsUnit]::Pixel)
$bg.Dispose()
$items=@(
 @('assets/targets_v202/thorn20/commander/idle.png',72),
 @('assets/target_candidates/thorn20_lean_commander/idle.png',196),
 @('assets/target_candidates/thorn20_lean_commander/walk.png',320),
 @('assets/target_candidates/thorn20_lean_commander/attack.png',444),
 @('assets/target_candidates/thorn20_lean_commander/hurt.png',568)
)
foreach($v in $items){
 $bmp=[System.Drawing.Bitmap]::new((Join-Path $repo $v[0]))
 $g.DrawImage($bmp,[System.Drawing.Rectangle]::new(([int]$v[1]-48),126,96,96),[System.Drawing.Rectangle]::new(0,0,96,96),[System.Drawing.GraphicsUnit]::Pixel)
 $bmp.Dispose()
}
$dest=Join-Path $repo 'art_sources/thorn20_v2/lean_commander_game_scale_640x360.png'
$out.Save($dest,[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$out.Dispose()
Write-Output $dest
