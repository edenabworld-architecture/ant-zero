$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$ranks=@('worker','soldier','commander','elite','midboss','queen')
$poses=@('idle','walk','attack','hurt')
$out=[System.Drawing.Bitmap]::new(768,1152)
$g=[System.Drawing.Graphics]::FromImage($out)
$g.Clear([System.Drawing.Color]::FromArgb(30,24,25))
$g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.PixelOffsetMode=[System.Drawing.Drawing2D.PixelOffsetMode]::Half
for($r=0;$r -lt 6;$r++){for($p=0;$p -lt 4;$p++){
 $src=[System.Drawing.Bitmap]::new((Join-Path $repo "assets/targets_v202/thorn20/$($ranks[$r])/$($poses[$p]).png"))
 $g.DrawImage($src,[System.Drawing.Rectangle]::new($p*192,$r*192,192,192),[System.Drawing.Rectangle]::new(0,0,96,96),[System.Drawing.GraphicsUnit]::Pixel)
 $src.Dispose()
}}
$dest=Join-Path $repo 'art_sources/thorn20_v2/all_ranks_poses_2x.png'
$out.Save($dest,[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$out.Dispose()
Write-Output $dest
