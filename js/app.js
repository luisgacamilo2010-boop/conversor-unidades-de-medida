/**
 * MedidaMestre — Controlador principal da interface, Quiz, Histórico, Favoritos e PWA
 */

(function () {
  const STORAGE_KEYS = {
    theme: 'mm_theme',
    history: 'mm_history',
    favorites: 'mm_favorites',
    quizStats: 'mm_quiz_stats',
    lastState: 'mm_last_state'
  };

  const state = {
    categoryId: 'length',
    fromUnitId: 'km',
    toUnitId: 'm',
    inputRaw: '1',
    history: loadJSON(STORAGE_KEYS.history, []),
    favorites: loadJSON(STORAGE_KEYS.favorites, []),
    quizStats: loadJSON(STORAGE_KEYS.quizStats, { correct: 0, total: 0, streak: 0, bestStreak: 0 }),
    currentQuiz: null,
    quizAnswered: false,
    deferredInstallPrompt: null
  };

  // DOM References
  const dom = {
    navTabs: document.querySelectorAll('.nav-tab'),
    tabPanels: document.querySelectorAll('.tab-panel'),
    savedCountBadge: document.getElementById('savedCountBadge'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeIcon: document.getElementById('themeIcon'),
    installAppBtn: document.getElementById('installAppBtn'),
    installModal: document.getElementById('installModal'),
    closeInstallModal: document.getElementById('closeInstallModal'),
    closeInstallModalBtn: document.getElementById('closeInstallModalBtn'),

    categorySearch: document.getElementById('categorySearch'),
    categoryGrid: document.getElementById('categoryGrid'),
    activeCategoryPill: document.getElementById('activeCategoryPill'),
    activeCategoryDesc: document.getElementById('activeCategoryDesc'),
    favoritePairBtn: document.getElementById('favoritePairBtn'),
    inputValue: document.getElementById('inputValue'),
    quickValBtns: document.querySelectorAll('[data-quick-val]'),
    fromUnit: document.getElementById('fromUnit'),
    toUnit: document.getElementById('toUnit'),
    swapUnitsBtn: document.getElementById('swapUnitsBtn'),

    operationBadge: document.getElementById('operationBadge'),
    resultValue: document.getElementById('resultValue'),
    resultSymbol: document.getElementById('resultSymbol'),
    resultEquation: document.getElementById('resultEquation'),
    copyResultBtn: document.getElementById('copyResultBtn'),
    saveHistoryBtn: document.getElementById('saveHistoryBtn'),

    equivSubtitle: document.getElementById('equivSubtitle'),
    equivalentsGrid: document.getElementById('equivalentsGrid'),

    formulaDisplay: document.getElementById('formulaDisplay'),
    stepsList: document.getElementById('stepsList'),
    whyItWorksText: document.getElementById('whyItWorksText'),
    mentalTipBox: document.getElementById('mentalTipBox'),
    mentalTipText: document.getElementById('mentalTipText'),

    // Quiz
    quizCategoryFilter: document.getElementById('quizCategoryFilter'),
    quizDifficultyFilter: document.getElementById('quizDifficultyFilter'),
    resetQuizStatsBtn: document.getElementById('resetQuizStatsBtn'),
    statCorrect: document.getElementById('statCorrect'),
    statTotal: document.getElementById('statTotal'),
    statStreak: document.getElementById('statStreak'),
    statAccuracy: document.getElementById('statAccuracy'),
    quizQuestionCat: document.getElementById('quizQuestionCat'),
    quizQuestionDiff: document.getElementById('quizQuestionDiff'),
    quizPrompt: document.getElementById('quizPrompt'),
    quizForm: document.getElementById('quizForm'),
    quizAnswerInput: document.getElementById('quizAnswerInput'),
    quizUnitSuffix: document.getElementById('quizUnitSuffix'),
    quizSubmitBtn: document.getElementById('quizSubmitBtn'),
    quizHintBtn: document.getElementById('quizHintBtn'),
    quizNextBtn: document.getElementById('quizNextBtn'),
    quizHintBox: document.getElementById('quizHintBox'),
    quizHintText: document.getElementById('quizHintText'),
    quizFeedbackBox: document.getElementById('quizFeedbackBox'),
    quizFeedbackBanner: document.getElementById('quizFeedbackBanner'),
    quizSolutionFormula: document.getElementById('quizSolutionFormula'),
    quizSolutionSteps: document.getElementById('quizSolutionSteps'),
    quizSolutionTip: document.getElementById('quizSolutionTip'),

    // Saved
    favoritesList: document.getElementById('favoritesList'),
    historyList: document.getElementById('historyList'),
    historySearch: document.getElementById('historySearch'),
    clearFavoritesBtn: document.getElementById('clearFavoritesBtn'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),

    toast: document.getElementById('toast'),
    offlineStatusPill: document.getElementById('offlineStatusPill')
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage quota errors
    }
  }

  let toastTimer = null;
  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.classList.add('hidden');
    }, 2400);
  }

  // ==================== THEME ====================
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    applyTheme(saved || 'dark');
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (dom.themeIcon) {
      dom.themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
    localStorage.setItem(STORAGE_KEYS.theme, theme);
    if (window.medidaDesktop && typeof window.medidaDesktop.setTitleBarTheme === 'function') {
      window.medidaDesktop.setTitleBarTheme(theme).catch(() => {});
    }
  }

  // ==================== TABS ====================
  function switchTab(tabName) {
    dom.navTabs.forEach(btn => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    dom.tabPanels.forEach(panel => {
      panel.classList.toggle('active', panel.id === `tab-${tabName}`);
    });
    if (tabName === 'quiz' && !state.currentQuiz) {
      loadNewQuizQuestion();
    }
    if (tabName === 'saved') {
      renderSavedLists();
    }
  }

  // ==================== CATEGORIES & CONVERTER ====================
  function renderCategories(filterText = '') {
    const q = filterText.trim().toLowerCase();
    dom.categoryGrid.innerHTML = '';

    const matches = window.UNIT_CATEGORIES.filter(cat => {
      if (!q) return true;
      if (cat.name.toLowerCase().includes(q)) return true;
      return cat.units.some(u =>
        u.name.toLowerCase().includes(q) || u.symbol.toLowerCase().includes(q)
      );
    });

    if (matches.length === 0) {
      dom.categoryGrid.innerHTML = '<span class="muted-small">Nenhuma categoria ou unidade encontrada.</span>';
      return;
    }

    matches.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cat-btn${cat.id === state.categoryId ? ' active' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(cat.id === state.categoryId));
      btn.innerHTML = `<span>${cat.icon}</span><span>${cat.name}</span>`;
      btn.addEventListener('click', () => selectCategory(cat.id));
      dom.categoryGrid.appendChild(btn);
    });
  }

  function selectCategory(catId, preferredFrom = null, preferredTo = null) {
    const cat = MathEngine.getCategory(catId);
    state.categoryId = cat.id;

    // Smart default pair per category
    const defaultPairs = {
      length: ['km', 'm'],
      mass: ['kg', 'g'],
      temperature: ['c', 'f'],
      time: ['h', 'min'],
      area: ['m2', 'cm2'],
      volume: ['l', 'ml'],
      speed: ['kmh', 'ms'],
      data: ['GB', 'MB'],
      pressure: ['atm', 'kpa'],
      energy: ['kcal', 'kj'],
      power: ['kw', 'w'],
      angle: ['deg', 'rad'],
      frequency: ['rpm', 'hz'],
      force: ['kgf', 'n'],
      fuel: ['kml', 'l100'],
      density: ['gcm3', 'kgm3']
    };

    const [defFrom, defTo] = defaultPairs[cat.id] || [cat.units[0].id, cat.units[1]?.id || cat.units[0].id];
    state.fromUnitId = preferredFrom || defFrom;
    state.toUnitId = preferredTo || defTo;

    populateUnitSelects(cat);
    renderCategories(dom.categorySearch.value);
    updateConversion();
  }

  function populateUnitSelects(cat) {
    dom.fromUnit.innerHTML = '';
    dom.toUnit.innerHTML = '';

    cat.units.forEach(u => {
      const opt1 = document.createElement('option');
      opt1.value = u.id;
      opt1.textContent = `${u.name} (${u.symbol})`;
      dom.fromUnit.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = u.id;
      opt2.textContent = `${u.name} (${u.symbol})`;
      dom.toUnit.appendChild(opt2);
    });

    dom.fromUnit.value = state.fromUnitId;
    dom.toUnit.value = state.toUnitId;
    dom.activeCategoryPill.textContent = `${cat.icon} ${cat.name}`;
    dom.activeCategoryDesc.textContent = cat.description;
  }

  function renderSteps(container, steps) {
    container.innerHTML = '';
    if (!steps || steps.length === 0) {
      container.innerHTML = '<li class="step-card"><p class="step-explain">Digite um valor numérico válido para ver o passo a passo completo.</p></li>';
      return;
    }
    steps.forEach(step => {
      const li = document.createElement('li');
      li.className = 'step-card';
      li.innerHTML = `
        <div class="step-title"></div>
        <div class="step-expr"></div>
        <p class="step-explain"></p>
      `;
      li.querySelector('.step-title').textContent = step.title;
      li.querySelector('.step-expr').textContent = step.expression;
      li.querySelector('.step-explain').textContent = step.explanation;
      container.appendChild(li);
    });
  }

  function updateConversion() {
    const numVal = MathEngine.parseLocaleNumber(state.inputRaw);
    const data = MathEngine.convert(state.categoryId, numVal, state.fromUnitId, state.toUnitId);

    dom.operationBadge.textContent = data.operationBadge;
    dom.formulaDisplay.textContent = data.formula;
    dom.whyItWorksText.textContent = data.whyItWorks;

    if (data.mentalTip) {
      dom.mentalTipBox.classList.remove('hidden');
      dom.mentalTipText.textContent = data.mentalTip;
    } else {
      dom.mentalTipBox.classList.add('hidden');
    }

    if (Number.isFinite(data.result)) {
      const formattedIn = MathEngine.formatNumber(numVal);
      const formattedOut = MathEngine.formatNumber(data.result);
      dom.resultValue.textContent = formattedOut;
      dom.resultSymbol.textContent = data.toUnit.symbol;
      dom.resultEquation.textContent = `${formattedIn} ${data.fromUnit.symbol} = ${formattedOut} ${data.toUnit.symbol}`;
    } else {
      dom.resultValue.textContent = '—';
      dom.resultSymbol.textContent = data.toUnit.symbol;
      dom.resultEquation.textContent = 'Digite um número válido acima';
    }

    renderSteps(dom.stepsList, data.steps);
    renderEquivalents(data.category, numVal, data.fromUnit);
    updateFavoriteStar();

    saveJSON(STORAGE_KEYS.lastState, {
      categoryId: state.categoryId,
      fromUnitId: state.fromUnitId,
      toUnitId: state.toUnitId,
      inputRaw: state.inputRaw
    });
  }

  function renderEquivalents(category, numVal, fromUnit) {
    dom.equivalentsGrid.innerHTML = '';
    if (!Number.isFinite(numVal)) {
      dom.equivSubtitle.textContent = 'aguardando valor';
      return;
    }
    dom.equivSubtitle.textContent = `para ${MathEngine.formatNumber(numVal)} ${fromUnit.symbol}`;

    category.units.forEach(u => {
      if (u.id === fromUnit.id) return;
      const conv = MathEngine.convert(category.id, numVal, fromUnit.id, u.id);
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'equiv-item';
      item.title = `Clique para ver o passo a passo de ${fromUnit.symbol} → ${u.symbol}`;
      item.innerHTML = `
        <span class="equiv-val">${MathEngine.formatNumber(conv.result, 4)} ${u.symbol}</span>
        <span class="equiv-unit">${u.name}</span>
      `;
      item.addEventListener('click', () => {
        state.toUnitId = u.id;
        dom.toUnit.value = u.id;
        updateConversion();
      });
      dom.equivalentsGrid.appendChild(item);
    });
  }

  // ==================== FAVORITES & HISTORY ====================
  function currentPairKey() {
    return `${state.categoryId}|${state.fromUnitId}|${state.toUnitId}`;
  }

  function isCurrentPairFavorite() {
    return state.favorites.some(f => f.key === currentPairKey());
  }

  function updateFavoriteStar() {
    const isFav = isCurrentPairFavorite();
    dom.favoritePairBtn.textContent = isFav ? '★' : '☆';
    dom.favoritePairBtn.classList.toggle('is-fav', isFav);
    dom.favoritePairBtn.title = isFav ? 'Remover dos favoritos' : 'Favoritar esta conversão';
  }

  function toggleFavorite() {
    const key = currentPairKey();
    const existingIdx = state.favorites.findIndex(f => f.key === key);
    if (existingIdx >= 0) {
      state.favorites.splice(existingIdx, 1);
      showToast('Removido dos favoritos');
    } else {
      const cat = MathEngine.getCategory(state.categoryId);
      const fromU = MathEngine.getUnit(cat, state.fromUnitId);
      const toU = MathEngine.getUnit(cat, state.toUnitId);
      state.favorites.unshift({
        key,
        categoryId: cat.id,
        categoryName: cat.name,
        categoryIcon: cat.icon,
        fromUnitId: fromU.id,
        fromSymbol: fromU.symbol,
        fromName: fromU.name,
        toUnitId: toU.id,
        toSymbol: toU.symbol,
        toName: toU.name,
        createdAt: Date.now()
      });
      showToast('⭐ Adicionado aos favoritos!');
    }
    saveJSON(STORAGE_KEYS.favorites, state.favorites);
    updateFavoriteStar();
    updateSavedBadge();
  }

  function addCurrentToHistory() {
    const numVal = MathEngine.parseLocaleNumber(state.inputRaw);
    if (!Number.isFinite(numVal)) {
      showToast('Digite um número válido antes de salvar.');
      return;
    }
    const data = MathEngine.convert(state.categoryId, numVal, state.fromUnitId, state.toUnitId);
    if (!Number.isFinite(data.result)) return;

    const entry = {
      id: Date.now() + Math.random(),
      categoryId: data.category.id,
      categoryName: data.category.name,
      categoryIcon: data.category.icon,
      fromUnitId: data.fromUnit.id,
      toUnitId: data.toUnit.id,
      inputRaw: state.inputRaw,
      equation: `${MathEngine.formatNumber(numVal)} ${data.fromUnit.symbol} = ${MathEngine.formatNumber(data.result)} ${data.toUnit.symbol}`,
      formula: data.formula,
      timestamp: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
    };

    state.history.unshift(entry);
    if (state.history.length > 60) state.history.pop();
    saveJSON(STORAGE_KEYS.history, state.history);
    updateSavedBadge();
    showToast('💾 Conversão salva no histórico!');
  }

  function updateSavedBadge() {
    dom.savedCountBadge.textContent = String(state.favorites.length + state.history.length);
  }

  function renderSavedLists() {
    // Favorites
    dom.favoritesList.innerHTML = '';
    if (state.favorites.length === 0) {
      dom.favoritesList.innerHTML = '<div class="empty-state">Nenhum favorito ainda. Clique na estrela ☆ no conversor para fixar pares frequentes.</div>';
    } else {
      state.favorites.forEach((fav, idx) => {
        const div = document.createElement('div');
        div.className = 'saved-item';
        div.innerHTML = `
          <div class="saved-item-main">
            <div class="saved-item-eq">${fav.categoryIcon} ${fav.fromName} (${fav.fromSymbol}) → ${fav.toName} (${fav.toSymbol})</div>
            <div class="saved-item-meta">${fav.categoryName}</div>
          </div>
          <button type="button" class="btn btn-ghost btn-icon" title="Remover favorito">🗑️</button>
        `;
        div.querySelector('.saved-item-main').addEventListener('click', () => {
          selectCategory(fav.categoryId, fav.fromUnitId, fav.toUnitId);
          switchTab('converter');
          showToast('Favorito carregado!');
        });
        div.querySelector('button').addEventListener('click', () => {
          state.favorites.splice(idx, 1);
          saveJSON(STORAGE_KEYS.favorites, state.favorites);
          updateFavoriteStar();
          updateSavedBadge();
          renderSavedLists();
        });
        dom.favoritesList.appendChild(div);
      });
    }

    // History
    const q = dom.historySearch.value.trim().toLowerCase();
    const filtered = state.history.filter(item =>
      !q ||
      item.equation.toLowerCase().includes(q) ||
      item.categoryName.toLowerCase().includes(q) ||
      item.formula.toLowerCase().includes(q)
    );

    dom.historyList.innerHTML = '';
    if (filtered.length === 0) {
      dom.historyList.innerHTML = '<div class="empty-state">Nenhuma conversão salva no histórico. Use o botão "Salvar no histórico" no conversor.</div>';
    } else {
      filtered.forEach(item => {
        const div = document.createElement('div');
        div.className = 'saved-item';
        div.innerHTML = `
          <div class="saved-item-main">
            <div class="saved-item-eq">${item.categoryIcon} ${item.equation}</div>
            <div class="saved-item-meta">${item.categoryName} • ${item.timestamp}</div>
          </div>
          <button type="button" class="btn btn-ghost btn-icon" title="Apagar item">🗑️</button>
        `;
        div.querySelector('.saved-item-main').addEventListener('click', () => {
          state.inputRaw = item.inputRaw;
          dom.inputValue.value = item.inputRaw;
          selectCategory(item.categoryId, item.fromUnitId, item.toUnitId);
          switchTab('converter');
          showToast('Conversão restaurada do histórico!');
        });
        div.querySelector('button').addEventListener('click', () => {
          state.history = state.history.filter(h => h.id !== item.id);
          saveJSON(STORAGE_KEYS.history, state.history);
          updateSavedBadge();
          renderSavedLists();
        });
        dom.historyList.appendChild(div);
      });
    }
  }

  // ==================== QUIZ MODE ====================
  function populateQuizFilters() {
    dom.quizCategoryFilter.innerHTML = '<option value="all">🌐 Todas as categorias</option>';
    window.UNIT_CATEGORIES.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = `${cat.icon} ${cat.name}`;
      dom.quizCategoryFilter.appendChild(opt);
    });
  }

  function renderQuizStats() {
    const { correct, total, streak } = state.quizStats;
    const acc = total > 0 ? Math.round((correct / total) * 100) : 0;
    dom.statCorrect.textContent = String(correct);
    dom.statTotal.textContent = String(total);
    dom.statStreak.textContent = String(streak);
    dom.statAccuracy.textContent = `${acc}%`;
  }

  function loadNewQuizQuestion() {
    const catFilter = dom.quizCategoryFilter.value || 'all';
    const diff = dom.quizDifficultyFilter.value || 'easy';
    const q = MathEngine.generateQuizQuestion(catFilter, diff);
    state.currentQuiz = q;
    state.quizAnswered = false;

    const sol = q.solution;
    const diffNames = { easy: '🟢 Fácil', medium: '🟡 Médio', hard: '🔴 Difícil' };

    dom.quizQuestionCat.textContent = `${sol.category.icon} ${sol.category.name}`;
    dom.quizQuestionDiff.textContent = diffNames[diff] || diff;
    dom.quizPrompt.innerHTML = `Converta <strong>${MathEngine.formatNumber(q.value)} ${sol.fromUnit.symbol}</strong> (${sol.fromUnit.name.toLowerCase()}) para <strong>${sol.toUnit.name.toLowerCase()} (${sol.toUnit.symbol})</strong>:`;
    dom.quizUnitSuffix.textContent = sol.toUnit.symbol;
    dom.quizAnswerInput.value = '';
    dom.quizAnswerInput.disabled = false;
    dom.quizSubmitBtn.disabled = false;

    dom.quizHintBox.classList.add('hidden');
    dom.quizHintText.textContent = `Fórmula: ${sol.formula}`;
    dom.quizFeedbackBox.classList.add('hidden');

    dom.quizAnswerInput.focus();
  }

  function handleQuizSubmit(e) {
    e.preventDefault();
    if (!state.currentQuiz || state.quizAnswered) return;

    const expected = state.currentQuiz.solution.result;
    const check = MathEngine.checkQuizAnswer(dom.quizAnswerInput.value, expected);
    if (!check.valid) {
      showToast('Digite um número válido (ex.: 12,5)');
      return;
    }

    state.quizAnswered = true;
    dom.quizAnswerInput.disabled = true;
    dom.quizSubmitBtn.disabled = true;

    state.quizStats.total += 1;
    if (check.correct) {
      state.quizStats.correct += 1;
      state.quizStats.streak += 1;
      state.quizStats.bestStreak = Math.max(state.quizStats.bestStreak, state.quizStats.streak);
    } else {
      state.quizStats.streak = 0;
    }
    saveJSON(STORAGE_KEYS.quizStats, state.quizStats);
    renderQuizStats();

    const sol = state.currentQuiz.solution;
    const expectedFormatted = `${MathEngine.formatNumber(expected)} ${sol.toUnit.symbol}`;

    dom.quizFeedbackBanner.className = `feedback-banner ${check.correct ? 'correct' : 'wrong'}`;
    dom.quizFeedbackBanner.textContent = check.correct
      ? `✅ Excelente! Resposta correta: ${expectedFormatted}`
      : `❌ Quase lá! Você respondeu ${MathEngine.formatNumber(check.userValue)} ${sol.toUnit.symbol}, mas o valor correto é ${expectedFormatted}. Veja abaixo como resolver:`;

    dom.quizSolutionFormula.textContent = sol.formula;
    renderSteps(dom.quizSolutionSteps, sol.steps);
    dom.quizSolutionTip.textContent = sol.mentalTip || sol.whyItWorks;
    dom.quizFeedbackBox.classList.remove('hidden');
  }

  // ==================== PWA & DESKTOP ====================
  function initPWA() {
    if (window.medidaDesktop && window.medidaDesktop.isElectron) {
      document.body.classList.add('is-electron');
      if (dom.offlineStatusPill) {
        dom.offlineStatusPill.textContent = '💻 App Desktop Local';
      }
      return;
    }

    // Register Service Worker only on http/https (localhost or GitHub Pages)
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').then(() => {
        if (dom.offlineStatusPill) dom.offlineStatusPill.textContent = '⚡ Pronto para Offline & App';
      }).catch(() => {
        if (dom.offlineStatusPill) dom.offlineStatusPill.textContent = '⚡ Modo Local Ativo';
      });
    }

    // Detect if already running as installed standalone app
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) {
      if (dom.installAppBtn) dom.installAppBtn.classList.add('hidden');
      if (dom.offlineStatusPill) dom.offlineStatusPill.textContent = '📱 Executando como App';
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      if (dom.installAppBtn) dom.installAppBtn.classList.remove('hidden');
    });

    window.addEventListener('appinstalled', () => {
      state.deferredInstallPrompt = null;
      if (dom.installAppBtn) dom.installAppBtn.classList.add('hidden');
      showToast('🎉 MedidaMestre instalado!');
    });
  }

  async function handleInstallClick() {
    if (window.medidaDesktop && typeof window.medidaDesktop.createDesktopShortcut === 'function') {
      const res = await window.medidaDesktop.createDesktopShortcut();
      showToast(res && res.ok ? '💻 Atalho criado na Área de Trabalho!' : 'Não foi possível criar o atalho.');
      return;
    }
    if (state.deferredInstallPrompt) {
      state.deferredInstallPrompt.prompt();
      const { outcome } = await state.deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        state.deferredInstallPrompt = null;
      }
    } else if (dom.installModal) {
      dom.installModal.classList.remove('hidden');
    }
  }

  // ==================== EVENT LISTENERS ====================
  function bindEvents() {
    dom.navTabs.forEach(tab => {
      tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });

    dom.themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    if (dom.installAppBtn) dom.installAppBtn.addEventListener('click', handleInstallClick);
    if (dom.closeInstallModal) dom.closeInstallModal.addEventListener('click', () => dom.installModal.classList.add('hidden'));
    if (dom.closeInstallModalBtn) dom.closeInstallModalBtn.addEventListener('click', () => dom.installModal.classList.add('hidden'));
    if (dom.installModal) {
      dom.installModal.addEventListener('click', (e) => {
        if (e.target === dom.installModal) dom.installModal.classList.add('hidden');
      });
    }

    dom.categorySearch.addEventListener('input', (e) => {
      renderCategories(e.target.value);
    });

    dom.inputValue.addEventListener('input', (e) => {
      state.inputRaw = e.target.value;
      updateConversion();
    });

    dom.quickValBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        state.inputRaw = btn.dataset.quickVal;
        dom.inputValue.value = state.inputRaw;
        updateConversion();
      });
    });

    dom.fromUnit.addEventListener('change', (e) => {
      state.fromUnitId = e.target.value;
      updateConversion();
    });

    dom.toUnit.addEventListener('change', (e) => {
      state.toUnitId = e.target.value;
      updateConversion();
    });

    dom.swapUnitsBtn.addEventListener('click', () => {
      const prevFrom = state.fromUnitId;
      state.fromUnitId = state.toUnitId;
      state.toUnitId = prevFrom;
      dom.fromUnit.value = state.fromUnitId;
      dom.toUnit.value = state.toUnitId;
      updateConversion();
    });

    dom.favoritePairBtn.addEventListener('click', toggleFavorite);
    dom.saveHistoryBtn.addEventListener('click', addCurrentToHistory);

    dom.copyResultBtn.addEventListener('click', async () => {
      const numVal = MathEngine.parseLocaleNumber(state.inputRaw);
      const data = MathEngine.convert(state.categoryId, numVal, state.fromUnitId, state.toUnitId);
      if (!Number.isFinite(data.result)) return;
      const text = `${MathEngine.formatNumber(data.result)} ${data.toUnit.symbol}`;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`📋 Copiado: ${text}`);
      } catch {
        showToast('Resultado pronto para seleção.');
      }
    });

    // Keyboard shortcut Ctrl+I to swap units
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        dom.swapUnitsBtn.click();
      }
    });

    // Quiz events
    dom.quizCategoryFilter.addEventListener('change', loadNewQuizQuestion);
    dom.quizDifficultyFilter.addEventListener('change', loadNewQuizQuestion);
    dom.quizForm.addEventListener('submit', handleQuizSubmit);
    dom.quizHintBtn.addEventListener('click', () => {
      dom.quizHintBox.classList.remove('hidden');
    });
    dom.quizNextBtn.addEventListener('click', loadNewQuizQuestion);
    dom.resetQuizStatsBtn.addEventListener('click', () => {
      state.quizStats = { correct: 0, total: 0, streak: 0, bestStreak: 0 };
      saveJSON(STORAGE_KEYS.quizStats, state.quizStats);
      renderQuizStats();
      showToast('Estatísticas do quiz zeradas.');
    });

    // Saved tab events
    dom.historySearch.addEventListener('input', renderSavedLists);
    dom.clearFavoritesBtn.addEventListener('click', () => {
      state.favorites = [];
      saveJSON(STORAGE_KEYS.favorites, []);
      updateFavoriteStar();
      updateSavedBadge();
      renderSavedLists();
      showToast('Favoritos limpos.');
    });
    dom.clearHistoryBtn.addEventListener('click', () => {
      state.history = [];
      saveJSON(STORAGE_KEYS.history, []);
      updateSavedBadge();
      renderSavedLists();
      showToast('Histórico limpo.');
    });
  }

  // ==================== BOOTSTRAP ====================
  function init() {
    initTheme();
    populateQuizFilters();
    renderQuizStats();
    bindEvents();
    initPWA();

    const last = loadJSON(STORAGE_KEYS.lastState, null);
    if (last && last.categoryId) {
      state.inputRaw = last.inputRaw || '1';
      dom.inputValue.value = state.inputRaw;
      selectCategory(last.categoryId, last.fromUnitId, last.toUnitId);
    } else {
      selectCategory('length', 'km', 'm');
    }

    updateSavedBadge();
  }

  init();
})();
