param([string]$Output='art_sources/thorn20_v2/head_review_before.png')
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$ranks=@('worker','commander');$poses=@('idle','walk','attack','hurt')
$out=[System.Drawing.Bitmap]::new(8*128,2*128)
$g=[System.Drawing.Graphics]::FromImage($out)
$g.Clear([System.Drawing.Color]::FromArgb(30,24,25))
$g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.PixelOffsetMode=[System.Drawing.Drawing2D.PixelOffsetMode]::Half
for($ri=0;$ri -lt 2;$ri++){for($pi=0;$pi -lt 4;$pi++){
 $src=[System.Drawing.Bitmap]::new((Join-Path $repo "assets/targets_v202/thorn20/$($ranks[$ri])/$($poses[$pi]).png"))
 $g.DrawImage($src,[System.Drawing.Rectangle]::new(($pi*2)*128,$ri*128,128,128),[System.Drawing.Rectangle]::new(33,32,32,32),[System.Drawing.GraphicsUnit]::Pixel)
 $g.DrawImage($src,[System.Drawing.Rectangle]::new(($pi*2+1)*128,$ri*128,128,128),[System.Drawing.Rectangle]::new(48,37,32,32),[System.Drawing.GraphicsUnit]::Pixel)
 $src.Dispose()
}}
$dest=Join-Path $repo $Output;$out.Save($dest,[System.Drawing.Imaging.ImageFormat]::Png);$g.Dispose();$out.Dispose()
Write-Output $dest
