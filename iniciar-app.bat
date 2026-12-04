@echo off
title MedidaMestre - Servidor Local
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0servidor-local.ps1" -Port 8080
