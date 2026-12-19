# Windows PowerShell 5.1. Only a validated JSON payload is accepted via stdin.
$ErrorActionPreference = 'Stop'
[Console]::InputEncoding = [Text.UTF8Encoding]::new($false)
$batch = [Console]::In.ReadToEnd() | ConvertFrom-Json
Add-Type -AssemblyName System.IO.Compression.FileSystem
$tmp = $batch.file + '.' + [guid]::NewGuid().ToString() + '.tmp'
$ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
function Read-Part($entry) {
    $stream = $entry.Open()
    try {
        $xml = [Xml.XmlDocument]::new()
        $xml.XmlResolver = $null
        $xml.Load($stream)
        return $xml
    } finally { $stream.Dispose() }
}
try {
    [IO.File]::Copy($batch.file, $tmp)
    $archive = [IO.Compression.ZipFile]::Open($tmp, 'Update')
    try {
        $entry = $archive.GetEntry('xl/worksheets/sheet1.xml')
        $xml = Read-Part $entry
        $manager = [Xml.XmlNamespaceManager]::new($xml.NameTable)
        $manager.AddNamespace('m', $ns)
        $strings = $archive.GetEntry('xl/sharedStrings.xml')
        $shared = @()
        if ($strings) {
            $shared = @((Read-Part $strings).DocumentElement.ChildNodes | ForEach-Object { $_.InnerText })
        }
        function ValueOf($cell) {
            if ($cell.GetAttribute('t') -eq 's') { return $shared[[int]$cell.InnerText] }
            return $cell.InnerText
        }
        $root = $xml.DocumentElement
        $data = $root.SelectSingleNode('m:sheetData', $manager)
        $heading = $data.SelectSingleNode("m:row[@r='2']/m:c[@r='B2']", $manager)
        if ((ValueOf $heading) -notlike 'CoMate *') { throw 'Unknown workbook' }
        $number = 5
        $sample = $data.SelectSingleNode("m:row[@r='6']", $manager)
        if (!$sample) { throw 'Missing base row' }
        foreach ($row in $data.ChildNodes) {
            if ([int]$row.r -lt 6 -or !$row.InnerText) { continue }
            $idCell = $row.SelectSingleNode("m:c[starts-with(@r,'K')]", $manager)
            if ($idCell -and (ValueOf $idCell) -eq $batch.id) {
                Write-Output 'duplicate'
                return
            }
            $number = [Math]::Max($number, [int]$row.r)
        }
        if (!$sample.InnerText) { [void]$data.RemoveChild($sample) }
        $date = [datetime]::Now.ToOADate().ToString([Globalization.CultureInfo]::InvariantCulture)
        foreach ($values in $batch.rows) {
            $number++
            if ($number -gt 1048576) { throw 'Workbook full' }
            $row = $xml.CreateElement('row', $ns)
            $row.SetAttribute('r', "$number")
            $height = 18 * (1 + [Math]::Ceiling($values[4].Length / 30) + ($values[4] -split "\n").Count - 1)
            $row.SetAttribute('ht', [string][Math]::Min(405, [Math]::Max(48, $height)))
            $row.SetAttribute('customHeight', '1')
            for ($i=0; $i -lt 10; $i++) {
                $col = [char](66+$i)
                $cell = $xml.CreateElement('c', $ns)
                $cell.SetAttribute('r', "$col$number")
                $style = $sample.SelectSingleNode("m:c[@r='$($col)6']", $manager)
                if ($style -and $style.HasAttribute('s')) { $cell.SetAttribute('s', $style.GetAttribute('s')) }
                if ($i -eq 0 -or $i -eq 3) {
                    $v = $cell.AppendChild($xml.CreateElement('v', $ns))
                    $v.InnerText = if ($i -eq 0) { $date } else { [string]$values[2] }
                } else {
                    # Never convert user text to spreadsheet formulas or hyperlinks.
                    $cell.SetAttribute('t','inlineStr')
                    $inline = $cell.AppendChild($xml.CreateElement('is', $ns))
                    $inline.AppendChild($xml.CreateElement('t', $ns)).InnerText = [string]$values[$i-1]
                }
                [void]$row.AppendChild($cell)
            }
            [void]$data.AppendChild($row)
        }
        $dimension = $root.SelectSingleNode('m:dimension', $manager)
        if ($dimension) { $dimension.SetAttribute('ref', "B2:K$number") }
        $filter = $root.SelectSingleNode('m:autoFilter', $manager)
        if (!$filter) { $filter = $root.InsertAfter($xml.CreateElement('autoFilter', $ns), $data) }
        $filter.SetAttribute('ref', "B5:K$number")
        $stream = $entry.Open()
        try { $stream.SetLength(0); $xml.Save($stream) } finally { $stream.Dispose() }
    } finally { $archive.Dispose() }
    [IO.File]::Replace($tmp, $batch.file, [NullString]::Value)
    Write-Output 'saved'
} finally {
    if ([IO.File]::Exists($tmp)) { [IO.File]::Delete($tmp) }
}
