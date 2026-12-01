$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$bg=[System.Drawing.Bitmap]::new((Join-Path $repo 'art_sources/thorn20_v2/game_scale_sand_preview_640x360.png'))
$canvas=[System.Drawing.Bitmap]::new(640,360)
$g=[System.Drawing.Graphics]::FromImage($canvas)
$g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.DrawImage($bg,[System.Drawing.Rectangle]::new(0,0,640,360),[System.Drawing.Rectangle]::new(125,140,92,92),[System.Drawing.GraphicsUnit]::Pixel)
$bg.Dispose()
$items=@(@('worker','idle',90,174),@('worker','attack',240,174),@('commander','idle',400,174),@('commander','attack',550,174))
foreach($v in $items){
 $bmp=[System.Drawing.Bitmap]::new((Join-Path $repo "assets/targets_v202/thorn20/$($v[0])/$($v[1]).png"))
 $g.DrawImage($bmp,[System.Drawing.Rectangle]::new(([int]$v[2]-48),([int]$v[3]-48),96,96),[System.Drawing.Rectangle]::new(0,0,96,96),[System.Drawing.GraphicsUnit]::Pixel)
 $bmp.Dispose()
}
$dest=Join-Path $repo 'art_sources/thorn20_v2/jaw_review_game_scale_640x360.png'
$canvas.Save($dest,[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$canvas.Dispose()
Write-Output $dest
