$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$source=[System.Drawing.Bitmap]::new((Join-Path $repo 'art_sources/thorn20_v2/lean_commander_pose_source.png'))
$outDir=Join-Path $repo 'assets/target_candidates/thorn20_lean_commander'
New-Item -ItemType Directory -Path $outDir -Force | Out-Null
$pal=@(
 [System.Drawing.Color]::FromArgb(42,26,16),
 [System.Drawing.Color]::FromArgb(128,83,33),
 [System.Drawing.Color]::FromArgb(226,166,75),
 [System.Drawing.Color]::FromArgb(255,227,160),
 [System.Drawing.Color]::FromArgb(255,242,187)
)
$poses=@('idle','walk','attack','hurt')
$cellW=[int][Math]::Floor($source.Width/2);$cellH=[int][Math]::Floor($source.Height/2)
for($i=0;$i -lt 4;$i++){
 $sx=($i%2)*$cellW;$sy=[int][Math]::Floor($i/2)*$cellH
 $minX=$cellW;$minY=$cellH;$maxX=-1;$maxY=-1
 for($y=0;$y -lt $cellH;$y++){for($x=0;$x -lt $cellW;$x++){
  if($source.GetPixel($sx+$x,$sy+$y).A -ge 200){$minX=[Math]::Min($minX,$x);$maxX=[Math]::Max($maxX,$x);$minY=[Math]::Min($minY,$y);$maxY=[Math]::Max($maxY,$y)}
 }}
 if($maxX -lt 0){throw "empty pose $i"}
 $box=[System.Drawing.Rectangle]::new($sx+$minX,$sy+$minY,$maxX-$minX+1,$maxY-$minY+1)
 $scale=[Math]::Min(58/[double]$box.Width,52/[double]$box.Height)
 $w=[int][Math]::Round($box.Width*$scale);$h=[int][Math]::Round($box.Height*$scale)
 $scaled=[System.Drawing.Bitmap]::new($w,$h,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
 $g=[System.Drawing.Graphics]::FromImage($scaled);$g.Clear([System.Drawing.Color]::Transparent)
 $g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
 $g.PixelOffsetMode=[System.Drawing.Drawing2D.PixelOffsetMode]::Half
 $g.DrawImage($source,[System.Drawing.Rectangle]::new(0,0,$w,$h),$box,[System.Drawing.GraphicsUnit]::Pixel);$g.Dispose()
 $frame=[System.Drawing.Bitmap]::new(96,96,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
 $ox=[int][Math]::Floor((96-$w)/2);$oy=[int][Math]::Floor((96-$h)/2)
 for($y=0;$y -lt $h;$y++){for($x=0;$x -lt $w;$x++){
  $c=$scaled.GetPixel($x,$y);if($c.A -lt 200){continue}
  $best=$pal[0];$score=[double]::PositiveInfinity
  foreach($p in $pal){$d=($c.R-$p.R)*($c.R-$p.R)+($c.G-$p.G)*($c.G-$p.G)+($c.B-$p.B)*($c.B-$p.B);if($d -lt $score){$score=$d;$best=$p}}
  $frame.SetPixel($ox+$x,$oy+$y,$best)
 }}
 $scaled.Dispose()
 $frame.Save((Join-Path $outDir ($poses[$i]+'.png')),[System.Drawing.Imaging.ImageFormat]::Png);$frame.Dispose()
 Write-Output "$($poses[$i]): $($w)x$h"
}
$source.Dispose()
