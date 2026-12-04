/**
 * MedidaMestre v2.1.0 — Controlador principal da interface (PC & Mobile)
 * Zero emojis: utiliza ícones SVG minimalistas via window.AppIcons.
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

  const dom = {
    sidebar: document.getElementById('sidebar'),
    toggleSidebarBtn: document.getElementById('toggleSidebarBtn'),
    headerViewTitle: document.getElementById('headerViewTitle'),
    navTabs: document.querySelectorAll('.nav-tab'),
    tabPanels: document.querySelectorAll('.tab-panel'),
    savedCountBadge: document.getElementById('savedCountBadge'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeChoices: document.querySelectorAll('[data-theme-choice]'),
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

    favoritesList: document.getElementById('favoritesList'),
    historyList: document.getElementById('historyList'),
    historySearch: document.getElementById('historySearch'),
    clearFavoritesBtn: document.getElementById('clearFavoritesBtn'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),

    toast: document.getElementById('toast'),
    offlineStatusPill: document.getElementById('offlineStatusPill')
  };

  function iconSvg(name, size = 15) {
    return window.AppIcons ? window.AppIcons.svg(name, size) : '';
  }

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
      // ignore
    }
  }

  let toastTimer = null;
  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.add('hidden'), 2400);
  }

  // ==================== THEME ====================
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme) || 'dark';
    applyTheme(saved);
  }

  function applyTheme(theme) {
    const valid = ['dark', 'beige', 'light'].includes(theme) ? theme : 'dark';
    document.documentElement.setAttribute('data-theme', valid);
    localStorage.setItem(STORAGE_KEYS.theme, valid);
    dom.themeChoices.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.themeChoice === valid);
    });
    if (window.medidaDesktop && typeof window.medidaDesktop.setTitleBarTheme === 'function') {
      window.medidaDesktop.setTitleBarTheme(valid).catch(() => {});
    }
  }

  function cycleTheme() {
    const order = ['dark', 'beige', 'light'];
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    applyTheme(next);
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
    if (dom.headerViewTitle) {
      if (tabName === 'converter') {
        const cat = MathEngine.getCategory(state.categoryId);
        dom.headerViewTitle.textContent = cat.name;
      } else if (tabName === 'quiz') {
        dom.headerViewTitle.textContent = 'Praticar / Quiz';
      } else if (tabName === 'saved') {
        dom.headerViewTitle.textContent = 'Histórico e Favoritos';
      }
    }
    if (tabName === 'quiz' && !state.currentQuiz) {
      loadNewQuizQuestion();
    }
    if (tabName === 'saved') {
      renderSavedLists();
    }
  }

  // ==================== CATEGORIES ====================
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
      dom.categoryGrid.innerHTML = '<div class="muted-label" style="padding:8px;">Nenhuma unidade encontrada.</div>';
      return;
    }

    const isSidebarGrouped = dom.categoryGrid.classList.contains('sidebar-categories');

    if (isSidebarGrouped) {
      const groupOrder = ['Básicas', 'Física & Engenharia', 'Cotidiano & Digital'];
      groupOrder.forEach(groupName => {
        const items = matches.filter(c => (c.group || 'Básicas') === groupName);
        if (items.length === 0) return;
        const lbl = document.createElement('div');
        lbl.className = 'nav-group-label';
        lbl.textContent = groupName;
        dom.categoryGrid.appendChild(lbl);

        items.forEach(cat => dom.categoryGrid.appendChild(createCategoryButton(cat)));
      });
    } else {
      matches.forEach(cat => dom.categoryGrid.appendChild(createCategoryButton(cat)));
    }
  }

  function createCategoryButton(cat) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-btn${cat.id === state.categoryId ? ' active' : ''}`;
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', String(cat.id === state.categoryId));
    btn.innerHTML = `${iconSvg(cat.icon, 15)}<span>${cat.name}</span>`;
    btn.addEventListener('click', () => {
      selectCategory(cat.id);
      switchTab('converter');
    });
    return btn;
  }

  function selectCategory(catId, preferredFrom = null, preferredTo = null) {
    const cat = MathEngine.getCategory(catId);
    state.categoryId = cat.id;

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
    renderCategories(dom.categorySearch ? dom.categorySearch.value : '');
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
    if (dom.activeCategoryPill) {
      dom.activeCategoryPill.innerHTML = `${iconSvg(cat.icon, 14)}<span>${cat.name}</span>`;
    }
    if (dom.activeCategoryDesc) {
      dom.activeCategoryDesc.textContent = cat.description;
    }
    if (dom.headerViewTitle) {
      dom.headerViewTitle.textContent = cat.name;
    }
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
      item.title = `Ver passo a passo de ${fromUnit.symbol} para ${u.symbol}`;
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
    if (!dom.favoritePairBtn) return;
    const isFav = isCurrentPairFavorite();
    dom.favoritePairBtn.classList.toggle('is-fav', isFav);
    dom.favoritePairBtn.title = isFav ? 'Remover dos favoritos' : 'Favoritar esta conversão';
  }

  function toggleFavorite() {
    const key = currentPairKey();
    const existingIdx = state.favorites.findIndex(f => f.key === key);
    if (existingIdx >= 0) {
      state.favorites.splice(existingIdx, 1);
      showToast('Removido dos favoritos.');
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
      showToast('Adicionado aos favoritos.');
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
    showToast('Conversão salva no histórico.');
  }

  function updateSavedBadge() {
    if (dom.savedCountBadge) {
      dom.savedCountBadge.textContent = String(state.favorites.length + state.history.length);
    }
  }

  function renderSavedLists() {
    dom.favoritesList.innerHTML = '';
    if (state.favorites.length === 0) {
      dom.favoritesList.innerHTML = '<div class="empty-state">Nenhum favorito salvo. Use o ícone de estrela no conversor para fixar pares frequentes.</div>';
    } else {
      state.favorites.forEach((fav, idx) => {
        const div = document.createElement('div');
        div.className = 'saved-item';
        div.innerHTML = `
          <div class="saved-item-main">
            <div class="saved-item-eq">${fav.fromName} (${fav.fromSymbol}) → ${fav.toName} (${fav.toSymbol})</div>
            <div class="saved-item-meta">${fav.categoryName}</div>
          </div>
          <button type="button" class="icon-btn" title="Remover favorito">${iconSvg('trash', 14)}</button>
        `;
        div.querySelector('.saved-item-main').addEventListener('click', () => {
          selectCategory(fav.categoryId, fav.fromUnitId, fav.toUnitId);
          switchTab('converter');
          showToast('Favorito carregado.');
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

    const q = dom.historySearch ? dom.historySearch.value.trim().toLowerCase() : '';
    const filtered = state.history.filter(item =>
      !q ||
      item.equation.toLowerCase().includes(q) ||
      item.categoryName.toLowerCase().includes(q) ||
      item.formula.toLowerCase().includes(q)
    );

    dom.historyList.innerHTML = '';
    if (filtered.length === 0) {
      dom.historyList.innerHTML = '<div class="empty-state">Nenhuma conversão salva no histórico.</div>';
    } else {
      filtered.forEach(item => {
        const div = document.createElement('div');
        div.className = 'saved-item';
        div.innerHTML = `
          <div class="saved-item-main">
            <div class="saved-item-eq">${item.equation}</div>
            <div class="saved-item-meta">${item.categoryName} • ${item.timestamp}</div>
          </div>
          <button type="button" class="icon-btn" title="Apagar item">${iconSvg('trash', 14)}</button>
        `;
        div.querySelector('.saved-item-main').addEventListener('click', () => {
          state.inputRaw = item.inputRaw;
          dom.inputValue.value = item.inputRaw;
          selectCategory(item.categoryId, item.fromUnitId, item.toUnitId);
          switchTab('converter');
          showToast('Conversão restaurada.');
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
    dom.quizCategoryFilter.innerHTML = '<option value="all">Todas as categorias</option>';
    window.UNIT_CATEGORIES.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = cat.name;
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
    const diffNames = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };

    dom.quizQuestionCat.innerHTML = `${iconSvg(sol.category.icon, 14)}<span>${sol.category.name}</span>`;
    dom.quizQuestionDiff.textContent = `Nível: ${diffNames[diff] || diff}`;
    dom.quizPrompt.innerHTML = `Converta <strong>${MathEngine.formatNumber(q.value)} ${sol.fromUnit.symbol}</strong> (${sol.fromUnit.name.toLowerCase()}) para <strong>${sol.toUnit.name.toLowerCase()} (${sol.toUnit.symbol})</strong>:`;
    dom.quizUnitSuffix.textContent = sol.toUnit.symbol;
    dom.quizAnswerInput.value = '';
    dom.quizAnswerInput.disabled = false;
    dom.quizSubmitBtn.disabled = false;

    dom.quizHintBox.classList.add('hidden');
    dom.quizHintText.textContent = sol.formula;
    dom.quizFeedbackBox.classList.add('hidden');

    dom.quizAnswerInput.focus();
  }

  function handleQuizSubmit(e) {
    e.preventDefault();
    if (!state.currentQuiz || state.quizAnswered) return;

    const expected = state.currentQuiz.solution.result;
    const check = MathEngine.checkQuizAnswer(dom.quizAnswerInput.value, expected);
    if (!check.valid) {
      showToast('Digite um número válido (ex.: 12,5).');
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
      ? `Correto! O resultado exato é ${expectedFormatted}.`
      : `Incorreto. Você informou ${MathEngine.formatNumber(check.userValue)} ${sol.toUnit.symbol}, mas o valor correto é ${expectedFormatted}.`;

    dom.quizSolutionFormula.textContent = sol.formula;
    renderSteps(dom.quizSolutionSteps, sol.steps);
    dom.quizSolutionTip.textContent = sol.mentalTip || sol.whyItWorks;
    dom.quizFeedbackBox.classList.remove('hidden');
  }

  // ==================== PWA, DESKTOP & ANDROID APK ====================
  function initPWA() {
    if (window.medidaDesktop && window.medidaDesktop.isElectron) {
      document.body.classList.add('is-electron');
      if (dom.offlineStatusPill) dom.offlineStatusPill.textContent = 'Aplicativo Desktop Local';
      return;
    }

    const isCapacitorNative = Boolean(
      window.Capacitor &&
      (typeof window.Capacitor.isNativePlatform === 'function' ? window.Capacitor.isNativePlatform() : true)
    );
    if (isCapacitorNative) {
      document.body.classList.add('is-android-apk');
      if (dom.installAppBtn) dom.installAppBtn.classList.add('hidden');
      if (dom.offlineStatusPill) dom.offlineStatusPill.textContent = 'Aplicativo Android Nativo (Offline)';
      return;
    }

    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').then(() => {
        if (dom.offlineStatusPill) dom.offlineStatusPill.textContent = 'Pronto para Offline e Instalação';
      }).catch(() => {});
    }

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone && dom.offlineStatusPill) {
      dom.offlineStatusPill.textContent = 'Executando em modo Aplicativo';
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
    });

    window.addEventListener('appinstalled', () => {
      state.deferredInstallPrompt = null;
      showToast('MedidaMestre instalado com sucesso.');
    });
  }

  async function handleInstallClick() {
    if (window.medidaDesktop && typeof window.medidaDesktop.createDesktopShortcut === 'function') {
      const res = await window.medidaDesktop.createDesktopShortcut();
      showToast(res && res.ok ? 'Atalho criado na Área de Trabalho.' : 'Não foi possível criar o atalho.');
      return;
    }
    if (state.deferredInstallPrompt) {
      state.deferredInstallPrompt.prompt();
      const { outcome } = await state.deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') state.deferredInstallPrompt = null;
    } else if (dom.installModal) {
      dom.installModal.classList.remove('hidden');
    }
  }

  // ==================== EVENTS ====================
  function bindEvents() {
    dom.navTabs.forEach(tab => {
      tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });

    if (dom.toggleSidebarBtn && dom.sidebar) {
      dom.toggleSidebarBtn.addEventListener('click', () => {
        dom.sidebar.classList.toggle('collapsed');
      });
    }

    if (dom.themeToggleBtn) {
      dom.themeToggleBtn.addEventListener('click', cycleTheme);
    }

    dom.themeChoices.forEach(btn => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.themeChoice));
    });

    if (dom.installAppBtn) dom.installAppBtn.addEventListener('click', handleInstallClick);
    if (dom.closeInstallModal) dom.closeInstallModal.addEventListener('click', () => dom.installModal.classList.add('hidden'));
    if (dom.closeInstallModalBtn) dom.closeInstallModalBtn.addEventListener('click', () => dom.installModal.classList.add('hidden'));
    if (dom.installModal) {
      dom.installModal.addEventListener('click', (e) => {
        if (e.target === dom.installModal) dom.installModal.classList.add('hidden');
      });
    }

    if (dom.categorySearch) {
      dom.categorySearch.addEventListener('input', (e) => renderCategories(e.target.value));
    }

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
        showToast(`Copiado: ${text}`);
      } catch {
        showToast('Resultado pronto para seleção.');
      }
    });

    document.addEventListener('contextmenu', (e) => {
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
      }
    });

    document.addEventListener('keydown', (e) => {
      const key = String(e.key || '').toUpperCase();
      const ctrl = Boolean(e.ctrlKey || e.metaKey);
      if (key === 'F12' || (ctrl && e.shiftKey && ['I', 'J', 'C'].includes(key)) || (ctrl && ['U', 'S'].includes(key))) {
        e.preventDefault();
        return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        dom.swapUnitsBtn.click();
      }
    });

    dom.quizCategoryFilter.addEventListener('change', loadNewQuizQuestion);
    dom.quizDifficultyFilter.addEventListener('change', loadNewQuizQuestion);
    dom.quizForm.addEventListener('submit', handleQuizSubmit);
    dom.quizHintBtn.addEventListener('click', () => dom.quizHintBox.classList.remove('hidden'));
    dom.quizNextBtn.addEventListener('click', loadNewQuizQuestion);
    dom.resetQuizStatsBtn.addEventListener('click', () => {
      state.quizStats = { correct: 0, total: 0, streak: 0, bestStreak: 0 };
      saveJSON(STORAGE_KEYS.quizStats, state.quizStats);
      renderQuizStats();
      showToast('Estatísticas zeradas.');
    });

    if (dom.historySearch) dom.historySearch.addEventListener('input', renderSavedLists);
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

  function startSplashBinaryRain(canvas) {
    if (!canvas || !canvas.getContext) return () => {};
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let running = true;

    const fontSize = 15;
    let cols = 0;
    let drops = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.max(12, Math.floor(canvas.width / fontSize));
      drops = Array.from({ length: cols }, () => Math.random() * -24);
    }

    resize();
    window.addEventListener('resize', resize);

    const theme = document.documentElement.getAttribute('data-theme') || 'dark';
    const fadeFill = theme === 'light' ? 'rgba(238, 240, 243, 0.14)' : 'rgba(11, 12, 16, 0.14)';
    const digitColor = theme === 'light' ? '#9a6b38' : '#d4a97a';
    const leadColor = theme === 'light' ? '#5c3d1e' : '#f4d9b8';

    let lastFrame = 0;
    function draw(ts) {
      if (!running) return;
      if (ts - lastFrame >= 42) {
        lastFrame = ts;
        ctx.fillStyle = fadeFill;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = `600 ${fontSize}px Consolas, monospace`;

        for (let i = 0; i < cols; i++) {
          const y = drops[i] * fontSize;
          if (y > 0) {
            const bit = Math.random() > 0.5 ? '1' : '0';
            ctx.fillStyle = Math.random() > 0.82 ? leadColor : digitColor;
            ctx.fillText(bit, i * fontSize, y);
          }
          if (y > canvas.height && Math.random() > 0.96) {
            drops[i] = 0;
          }
          drops[i] += 0.85;
        }
      }
      rafId = requestAnimationFrame(draw);
    }

    rafId = requestAnimationFrame(draw);
    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }

  function runSplashScreen() {
    const splash = document.getElementById('appSplash');
    const bar = document.getElementById('splashProgressBar');
    const status = document.getElementById('splashStatusText');
    const canvas = document.getElementById('splashBinaryCanvas');
    if (!splash) return;

    const stopRain = startSplashBinaryRain(canvas);

    const steps = [
      { delay: 220, pct: '38%', text: 'Carregando 16 categorias e 120+ unidades...' },
      { delay: 680, pct: '74%', text: 'Preparando Modo Professor e Quiz...' },
      { delay: 1120, pct: '100%', text: 'Pronto.' }
    ];

    steps.forEach((s) => {
      setTimeout(() => {
        if (bar) bar.style.width = s.pct;
        if (status) status.textContent = s.text;
      }, s.delay);
    });

    setTimeout(() => {
      splash.classList.add('splash-hide');
      setTimeout(() => {
        stopRain();
        splash.remove();
      }, 400);
    }, 1480);
  }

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
    runSplashScreen();
  }

  init();
})();
