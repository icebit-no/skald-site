# A backdrop window for the Windows takes (take.ps1): borderless, topmost, over the whole primary screen and in front,
# so the pill shows on this screen and nothing else on it is behind the acrylic. Shows a picture, or a plain colour.
#
#   powershell -File scripts/capture/backdrop.ps1 <picture.png | hex colour>
#
# Closes when its process is stopped.
param([Parameter(Mandatory)][string]$Fill)
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type -Namespace Win32 -Name Dpi -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();'
[Win32.Dpi]::SetProcessDPIAware() | Out-Null
$screen = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$form = New-Object System.Windows.Forms.Form
$form.FormBorderStyle = 'None'
$form.StartPosition = 'Manual'
$form.Bounds = $screen
$form.TopMost = $true
$form.ShowInTaskbar = $false
if (Test-Path $Fill) {
  $form.BackgroundImage = [System.Drawing.Image]::FromFile((Resolve-Path $Fill))
  $form.BackgroundImageLayout = 'Stretch'
} else {
  $form.BackColor = [System.Drawing.ColorTranslator]::FromHtml("#$Fill")
}
$form.Add_Shown({ $form.Activate() })
[System.Windows.Forms.Application]::Run($form)
