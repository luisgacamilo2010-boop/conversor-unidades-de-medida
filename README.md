# 📐 MedidaMestre — Conversor & Tutor de Medidas

Aplicativo **100% local, offline e gratuito** para converter unidades de medida, visualizar os cálculos detalhados e aprender a fazer as operações passo a passo.

## ✨ Recursos
- **16 categorias de grandezas** (mais de 120 unidades): Comprimento, Massa/Peso, Temperatura, Tempo, Área, Volume/Capacidade, Velocidade, Dados Digitais (decimal e binário), Pressão, Energia, Potência, Ângulo, Frequência, Força, Consumo de Combustível e Densidade.
- **Modo Professor (Passo a Passo)**: mostra a fórmula, cada etapa do cálculo substituindo os números, explicação do porquê funciona assim (escada métrica, fator `3,6`, escalas térmicas, relação inversa em `L/100km`, etc.) e dicas de cálculo mental.
- **Modo Prática / Quiz**: perguntas por categoria e dificuldade (`Fácil`, `Médio`, `Difícil`), estatísticas salvas localmente e correção completa passo a passo.
- **Histórico & Favoritos**: tudo salvo localmente no seu dispositivo (`localStorage`), sem enviar dados para a internet.
- **Tema Claro e Escuro** e interface responsiva.
- **Funciona no navegador e como App instalado no PC (PWA)**: ambos têm exatamente o mesmo funcionamento, podendo ser usados em janelas separadas.

## 🚀 Como usar
### Opção 1 — Abrir no navegador e/ou instalar como App no PC (Recomendado)
1. Dê um duplo clique em **`iniciar-app.bat`**.
2. O aplicativo abrirá automaticamente em `http://localhost:8080`.
3. Para instalar como aplicativo independente no Windows, clique no botão **💻 Instalar App** no topo (ou no ícone de instalação na barra de endereço do Chrome/Edge).
4. Depois de instalado, o app funciona **100% offline** mesmo quando o servidor local não estiver aberto (graças ao Service Worker em cache local)!

### Opção 2 — Abrir direto o arquivo
- Você também pode abrir o arquivo **`index.html`** diretamente no navegador com duplo clique (nessa opção o conversor, quiz, histórico e favoritos funcionam normalmente, apenas a instalação PWA requer `iniciar-app.bat`).
