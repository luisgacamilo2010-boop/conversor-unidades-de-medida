' =============================================================================
' MedidaMestre — Instalador de Atalho na Área de Trabalho (Windows)
' =============================================================================
Option Explicit

Dim fso, shell, baseDir, desktopDir, sc, targetPath, iconPath
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

baseDir = fso.GetParentFolderName(WScript.ScriptFullName)
desktopDir = shell.SpecialFolders("Desktop")
targetPath = baseDir & "\Abrir MedidaMestre.vbs"
iconPath = baseDir & "\icons\icon.ico"

Set sc = shell.CreateShortcut(desktopDir & "\MedidaMestre.lnk")
sc.TargetPath = targetPath
sc.WorkingDirectory = baseDir
If fso.FileExists(iconPath) Then
  sc.IconLocation = iconPath & ",0"
End If
sc.Description = "MedidaMestre — Conversor Universal & Tutor de Medidas"
sc.Save

MsgBox "Atalho 'MedidaMestre' criado na Area de Trabalho com sucesso!", vbInformation, "MedidaMestre"
