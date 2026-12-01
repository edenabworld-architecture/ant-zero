# Surgical 96px jaw cleanup after source art normalization. Do not rerun the
# rank/strip normalizers after this without also rerunning this script.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$dark=[System.Drawing.Color]::FromArgb(42,26,16)
$mid=[System.Drawing.Color]::FromArgb(128,83,33)
$gold=[System.Drawing.Color]::FromArgb(226,166,75)
$light=[System.Drawing.Color]::FromArgb(255,227,160)
$patches=@(
 @{rank='worker';pose='idle';pixels=@(@(65,46,'m'),@(66,46,'g'),@(67,47,'m'),@(65,50,'m'),@(66,50,'g'),@(67,49,'m'))},
 @{rank='worker';pose='walk';pixels=@(@(62,45,'m'),@(63,45,'g'),@(64,46,'m'),@(62,50,'m'),@(63,50,'g'),@(64,49,'m'))},
 @{rank='worker';pose='attack';pixels=@(@(66,44,'m'),@(67,45,'g'),@(68,45,'l'),@(69,46,'m'),@(66,51,'m'),@(67,50,'g'),@(68,50,'l'),@(69,49,'m'))},
 @{rank='worker';pose='hurt';pixels=@(@(62,45,'m'),@(63,45,'g'),@(64,46,'m'),@(62,50,'m'),@(63,50,'g'),@(64,49,'m'))},
 @{rank='commander';pose='idle';pixels=@(@(69,45,'m'),@(70,45,'g'),@(71,46,'m'),@(69,50,'m'),@(70,50,'g'),@(71,49,'m'))},
 @{rank='commander';pose='walk';pixels=@(@(69,45,'m'),@(70,45,'g'),@(71,46,'m'),@(69,50,'m'),@(70,50,'g'),@(71,49,'m'))},
 @{rank='commander';pose='attack';pixels=@(@(69,44,'m'),@(70,44,'g'),@(71,45,'l'),@(72,46,'m'),@(69,51,'m'),@(70,51,'g'),@(71,50,'l'),@(72,49,'m'))},
 @{rank='commander';pose='hurt';pixels=@(@(69,45,'m'),@(70,45,'g'),@(71,46,'m'),@(69,50,'m'),@(70,50,'g'),@(71,49,'m'))}
)
foreach($patch in $patches){
 $path=Join-Path $repo "assets/targets_v202/thorn20/$($patch.rank)/$($patch.pose).png"
 $src=[System.Drawing.Bitmap]::new($path)
 $bmp=[System.Drawing.Bitmap]::new($src);$src.Dispose()
 foreach($px in $patch.pixels){
  $color=switch($px[2]){'m'{$mid};'g'{$gold};'l'{$light};default{$dark}}
  $bmp.SetPixel([int]$px[0],[int]$px[1],$color)
 }
 $bmp.Save($path,[System.Drawing.Imaging.ImageFormat]::Png);$bmp.Dispose()
 Write-Output "$($patch.rank)/$($patch.pose): $($patch.pixels.Count) pixels"
}
