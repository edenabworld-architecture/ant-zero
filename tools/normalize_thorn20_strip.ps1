param(
 [Parameter(Mandatory=$true)][string]$InputPath,
 [Parameter(Mandatory=$true)][string]$Rank,
 [int]$BodyWidth=44,
 [int]$BodyHeight=38,
 [int]$CoreWidth=0,
 [string]$OutputRoot='assets/targets_v202/thorn20'
)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$source=[System.Drawing.Bitmap]::new((Resolve-Path $InputPath).Path)
$root=Join-Path $repo $OutputRoot
$rankDir=Join-Path $root $Rank
New-Item -ItemType Directory -Path $rankDir -Force | Out-Null
$pal=@(
 [System.Drawing.Color]::FromArgb(42,26,16),
 [System.Drawing.Color]::FromArgb(128,83,33),
 [System.Drawing.Color]::FromArgb(226,166,75),
 [System.Drawing.Color]::FromArgb(255,227,160),
 [System.Drawing.Color]::FromArgb(255,242,187)
)
$names=@('idle','walk','attack','hurt')
$cw=[int][Math]::Floor($source.Width/2);$ch=[int][Math]::Floor($source.Height/2)
for($i=0;$i -lt 4;$i++){
 $sx=($i%2)*$cw;$sy=[Math]::Floor($i/2)*$ch
 $minX=$cw;$minY=$ch;$maxX=-1;$maxY=-1
 for($y=0;$y -lt $ch;$y++){for($x=0;$x -lt $cw;$x++){
  if($source.GetPixel($sx+$x,$sy+$y).A -ge 200){$minX=[Math]::Min($minX,$x);$maxX=[Math]::Max($maxX,$x);$minY=[Math]::Min($minY,$y);$maxY=[Math]::Max($maxY,$y)}
 }}
 if($maxX -lt 0){throw "Empty frame $i"}
 $box=[System.Drawing.Rectangle]::new($sx+$minX,$sy+$minY,$maxX-$minX+1,$maxY-$minY+1)
 if($CoreWidth -gt 0){
  $maxRow=0
  for($ry=$minY;$ry -le $maxY;$ry++){$row=0;for($rx=$minX;$rx -le $maxX;$rx++){if($source.GetPixel($sx+$rx,$sy+$ry).A -ge 200){$row++}};$maxRow=[Math]::Max($maxRow,$row)}
  $ratio=$CoreWidth/[double]$maxRow
  $BodyWidth=[Math]::Min(90,[Math]::Max(1,[int][Math]::Round($box.Width*$ratio)))
  $BodyHeight=[Math]::Min(90,[Math]::Max(1,[int][Math]::Round($box.Height*$ratio)))
 }
 $scaled=[System.Drawing.Bitmap]::new($BodyWidth,$BodyHeight,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
 $g=[System.Drawing.Graphics]::FromImage($scaled)
 $g.Clear([System.Drawing.Color]::Transparent)
 $g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
 $g.PixelOffsetMode=[System.Drawing.Drawing2D.PixelOffsetMode]::Half
 $g.DrawImage($source,[System.Drawing.Rectangle]::new(0,0,$BodyWidth,$BodyHeight),$box,[System.Drawing.GraphicsUnit]::Pixel)
 $g.Dispose()
 $frame=[System.Drawing.Bitmap]::new(96,96,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
 $ox=[int][Math]::Floor((96-$BodyWidth)/2);$oy=[int][Math]::Floor((96-$BodyHeight)/2)
 for($y=0;$y -lt $BodyHeight;$y++){for($x=0;$x -lt $BodyWidth;$x++){
  $c=$scaled.GetPixel($x,$y);if($c.A -lt 200){continue}
  $best=$pal[0];$score=[double]::PositiveInfinity
  foreach($p in $pal){$d=($c.R-$p.R)*($c.R-$p.R)+($c.G-$p.G)*($c.G-$p.G)+($c.B-$p.B)*($c.B-$p.B);if($d -lt $score){$score=$d;$best=$p}}
  $frame.SetPixel($ox+$x,$oy+$y,$best)
 }}
 $scaled.Dispose()
 if($i -gt 0){$frame.Save((Join-Path $rankDir ($names[$i]+'.png')),[System.Drawing.Imaging.ImageFormat]::Png)}
 $frame.Dispose()
 Write-Output "$Rank/$($names[$i]): source=$($box.Width)x$($box.Height)"
}
$source.Dispose()
