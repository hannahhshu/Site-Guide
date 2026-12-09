param([string]$OutputDirectory = (Join-Path $PSScriptRoot 'dist/assets'))
Add-Type -AssemblyName System.Drawing
$pages = ($input -join '') | ConvertFrom-Json
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null

function Get-MapColor([string]$Hex) {
    if ($Hex.Length -eq 7) { return [Drawing.ColorTranslator]::FromHtml($Hex) }
    $rgb = [Drawing.ColorTranslator]::FromHtml($Hex.Substring(0,7))
    $alpha = [Convert]::ToInt32($Hex.Substring(7,2),16)
    return [Drawing.Color]::FromArgb($alpha,$rgb)
}

foreach ($page in $pages) {
    $bitmap = [Drawing.Bitmap]::new(960,576)
    $surface = [Drawing.Graphics]::FromImage($bitmap)
    $surface.SmoothingMode = 'AntiAlias'
    foreach ($shape in $page.shapes) {
        $points = [Drawing.PointF[]]@(
            foreach ($point in $shape.points) { [Drawing.PointF]::new($point[0],$point[1]) }
        )
        if ($shape.fill) {
            $brush = [Drawing.SolidBrush]::new((Get-MapColor $shape.fill))
            $surface.FillPolygon($brush,$points)
            $brush.Dispose()
        }
        if ($shape.stroke) {
            $pen = [Drawing.Pen]::new((Get-MapColor $shape.stroke),$shape.width)
            if ($shape.line) { $surface.DrawLines($pen,$points) }
            else { $surface.DrawPolygon($pen,$points) }
            $pen.Dispose()
        }
    }
    $surface.Dispose()
    $bitmap.Save((Join-Path $OutputDirectory $page.file),[Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
}
