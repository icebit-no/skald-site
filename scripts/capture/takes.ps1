# The takes the site shows of Skald's theme System on Windows 11, in nynorsk and bokmål: takes.sh's counterpart.
# Windows in dark mode, as the macOS clip is.
#
#   powershell -File scripts/capture/takes.ps1 <work dir>
#
# Needs SKALD_TARGET (take.ps1), ffmpeg on the path, and a Python with Pillow and NumPy as PYTHON (python by default).
param([Parameter(Mandatory)][string]$Work)
$ErrorActionPreference = 'Stop'
$python = if ($env:PYTHON) { $env:PYTHON } else { 'python' }
New-Item -ItemType Directory -Force "$Work\raw" | Out-Null

# Acrylic blurs and tints what is behind it; over a plain colour it would be a flat grey plate, so the takes stand
# over backdrop-windows.py's picture, drawn for the whole screen, the same in both languages.
Add-Type -AssemblyName System.Windows.Forms
Add-Type -Namespace Win32 -Name Dpi -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();'
[Win32.Dpi]::SetProcessDPIAware() | Out-Null
$screen = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
& $python -I "$PSScriptRoot\backdrop-windows.py" "$Work\raw\desk.png" $screen.Width $screen.Height

$take = "$PSScriptRoot\take.ps1"
& $take $Work system-windows-nn 7 "$Work\raw\desk.png" --theme system --nynorsk --speak 2600 --late 800 --tail 1500 --text 'Eg kjem litt seinare i dag.'
& $take $Work system-windows-nb 7 "$Work\raw\desk.png" --theme system --speak 2600 --late 800 --tail 1500 --text 'Jeg kommer litt senere i dag.'
