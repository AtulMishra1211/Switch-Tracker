using namespace System.Windows
using namespace System.Windows.Media
using namespace System.Windows.Media.Imaging
$ErrorActionPreference='Stop'
Add-Type -AssemblyName PresentationCore
function Get-Paint($hex) {if($hex){return [SolidColorBrush]::new([ColorConverter]::ConvertFromString("#$hex"))}}
$canvas=[DrawingVisual]::new()
$d=$canvas.RenderOpen()
$d.PushTransform([ScaleTransform]::new(1.5,1.5))
$items=Get-Content -Raw -Encoding utf8 dist-gallery/board.json | ConvertFrom-Json
foreach($op in $items){
 $x=$op[1];$y=$op[2]
 switch($op[0]){
 'box' {$d.DrawRoundedRectangle((Get-Paint $op[6]),$null,[Rect]::new($x,$y,$op[3],$op[4]),$op[5],$op[5])}
 'start' {$d.PushTransform([TranslateTransform]::new($x,$y))}
 'scale' {$d.PushTransform([MatrixTransform]::new($op[3],0,0,$op[3],$x,$y))}
 'clip' {$d.PushClip([RectangleGeometry]::new([Rect]::new($x,$y,$op[3],$op[4]),$op[5],$op[5]))}
 'end' {$d.Pop()}
 'path' {$pen=$null;if($op[3]){$pen=[Pen]::new((Get-Paint $op[3]),$op[4]);$pen.StartLineCap='Round';$pen.EndLineCap='Round';$pen.LineJoin='Round'}
 $d.DrawGeometry((Get-Paint $op[2]),$pen,[Geometry]::Parse($x))}
 'fade' {$brush=[LinearGradientBrush]::new()
 $brush.StartPoint=[Point]::new(0,0);$brush.EndPoint=[Point]::new(1,0)
 foreach($stop in @(0,0.4,1)){ $hex=if($stop -eq 1){'00'+$op[5]}else{'ff'+$op[5]}; $brush.GradientStops.Add([GradientStop]::new([ColorConverter]::ConvertFromString('#'+$hex),$stop)) }
 $d.DrawRectangle($brush,$null,[Rect]::new($x,$y,$op[3],$op[4]))}
 'text' {$weight=if($op[6]){[FontWeights]::SemiBold}else{[FontWeights]::Normal}
 $face=[Typeface]::new([FontFamily]::new($op[7]),[FontStyles]::Normal,$weight,[FontStretches]::Normal)
 $t=[FormattedText]::new($op[3],[cultureinfo]::InvariantCulture,[FlowDirection]::LeftToRight,$face,$op[4],(Get-Paint $op[5]),1.5)
 if($op[8]){$x=$x-$t.Width/2}
 $d.DrawText($t,[Point]::new($x,$y))}
 }
}
$d.Pop();$d.Close()
$bmp=[RenderTargetBitmap]::new(1824,1173,96,96,[PixelFormats]::Pbgra32)
$bmp.Render($canvas)
$encoder=[PngBitmapEncoder]::new()
$encoder.Frames.Add([BitmapFrame]::Create($bmp))
$out=[IO.File]::Create((Join-Path $pwd 'dist-gallery/Achievers-Concepts.png'))
try{$encoder.Save($out)}finally{$out.Close()}
