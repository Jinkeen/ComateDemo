# Local fallback for browsers without working speech recognition. No audio files.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$recognizer = [System.Speech.Recognition.SpeechRecognitionEngine]::new([Globalization.CultureInfo]::GetCultureInfo('zh-CN'))
$pcm = [IO.MemoryStream]::new()
try {
  [Console]::OpenStandardInput().CopyTo($pcm)
  $pcm.Position = 0
  $format = [System.Speech.AudioFormat.SpeechAudioFormatInfo]::new(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
  $recognizer.LoadGrammar([System.Speech.Recognition.DictationGrammar]::new())
  $recognizer.SetInputToAudioStream($pcm, $format)
  while ($true) {
    try { $item = $recognizer.Recognize([TimeSpan]::FromSeconds(2)) }
    catch [System.InvalidOperationException] {
      if ($pcm.Position -ge $pcm.Length) { break }
      throw
    }
    if (!$item) { break }
    [Console]::Write($item.Text)
  }
} finally {
  $recognizer.Dispose()
  $pcm.Dispose()
}
