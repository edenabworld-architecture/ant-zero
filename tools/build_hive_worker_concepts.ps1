param([string]$PixelForge = 'C:\Users\user\Downloads\PixelForge.exe')
$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$sourceDir=Join-Path $root 'art_sources\player\hive_worker_v3'
$outDir=Join-Path $root 'assets\player_candidates\hive_worker_v3'
New-Item -ItemType Directory -Force -Path $sourceDir,$outDir | Out-Null
$expected='C00B3D0A99256B48E02B9AC9A294674B2F5D32F3829E2DDAA4CD583119D5DBB0'
if (!(Test-Path -LiteralPath $PixelForge) -or (Get-FileHash -LiteralPath $PixelForge -Algorithm SHA256).Hash -ne $expected) { throw 'PixelForge version mismatch or missing.' }
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
public static class HiveWorkerConcept {
 static PointF P(float x,float y) { return new PointF(x,y); }
 static void Stroke(Graphics g,Color c,float w,params PointF[] pts) { using(var p=new Pen(c,w)){p.StartCap=LineCap.Round;p.EndCap=LineCap.Round;p.LineJoin=LineJoin.Round;g.DrawLines(p,pts);} }
 static void Oval(Graphics g,Color edge,Color fill,float x,float y,float w,float h){using(var b=new SolidBrush(fill))g.FillEllipse(b,x,y,w,h);using(var p=new Pen(edge,1.1f))g.DrawEllipse(p,x,y,w,h);}
 public static void Draw(string path,int variant){using(var bmp=new Bitmap(1536,1024)){using(var g=Graphics.FromImage(bmp)){
  g.Clear(Color.Transparent);g.ScaleTransform(16,16);g.SmoothingMode=SmoothingMode.None;
  var dark=Color.FromArgb(80,70,75);var mid=Color.FromArgb(134,118,120);var pale=Color.FromArgb(185,171,167);var light=Color.FromArgb(211,200,190);
  float spread=variant==1?1.8f:variant==2?-1.2f:0;
  // Six legs, all anchored to thorax. Antennae below attach only to head.
  PointF[][] legs={new[]{P(35,29),P(30,23),P(23,19-spread)},new[]{P(41,28),P(43,20),P(41,14-spread)},new[]{P(47,29),P(55,24),P(60,19-spread)},
                  new[]{P(35,35),P(30,41),P(23,46+spread)},new[]{P(41,36),P(43,44),P(41,51+spread)},new[]{P(47,35),P(55,41),P(60,47+spread)}};
  foreach(var l in legs){Stroke(g,dark,2.8f,l);Stroke(g,mid,1.5f,l);}
  // The quiet asymmetry is a short offset at one antenna tip, not magic decoration.
  Stroke(g,dark,2.1f,P(20,29),P(15,24),P(12,20));Stroke(g,pale,1.0f,P(20,29),P(15,24),P(12,20));
  Stroke(g,dark,2.1f,P(20,35),P(15,41),P(11,45+(variant==2?1:0)));Stroke(g,pale,1.0f,P(20,35),P(15,41),P(11,45+(variant==2?1:0)));
  Oval(g,dark,mid,17,26,15+(variant==2?1:0),12); // worker head
  Oval(g,dark,mid,36,27,14,10); // thorax, stable attachment zone
  Stroke(g,dark,2.4f,P(31,32),P(37,32));Stroke(g,pale,1.1f,P(31,32),P(37,32));
  Stroke(g,dark,2.3f,P(49,32),P(54,32));Stroke(g,pale,1.1f,P(49,32),P(54,32));
  float aw=variant==1?21:variant==2?17:19,ah=variant==1?15:variant==2?18:16;
  Oval(g,dark,mid,53,32-ah/2,aw,ah); // modest abdomen, much smaller than queen's
  using(var b=new SolidBrush(pale)){g.FillRectangle(b,20,29,8,2);g.FillRectangle(b,39,29,7,2);g.FillRectangle(b,57,32-ah/2+3,Math.Max(6,aw-10),2);}
  using(var b=new SolidBrush(light)){g.FillRectangle(b,41,29,3,1);}
  // Normal attached mandibles, no separate attack appendages.
  Stroke(g,dark,1.8f,P(18,30),P(15,31),P(14,32));Stroke(g,dark,1.8f,P(18,34),P(15,33),P(14,32));
  if(variant==2){using(var b=new SolidBrush(pale))g.FillRectangle(b,61,32-ah/2+5,2,1);}
 }bmp.Save(path,System.Drawing.Imaging.ImageFormat.Png);}}
}
'@
foreach($v in 0..2){
 $name=@('W1_balanced','W2_lean','W3_round')[$v]
 $src=Join-Path $sourceDir "${name}_source.png"
 $out=Join-Path $outDir "${name}_pf64.png"
 [HiveWorkerConcept]::Draw($src,$v)
 & $PixelForge --input $src --output $out --width 64 --height 64 --strength 100 --cell 2 --colors 10 --fit contain --alpha 110 --brightness 0 --contrast 8 --saturation 70
 if($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $out)){throw "PixelForge failed: $name"}
}
Write-Output 'Hive worker concepts generated and converted.'
