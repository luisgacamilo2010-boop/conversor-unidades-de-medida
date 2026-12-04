# 📐 MedidaMestre v2.0.0 — Conversor Universal & Tutor de Medidas

Aplicativo **100% local, offline e gratuito**, construído sobre a **mesma base de arquitetura do Fluxa Systems** (Electron Desktop + PWA + Mobile Android/Capacitor APK + GitHub Actions), com visual **Obsidian & Champagne Gold** (PC) e **Midnight Navy & Champagne Sand** (Mobile).

## ✨ Recursos
- **16 categorias e 120+ unidades** (Comprimento, Massa/Peso, Temperatura, Tempo, Área, Volume, Velocidade, Dados Digitais decimal e binário, Pressão, Energia, Potência, Ângulo, Frequência, Força, Consumo de Combustível e Densidade).
- **Modo Professor (Passo a Passo)**: fórmula, substituição numérica etapa por etapa, explicação do porquê funciona assim e dica de cálculo mental.
- **Modo Prática / Quiz**: 3 níveis de dificuldade com correção explicada passo a passo e estatísticas locais.
- **Histórico & Favoritos locais** (`localStorage`) + alternância entre tema **Escuro (Obsidian Gold)** e **Claro (Warm Sand)**.

## 📦 Versões e Plataformas Separadas no GitHub
- **Branch `main`**: Projeto completo unificado (PC + Mobile + Capacitor + Workflows).
- **Branch `v2.0.0-PC-Desktop`**: Versão dedicada **somente PC** (Desktop Electron + PWA + `iniciar-app.bat`).
- **Branch `v2.0.0-Mobile-Android`**: Versão dedicada **somente Mobile Android** (`mobile-android/` + `mobile-apk/` com Capacitor).
- **Tags de versão**: `v1.0.0` (versão inicial) e `v2.0.0` (Obsidian Gold PC + Mobile) disponíveis separadamente para download.
- **GitHub Actions (Downloads prontos)**: na aba **Actions**, cada versão gera automaticamente:
  - `MedidaMestre-v2.0.0-PC-Windows` (`.zip` portátil com executável Windows Electron)
  - `MedidaMestre-v2.0.0-Android-APK` (`.apk` nativo instalável no Android)

## 🚀 Como usar localmente
### No PC (Windows)
1. **Sem instalar nada (Navegador / PWA):** dê duplo clique em `iniciar-app.bat` (abre em `http://localhost:8080` e permite instalar como app no Windows).
2. **Como App Desktop Electron:** execute `npm install` e depois `npm start` (ou `npm run dist:fechado` para gerar o `.exe`).

### No Celular (Android)
- Abra `mobile-android/index.html` via PWA/GitHub Pages ou baixe o **APK** compilado na aba **Actions** do GitHub.
- Para sincronizar alterações entre PC e Mobile: `npm run sync:platforms`.
