' =============================================================================
' MedidaMestre — Inicializador Nativo Windows (Zero Dependências)
' Abre o aplicativo em janela própria em QUALQUER PC Windows sem precisar
' instalar Node.js, Python ou qualquer outro programa.
' =============================================================================
Option Explicit

Dim fso, shell, baseDir, exePath, indexPath, fileUrl, edgePaths, chromePaths, p, launched
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

baseDir = fso.GetParentFolderName(WScript.ScriptFullName)
exePath = baseDir & "\MedidaMestre-win32-x64\MedidaMestre.exe"
indexPath = baseDir & "\index.html"
fileUrl = "file:///" & Replace(indexPath, "\", "/")
launched = False

' 1. Prioridade: executável Electron compilado (se existir na pasta)
If fso.FileExists(exePath) Then
  shell.Run """" & exePath & """", 1, False
  launched = True
End If

' 2. Modo Janela de Aplicativo Nativa via Microsoft Edge (pré-instalado em todo Windows 10/11)
If Not launched Then
  edgePaths = Array( _
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", _
    "C:\Program Files\Microsoft\Edge\Application\msedge.exe" _
  )
  For Each p In edgePaths
    If fso.FileExists(p) Then
      shell.Run """" & p & """ --app=""" & fileUrl & """ --window-size=1280,820", 1, False
      launched = True
      Exit For
    End If
  Next
End If

' 3. Alternativa: modo Aplicativo via Google Chrome
If Not launched Then
  chromePaths = Array( _
    "C:\Program Files\Google\Chrome\Application\chrome.exe", _
    "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" _
  )
  For Each p In chromePaths
    If fso.FileExists(p) Then
      shell.Run """" & p & """ --app=""" & fileUrl & """ --window-size=1280,820", 1, False
      launched = True
      Exit For
    End If
  Next
End If

' 4. Fallback universal: navegador padrão do sistema
If Not launched Then
  shell.Run """" & indexPath & """", 1, False
End If
