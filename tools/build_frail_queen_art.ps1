param([string]$PixelForge = 'C:\Users\user\Downloads\PixelForge.exe')
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$source = Join-Path $root 'art_sources\hive\queen_frail_priestess_source.png'
$output = Join-Path $root 'assets\hive_shared\queen_frail_priestess_pf80.png'
$manifest = Join-Path $root 'assets\hive_shared\queen_frail_priestess_pf80.manifest.json'
$expectedExe = 'C00B3D0A99256B48E02B9AC9A294674B2F5D32F3829E2DDAA4CD583119D5DBB0'
if (!(Test-Path -LiteralPath $PixelForge)) { throw 'PixelForge missing.' }
if ((Get-FileHash -LiteralPath $PixelForge -Algorithm SHA256).Hash -ne $expectedExe) { throw 'PixelForge version changed.' }
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
public static class FrailQueenArt {
 static PointF P(float x,float y) { return new PointF(x,y); }
 static void Stroke(Graphics g,Color c,float w,params PointF[] pts) { using(var p=new Pen(c,w)){p.StartCap=LineCap.Round;p.EndCap=LineCap.Round;p.LineJoin=LineJoin.Round;g.DrawLines(p,pts);} }
 static void Oval(Graphics g,Color edge,Color fill,float x,float y,float w,float h){using(var b=new SolidBrush(fill))g.FillEllipse(b,x,y,w,h);using(var p=new Pen(edge,1.2f))g.DrawEllipse(p,x,y,w,h);}
 public static void Draw(string path){using(var bmp=new Bitmap(1536,1024)){using(var g=Graphics.FromImage(bmp)){
  g.Clear(Color.Transparent);g.ScaleTransform(16,16);g.SmoothingMode=SmoothingMode.None;
  var dark=Color.FromArgb(105,88,94);var ivory=Color.FromArgb(230,222,211);var light=Color.FromArgb(249,244,233);var shade=Color.FromArgb(170,155,162);
  // Three pairs of legs: front, middle, rear. The antennae are separate.
  PointF[][] legs={new[]{P(36,30),P(29,23),P(20,20)},new[]{P(40,30),P(41,20),P(38,14)},new[]{P(44,30),P(54,23),P(58,17)},
                  new[]{P(36,34),P(29,41),P(20,44)},new[]{P(40,34),P(41,44),P(38,50)},new[]{P(44,34),P(54,41),P(58,47)}};
  foreach(var l in legs){Stroke(g,dark,2.4f,l);Stroke(g,ivory,1.3f,l);}
  Stroke(g,dark,2.0f,P(24,29),P(17,22),P(13,18));Stroke(g,light,1.0f,P(24,29),P(17,22),P(13,18));
  Stroke(g,dark,2.0f,P(24,35),P(17,42),P(13,46));Stroke(g,light,1.0f,P(24,35),P(17,42),P(13,46));
  Oval(g,dark,ivory,18,27,15,10);Oval(g,dark,shade,35,27,14,10);
  using(var b=new SolidBrush(light)){g.FillRectangle(b,21,29,7,2);g.FillRectangle(b,38,29,7,2);}
  Stroke(g,dark,2.4f,P(48,32),P(52,32));Stroke(g,ivory,1.3f,P(48,32),P(52,32));
  // A conspicuously large but pale gaster; a longer head and dorsal scars
  // keep the caste recognizable while fine legs retain physical frailty.
  Oval(g,dark,ivory,50,20,35,24);
  using(var b=new SolidBrush(light)){g.FillRectangle(b,55,24,20,3);g.FillRectangle(b,61,23,10,1);}
  using(var b=new SolidBrush(shade)){g.FillRectangle(b,55,40,22,2);g.FillRectangle(b,78,31,4,3);g.FillRectangle(b,39,31,2,1);g.FillRectangle(b,44,31,2,1);}
  using(var b=new SolidBrush(dark)){g.FillRectangle(b,22,31,1,1);g.FillRectangle(b,62,21,1,21);g.FillRectangle(b,72,23,1,17);g.FillRectangle(b,79,27,1,11);}
 }bmp.Save(path,System.Drawing.Imaging.ImageFormat.Png);}}
}
'@
[FrailQueenArt]::Draw($source)
& $PixelForge --input $source --output $output --width 80 --height 64 --strength 100 --cell 2 --colors 10 --fit contain --alpha 110 --brightness 0 --contrast 8 --saturation 70
if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $output)) { throw 'PixelForge conversion failed.' }
$bitmap = [Drawing.Bitmap]::new($output)
try {
 if ($bitmap.Width -ne 80 -or $bitmap.Height -ne 64) { throw 'Output dimensions differ.' }
 $colors=[Collections.Generic.HashSet[int]]::new();$opaque=0
 for($y=0;$y -lt 64;$y++){for($x=0;$x -lt 80;$x++){$p=$bitmap.GetPixel($x,$y);if($p.A -ge 128){$opaque++;[void]$colors.Add($p.ToArgb() -band 0xFFFFFF)}}}
 if($colors.Count -gt 10 -or $opaque -lt 120 -or $opaque -gt 1400){throw "Queen pixel contract failed: $opaque pixels, $($colors.Count) colors."}
} finally {$bitmap.Dispose()}
$data=[ordered]@{contract='AZ-HIVE-FRAIL-PRIESTESS-V1';source='art_sources/hive/queen_frail_priestess_source.png';sourceSha256=(Get-FileHash $source -Algorithm SHA256).Hash;converterSha256=$expectedExe;command='PixelForge --width 80 --height 64 --strength 100 --cell 2 --colors 10 --fit contain --alpha 110 --brightness 0 --contrast 8 --saturation 70';output='assets/hive_shared/queen_frail_priestess_pf80.png';outputSha256=(Get-FileHash $output -Algorithm SHA256).Hash;opaquePixels=$opaque;opaqueRgbColors=$colors.Count;approval='MANUAL_PENDING'}
[IO.File]::WriteAllText($manifest,($data|ConvertTo-Json -Depth 3),[Text.UTF8Encoding]::new($false))
Write-Output "Frail queen art contract OK: $opaque pixels, $($colors.Count) colors"
