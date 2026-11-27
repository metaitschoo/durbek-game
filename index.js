/* ==========================================================================
   BEK_GAME — Pure Vanilla JS (ES6+) Application Engine
   Includes:
   - 16 Playable Mini-Games across 4 age brackets (3-5, 6-9, 10-15, 16-20)
   - Web Crypto API (PBKDF2) password hashing & localStorage persistence
   - Live search, age filters, sorting, popular games slider, dark/light theme
   - Backend-gated Telegram integration placeholder (no tokens/passwords exposed)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEYS = {
    USERS: 'bek_game_users_v1',
    SESSION: 'bek_game_session_login_v1',
    GUEST_STATS: 'bek_game_guest_stats_v1',
    THEME: 'bek_game_theme_v1'
  };

  // Verified external photography URLs with graceful styled fallback UI on error
  const GAMES_CATALOG = [
    // A. 3-5 YOSH (4 games)
    {
      id: 'colors-hunt',
      ageGroup: '3-5',
      ageLabel: '3–5 yosh',
      emoji: '🎨',
      title: 'Ranglarni topish',
      description: 'Ekrandagi rangga qarab mos rang tugmasini toping va ball yig\'ing.',
      rating: '4.9',
      popularity: 95,
      image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'shapes-match',
      ageGroup: '3-5',
      ageLabel: '3–5 yosh',
      emoji: '⭐',
      title: 'Shakllarni moslashtirish',
      description: 'Doira, kvadrat, uchburchak va yulduzni o\'z joyiga joylashtiring.',
      rating: '4.8',
      popularity: 88,
      image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'animals-find',
      ageGroup: '3-5',
      ageLabel: '3–5 yosh',
      emoji: '🦁',
      title: 'Hayvonlarni topish',
      description: 'Quvnoq hayvonlarni tanlang, ovozli signal eshiting va ball to\'plang.',
      rating: '4.9',
      popularity: 92,
      image: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'memory-match',
      ageGroup: '3-5',
      ageLabel: '3–5 yosh',
      emoji: '🃏',
      title: 'Memory Match',
      description: 'Yopiq kartochkalarni ochib, bir xil hayvon juftliklarini toping.',
      rating: '4.9',
      popularity: 94,
      image: 'https://images.unsplash.com/photo-1606503153255-59d8b8b82176?auto=format&fit=crop&w=800&q=80'
    },

    // B. 6-9 YOSH (4 games)
    {
      id: 'fast-math',
      ageGroup: '6-9',
      ageLabel: '6–9 yosh',
      emoji: '➕',
      title: 'Tezkor matematika',
      description: 'Qo\'shish, ayirish, ko\'paytirish va bo\'lish misollarini vaqtga qarshi yeching.',
      rating: '4.8',
      popularity: 91,
      image: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'word-builder',
      ageGroup: '6-9',
      ageLabel: '6–9 yosh',
      emoji: '🔤',
      title: 'So\'z yasash',
      description: 'Aralash harflardan yashirin so\'zni toping va ball jamg\'aring.',
      rating: '4.7',
      popularity: 84,
      image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'logic-sequence',
      ageGroup: '6-9',
      ageLabel: '6–9 yosh',
      emoji: '🔢',
      title: 'Mantiqiy ketma-ketlik',
      description: 'Sonlar va belgilar ketma-ketligidagi qonuniyatni aniqlang.',
      rating: '4.8',
      popularity: 86,
      image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'math-challenge',
      ageGroup: '6-9',
      ageLabel: '6–9 yosh',
      emoji: '🏆',
      title: 'Matematika Challenge',
      description: 'Ketma-ket savollar seriyasida rekord natija o\'rnating.',
      rating: '4.9',
      popularity: 90,
      image: 'https://images.unsplash.com/photo-1518133910546-b6c2fb7d79e3?auto=format&fit=crop&w=800&q=80'
    },

    // C. 10-15 YOSH (4 games)
    {
      id: 'game-2048',
      ageGroup: '10-15',
      ageLabel: '10–15 yosh',
      emoji: '🧩',
      title: '2048',
      description: 'Klaviatura yoki sensor surish orqali plitkalarni birlashtirib 2048 ga intiling.',
      rating: '5.0',
      popularity: 99,
      image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'maze-runner',
      ageGroup: '10-15',
      ageLabel: '10–15 yosh',
      emoji: '🧭',
      title: 'Labirint',
      description: 'Chalkash labirintdan chiqish yo\'lini toping va marra nuqtasiga yeting.',
      rating: '4.8',
      popularity: 89,
      image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'iq-test',
      ageGroup: '10-15',
      ageLabel: '10–15 yosh',
      emoji: '🧠',
      title: 'IQ Test',
      description: 'Mantiqiy masalalarni yeching, javoblarni tekshiring va IQ ko\'rsatkichingizni ko\'ring.',
      rating: '4.9',
      popularity: 93,
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'number-puzzle',
      ageGroup: '10-15',
      ageLabel: '10–15 yosh',
      emoji: '🔀',
      title: 'Sonli jumboq',
      description: 'Aralashgan raqamlarni 1 dan 8 gacha tartibga keltiring.',
      rating: '4.7',
      popularity: 85,
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80'
    },

    // D. 16-20 YOSH (4 games)
    {
      id: 'advanced-iq',
      ageGroup: '16-20',
      ageLabel: '16–20 yosh',
      emoji: '⚡',
      title: 'Advanced IQ Test',
      description: 'Murakkab analitik savollar va yuqori darajadagi mantiqiy sinov.',
      rating: '4.9',
      popularity: 92,
      image: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'reaction-test',
      ageGroup: '16-20',
      ageLabel: '16–20 yosh',
      emoji: '⏱️',
      title: 'Reaction Test',
      description: 'Ekran yashil rangga kirishi bilan tezkor bosing — vaqt millisekundlarda o\'lchanadi.',
      rating: '4.9',
      popularity: 96,
      image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'chess-puzzles',
      ageGroup: '16-20',
      ageLabel: '16–20 yosh',
      emoji: '♟️',
      title: 'Shaxmat jumboqlari',
      description: 'Shaxmat taxtasida to\'g\'ri yurishni tanlab taktik masalani yeching.',
      rating: '5.0',
      popularity: 97,
      image: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'strategic-challenge',
      ageGroup: '16-20',
      ageLabel: '16–20 yosh',
      emoji: '🎯',
      title: 'Strategic Challenge',
      description: 'Murakkab sonli ketma-ketliklar va strategik ball hisoblash musobaqasi.',
      rating: '4.8',
      popularity: 90,
      image: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=800&q=80'
    }
  ];

  // Application State
  const state = {
    ageFilter: 'all',
    searchQuery: '',
    sortBy: 'popularity',
    sliderIndex: 0,
    activeGameId: null,
    gameRunning: false,
    gameScore: 0,
    gameSeconds: 0,
    timerInterval: null,
    cleanupGameListeners: null
  };

  // DOM References
  const dom = {};

  function cacheDom() {
    const ids = [
      'preloader', 'toastContainer', 'brandLogo', 'searchInput', 'clearSearchBtn',
      'profileBtn', 'headerAvatar', 'headerUserName', 'headerUserPoints',
      'authButtonsGroup', 'openLoginBtn', 'openRegisterBtn', 'themeToggleBtn',
      'mobileMenuBtn', 'ageNavBar', 'startGamesHeroBtn', 'featuredQuickPlayBtn',
      'heroTotalPoints', 'heroFeaturedImg', 'heroFeaturedBadge', 'heroFeaturedTitle',
      'heroFeaturedDesc', 'heroPlaySelectedBtn', 'sliderPrevBtn', 'sliderNextBtn',
      'popularSliderTrack', 'filterPillsContainer', 'resultsCountLabel', 'sortSelect',
      'filteredResultsArea', 'filteredSectionTitle', 'filteredSectionSubtitle',
      'resetFiltersBtn', 'filteredGamesGrid', 'emptyGamesState', 'emptyResetBtn',
      'ageGroupsContainer', 'footerYear', 'registerModal', 'registerForm',
      'regName', 'regAge', 'regLogin', 'regPassword', 'regNameError',
      'regAgeError', 'regLoginError', 'regPasswordError', 'switchToLoginBtn',
      'loginModal', 'loginForm', 'loginUsername', 'loginPassword', 'loginErrorBox',
      'switchToRegisterBtn', 'profileModal', 'profileBigAvatar', 'profileModalTitle',
      'profileMetaText', 'profileGamesPlayed', 'profileTotalPoints',
      'profileBestScore', 'profileRecordsCount', 'profileRecordsList',
      'switchAccountBtn', 'logoutBtn', 'gameModal', 'gameModalAgeTag',
      'gameModalTitle', 'gameHudScore', 'gameHudTimer', 'gameHudBest',
      'gameStartBtn', 'gameRestartBtn', 'gameWinBanner', 'gameWinTitle',
      'gameWinSummary', 'gamePlayAgainFromBannerBtn', 'gameFeedbackBar', 'gameStage'
    ];
    ids.forEach((id) => {
      dom[id] = document.getElementById(id);
    });
  }

  /* ==========================================================================
     Toast & Web Audio Feedback (Zero external audio dependencies)
     ========================================================================== */
  function showToast(message, type = 'info') {
    if (!dom.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast-item ${type}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.22s ease';
      setTimeout(() => toast.remove(), 240);
    }, 3200);
  }

  function playTone(freq = 520, duration = 0.12, type = 'sine') {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
      setTimeout(() => ctx.close().catch(() => {}), (duration + 0.05) * 1000);
    } catch (_) {
      // Ignore audio block before user gesture
    }
  }

  /* ==========================================================================
     Web Crypto API (PBKDF2) Password Hashing & Storage
     ========================================================================== */
  function bytesToHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function hexToBytes(hex) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
    }
    return bytes;
  }

  async function hashPasswordPBKDF2(password, saltHex = null) {
    const enc = new TextEncoder();
    const saltBytes = saltHex
      ? hexToBytes(saltHex)
      : crypto.getRandomValues(new Uint8Array(16));

    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );

    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: saltBytes,
        iterations: 120000,
        hash: 'SHA-256'
      },
      keyMaterial,
      256
    );

    return {
      salt: bytesToHex(saltBytes),
      hash: bytesToHex(derivedBits)
    };
  }

  function loadUsersMap() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USERS);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveUsersMap(usersMap) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(usersMap));
  }

  function getGuestStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.GUEST_STATS);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      gamesPlayed: 0,
      totalPoints: 0,
      bestScore: 0,
      records: {}
    };
  }

  function saveGuestStats(stats) {
    localStorage.setItem(STORAGE_KEYS.GUEST_STATS, JSON.stringify(stats));
  }

  function getCurrentUser() {
    const login = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!login) return null;
    const users = loadUsersMap();
    return users[login.toLowerCase()] || null;
  }

  function getActiveStats() {
    const user = getCurrentUser();
    if (user) {
      return user.stats || { gamesPlayed: 0, totalPoints: 0, bestScore: 0, records: {} };
    }
    return getGuestStats();
  }

  function updateActiveStats(mutatorFn) {
    const user = getCurrentUser();
    if (user) {
      const users = loadUsersMap();
      const key = user.login.toLowerCase();
      users[key].stats = users[key].stats || { gamesPlayed: 0, totalPoints: 0, bestScore: 0, records: {} };
      mutatorFn(users[key].stats);
      saveUsersMap(users);
      return users[key].stats;
    } else {
      const guest = getGuestStats();
      mutatorFn(guest);
      saveGuestStats(guest);
      return guest;
    }
  }

  /**
   * Backend-gated Telegram integration placeholder.
   * Never place a bot token in frontend HTML/JS or send passwords/hashes.
   */
  async function notifyBackendTelegramMilestone(payload) {
    const endpoint = '/api/telegram/notify'; // Configure on a secure backend server
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      // Intentionally gated: only runs when a real backend route responds cleanly.
      const safePayload = {
        playerName: String(payload.playerName || 'O\'yinchi'),
        gameTitle: String(payload.gameTitle || ''),
        score: Number(payload.score || 0)
      };
      void endpoint;
      void safePayload;
    } catch (_) {
      // Silent no-op when no backend server is attached
    }
  }

  /* ==========================================================================
     UI Sync: Header, Profile, Theme, Modals
     ========================================================================== */
  function syncAuthAndProfileUI() {
    const user = getCurrentUser();
    const stats = getActiveStats();

    if (dom.heroTotalPoints) {
      dom.heroTotalPoints.textContent = String(stats.totalPoints || 0);
    }

    if (user) {
      dom.profileBtn.classList.remove('hidden');
      dom.authButtonsGroup.classList.add('hidden');
      const initial = (user.name || 'B').trim().charAt(0).toUpperCase();
      dom.headerAvatar.textContent = initial;
      dom.headerUserName.textContent = user.name;
      dom.headerUserPoints.textContent = `${stats.totalPoints || 0} ball`;
    } else {
      dom.profileBtn.classList.add('hidden');
      dom.authButtonsGroup.classList.remove('hidden');
    }
  }

  function openProfileModal() {
    const user = getCurrentUser();
    const stats = getActiveStats();
    const recordsObj = stats.records || {};
    const recordEntries = Object.entries(recordsObj);

    const displayName = user ? user.name : 'Mehmon o\'yinchi';
    dom.profileBigAvatar.textContent = displayName.trim().charAt(0).toUpperCase();
    dom.profileModalTitle.textContent = displayName;
    dom.profileMetaText.textContent = user
      ? `Yosh: ${user.age} • Login: @${user.login}`
      : 'Yosh: — • Demo mehmon rejimi';

    dom.profileGamesPlayed.textContent = String(stats.gamesPlayed || 0);
    dom.profileTotalPoints.textContent = String(stats.totalPoints || 0);
    dom.profileBestScore.textContent = String(stats.bestScore || 0);
    dom.profileRecordsCount.textContent = String(recordEntries.length);

    dom.profileRecordsList.innerHTML = '';
    if (!recordEntries.length) {
      dom.profileRecordsList.innerHTML = '<div class="record-row"><span>Hali rekordlar yo\'q</span><strong>0 ball</strong></div>';
    } else {
      recordEntries
        .sort((a, b) => b[1] - a[1])
        .forEach(([gameId, score]) => {
          const game = GAMES_CATALOG.find((g) => g.id === gameId);
          const row = document.createElement('div');
          row.className = 'record-row';
          row.innerHTML = `<span>${game ? `${game.emoji} ${game.title}` : gameId}</span><strong>${score} ball</strong>`;
          dom.profileRecordsList.appendChild(row);
        });
    }

    openModal('profileModal');
  }

  function applyTheme(theme) {
    const validTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', validTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, validTheme);

    const sunEl = dom.themeToggleBtn.querySelector('.theme-icon-sun');
    const moonEl = dom.themeToggleBtn.querySelector('.theme-icon-moon');
    if (validTheme === 'light') {
      sunEl.classList.add('hidden');
      moonEl.classList.remove('hidden');
    } else {
      sunEl.classList.remove('hidden');
      moonEl.classList.add('hidden');
    }
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('hidden');
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('hidden');
    if (modalId === 'gameModal') {
      teardownActiveGame();
    }
  }

  /* ==========================================================================
     Registration & Returning Login Handlers
     ========================================================================== */
  function clearRegisterErrors() {
    dom.regNameError.textContent = '';
    dom.regAgeError.textContent = '';
    dom.regLoginError.textContent = '';
    dom.regPasswordError.textContent = '';
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    clearRegisterErrors();

    const name = dom.regName.value.trim();
    const age = Number(dom.regAge.value);
    const login = dom.regLogin.value.trim();
    const password = dom.regPassword.value;

    let hasError = false;
    if (name.length < 2) {
      dom.regNameError.textContent = 'Ism kamida 2 ta harfdan iborat bo\'lsin.';
      hasError = true;
    }
    if (!Number.isInteger(age) || age < 3 || age > 20) {
      dom.regAgeError.textContent = 'Yosh 3 dan 20 gacha bo\'lishi kerak.';
      hasError = true;
    }
    if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(login)) {
      dom.regLoginError.textContent = 'Login 3–24 belgi (harf, raqam, _, ., -).';
      hasError = true;
    }
    if (password.length < 6) {
      dom.regPasswordError.textContent = 'Parol kamida 6 ta belgidan iborat bo\'lsin.';
      hasError = true;
    }
    if (hasError) return;

    const users = loadUsersMap();
    const key = login.toLowerCase();
    if (users[key]) {
      dom.regLoginError.textContent = 'Bu login allaqachon band. Boshqa login tanlang yoki kiring.';
      return;
    }

    try {
      const { salt, hash } = await hashPasswordPBKDF2(password);
      const guest = getGuestStats();

      users[key] = {
        name,
        age,
        login,
        salt,
        passwordHash: hash,
        createdAt: new Date().toISOString(),
        stats: {
          gamesPlayed: guest.gamesPlayed || 0,
          totalPoints: guest.totalPoints || 0,
          bestScore: guest.bestScore || 0,
          records: { ...(guest.records || {}) }
        }
      };

      saveUsersMap(users);
      localStorage.setItem(STORAGE_KEYS.SESSION, key);

      syncAuthAndProfileUI();
      renderCatalog();
      closeModal('registerModal');
      dom.registerForm.reset();
      showToast(`Xush kelibsiz, ${name}! Profilingiz tayyor.`, 'success');
      playTone(660, 0.16, 'triangle');
    } catch (err) {
      showToast('Ro\'yxatdan o\'tishda xatolik yuz berdi.', 'error');
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    dom.loginErrorBox.classList.add('hidden');
    dom.loginErrorBox.textContent = '';

    const loginInput = dom.loginUsername.value.trim().toLowerCase();
    const passwordInput = dom.loginPassword.value;

    if (!loginInput || !passwordInput) {
      dom.loginErrorBox.textContent = 'Login va parolni kiriting.';
      dom.loginErrorBox.classList.remove('hidden');
      return;
    }

    const users = loadUsersMap();
    const account = users[loginInput];

    if (!account || !account.salt || !account.passwordHash) {
      dom.loginErrorBox.textContent = 'Login yoki parol noto\'g\'ri!';
      dom.loginErrorBox.classList.remove('hidden');
      playTone(220, 0.2, 'sawtooth');
      return;
    }

    const computed = await hashPasswordPBKDF2(passwordInput, account.salt);
    if (computed.hash !== account.passwordHash) {
      dom.loginErrorBox.textContent = 'Login yoki parol noto\'g\'ri!';
      dom.loginErrorBox.classList.remove('hidden');
      playTone(220, 0.2, 'sawtooth');
      return;
    }

    localStorage.setItem(STORAGE_KEYS.SESSION, loginInput);
    syncAuthAndProfileUI();
    renderCatalog();
    closeModal('loginModal');
    dom.loginForm.reset();
    showToast(`Qaytganingiz bilan, ${account.name}!`, 'success');
    playTone(620, 0.15, 'triangle');
  }

  function handleLogout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    syncAuthAndProfileUI();
    renderCatalog();
    closeModal('profileModal');
    showToast('Akkauntdan chiqdingiz.', 'info');
  }

  /* ==========================================================================
     Catalog, Hero Slider, Search, Age Filters & Sorting
     ========================================================================== */
  function getPopularGames() {
    return [...GAMES_CATALOG].sort((a, b) => b.popularity - a.popularity).slice(0, 6);
  }

  function renderHeroFeaturedAndSlider() {
    const popular = getPopularGames();
    const idx = ((state.sliderIndex % popular.length) + popular.length) % popular.length;
    const current = popular[idx];

    if (current && dom.heroFeaturedImg) {
      dom.heroFeaturedImg.src = current.image;
      dom.heroFeaturedImg.alt = current.title;
      dom.heroFeaturedImg.onerror = () => {
        dom.heroFeaturedImg.src = 'https://placehold.co/900x520/121830/00f0ff?text=BEK_GAME';
      };
      dom.heroFeaturedBadge.textContent = `MASHHUR • ${current.ageLabel.toUpperCase()} • ★ ${current.rating}`;
      dom.heroFeaturedTitle.textContent = current.title;
      dom.heroFeaturedDesc.textContent = current.description;
      dom.heroPlaySelectedBtn.onclick = () => openGameModal(current.id);
    }

    const visibleThree = [0, 1, 2].map((offset) => popular[(idx + offset) % popular.length]);
    dom.popularSliderTrack.innerHTML = '';

    visibleThree.forEach((game, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `slider-mini-card ${i === 0 ? 'active-slide' : ''}`;
      btn.innerHTML = `
        <img class="slider-mini-thumb" src="${game.image}" alt="${game.title}">
        <div class="slider-mini-info">
          <div class="slider-mini-name">${game.emoji} ${game.title}</div>
          <div class="slider-mini-age">${game.ageLabel} • ★ ${game.rating}</div>
        </div>
      `;
      const thumb = btn.querySelector('img');
      thumb.onerror = () => {
        thumb.src = 'https://placehold.co/96x96/121830/00f0ff?text=BG';
      };
      btn.addEventListener('click', () => {
        state.sliderIndex = popular.findIndex((item) => item.id === game.id);
        renderHeroFeaturedAndSlider();
        openGameModal(game.id);
      });
      dom.popularSliderTrack.appendChild(btn);
    });
  }

  function createGameCardElement(game) {
    const stats = getActiveStats();
    const best = (stats.records && stats.records[game.id]) || 0;

    const card = document.createElement('article');
    card.className = 'game-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${game.title} o'yinini ochish`);

    card.innerHTML = `
      <div class="game-card-media">
        <img src="${game.image}" alt="${game.title}" loading="lazy">
        <div class="card-top-badges">
          <span class="card-age-tag">${game.ageLabel}</span>
          <span class="card-rating-tag">★ ${game.rating}</span>
        </div>
      </div>
      <div class="game-card-body">
        <h3 class="game-card-title">${game.emoji} ${game.title}</h3>
        <p class="game-card-desc">${game.description}</p>
        <div class="game-card-footer">
          <span class="card-record-hint">Rekord: <strong>${best}</strong></span>
          <button type="button" class="btn btn-neon btn-sm play-trigger-btn">O'ynash</button>
        </div>
      </div>
    `;

    const img = card.querySelector('img');
    img.addEventListener('error', () => {
      const fallback = document.createElement('div');
      fallback.className = 'img-fallback-box';
      fallback.innerHTML = `
        <span class="img-fallback-emoji">${game.emoji}</span>
        <span class="img-fallback-label">${game.title}</span>
      `;
      img.replaceWith(fallback);
    }, { once: true });

    const launch = (ev) => {
      ev.stopPropagation();
      openGameModal(game.id);
    };

    card.addEventListener('click', () => openGameModal(game.id));
    card.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        openGameModal(game.id);
      }
    });
    card.querySelector('.play-trigger-btn').addEventListener('click', launch);

    return card;
  }

  function sortGamesList(list) {
    const copy = [...list];
    if (state.sortBy === 'name-asc') {
      copy.sort((a, b) => a.title.localeCompare(b.title, 'uz'));
    } else if (state.sortBy === 'name-desc') {
      copy.sort((a, b) => b.title.localeCompare(a.title, 'uz'));
    } else {
      copy.sort((a, b) => b.popularity - a.popularity);
    }
    return copy;
  }

  function syncActiveFilterButtons() {
    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.filter === state.ageFilter);
    });
    document.querySelectorAll('.age-nav-item').forEach((navItem) => {
      navItem.classList.toggle('active', navItem.dataset.ageFilter === state.ageFilter);
    });
  }

  function renderCatalog() {
    syncActiveFilterButtons();

    const q = state.searchQuery.trim().toLowerCase();
    const isFilteredOrSearching = state.ageFilter !== 'all' || q.length > 0;

    const matching = sortGamesList(
      GAMES_CATALOG.filter((g) => {
        const matchesAge = state.ageFilter === 'all' || g.ageGroup === state.ageFilter;
        const matchesQuery =
          !q ||
          g.title.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q) ||
          g.ageLabel.toLowerCase().includes(q);
        return matchesAge && matchesQuery;
      })
    );

    dom.resultsCountLabel.textContent = `${matching.length} ta o'yin ko'rsatilmoqda`;

    if (isFilteredOrSearching) {
      dom.ageGroupsContainer.classList.add('hidden');
      dom.filteredResultsArea.classList.remove('hidden');

      const ageTitleMap = {
        all: 'Barcha yosh toifalari',
        '3-5': '3–5 yosh — Kichkintoylar',
        '6-9': '6–9 yosh — Boshlang\'ich sinf',
        '10-15': '10–15 yosh — O\'smirlar',
        '16-20': '16–20 yosh — Yoshlar'
      };
      dom.filteredSectionTitle.textContent = ageTitleMap[state.ageFilter] || 'Qidiruv natijalari';
      dom.filteredSectionSubtitle.textContent = q
        ? `"${state.searchQuery.trim()}" bo'yicha ${matching.length} ta natija`
        : `${matching.length} ta o'yin topildi`;

      dom.filteredGamesGrid.innerHTML = '';
      if (!matching.length) {
        dom.filteredGamesGrid.classList.add('hidden');
        dom.emptyGamesState.classList.remove('hidden');
      } else {
        dom.emptyGamesState.classList.add('hidden');
        dom.filteredGamesGrid.classList.remove('hidden');
        matching.forEach((g) => dom.filteredGamesGrid.appendChild(createGameCardElement(g)));
      }
    } else {
      dom.filteredResultsArea.classList.add('hidden');
      dom.ageGroupsContainer.classList.remove('hidden');

      ['3-5', '6-9', '10-15', '16-20'].forEach((groupKey) => {
        const gridEl = document.getElementById(`grid-${groupKey}`);
        if (!gridEl) return;
        gridEl.innerHTML = '';
        const groupGames = sortGamesList(GAMES_CATALOG.filter((g) => g.ageGroup === groupKey));
        groupGames.forEach((g) => gridEl.appendChild(createGameCardElement(g)));
      });
    }
  }

  function resetAllFilters() {
    state.ageFilter = 'all';
    state.searchQuery = '';
    if (dom.searchInput) dom.searchInput.value = '';
    if (dom.clearSearchBtn) dom.clearSearchBtn.classList.add('hidden');
    renderCatalog();
  }

  /* ==========================================================================
     Game Modal Shell, Timer, Score & Victory System
     ========================================================================== */
  function setGameFeedback(text, status = '') {
    dom.gameFeedbackBar.textContent = text;
    dom.gameFeedbackBar.className = `game-feedback-bar ${status}`.trim();
  }

  function updateHud() {
    dom.gameHudScore.textContent = String(state.gameScore);
    dom.gameHudTimer.textContent = `${state.gameSeconds}s`;
    const stats = getActiveStats();
    const best = (stats.records && stats.records[state.activeGameId]) || 0;
    dom.gameHudBest.textContent = String(Math.max(best, state.gameScore));
  }

  function addGameScore(points, isWin = false) {
    if (points > 0) {
      state.gameScore += points;
      playTone(740, 0.12, 'triangle');
    }
    updateHud();

    const earned = state.gameScore;
    const gameMeta = GAMES_CATALOG.find((g) => g.id === state.activeGameId);

    updateActiveStats((stats) => {
      stats.totalPoints = (stats.totalPoints || 0) + Math.max(0, points);
      if (earned > (stats.bestScore || 0)) {
        stats.bestScore = earned;
      }
      stats.records = stats.records || {};
      const prevRecord = stats.records[state.activeGameId] || 0;
      if (earned > prevRecord) {
        stats.records[state.activeGameId] = earned;
      }
    });

    syncAuthAndProfileUI();

    if (isWin && gameMeta) {
      triggerVictoryBanner(gameMeta.title, earned);
    }
  }

  function triggerVictoryBanner(gameTitle, finalScore) {
    state.gameRunning = false;
    stopTimer();
    dom.gameWinTitle.textContent = `${gameTitle} — A'lo natija!`;
    dom.gameWinSummary.textContent = `Yakuniy ball: ${finalScore} • Vaqt: ${state.gameSeconds}s`;
    dom.gameWinBanner.classList.remove('hidden');
    playTone(880, 0.22, 'triangle');

    const user = getCurrentUser();
    notifyBackendTelegramMilestone({
      playerName: user ? user.name : 'Mehmon',
      gameTitle,
      score: finalScore
    });
  }

  function startTimer() {
    stopTimer();
    state.timerInterval = setInterval(() => {
      if (!state.gameRunning) return;
      state.gameSeconds += 1;
      updateHud();
    }, 1000);
  }

  function stopTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function teardownActiveGame() {
    state.gameRunning = false;
    stopTimer();
    if (typeof state.cleanupGameListeners === 'function') {
      state.cleanupGameListeners();
      state.cleanupGameListeners = null;
    }
  }

  function openGameModal(gameId) {
    const game = GAMES_CATALOG.find((g) => g.id === gameId);
    if (!game) return;

    teardownActiveGame();
    state.activeGameId = game.id;
    state.gameScore = 0;
    state.gameSeconds = 0;
    state.gameRunning = false;

    dom.gameModalAgeTag.textContent = `${game.ageLabel.toUpperCase()}`;
    dom.gameModalTitle.textContent = `${game.emoji} ${game.title}`;
    dom.gameWinBanner.classList.add('hidden');
    dom.gameStage.innerHTML = `<p class="mini-sub">${game.description}<br><br>"Boshlash" tugmasini bosing va o'yinni boshlang!</p>`;
    setGameFeedback('Tayyormisiz? O\'yinni boshlash uchun "Boshlash" tugmasini bosing.');
    updateHud();
    openModal('gameModal');
  }

  function startOrRestartCurrentGame() {
    if (!state.activeGameId) return;
    teardownActiveGame();

    state.gameScore = 0;
    state.gameSeconds = 0;
    state.gameRunning = true;
    dom.gameWinBanner.classList.add('hidden');
    dom.gameStage.innerHTML = '';

    updateActiveStats((stats) => {
      stats.gamesPlayed = (stats.gamesPlayed || 0) + 1;
    });
    syncAuthAndProfileUI();
    updateHud();
    startTimer();

    const launchers = {
      'colors-hunt': initColorsHuntGame,
      'shapes-match': initShapesMatchGame,
      'animals-find': initAnimalsFindGame,
      'memory-match': initMemoryMatchGame,
      'fast-math': initFastMathGame,
      'word-builder': initWordBuilderGame,
      'logic-sequence': initLogicSequenceGame,
      'math-challenge': initMathChallengeGame,
      'game-2048': init2048Game,
      'maze-runner': initMazeGame,
      'iq-test': initQuizGame.bind(null, 'iq'),
      'number-puzzle': initNumberPuzzleGame,
      'advanced-iq': initQuizGame.bind(null, 'adv-iq'),
      'reaction-test': initReactionGame,
      'chess-puzzles': initChessPuzzleGame,
      'strategic-challenge': initStrategicChallengeGame
    };

    const runner = launchers[state.activeGameId];
    if (runner) {
      runner(dom.gameStage);
    }
  }

  /* ==========================================================================
     16 Playable Mini-Games Implementations
     ========================================================================== */

  // 1. 3-5: Ranglarni topish
  function initColorsHuntGame(stage) {
    const palette = [
      { name: 'Qizil', hex: '#ef4444' },
      { name: 'Ko\'k', hex: '#3b82f6' },
      { name: 'Yashil', hex: '#10b981' },
      { name: 'Sariq', hex: '#eab308' },
      { name: 'Binafsha', hex: '#a855f7' },
      { name: 'Pushti', hex: '#ec4899' }
    ];
    let rounds = 0;

    function nextRound() {
      if (!state.gameRunning) return;
      if (rounds >= 8) {
        addGameScore(0, true);
        return;
      }
      rounds += 1;
      const target = palette[Math.floor(Math.random() * palette.length)];
      const choices = [...palette].sort(() => Math.random() - 0.5).slice(0, 4);
      if (!choices.some((c) => c.name === target.name)) {
        choices[0] = target;
        choices.sort(() => Math.random() - 0.5);
      }

      stage.innerHTML = `
        <div class="mini-prompt">Bosqich ${rounds}/8 — "${target.name}" rangni toping!</div>
        <div class="color-target-swatch" style="background:${target.hex}"></div>
        <div class="color-choices-grid"></div>
      `;
      setGameFeedback('Ekran rangiga mos tugmani bosing.');

      const grid = stage.querySelector('.color-choices-grid');
      choices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'color-choice-btn';
        btn.style.background = choice.hex;
        btn.textContent = choice.name;
        btn.addEventListener('click', () => {
          if (!state.gameRunning) return;
          if (choice.name === target.name) {
            setGameFeedback(`Barakalla! "${choice.name}" to'g'ri topildi (+15 ball).`, 'good');
            addGameScore(15, rounds >= 8);
            if (rounds < 8) setTimeout(nextRound, 380);
          } else {
            playTone(210, 0.18, 'sawtooth');
            setGameFeedback(`Bu "${choice.name}". Qayta urinib ko'ring!`, 'bad');
          }
        });
        grid.appendChild(btn);
      });
    }

    nextRound();
  }

  // 2. 3-5: Shakllarni moslashtirish
  function initShapesMatchGame(stage) {
    const shapes = [
      { id: 'circle', label: 'Doira', icon: '⚪' },
      { id: 'square', label: 'Kvadrat', icon: '🟦' },
      { id: 'triangle', label: 'Uchburchak', icon: '🔺' },
      { id: 'star', label: 'Yulduz', icon: '⭐' }
    ];
    let selectedShape = null;
    let matchedCount = 0;

    stage.innerHTML = `
      <div class="mini-prompt">Shaklni tanlang va uni mos joyga qo'ying!</div>
      <div class="shapes-arena" id="piecesRow"></div>
      <div class="shapes-arena" id="slotsRow" style="margin-top:22px;"></div>
    `;
    setGameFeedback('Avval shakl tugmasini bosing, keyin mos katakni tanlang.');

    const piecesRow = stage.querySelector('#piecesRow');
    const slotsRow = stage.querySelector('#slotsRow');

    [...shapes].sort(() => Math.random() - 0.5).forEach((sh) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shape-piece-btn';
      btn.dataset.shape = sh.id;
      btn.innerHTML = `<span>${sh.icon}</span><span>${sh.label}</span>`;
      btn.addEventListener('click', () => {
        if (!state.gameRunning || btn.classList.contains('matched')) return;
        stage.querySelectorAll('.shape-piece-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedShape = sh.id;
        setGameFeedback(`"${sh.label}" tanlandi — endi mos joyni bosing.`);
      });
      piecesRow.appendChild(btn);
    });

    shapes.forEach((sh) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'shape-slot';
      slot.dataset.target = sh.id;
      slot.innerHTML = `<span style="font-size:1.5rem;opacity:0.45">${sh.icon}</span><span>${sh.label}</span>`;
      slot.addEventListener('click', () => {
        if (!state.gameRunning || slot.classList.contains('matched')) return;
        if (!selectedShape) {
          setGameFeedback('Oldin yuqoridagi shakllardan birini tanlang!', 'bad');
          return;
        }
        if (selectedShape === sh.id) {
          slot.classList.add('matched');
          slot.innerHTML = `<span style="font-size:1.7rem">${sh.icon}</span><span>Joylandi!</span>`;
          const pieceBtn = piecesRow.querySelector(`[data-shape="${sh.id}"]`);
          if (pieceBtn) {
            pieceBtn.classList.remove('selected');
            pieceBtn.classList.add('matched');
          }
          selectedShape = null;
          matchedCount += 1;
          setGameFeedback(`Zo'r! ${sh.label} to'g'ri joylashtirildi (+25 ball).`, 'good');
          addGameScore(25, matchedCount === shapes.length);
        } else {
          playTone(200, 0.18, 'sawtooth');
          setGameFeedback(`Bu joy "${sh.label}" uchun. Boshqa joyni sinab ko'ring!`, 'bad');
        }
      });
      slotsRow.appendChild(slot);
    });
  }

  // 3. 3-5: Hayvonlarni topish
  function initAnimalsFindGame(stage) {
    const animals = [
      { name: 'Sher', emoji: '🦁', tone: 220 },
      { name: 'Mushuk', emoji: '🐱', tone: 580 },
      { name: 'Kuchukcha', emoji: '🐶', tone: 420 },
      { name: 'Fil', emoji: '🐘', tone: 165 },
      { name: 'Quyon', emoji: '🐰', tone: 680 },
      { name: 'Maymun', emoji: '🐵', tone: 510 }
    ];
    let round = 0;

    function nextAnimal() {
      if (!state.gameRunning) return;
      if (round >= 6) {
        addGameScore(0, true);
        return;
      }
      round += 1;
      const target = animals[Math.floor(Math.random() * animals.length)];
      const pool = [...animals].sort(() => Math.random() - 0.5).slice(0, 4);
      if (!pool.some((a) => a.name === target.name)) {
        pool[1] = target;
      }

      stage.innerHTML = `
        <div class="mini-prompt">Savol ${round}/6 — "${target.name}" qayerda?</div>
        <div class="animal-grid"></div>
      `;
      setGameFeedback('Kerakli hayvon kartochkasini bosing.');
      playTone(target.tone, 0.18, 'sine');

      const grid = stage.querySelector('.animal-grid');
      pool.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'animal-card-btn';
        btn.innerHTML = `<span class="animal-emoji">${item.emoji}</span><span>${item.name}</span>`;
        btn.addEventListener('click', () => {
          if (!state.gameRunning) return;
          if (item.name === target.name) {
            playTone(item.tone, 0.2, 'triangle');
            setGameFeedback(`To'g'ri! Bu ${item.name} (+20 ball).`, 'good');
            addGameScore(20, round >= 6);
            if (round < 6) setTimeout(nextAnimal, 420);
          } else {
            playTone(190, 0.18, 'sawtooth');
            setGameFeedback(`Bu ${item.name}. "${target.name}" ni toping!`, 'bad');
          }
        });
        grid.appendChild(btn);
      });
    }

    nextAnimal();
  }

  // 4. 3-5: Memory Match
  function initMemoryMatchGame(stage) {
    const icons = ['🐶', '🐱', '🐸', '🦊'];
    const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
    let flipped = [];
    let matchedPairs = 0;
    let lock = false;

    stage.innerHTML = `
      <div class="mini-prompt">Bir xil hayvon kartochkalarini toping!</div>
      <div class="memory-grid"></div>
    `;
    setGameFeedback('2 ta kartochkani ochib juftlik hosil qiling.');

    const grid = stage.querySelector('.memory-grid');
    deck.forEach((icon, idx) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'memory-tile';
      tile.dataset.idx = String(idx);
      tile.textContent = '?';

      tile.addEventListener('click', () => {
        if (!state.gameRunning || lock) return;
        if (tile.classList.contains('flipped') || tile.classList.contains('matched')) return;

        tile.classList.add('flipped');
        tile.textContent = icon;
        flipped.push({ tile, icon });
        playTone(540, 0.08, 'sine');

        if (flipped.length === 2) {
          lock = true;
          const [first, second] = flipped;
          if (first.icon === second.icon) {
            first.tile.classList.add('matched');
            second.tile.classList.add('matched');
            matchedPairs += 1;
            flipped = [];
            lock = false;
            const won = matchedPairs === icons.length;
            setGameFeedback(`Juftlik topildi (${icon})! +25 ball`, 'good');
            addGameScore(25, won);
          } else {
            setTimeout(() => {
              first.tile.classList.remove('flipped');
              second.tile.classList.remove('flipped');
              first.tile.textContent = '?';
              second.tile.textContent = '?';
              flipped = [];
              lock = false;
              setGameFeedback('Mos kelmadi, yana urining.');
            }, 650);
          }
        }
      });

      grid.appendChild(tile);
    });
  }

  // 5. 6-9: Tezkor matematika
  function initFastMathGame(stage) {
    let solved = 0;
    const goal = 8;

    function renderProblem() {
      if (!state.gameRunning) return;
      if (solved >= goal) {
        addGameScore(0, true);
        return;
      }

      const ops = ['+', '-', '×', '÷'];
      const op = ops[Math.floor(Math.random() * ops.length)];
      let a = 2;
      let b = 2;
      let answer = 4;

      if (op === '+') {
        a = Math.floor(Math.random() * 25) + 5;
        b = Math.floor(Math.random() * 25) + 5;
        answer = a + b;
      } else if (op === '-') {
        a = Math.floor(Math.random() * 25) + 15;
        b = Math.floor(Math.random() * 14) + 1;
        answer = a - b;
      } else if (op === '×') {
        a = Math.floor(Math.random() * 9) + 2;
        b = Math.floor(Math.random() * 9) + 2;
        answer = a * b;
      } else {
        b = Math.floor(Math.random() * 8) + 2;
        answer = Math.floor(Math.random() * 9) + 2;
        a = b * answer;
      }

      stage.innerHTML = `
        <div class="mini-prompt">Misol ${solved + 1}/${goal}</div>
        <div class="quiz-equation">${a} ${op} ${b} = ?</div>
        <form class="answer-inline-form" id="mathForm">
          <input type="number" class="game-number-input" id="mathAnswerInput" placeholder="Javob" required autofocus>
          <button type="submit" class="btn btn-neon">Tekshirish</button>
        </form>
      `;
      setGameFeedback('Tez va aniq javob bering!');

      const input = stage.querySelector('#mathAnswerInput');
      input.focus();

      stage.querySelector('#mathForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (!state.gameRunning) return;
        const val = Number(input.value);
        if (val === answer) {
          solved += 1;
          const isWin = solved >= goal;
          setGameFeedback(`To'g'ri! ${a} ${op} ${b} = ${answer} (+20 ball)`, 'good');
          addGameScore(20, isWin);
          if (!isWin) renderProblem();
        } else {
          playTone(200, 0.18, 'sawtooth');
          setGameFeedback(`Noto'g'ri! Qayta hisoblang.`, 'bad');
          input.value = '';
          input.focus();
        }
      });
    }

    renderProblem();
  }

  // 6. 6-9: So'z yasash
  function initWordBuilderGame(stage) {
    const words = [
      { word: 'KITOB', hint: 'Bilim manbai' },
      { word: 'MAKTAB', hint: 'O\'qish maskani' },
      { word: 'QUYOSH', hint: 'Yorug\'lik manbai' },
      { word: 'DOST', hint: 'Sodiq hamroh' },
      { word: 'OLMA', hint: 'Shirin meva' }
    ];
    let idx = 0;

    function renderWordRound() {
      if (!state.gameRunning) return;
      if (idx >= words.length) {
        addGameScore(0, true);
        return;
      }
      const entry = words[idx];
      const scrambled = entry.word.split('').sort(() => Math.random() - 0.5);
      if (scrambled.join('') === entry.word) scrambled.reverse();

      stage.innerHTML = `
        <div class="mini-prompt">So'z ${idx + 1}/${words.length} — Ishora: ${entry.hint}</div>
        <div class="letter-tiles-row">
          ${scrambled.map((ch) => `<span class="letter-chip">${ch}</span>`).join('')}
        </div>
        <form class="answer-inline-form" id="wordForm">
          <input type="text" class="game-number-input" id="wordInput" placeholder="SO'ZNI YOZING" style="text-transform:uppercase;width:210px;" required>
          <button type="submit" class="btn btn-neon">Tasdiqlash</button>
        </form>
      `;
      setGameFeedback('Aralash harflardan so\'zni yig\'ing.');
      const input = stage.querySelector('#wordInput');
      input.focus();

      stage.querySelector('#wordForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (!state.gameRunning) return;
        const guess = input.value.trim().toUpperCase();
        if (guess === entry.word) {
          idx += 1;
          const won = idx >= words.length;
          setGameFeedback(`Barakalla! "${entry.word}" so'zi topildi (+30 ball)!`, 'good');
          addGameScore(30, won);
          if (!won) renderWordRound();
        } else {
          playTone(210, 0.18, 'sawtooth');
          setGameFeedback('Harflarni qayta tekshirib ko\'ring!', 'bad');
        }
      });
    }

    renderWordRound();
  }

  // 7. 6-9: Mantiqiy ketma-ketlik
  function initLogicSequenceGame(stage) {
    const sequences = [
      { seq: ['2', '4', '6', '8', '?'], answer: '10', choices: ['9', '10', '12', '14'] },
      { seq: ['5', '10', '15', '20', '?'], answer: '25', choices: ['22', '24', '25', '30'] },
      { seq: ['1', '3', '6', '10', '?'], answer: '15', choices: ['13', '14', '15', '16'] },
      { seq: ['3', '6', '12', '24', '?'], answer: '48', choices: ['36', '42', '48', '50'] },
      { seq: ['20', '17', '14', '11', '?'], answer: '8', choices: ['9', '8', '7', '6'] }
    ];
    let step = 0;

    function renderSeq() {
      if (!state.gameRunning) return;
      if (step >= sequences.length) {
        addGameScore(0, true);
        return;
      }
      const item = sequences[step];
      stage.innerHTML = `
        <div class="mini-prompt">Ketma-ketlik ${step + 1}/${sequences.length}</div>
        <div class="letter-tiles-row">
          ${item.seq.map((s) => `<span class="letter-chip">${s}</span>`).join('')}
        </div>
        <div class="options-grid-2"></div>
      `;
      setGameFeedback('So\'roq belgisi o\'rniga qaysi son keladi?');

      const grid = stage.querySelector('.options-grid-2');
      item.choices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-choice-btn';
        btn.textContent = choice;
        btn.addEventListener('click', () => {
          if (!state.gameRunning) return;
          if (choice === item.answer) {
            step += 1;
            const won = step >= sequences.length;
            setGameFeedback(`To'g'ri javob: ${choice} (+25 ball)!`, 'good');
            addGameScore(25, won);
            if (!won) renderSeq();
          } else {
            playTone(200, 0.18, 'sawtooth');
            setGameFeedback('Qonuniyatni yana bir bor kuzating!', 'bad');
          }
        });
        grid.appendChild(btn);
      });
    }

    renderSeq();
  }

  // 8. 6-9: Matematika Challenge
  function initMathChallengeGame(stage) {
    const questions = [
      { q: '(6 + 4) × 2 = ?', ans: 20, opts: [14, 16, 20, 24] },
      { q: '48 ÷ 6 + 7 = ?', ans: 15, opts: [13, 15, 16, 18] },
      { q: '9 × 7 - 13 = ?', ans: 50, opts: [46, 50, 52, 56] },
      { q: '100 - (35 + 25) = ?', ans: 40, opts: [35, 40, 45, 50] },
      { q: '12 × 3 + 14 = ?', ans: 50, opts: [48, 50, 52, 60] },
      { q: '81 ÷ 9 × 4 = ?', ans: 36, opts: [27, 32, 36, 45] }
    ];
    let idx = 0;

    function renderQ() {
      if (!state.gameRunning) return;
      if (idx >= questions.length) {
        addGameScore(0, true);
        return;
      }
      const qObj = questions[idx];
      stage.innerHTML = `
        <div class="mini-prompt">Challenge ${idx + 1}/${questions.length}</div>
        <div class="quiz-equation">${qObj.q}</div>
        <div class="options-grid-2"></div>
      `;
      setGameFeedback('To\'g\'ri javobni tanlang.');

      const grid = stage.querySelector('.options-grid-2');
      qObj.opts.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-choice-btn';
        btn.textContent = String(opt);
        btn.addEventListener('click', () => {
          if (!state.gameRunning) return;
          if (opt === qObj.ans) {
            idx += 1;
            const won = idx >= questions.length;
            setGameFeedback(`A'lo! Javob ${opt} (+25 ball)`, 'good');
            addGameScore(25, won);
            if (!won) renderQ();
          } else {
            playTone(200, 0.18, 'sawtooth');
            setGameFeedback(`Xato! ${opt} to'g'ri emas.`, 'bad');
          }
        });
        grid.appendChild(btn);
      });
    }

    renderQ();
  }

  // 9. 10-15: 2048 (Keyboard + Swipe + Mobile D-Pad)
  function init2048Game(stage) {
    let grid = Array.from({ length: 4 }, () => Array(4).fill(0));

    function spawnTile() {
      const empty = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (grid[r][c] === 0) empty.push([r, c]);
        }
      }
      if (!empty.length) return false;
      const [r, c] = empty[Math.floor(Math.random() * empty.length)];
      grid[r][c] = Math.random() < 0.85 ? 2 : 4;
      return true;
    }

    function slideRowLeft(row) {
      const compact = row.filter((v) => v !== 0);
      const merged = [];
      let gained = 0;
      let reached2048 = false;

      for (let i = 0; i < compact.length; i++) {
        if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
          const sum = compact[i] * 2;
          merged.push(sum);
          gained += sum;
          if (sum >= 2048) reached2048 = true;
          i += 1;
        } else {
          merged.push(compact[i]);
        }
      }
      while (merged.length < 4) merged.push(0);
      return { row: merged, gained, reached2048 };
    }

    function rotateRight(mat) {
      return mat[0].map((_, c) => mat.map((r) => r[c]).reverse());
    }

    function moveDirection(dir) {
      if (!state.gameRunning) return;
      let working = grid.map((r) => [...r]);
      const rotations = { left: 0, down: 1, right: 2, up: 3 }[dir] ?? 0;

      for (let i = 0; i < rotations; i++) working = rotateRight(working);

      let moved = false;
      let totalGained = 0;
      let hit2048 = false;

      working = working.map((row) => {
        const res = slideRowLeft(row);
        if (res.row.some((v, idx) => v !== row[idx])) moved = true;
        totalGained += res.gained;
        if (res.reached2048) hit2048 = true;
        return res.row;
      });

      const backRotations = (4 - rotations) % 4;
      for (let i = 0; i < backRotations; i++) working = rotateRight(working);

      if (moved) {
        grid = working;
        spawnTile();
        drawBoard();
        addGameScore(totalGained, hit2048);
        setGameFeedback(totalGained > 0 ? `+${totalGained} ball birlashuvdan!` : 'Plitkalar surildi.');
      }
    }

    function drawBoard() {
      stage.innerHTML = `
        <div class="mini-prompt">2048 — Bir xil sonlarni qo'shing!</div>
        <div class="board-2048" id="grid2048"></div>
        <div class="mobile-dpad" aria-label="Boshqaruv tugmalari">
          <button type="button" class="dpad-btn" data-dir="up">↑</button>
          <div class="dpad-row">
            <button type="button" class="dpad-btn" data-dir="left">←</button>
            <button type="button" class="dpad-btn" data-dir="down">↓</button>
            <button type="button" class="dpad-btn" data-dir="right">→</button>
          </div>
        </div>
      `;

      const boardEl = stage.querySelector('#grid2048');
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const val = grid[r][c];
          const cell = document.createElement('div');
          cell.className = `tile-2048 ${val ? `tile-${val}` : ''}`;
          cell.textContent = val ? String(val) : '';
          boardEl.appendChild(cell);
        }
      }

      stage.querySelectorAll('.dpad-btn').forEach((btn) => {
        btn.addEventListener('click', () => moveDirection(btn.dataset.dir));
      });

      let touchStartX = 0;
      let touchStartY = 0;
      boardEl.addEventListener('touchstart', (e) => {
        if (!e.touches.length) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });

      boardEl.addEventListener('touchend', (e) => {
        if (!e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        if (Math.abs(dx) > Math.abs(dy)) {
          moveDirection(dx > 0 ? 'right' : 'left');
        } else {
          moveDirection(dy > 0 ? 'down' : 'up');
        }
      }, { passive: true });
    }

    const onKeyDown = (e) => {
      if (dom.gameModal.classList.contains('hidden') || !state.gameRunning) return;
      const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
      if (map[e.key]) {
        e.preventDefault();
        moveDirection(map[e.key]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    state.cleanupGameListeners = () => window.removeEventListener('keydown', onKeyDown);

    spawnTile();
    spawnTile();
    drawBoard();
    setGameFeedback('Klaviatura strelkalari, surish yoki tugmalar bilan 2048 ga yeting!');
  }

  // 10. 10-15: Labirint
  function initMazeGame(stage) {
    // 1 = wall, 0 = floor, 2 = goal
    const maps = [
      [
        [0, 1, 0, 0, 0, 0],
        [0, 1, 0, 1, 1, 0],
        [0, 0, 0, 1, 0, 0],
        [1, 1, 0, 0, 0, 1],
        [0, 0, 0, 1, 0, 2]
      ],
      [
        [0, 0, 1, 0, 0, 0],
        [1, 0, 1, 0, 1, 0],
        [0, 0, 0, 0, 1, 0],
        [0, 1, 1, 1, 0, 0],
        [0, 0, 0, 0, 0, 2]
      ]
    ];
    const maze = maps[Math.floor(Math.random() * maps.length)];
    let px = 0;
    let py = 0;

    function tryMove(dx, dy) {
      if (!state.gameRunning) return;
      const nx = px + dx;
      const ny = py + dy;
      if (ny < 0 || ny >= maze.length || nx < 0 || nx >= maze[0].length) return;
      if (maze[ny][nx] === 1) {
        playTone(190, 0.12, 'sawtooth');
        setGameFeedback('Devorga urildingiz — boshqa yo\'lni tanlang!', 'bad');
        return;
      }
      px = nx;
      py = ny;
      drawMaze();
      if (maze[py][px] === 2) {
        addGameScore(120, true);
        setGameFeedback('Tabriklaymiz! Chiqish yo\'lini topdingiz (+120 ball)!', 'good');
      } else {
        addGameScore(5, false);
      }
    }

    function drawMaze() {
      stage.innerHTML = `
        <div class="mini-prompt">Chiqish bayrog'i (🏁) tomon yo'l toping!</div>
        <div class="maze-grid" style="grid-template-columns:repeat(${maze[0].length}, auto)"></div>
        <div class="mobile-dpad">
          <button type="button" class="dpad-btn" data-m="0,-1">↑</button>
          <div class="dpad-row">
            <button type="button" class="dpad-btn" data-m="-1,0">←</button>
            <button type="button" class="dpad-btn" data-m="0,1">↓</button>
            <button type="button" class="dpad-btn" data-m="1,0">→</button>
          </div>
        </div>
      `;

      const gridEl = stage.querySelector('.maze-grid');
      for (let r = 0; r < maze.length; r++) {
        for (let c = 0; c < maze[0].length; c++) {
          const cell = document.createElement('div');
          const isPlayer = c === px && r === py;
          const val = maze[r][c];
          if (isPlayer) {
            cell.className = 'maze-cell maze-player';
            cell.textContent = '🤖';
          } else if (val === 1) {
            cell.className = 'maze-cell maze-wall';
          } else if (val === 2) {
            cell.className = 'maze-cell maze-goal';
            cell.textContent = '🏁';
          } else {
            cell.className = 'maze-cell maze-floor';
          }
          gridEl.appendChild(cell);
        }
      }

      stage.querySelectorAll('[data-m]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [dx, dy] = btn.dataset.m.split(',').map(Number);
          tryMove(dx, dy);
        });
      });
    }

    const onKey = (e) => {
      if (dom.gameModal.classList.contains('hidden') || !state.gameRunning) return;
      if (e.key === 'ArrowUp') { e.preventDefault(); tryMove(0, -1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); tryMove(0, 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); tryMove(-1, 0); }
      if (e.key === 'ArrowRight') { e.preventDefault(); tryMove(1, 0); }
    };

    window.addEventListener('keydown', onKey);
    state.cleanupGameListeners = () => window.removeEventListener('keydown', onKey);
    drawMaze();
    setGameFeedback('Strelkalar yoki tugmalar yordamida marra sari yuring.');
  }

  // 11 & 13. IQ Test (10-15) & Advanced IQ Test (16-20)
  function initQuizGame(mode, stage) {
    const sets = {
      iq: [
        { q: 'Agar 5 ta mashina 5 daqiqada 5 ta detal tayyorlasa, 10 ta mashina 10 daqiqada nechta detal tayyorlaydi?', opts: ['5 ta', '10 ta', '20 ta', '50 ta'], ans: 1 },
        { q: 'Qaysi so\'z ortiqcha: Olma, Nok, Sabzi, Uzum?', opts: ['Olma', 'Nok', 'Sabzi', 'Uzum'], ans: 2 },
        { q: '1, 4, 9, 16, ? ketma-ketlikdagi keyingi son?', opts: ['20', '24', '25', '36'], ans: 2 },
        { q: 'Soat 15:45 da soat va minut millari orasidagi burchak qanday (taxminan)?', opts: ['O\'tkir', 'To\'g\'ri', 'O\'tmas', 'Yoyiq'], ans: 2 }
      ],
      'adv-iq': [
        { q: '2, 6, 12, 20, 30, ? analitik qatorning keyingi hadi?', opts: ['36', '40', '42', '48'], ans: 2 },
        { q: 'A > B, C < B va D > A bo\'lsa, eng kattasi qaysi?', opts: ['A', 'B', 'C', 'D'], ans: 3 },
        { q: 'Agar barcha X lar Y bo\'lsa va ba\'zi Y lar Z bo\'lsa, qaysi xulosa doim to\'g\'ri?', opts: ['Barcha X lar Z', 'Ba\'zi Y lar X', 'Hech bir X Z emas', 'Y = X'], ans: 1 },
        { q: '144, 121, 100, 81, ? — kvadrat sonlar qatorini davom ettiring.', opts: ['64', '49', '72', '60'], ans: 0 }
      ]
    };

    const questions = sets[mode] || sets.iq;
    let qIndex = 0;
    let correctAnswers = 0;

    function renderQuestion() {
      if (!state.gameRunning) return;
      if (qIndex >= questions.length) {
        const iqEstimate = (mode === 'adv-iq' ? 110 : 95) + correctAnswers * 10;
        setGameFeedback(`Test yakunlandi! To'g'ri javoblar: ${correctAnswers}/${questions.length} • Taxminiy IQ: ${iqEstimate}`, 'good');
        addGameScore(0, true);
        return;
      }

      const item = questions[qIndex];
      stage.innerHTML = `
        <div class="mini-prompt">Savol ${qIndex + 1} / ${questions.length}</div>
        <p class="mini-sub" style="font-size:1.05rem;color:var(--text-primary);font-weight:600;">${item.q}</p>
        <div class="options-grid-2"></div>
      `;
      setGameFeedback('Eng mantiqiy javobni tanlang.');

      const grid = stage.querySelector('.options-grid-2');
      item.opts.forEach((label, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-choice-btn';
        btn.textContent = label;
        btn.addEventListener('click', () => {
          if (!state.gameRunning) return;
          const isCorrect = idx === item.ans;
          qIndex += 1;
          if (isCorrect) {
            correctAnswers += 1;
            setGameFeedback(`To'g'ri javob! (+30 ball)`, 'good');
            addGameScore(30, qIndex >= questions.length);
          } else {
            playTone(200, 0.18, 'sawtooth');
            setGameFeedback(`Javob qabul qilindi. Keyingi savol...`, 'bad');
            addGameScore(0, qIndex >= questions.length);
          }
          if (qIndex < questions.length) renderQuestion();
        });
        grid.appendChild(btn);
      });
    }

    renderQuestion();
  }

  // 12. 10-15: Sonli jumboq (8-puzzle grid 1..8 + empty)
  function initNumberPuzzleGame(stage) {
    // Solvable preset near solved state so players can enjoy and complete smoothly
    let tiles = [1, 2, 3, 4, 5, 6, 0, 7, 8];

    function isSolved() {
      const target = [1, 2, 3, 4, 5, 6, 7, 8, 0];
      return tiles.every((v, i) => v === target[i]);
    }

    function drawPuzzle() {
      stage.innerHTML = `
        <div class="mini-prompt">Raqamlarni 1 dan 8 gacha tartiblang!</div>
        <div class="puzzle-num-grid"></div>
      `;
      const grid = stage.querySelector('.puzzle-num-grid');
      tiles.forEach((val, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `puzzle-num-tile ${val === 0 ? 'empty' : ''}`;
        btn.textContent = val === 0 ? '' : String(val);
        btn.addEventListener('click', () => {
          if (!state.gameRunning || val === 0) return;
          const emptyIdx = tiles.indexOf(0);
          const r1 = Math.floor(idx / 3);
          const c1 = idx % 3;
          const r2 = Math.floor(emptyIdx / 3);
          const c2 = emptyIdx % 3;
          const manhattan = Math.abs(r1 - r2) + Math.abs(c1 - c2);
          if (manhattan === 1) {
            tiles[emptyIdx] = tiles[idx];
            tiles[idx] = 0;
            drawPuzzle();
            const solved = isSolved();
            addGameScore(10, solved);
            setGameFeedback(solved ? 'Ajoyib! Barcha raqamlar tartiblandi!' : 'Raqam surildi (+10 ball).', solved ? 'good' : '');
          } else {
            setGameFeedback('Faqat bo\'sh katak yonidagi raqamni surish mumkin.', 'bad');
          }
        });
        grid.appendChild(btn);
      });
    }

    drawPuzzle();
    setGameFeedback('Bo\'sh katak yonidagi raqamni bosing.');
  }

  // 14. 16-20: Reaction Test (Milliseconds)
  function initReactionGame(stage) {
    let phase = 'idle'; // idle | waiting | go | done
    let waitTimer = null;
    let startTime = 0;

    stage.innerHTML = `
      <div class="mini-prompt">Reaksiya tezligi sinovi (ms)</div>
      <button type="button" id="reactionPad" class="reaction-pad">
        <span>Yashil rangga kirganda bosing!</span>
        <small style="font-size:0.88rem;opacity:0.85;font-weight:500;">Boshlash uchun shu yerni bosing</small>
      </button>
    `;

    const pad = stage.querySelector('#reactionPad');

    function armRound() {
      if (!state.gameRunning) return;
      phase = 'waiting';
      pad.className = 'reaction-pad waiting';
      pad.innerHTML = '<span>Kuting...</span><small style="font-size:0.9rem;font-weight:500;">Yashil rangni kuting, hozir bosmang!</small>';
      setGameFeedback('Rang o\'zgarishini kuting...');

      const delay = 1300 + Math.floor(Math.random() * 2200);
      waitTimer = setTimeout(() => {
        if (!state.gameRunning) return;
        phase = 'go';
        startTime = performance.now();
        pad.className = 'reaction-pad go';
        pad.innerHTML = '<span>HOZIR BOSING!</span><small style="font-size:0.9rem;font-weight:500;">Tezroq!</small>';
        playTone(820, 0.08, 'sine');
      }, delay);
    }

    pad.addEventListener('click', () => {
      if (!state.gameRunning) return;
      if (phase === 'idle') {
        armRound();
      } else if (phase === 'waiting') {
        clearTimeout(waitTimer);
        playTone(190, 0.2, 'sawtooth');
        phase = 'idle';
        pad.className = 'reaction-pad';
        pad.innerHTML = '<span>Juda erta bosildi!</span><small style="font-size:0.9rem;font-weight:500;">Qayta urinish uchun bosing</small>';
        setGameFeedback('Yashil rang chiqishini kutish kerak!', 'bad');
      } else if (phase === 'go') {
        const ms = Math.max(80, Math.round(performance.now() - startTime));
        const pts = Math.max(25, Math.round((600 - Math.min(ms, 550)) / 3));
        phase = 'idle';
        pad.className = 'reaction-pad';
        pad.innerHTML = `<span>${ms} ms</span><small style="font-size:0.92rem;font-weight:600;">+${pts} ball • Yana sinash uchun bosing</small>`;
        setGameFeedback(`Sizning reaksiyangiz: ${ms} millisekund (+${pts} ball)!`, 'good');
        addGameScore(pts, ms < 260);
      }
    });

    state.cleanupGameListeners = () => {
      if (waitTimer) clearTimeout(waitTimer);
    };

    armRound();
  }

  // 15. 16-20: Shaxmat jumboqlari
  function initChessPuzzleGame(stage) {
    const puzzles = [
      {
        title: 'Ruh (Rook) bilan yakuniy zarba',
        hint: 'Oq ruhni (♖) pastki o\'ngdagi himoyasiz nuqtaga suring.',
        // 4x4 indices: 0..15. Rook at 0 (r0,c0), target at 3 (r0,c3) along open rank 0
        rookFrom: 0,
        rookTo: 3,
        pieces: { 0: '♖', 5: '♚', 10: '♟' }
      },
      {
        title: 'Farzin (Queen) diagonali',
        hint: 'Oq farzinni (♕) diagonal bo\'ylab 15-katakka yo\'naltiring.',
        rookFrom: 5,
        rookTo: 15,
        pieces: { 5: '♕', 14: '♚', 2: '♟' }
      }
    ];
    let pIdx = 0;
    let selectedSquare = null;

    function renderChess() {
      if (!state.gameRunning) return;
      if (pIdx >= puzzles.length) {
        addGameScore(0, true);
        return;
      }
      const puz = puzzles[pIdx];
      selectedSquare = null;

      stage.innerHTML = `
        <div class="mini-prompt">Jumboq ${pIdx + 1}/${puzzles.length} — ${puz.title}</div>
        <p class="mini-sub">${puz.hint}</p>
        <div class="chess-board"></div>
      `;
      setGameFeedback('Oq donani bosing, so\'ng yurish katagini tanlang.');

      const board = stage.querySelector('.chess-board');
      for (let i = 0; i < 16; i++) {
        const r = Math.floor(i / 4);
        const c = i % 4;
        const sq = document.createElement('button');
        sq.type = 'button';
        const isLight = (r + c) % 2 === 0;
        sq.className = `chess-square ${isLight ? 'light' : 'dark'} ${i === puz.rookTo ? 'target-hint' : ''}`;
        sq.textContent = puz.pieces[i] || '';

        sq.addEventListener('click', () => {
          if (!state.gameRunning) return;
          if (i === puz.rookFrom) {
            selectedSquare = i;
            board.querySelectorAll('.chess-square').forEach((el) => el.classList.remove('selected'));
            sq.classList.add('selected');
            setGameFeedback('Dona tanlandi — nishon katakni bosing.');
          } else if (selectedSquare === puz.rookFrom && i === puz.rookTo) {
            pIdx += 1;
            const won = pIdx >= puzzles.length;
            setGameFeedback(`Ajoyib yurish! Jumboq yechildi (+60 ball)!`, 'good');
            addGameScore(60, won);
            if (!won) renderChess();
          } else if (selectedSquare !== null) {
            playTone(200, 0.16, 'sawtooth');
            setGameFeedback('Bu yurish masala shartiga mos emas.', 'bad');
          } else {
            setGameFeedback('Avval oq donani (♖ yoki ♕) bosing.', 'bad');
          }
        });

        board.appendChild(sq);
      }
    }

    renderChess();
  }

  // 16. 16-20: Strategic Challenge
  function initStrategicChallengeGame(stage) {
    const challenges = [
      { seq: [2, 3, 5, 9, 17], next: 33, rule: 'Oldingi songa (2^n) qo\'shiladi: +1, +2, +4, +8, +16' },
      { seq: [1, 2, 6, 24, 120], next: 720, rule: 'Ketma-ket ×2, ×3, ×4, ×5, ×6' },
      { seq: [4, 7, 13, 25, 49], next: 97, rule: 'Har safar (×2 - 1) qoidasi' },
      { seq: [11, 13, 17, 23, 31], next: 41, rule: 'Farqlar +2, +4, +6, +8, +10 ortib boradi' }
    ];
    let idx = 0;

    function renderStrat() {
      if (!state.gameRunning) return;
      if (idx >= challenges.length) {
        addGameScore(0, true);
        return;
      }
      const item = challenges[idx];
      const distractors = [item.next + 6, item.next - 4, item.next * 2];
      const choices = [item.next, ...distractors].sort(() => Math.random() - 0.5);

      stage.innerHTML = `
        <div class="mini-prompt">Strategik bosqich ${idx + 1}/${challenges.length}</div>
        <div class="letter-tiles-row">
          ${item.seq.map((n) => `<span class="letter-chip">${n}</span>`).join('')}
          <span class="letter-chip" style="border-color:var(--neon-cyan);color:var(--neon-cyan);">?</span>
        </div>
        <div class="options-grid-2"></div>
      `;
      setGameFeedback('Strategik qonuniyatni topib, keyingi sonni tanlang.');

      const grid = stage.querySelector('.options-grid-2');
      choices.forEach((val) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-choice-btn';
        btn.textContent = String(val);
        btn.addEventListener('click', () => {
          if (!state.gameRunning) return;
          if (val === item.next) {
            idx += 1;
            const won = idx >= challenges.length;
            setGameFeedback(`To'g'ri! (${item.rule}) +45 ball`, 'good');
            addGameScore(45, won);
            if (!won) renderStrat();
          } else {
            playTone(200, 0.18, 'sawtooth');
            setGameFeedback('Qonuniyatni boshqa burchakdan tahlil qiling!', 'bad');
          }
        });
        grid.appendChild(btn);
      });
    }

    renderStrat();
  }

  /* ==========================================================================
     Event Listeners & Initialization
     ========================================================================== */
  function bindEvents() {
    // Theme toggle
    dom.themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    // Mobile age nav toggle
    dom.mobileMenuBtn.addEventListener('click', () => {
      const isOpen = dom.ageNavBar.classList.toggle('mobile-open');
      dom.mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    // Search input
    dom.searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      dom.clearSearchBtn.classList.toggle('hidden', !state.searchQuery.trim());
      renderCatalog();
    });

    dom.clearSearchBtn.addEventListener('click', () => {
      state.searchQuery = '';
      dom.searchInput.value = '';
      dom.clearSearchBtn.classList.add('hidden');
      renderCatalog();
    });

    // Age filter pills & top age nav
    dom.filterPillsContainer.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;
      state.ageFilter = pill.dataset.filter;
      renderCatalog();
    });

    dom.ageNavBar.addEventListener('click', (e) => {
      const navBtn = e.target.closest('.age-nav-item');
      if (!navBtn) return;
      state.ageFilter = navBtn.dataset.ageFilter;
      renderCatalog();
      dom.ageNavBar.classList.remove('mobile-open');
      dom.mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });

    // Sorting
    dom.sortSelect.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });

    // Reset filter buttons
    dom.resetFiltersBtn.addEventListener('click', resetAllFilters);
    dom.emptyResetBtn.addEventListener('click', resetAllFilters);

    // Hero buttons & popular slider
    dom.startGamesHeroBtn.addEventListener('click', () => {
      document.getElementById('gamesCatalogSection').scrollIntoView({ behavior: 'smooth' });
    });

    dom.featuredQuickPlayBtn.addEventListener('click', () => {
      const popular = getPopularGames();
      const idx = ((state.sliderIndex % popular.length) + popular.length) % popular.length;
      openGameModal(popular[idx].id);
    });

    dom.sliderPrevBtn.addEventListener('click', () => {
      state.sliderIndex -= 1;
      renderHeroFeaturedAndSlider();
    });

    dom.sliderNextBtn.addEventListener('click', () => {
      state.sliderIndex += 1;
      renderHeroFeaturedAndSlider();
    });

    // Auth & Profile triggers
    dom.openRegisterBtn.addEventListener('click', () => openModal('registerModal'));
    dom.openLoginBtn.addEventListener('click', () => {
      dom.loginErrorBox.classList.add('hidden');
      openModal('loginModal');
    });
    dom.switchToLoginBtn.addEventListener('click', () => {
      closeModal('registerModal');
      dom.loginErrorBox.classList.add('hidden');
      openModal('loginModal');
    });
    dom.switchToRegisterBtn.addEventListener('click', () => {
      closeModal('loginModal');
      openModal('registerModal');
    });

    dom.registerForm.addEventListener('submit', handleRegisterSubmit);
    dom.loginForm.addEventListener('submit', handleLoginSubmit);

    dom.profileBtn.addEventListener('click', openProfileModal);
    dom.logoutBtn.addEventListener('click', handleLogout);
    dom.switchAccountBtn.addEventListener('click', () => {
      closeModal('profileModal');
      dom.loginErrorBox.classList.add('hidden');
      openModal('loginModal');
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });

    ['registerModal', 'loginModal', 'profileModal', 'gameModal'].forEach((id) => {
      const backdrop = document.getElementById(id);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(id);
      });
    });

    // Escape key closes topmost modal
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        ['gameModal', 'profileModal', 'loginModal', 'registerModal'].forEach((id) => {
          const el = document.getElementById(id);
          if (el && !el.classList.contains('hidden')) {
            closeModal(id);
          }
        });
      }
    });

    // Game modal controls
    dom.gameStartBtn.addEventListener('click', startOrRestartCurrentGame);
    dom.gameRestartBtn.addEventListener('click', startOrRestartCurrentGame);
    dom.gamePlayAgainFromBannerBtn.addEventListener('click', startOrRestartCurrentGame);
  }

  function initApp() {
    cacheDom();
    if (dom.footerYear) {
      dom.footerYear.textContent = String(new Date().getFullYear());
    }

    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
    applyTheme(savedTheme);

    bindEvents();
    syncAuthAndProfileUI();
    renderHeroFeaturedAndSlider();
    renderCatalog();

    // Hide preloader smoothly
    setTimeout(() => {
      if (dom.preloader) {
        dom.preloader.classList.add('fade-out');
        setTimeout(() => dom.preloader.classList.add('hidden'), 420);
      }

      // First-time visit auto-opens Registration Modal if no account/session exists
      const users = loadUsersMap();
      const session = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (!session && Object.keys(users).length === 0) {
        openModal('registerModal');
      }
    }, 350);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();