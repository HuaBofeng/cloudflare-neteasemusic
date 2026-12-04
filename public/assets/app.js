(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const QUALITY = {
    standard: { label: "标准", detail: "128 kbps" },
    higher: { label: "较高", detail: "192 kbps" },
    exhigh: { label: "极高", detail: "320 kbps" },
    lossless: { label: "无损", detail: "FLAC" },
    hires: { label: "Hi-Res", detail: "高解析度" }
  };
  const LEVEL_TAG = {
    hires: { text: "Hi-Res", className: "hires" },
    lossless: { text: "SQ", className: "lossless" },
    exhigh: { text: "HQ", className: "exhigh" },
    higher: { text: "192", className: "" },
    standard: { text: "128", className: "" }
  };

  const state = {
    route: { name: "home", id: "", q: "", type: 1 },
    routeSeq: 0,
    pageSongs: [],
    queue: [],
    queueIndex: -1,
    current: null,
    audioInfo: null,
    duration: 0,
    pendingSeek: 0,
    loadSeq: 0,
    lyrics: [],
    lyricEls: [],
    activeLyric: -1,
    lyricSongId: "",
    likedIds: new Set(),
    user: null,
    apiConfigured: false,
    level: readPref("yx-level", "exhigh"),
    volume: Number(readPref("yx-volume", "0.8")),
    toastTimer: 0,
    qrKey: "",
    qrTimer: 0,
    qrBusy: false,
    qrStarting: false,
    captchaTimer: 0,
    captchaLeft: 0,
    activeAuthTab: "qr",
    parseTab: "single",
    parseSongInput: "",
    parsePlaylistInput: "",
    parseSongResult: null,
    parsePlaylistResult: null,
    parseTrackCache: new Map(),
    parseAutoKey: "",
    playMode: readPref("sy-play-mode", "loop"),
    rememberLogin: readPref("sy-remember-login", "1") !== "0",
    searchHistory: getSearchHistory(),
    contextSong: null,
    addToPlaylistSong: null,
    sleepTimerId: 0,
    sleepMinutes: 0,
    theme: readPref("sy-theme", "auto"),
    adaptiveColor: readPref("sy-adaptive-color", "1") !== "0",
    fadeEnabled: readPref("sy-fade", "1") !== "0",
    favoritesTab: "playlists",
    profileTab: "overview",
    favoritesPlaylists: [],
    favoritesArtists: [],
    playlistEditId: "",
    profileData: null,
    cloudSongs: [],
    cloudLoading: false,
    commentsSong: null,
    comments: null,
    commentsType: "music",
    deferredInstallPrompt: null,
    spectrumFrame: 0,
    fadeTimer: 0,
    localTracks: [],
    localEditId: "",
    localObjectUrl: "",
    desktopLyricsWindow: null,
    localPlaylists: getLocalPlaylists(),
    localPlaylistFilter: "all",
    localVisibleTracks: []
  };

  const els = {
    page: $("page"),
    searchForm: $("searchForm"),
    searchInput: $("searchInput"),
    backBtn: $("backBtn"),
    forwardBtn: $("forwardBtn"),
    apiStatus: $("apiStatus"),
    apiStatusText: $("apiStatusText"),
    loginBtn: $("loginBtn"),
    topUser: $("topUser"),
    topAvatar: $("topAvatar"),
    topAvatarImg: $("topAvatarImg"),
    topAvatarFallback: $("topAvatarFallback"),
    topUserName: $("topUserName"),
    accountMenu: $("accountMenu"),
    accountMenuAvatar: $("accountMenuAvatar"),
    accountMenuAvatarImg: $("accountMenuAvatarImg"),
    accountMenuAvatarFallback: $("accountMenuAvatarFallback"),
    accountMenuName: $("accountMenuName"),
    accountMenuMeta: $("accountMenuMeta"),
    switchAccountBtn: $("switchAccountBtn"),
    accountProfileBtn: $("accountProfileBtn"),
    accountSettingsBtn: $("accountSettingsBtn"),
    accountLogoutBtn: $("accountLogoutBtn"),
    sidebarLogin: $("sidebarLogin"),
    sidebarProfile: $("sidebarProfile"),
    sidebarAvatar: $("sidebarAvatar"),
    sidebarAvatarImg: $("sidebarAvatarImg"),
    sidebarAvatarFallback: $("sidebarAvatarFallback"),
    sidebarUserName: $("sidebarUserName"),
    sidebarVip: $("sidebarVip"),
    logoutBtn: $("logoutBtn"),
    sidebarPlaylists: $("sidebarPlaylists"),
    refreshPlaylists: $("refreshPlaylists"),
    player: $("player"),
    playerAvatar: $("playerAvatar"),
    playerCoverImg: $("playerCoverImg"),
    playerTitle: $("playerTitle"),
    playerArtists: $("playerArtists"),
    playerLike: $("playerLike"),
    playModeBtn: $("playModeBtn"),
    playModeIcon: $("playModeIcon"),
    oneClickParseBtn: $("oneClickParseBtn"),
    sleepTimerBtn: $("sleepTimerBtn"),
    playerMoreBtn: $("playerMoreBtn"),
    playerMoreMenu: $("playerMoreMenu"),
    playerMoreMv: $("playerMoreMv"),
    prevBtn: $("prevBtn"),
    playBtn: $("playBtn"),
    playIcon: $("playIcon"),
    nextBtn: $("nextBtn"),
    progress: $("progress"),
    currentTime: $("currentTime"),
    duration: $("duration"),
    qualitySelect: $("qualitySelect"),
    volume: $("volume"),
    muteBtn: $("muteBtn"),
    queueBtn: $("queueBtn"),
    lyricsBtn: $("lyricsBtn"),
    songLink: $("songLink"),
    queueDrawer: $("queueDrawer"),
    queueList: $("queueList"),
    queueCount: $("queueCount"),
    queueClear: $("queueClear"),
    queueClose: $("queueClose"),
    nowPlaying: $("nowPlaying"),
    npBackdrop: $("npBackdrop"),
    npCover: $("npCover"),
    npTitle: $("npTitle"),
    npArtists: $("npArtists"),
    npAlbum: $("npAlbum"),
    npQuality: $("npQuality"),
    npQualitySelect: $("npQualitySelect"),
    npLyrics: $("npLyrics"),
    npClose: $("npClose"),
    npProgress: $("npProgress"),
    npCurrent: $("npCurrent"),
    npDuration: $("npDuration"),
    npPlay: $("npPlay"),
    npPlayIcon: $("npPlayIcon"),
    npPrev: $("npPrev"),
    npNext: $("npNext"),
    audio: $("audio"),
    toast: $("toast"),
    songContextMenu: $("songContextMenu"),
    contextSongName: $("contextSongName"),
    commentsModal: $("commentsModal"),
    commentsList: $("commentsList"),
    commentsTitle: $("commentsTitle"),
    commentForm: $("commentForm"),
    commentInput: $("commentInput"),
    mvModal: $("mvModal"),
    mvVideo: $("mvVideo"),
    mvTitle: $("mvTitle"),
    playlistModal: $("playlistModal"),
    playlistModalTitle: $("playlistModalTitle"),
    playlistForm: $("playlistForm"),
    playlistNameInput: $("playlistNameInput"),
    playlistDescInput: $("playlistDescInput"),
    playlistPrivateInput: $("playlistPrivateInput"),
    mvBtn: $("mvBtn"),
    commentsBtn: $("commentsBtn"),
    desktopLyricsBtn: $("desktopLyricsBtn"),
    spectrumCanvas: $("spectrumCanvas"),
    localEditModal: $("localEditModal"),
    localEditForm: $("localEditForm"),
    localNameInput: $("localNameInput"),
    localArtistInput: $("localArtistInput"),
    localAlbumInput: $("localAlbumInput"),
    localCoverInput: $("localCoverInput"),
    addToPlaylistModal: $("addToPlaylistModal"),
    addToPlaylistList: $("addToPlaylistList"),
    loginModal: $("loginModal"),
    loginDialog: $("loginDialog"),
    loginBackdrop: $("loginBackdrop"),
    loginClose: $("loginClose"),
    loginConfigNote: $("loginConfigNote"),
    loginTabs: document.querySelector(".login-tabs"),
    qrLoading: $("qrLoading"),
    qrImage: $("qrImage"),
    qrUser: $("qrUser"),
    qrAvatar: $("qrAvatar"),
    qrNickname: $("qrNickname"),
    qrTip: $("qrTip"),
    qrRefresh: $("qrRefresh"),
    phoneLoginForm: $("phoneLoginForm"),
    phoneCountry: $("phoneCountry"),
    phoneInput: $("phoneInput"),
    captchaInput: $("captchaInput"),
    sendCaptcha: $("sendCaptcha"),
    phoneMessage: $("phoneMessage"),
    passwordLoginForm: $("passwordLoginForm"),
    passwordCountry: $("passwordCountry"),
    accountInput: $("accountInput"),
    passwordInput: $("passwordInput"),
    passwordMessage: $("passwordMessage"),
    cookieInput: $("cookieInput"),
    cookieMessage: $("cookieMessage"),
    cookieLoginBtn: $("cookieLoginBtn"),
    rememberLogin: $("rememberLogin")
  };

  const audio = els.audio;

  init();

  async function init() {
    if (!QUALITY[state.level]) state.level = "exhigh";
    els.qualitySelect.value = state.level;
    els.npQualitySelect.value = state.level;
    const volume = Number.isFinite(state.volume)
      ? Math.max(0, Math.min(state.volume, 1))
      : 0.8;
    state.volume = volume;
    audio.volume = volume;
    els.volume.value = String(volume);
    updateVolumeUI(volume);
    if (els.rememberLogin) els.rememberLogin.checked = state.rememberLogin;
    if (!["loop", "single", "shuffle"].includes(state.playMode)) {
      state.playMode = "loop";
    }
    bindEvents();
    updatePlayerIcon();
    updatePlayModeUI();
    updateProgressUI(0, 0);
    applyTheme();
    startSpectrum();
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    window
      .matchMedia("(prefers-color-scheme: dark)")
      .addEventListener?.("change", () => {
        if (state.theme === "auto") applyTheme();
      });
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      state.deferredInstallPrompt = event;
    });
    await initAuth();
    route();
  }

  function bindEvents() {
    window.addEventListener("hashchange", route);

    document.querySelectorAll(".nav-item[data-route]").forEach((button) => {
      button.addEventListener("click", () => navigate(button.dataset.route));
    });

    els.searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const q = els.searchInput.value.trim();
      if (!q) return;
      recordSearch(q);
      navigate(`search?q=${encodeURIComponent(q)}`);
    });

    els.backBtn.addEventListener("click", () => history.back());
    els.forwardBtn.addEventListener("click", () => history.forward());

    els.page.addEventListener("click", onPageClick);
    els.page.addEventListener("input", onPageInput);
    els.page.addEventListener("keydown", onPageKeydown);
    els.page.addEventListener("contextmenu", onPageContextMenu);
    els.page.addEventListener("change", onPageChange);
    els.songContextMenu.addEventListener("click", onContextMenuClick);
    document.addEventListener("click", closeSongContextMenu);
    window.addEventListener("scroll", closeSongContextMenu, true);

    els.loginBtn.addEventListener("click", openLogin);
    els.sidebarLogin.addEventListener("click", openLogin);
    els.topUser.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleAccountMenu();
    });
    els.switchAccountBtn.addEventListener("click", switchAccount);
    els.accountProfileBtn.addEventListener("click", () => {
      closeAccountMenu();
      navigate("profile");
    });
    els.accountSettingsBtn.addEventListener("click", () => {
      closeAccountMenu();
      navigate("settings");
    });
    els.accountLogoutBtn.addEventListener("click", () => {
      closeAccountMenu();
      onLogout();
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest("#accountMenu") && !event.target.closest("#topUser")) {
        closeAccountMenu();
      }
    });
    els.loginClose.addEventListener("click", closeLogin);
    els.loginBackdrop.addEventListener("click", closeLogin);
    document.querySelectorAll("[data-close-modal]").forEach((button) => {
      button.addEventListener("click", () => {
        closeAppModal(button.dataset.closeModal);
      });
    });
    els.commentForm.addEventListener("submit", onSubmitComment);
    els.playlistForm.addEventListener("submit", onSubmitPlaylist);
    els.localEditForm.addEventListener("submit", onSubmitLocalEdit);
    els.addToPlaylistList.addEventListener("click", onAddToPlaylistClick);
    els.desktopLyricsBtn.addEventListener("click", openDesktopLyrics);
    els.loginTabs.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-auth-tab]");
      if (button) switchAuthTab(button.dataset.authTab);
    });
    els.qrRefresh.addEventListener("click", () => loadQr());
    els.phoneLoginForm.addEventListener("submit", onPhoneLogin);
    els.sendCaptcha.addEventListener("click", onSendCaptcha);
    els.passwordLoginForm.addEventListener("submit", onPasswordLogin);
    els.cookieLoginBtn.addEventListener("click", onCookieLogin);
    els.rememberLogin?.addEventListener("change", () => {
      state.rememberLogin = els.rememberLogin.checked;
      writePref("sy-remember-login", state.rememberLogin ? "1" : "0");
      if (state.user) updateAccountMenuMeta();
    });
    els.logoutBtn.addEventListener("click", onLogout);
    els.refreshPlaylists.addEventListener("click", () => {
      if (!state.user) openLogin();
      else loadSidebarPlaylists();
    });

    els.playerLike.addEventListener("click", () => {
      if (state.current) toggleLike(state.current);
    });
    els.playerAvatar.addEventListener("click", openNowPlaying);
    els.lyricsBtn.addEventListener("click", openNowPlaying);
    els.commentsBtn.addEventListener("click", () => {
      if (state.current) openComments(state.current);
      else showToast("先播放一首歌");
    });
    els.mvBtn.addEventListener("click", () => {
      if (state.current?.mvid) openMv(state.current.mvid);
      else showToast("当前歌曲没有 MV");
    });
    els.npClose.addEventListener("click", closeNowPlaying);

    els.playBtn.addEventListener("click", togglePlay);
    els.playModeBtn.addEventListener("click", cyclePlayMode);
    els.oneClickParseBtn.addEventListener("click", oneClickParseCurrent);
    els.sleepTimerBtn.addEventListener("click", cycleSleepTimer);
    els.playerMoreBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      els.playerMoreMenu.hidden = !els.playerMoreMenu.hidden;
    });
    els.playerMoreMenu.addEventListener("click", onPlayerMoreAction);
    document.addEventListener("click", (event) => {
      if (!event.target.closest("#playerMoreMenu") && !event.target.closest("#playerMoreBtn")) {
        els.playerMoreMenu.hidden = true;
      }
    });
    els.prevBtn.addEventListener("click", () => playAdjacent(-1));
    els.nextBtn.addEventListener("click", () => playAdjacent(1));
    els.npPlay.addEventListener("click", togglePlay);
    els.npPrev.addEventListener("click", () => playAdjacent(-1));
    els.npNext.addEventListener("click", () => playAdjacent(1));

    els.progress.addEventListener("input", seekFromRange(els.progress));
    els.npProgress.addEventListener("input", seekFromRange(els.npProgress));

    els.volume.addEventListener("input", () => {
      const value = Number(els.volume.value);
      audio.volume = value;
      audio.muted = value === 0;
      state.volume = value;
      if (value > 0) writePref("yx-volume", String(value));
      updateVolumeUI(value);
    });

    els.muteBtn.addEventListener("click", () => {
      if (audio.volume > 0) {
        state.lastVolume = audio.volume;
        audio.volume = 0;
        els.volume.value = "0";
        updateVolumeUI(0);
      } else {
        const value = state.lastVolume || 0.8;
        audio.volume = value;
        els.volume.value = String(value);
        updateVolumeUI(value);
      }
    });

    els.qualitySelect.addEventListener("change", () => {
      setQuality(els.qualitySelect.value);
    });
    els.npQualitySelect.addEventListener("change", () => {
      setQuality(els.npQualitySelect.value);
    });

    els.queueBtn.addEventListener("click", () => {
      els.queueDrawer.hidden = !els.queueDrawer.hidden;
      if (!els.queueDrawer.hidden) renderQueue();
    });
    els.queueClose.addEventListener("click", () => {
      els.queueDrawer.hidden = true;
    });
    els.queueClear.addEventListener("click", () => {
      state.queue = [];
      state.queueIndex = -1;
      renderQueue();
      showToast("播放队列已清空");
    });
    els.queueList.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-queue-remove]");
      if (remove) {
        event.stopPropagation();
        removeQueueItem(Number(remove.dataset.queueRemove));
        return;
      }
      const item = event.target.closest("[data-queue-index]");
      if (!item) return;
      const index = Number(item.dataset.queueIndex);
      const song = state.queue[index];
      if (!song) return;
      state.queueIndex = index;
      loadTrack(song);
      els.queueDrawer.hidden = true;
    });

    audio.addEventListener("loadedmetadata", () => {
      state.duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      if (state.pendingSeek > 0) {
        const position = Math.min(
          state.pendingSeek,
          Math.max(0, state.duration - 0.25)
        );
        state.pendingSeek = 0;
        if (position > 0) {
          try {
            audio.currentTime = position;
          } catch {
            /* ignore */
          }
        }
      }
      updateProgressUI(audio.currentTime || 0, state.duration);
    });

    audio.addEventListener("durationchange", () => {
      state.duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      updateProgressUI(audio.currentTime || 0, state.duration);
    });

    audio.addEventListener("timeupdate", () => {
      updateProgressUI(audio.currentTime || 0, state.duration);
      updateActiveLyric(audio.currentTime || 0);
    });

    audio.addEventListener("play", () => {
      els.player.classList.add("is-playing");
      if (state.fadeEnabled) fadeAudioTo(state.volume, 500);
      updatePlayerIcon();
      syncRows();
      updateMediaPosition();
    });

    audio.addEventListener("pause", () => {
      els.player.classList.remove("is-playing");
      updatePlayerIcon();
      syncRows();
    });

    audio.addEventListener("ended", () => {
      if (state.audioInfo?.trialSeconds) {
        showToast(`试听 ${state.audioInfo.trialSeconds} 秒结束`);
      }
      handlePlaybackEnded();
    });

    audio.addEventListener("error", () => {
      if (!state.current) return;
      showToast("音频加载失败，可能是版权限制或链接已过期");
    });

    document.addEventListener("keydown", (event) => {
      const tag = document.activeElement?.tagName;
      const typing =
        tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (event.key === "Escape") {
        closeSongContextMenu();
        if (!els.loginModal.hidden) closeLogin();
        if (!els.queueDrawer.hidden) els.queueDrawer.hidden = true;
        else if (!els.nowPlaying.hidden) closeNowPlaying();
      }

      if (!els.loginModal.hidden) return;

      if (event.code === "Space" && !typing) {
        event.preventDefault();
        togglePlay();
      }

      if (event.key === "/" && !typing) {
        event.preventDefault();
        els.searchInput.focus();
      }
    });

    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.setActionHandler("play", () => audio.play());
        navigator.mediaSession.setActionHandler("pause", () => audio.pause());
        navigator.mediaSession.setActionHandler("previoustrack", () =>
          playAdjacent(-1)
        );
        navigator.mediaSession.setActionHandler("nexttrack", () =>
          playAdjacent(1)
        );
      } catch {
        /* ignore */
      }
    }
  }

  /* ---------------- routing ---------------- */

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "") || "home";
    const [pathPart, queryPart = ""] = raw.split("?");
    const segments = pathPart.split("/").filter(Boolean);
    const query = new URLSearchParams(queryPart);
    return {
      name: segments[0] || "home",
      id: segments[1] || query.get("id") || "",
      q: query.get("q") || "",
      type: Number(query.get("type") || 1),
      tab: query.get("tab") || "",
      auto: query.get("auto") || ""
    };
  }

  function navigate(path) {
    const next = `#/${path}`;
    if (location.hash === next) route();
    else location.hash = next;
  }

  async function route() {
    const routeInfo = parseHash();
    state.route = routeInfo;
    const seq = ++state.routeSeq;
    setActiveNav(routeInfo);
    const pageTitle =
      {
        home: "声屿 · 网易云音乐",
        discover: "发现音乐 · 声屿",
        daily: "每日推荐 · 声屿",
        toplist: "排行榜 · 声屿",
        parse: "音质解析 · 声屿",
        search: "搜索 · 声屿",
        liked: "喜欢的音乐 · 声屿",
        recent: "最近播放 · 声屿",
        local: "本地音乐 · 声屿",
        album: "专辑 · 声屿",
        favorites: "我的收藏 · 声屿",
        cloud: "音乐云盘 · 声屿",
        queue: "播放队列 · 声屿",
        profile: "个人中心 · 声屿",
        settings: "设置 · 声屿"
      }[routeInfo.name] || "声屿 · 网易云音乐";
    document.title = pageTitle;
    els.queueDrawer.hidden = true;
    els.page.scrollTop = 0;
    renderLoading();

    if (routeInfo.name === "search") {
      els.searchInput.value = routeInfo.q;
    }

    try {
      if (routeInfo.name === "home") {
        const data = await api("/api/home");
        if (seq !== state.routeSeq) return;
        state.pageSongs = data.newSongs || [];
        renderHome(data);
      } else if (routeInfo.name === "discover") {
        const [home, charts] = await Promise.all([
          api("/api/home"),
          api("/api/toplist").catch(() => ({ items: [] }))
        ]);
        if (seq !== state.routeSeq) return;
        state.pageSongs = home.newSongs || [];
        renderDiscover(home, charts.items || []);
      } else if (routeInfo.name === "daily") {
        const data = await api("/api/daily");
        if (seq !== state.routeSeq) return;
        state.pageSongs = data.songs || [];
        renderCollectionPage({
          eyebrow: "DAILY MIX",
          title: "每日推荐",
          subtitle: "根据你的音乐口味生成，每天 6:00 更新",
          cover: data.songs?.[0]?.cover || "",
          songs: data.songs || [],
          playlist: null
        });
      } else if (routeInfo.name === "toplist") {
        const data = await api("/api/toplist");
        if (seq !== state.routeSeq) return;
        state.pageSongs = [];
        renderToplist(data.items || []);
      } else if (routeInfo.name === "parse") {
        state.pageSongs = [];
        if (routeInfo.tab === "playlist" || routeInfo.tab === "single") {
          state.parseTab = routeInfo.tab;
        }
        if (routeInfo.id) {
          if (state.parseTab === "playlist") {
            state.parsePlaylistInput = routeInfo.id;
          } else {
            state.parseSongInput = routeInfo.id;
          }
        }
        renderParsePage();
        if (
          routeInfo.auto === "1" &&
          routeInfo.id &&
          state.parseAutoKey !== `${state.parseTab}:${routeInfo.id}`
        ) {
          state.parseAutoKey = `${state.parseTab}:${routeInfo.id}`;
          setTimeout(() => {
            if (state.parseTab === "playlist") runParsePlaylist();
            else runParseSong();
          }, 80);
        }
      } else if (routeInfo.name === "search") {
        if (routeInfo.q) recordSearch(routeInfo.q);
        const type = [1, 10, 100, 1000].includes(routeInfo.type)
          ? routeInfo.type
          : 1;
        const data = await api(
          `/api/search?q=${encodeURIComponent(routeInfo.q)}&type=${type}`
        );
        if (seq !== state.routeSeq) return;
        state.pageSongs = type === 1 ? data.items || [] : [];
        renderSearch(routeInfo, data);
      } else if (routeInfo.name === "playlist") {
        const data = await api(
          `/api/playlist?id=${encodeURIComponent(routeInfo.id)}`
        );
        if (seq !== state.routeSeq) return;
        state.pageSongs = data.songs || [];
        renderPlaylistPage(data.playlist, data.songs || []);
      } else if (routeInfo.name === "artist") {
        const data = await api(
          `/api/artist?id=${encodeURIComponent(routeInfo.id)}`
        );
        if (seq !== state.routeSeq) return;
        state.pageSongs = data.songs || [];
        renderArtistPage(data.artist, data.songs || []);
      } else if (routeInfo.name === "album") {
        const data = await api(
          `/api/album?id=${encodeURIComponent(routeInfo.id)}`
        );
        if (seq !== state.routeSeq) return;
        state.pageSongs = data.songs || [];
        renderAlbumPage(data.album, data.songs || []);
      } else if (routeInfo.name === "liked") {
        const data = await api("/api/liked");
        if (seq !== state.routeSeq) return;
        state.pageSongs = data.songs || [];
        for (const song of data.songs || []) state.likedIds.add(song.id);
        renderCollectionPage({
          eyebrow: "MY FAVORITES",
          title: "喜欢的音乐",
          subtitle: `${data.songs?.length || 0} 首歌曲`,
          cover: data.playlist?.cover || data.songs?.[0]?.cover || "",
          songs: data.songs || [],
          playlist: data.playlist
        });
      } else if (routeInfo.name === "recent") {
        state.pageSongs = getRecent();
        renderRecentPage();
      } else if (routeInfo.name === "local") {
        state.localTracks = await getLocalTracks();
        state.pageSongs = state.localTracks;
        renderLocalPage();
      } else if (routeInfo.name === "favorites") {
        const [playlistData, artistData] = await Promise.all([
          api("/api/user/playlists"),
          api("/api/artist/sublist").catch(() => ({ items: [] }))
        ]);
        if (seq !== state.routeSeq) return;
        state.pageSongs = [];
        state.favoritesPlaylists = playlistData.items || [];
        state.favoritesArtists = artistData.items || [];
        renderFavoritesPage(state.favoritesPlaylists, state.favoritesArtists);
      } else if (routeInfo.name === "cloud") {
        const cached = getCachedCloudSongs();
        state.cloudSongs = cached;
        state.cloudLoading = true;
        renderCloudPage();
        const data = await api("/api/cloud/songs");
        if (seq !== state.routeSeq) return;
        state.cloudSongs = data.items || [];
        state.cloudLoading = false;
        writeJsonPref("sy-cloud-cache", state.cloudSongs.slice(0, 300));
        state.pageSongs = state.cloudSongs;
        renderCloudPage();
      } else if (routeInfo.name === "queue") {
        state.pageSongs = state.queue.slice();
        renderQueuePage();
      } else if (routeInfo.name === "profile") {
        const [data, playlistData] = await Promise.all([
          api("/api/user/profile"),
          api("/api/user/playlists").catch(() => ({ items: [] }))
        ]);
        if (seq !== state.routeSeq) return;
        state.profileData = data;
        if (["overview", "playlists", "favorites", "account"].includes(routeInfo.tab)) {
          state.profileTab = routeInfo.tab;
        }
        state.pageSongs = [];
        renderProfilePage(data, playlistData.items || []);
      } else if (routeInfo.name === "settings") {
        state.pageSongs = [];
        renderSettingsPage();
      } else {
        navigate("home");
      }
    } catch (error) {
      if (seq !== state.routeSeq) return;
      if (error?.status === 401) setGuest();
      if (error?.status === 401 && ["daily", "liked", "favorites", "cloud", "profile"].includes(routeInfo.name)) {
        renderLoginPrompt(
          routeInfo.name === "daily"
            ? "登录后查看每日推荐"
            : routeInfo.name === "liked"
              ? "登录后查看喜欢的音乐"
              : routeInfo.name === "cloud"
                ? "登录后使用音乐云盘"
                : routeInfo.name === "profile"
                  ? "登录后查看个人主页"
                  : "登录后查看我的收藏",
          "使用网易云账号登录后，这里会根据你的账号生成内容。"
        );
      } else {
        renderError(error?.message || "页面加载失败，请稍后重试");
      }
    }
  }

  function setActiveNav(routeInfo) {
    const activeName =
      routeInfo.name === "playlist" || routeInfo.name === "artist"
        ? ""
        : routeInfo.name;
    document.querySelectorAll(".nav-item[data-route]").forEach((button) => {
      button.classList.toggle("active", button.dataset.route === activeName);
    });
    document
      .querySelectorAll(".sidebar-playlist")
      .forEach((button) =>
        button.classList.toggle(
          "active",
          routeInfo.name === "playlist" && button.dataset.sidePlaylist === routeInfo.id
        )
      );
  }

  /* ---------------- page events ---------------- */

  function onPageContextMenu(event) {
    const row = event.target.closest(".song-row[data-index]");
    const track = event.target.closest(".parse-track-row[data-song-id]");
    if (!row && !track) return;
    event.preventDefault();
    let song = null;
    if (row) {
      song =
        state.pageSongs[Number(row.dataset.index)] ||
        state.pageSongs.find((item) => item.id === row.dataset.id);
    } else {
      song = (state.parsePlaylistResult?.songs || []).find(
        (item) => item.id === track.dataset.songId
      );
      if (song) {
        const parsed = state.parseTrackCache.get(song.id)?.song;
        if (parsed) song = { ...song, ...parsed };
      }
    }
    if (!song) return;
    showSongContextMenu(song, event.clientX, event.clientY);
  }

  function showSongContextMenu(song, x, y) {
    state.contextSong = song;
    els.contextSongName.textContent = `${song.name} · ${song.artistText || "未知歌手"}`;
    els.songContextMenu.hidden = false;
    const width = 206;
    const height = 230;
    els.songContextMenu.style.left = `${Math.min(x, window.innerWidth - width - 10)}px`;
    els.songContextMenu.style.top = `${Math.min(y, window.innerHeight - height - 10)}px`;
  }

  function closeSongContextMenu() {
    if (!els.songContextMenu) return;
    els.songContextMenu.hidden = true;
  }

  function onContextMenuClick(event) {
    const button = event.target.closest("[data-context-action]");
    if (!button || !state.contextSong) return;
    const song = state.contextSong;
    const action = button.dataset.contextAction;
    if (action === "parse") {
      openSongParse(song.id);
    } else if (action === "add-to-playlist") {
      openAddToPlaylist(song);
    } else if (action === "copy-id") {
      copyText(String(song.id), "歌曲 ID 已复制");
    } else if (action === "copy-link") {
      copyText(
        `https://music.163.com/#/song?id=${encodeURIComponent(song.id)}`,
        "歌曲链接已复制"
      );
    } else if (action === "copy-name") {
      copyText(song.name, "歌名已复制");
    }
    closeSongContextMenu();
  }

  async function openAddToPlaylist(song) {
    if (!state.user) {
      openLogin();
      return;
    }
    state.addToPlaylistSong = song;
    els.addToPlaylistList.innerHTML = '<div class="parse-loading" style="min-height:100px;border:0"><span class="spinner"></span><span>正在读取歌单…</span></div>';
    openAppModal("addToPlaylist");
    try {
      const data = await api("/api/user/playlists");
      const items = data.items || [];
      els.addToPlaylistList.innerHTML = items.length
        ? items
            .map(
              (playlist) => `
              <button class="add-playlist-row" data-add-to-pid="${esc(playlist.id)}" type="button">
                <img src="${esc(imgUrl(playlist.cover, 60))}" alt="" />
                <span><strong>${esc(playlist.name)}</strong><small>${playlist.trackCount || 0} 首</small></span>
              </button>`
            )
            .join("")
        : '<div class="parse-empty">还没有可添加的歌单</div>';
    } catch (error) {
      els.addToPlaylistList.innerHTML = `<div class="parse-error">${esc(error?.message || "歌单加载失败")}</div>`;
    }
  }

  async function onAddToPlaylistClick(event) {
    const row = event.target.closest("[data-add-to-pid]");
    if (!row || !state.addToPlaylistSong) return;
    const pid = row.dataset.addToPid;
    row.disabled = true;
    try {
      await postJson("/api/playlist/tracks", {
        op: "add",
        pid,
        ids: [state.addToPlaylistSong.id]
      });
      showToast("已添加到歌单");
      closeAppModal("addToPlaylist");
    } catch (error) {
      showToast(error?.message || "添加失败");
      row.disabled = false;
    }
  }

  function onPageClick(event) {
    const rowParseButton = event.target.closest("[data-parse-song-id]");
    if (rowParseButton) {
      rowParseButton.blur();
      openSongParse(rowParseButton.dataset.parseSongId);
      return;
    }

    const favoritesTab = event.target.closest("[data-favorites-tab]");
    if (favoritesTab) {
      state.favoritesTab = favoritesTab.dataset.favoritesTab;
      renderFavoritesPage(state.favoritesPlaylists, state.favoritesArtists);
      return;
    }

    const profileTab = event.target.closest("[data-profile-tab]");
    if (profileTab) {
      state.profileTab = profileTab.dataset.profileTab;
      history.replaceState(null, "", `#/profile?tab=${state.profileTab}`);
      if (state.profileData) {
        renderProfilePage(state.profileData, state.favoritesPlaylists);
      }
      return;
    }

    const switchFromCenter = event.target.closest("[data-switch-account]");
    if (switchFromCenter) {
      switchAccount();
      return;
    }

    const recentPlay = event.target.closest("[data-recent-play]");
    if (recentPlay) {
      const recent = getRecent();
      const index = Number(recentPlay.dataset.recentPlay);
      if (recent[index]) {
        state.pageSongs = recent;
        playQueue(recent, index);
      }
      return;
    }

    const createPlaylist = event.target.closest("[data-create-playlist]");
    if (createPlaylist) {
      openPlaylistModal();
      return;
    }

    const editPlaylist = event.target.closest("[data-edit-playlist]");
    if (editPlaylist) {
      const playlist = (state.favoritesPlaylists || []).find(
        (item) => item.id === editPlaylist.dataset.editPlaylist
      );
      openPlaylistModal(playlist || { id: editPlaylist.dataset.editPlaylist, name: "" });
      return;
    }

    const playCloud = event.target.closest("[data-cloud-play]");
    if (playCloud) {
      const index = Number(playCloud.dataset.cloudPlay);
      const song = state.cloudSongs[index];
      if (song) {
        state.pageSongs = state.cloudSongs.slice();
        playQueue(state.cloudSongs, index);
      }
      return;
    }

    const matchCloud = event.target.closest("[data-cloud-match]");
    if (matchCloud) {
      matchCloudSong(Number(matchCloud.dataset.cloudMatch), matchCloud);
      return;
    }

    const deleteCloud = event.target.closest("[data-cloud-delete]");
    if (deleteCloud) {
      deleteCloudSong(deleteCloud.dataset.cloudDelete, deleteCloud);
      return;
    }

    const pickCloud = event.target.closest("#cloudPickBtn");
    if (pickCloud) {
      document.getElementById("cloudFile")?.click();
      return;
    }

    const pickLocal = event.target.closest("#localPickBtn");
    if (pickLocal) {
      document.getElementById("localFile")?.click();
      return;
    }

    const localFilter = event.target.closest("[data-local-filter]");
    if (localFilter) {
      state.localPlaylistFilter = localFilter.dataset.localFilter;
      renderLocalPage();
      return;
    }

    const createLocalPlaylistBtn = event.target.closest("[data-create-local-playlist]");
    if (createLocalPlaylistBtn) {
      createLocalPlaylist();
      return;
    }

    const localAdd = event.target.closest("[data-local-add]");
    if (localAdd) {
      const names = state.localPlaylists
        .map((playlist, index) => `${index + 1}. ${playlist.name}`)
        .join("\n");
      if (!state.localPlaylists.length) {
        showToast("请先新建本地歌单");
        return;
      }
      const answer = window.prompt(`加入哪个歌单？\n${names}`);
      const index = Number(answer) - 1;
      if (state.localPlaylists[index]) {
        addTrackToLocalPlaylist(localAdd.dataset.localAdd, state.localPlaylists[index].id);
        renderLocalPage();
      }
      return;
    }

    const localPlay = event.target.closest("[data-local-play]");
    if (localPlay) {
      const index = Number(localPlay.dataset.localPlay);
      const song = state.localVisibleTracks[index];
      if (song) {
        state.pageSongs = state.localVisibleTracks.slice();
        playQueue(state.localVisibleTracks, index);
      }
      return;
    }

    const localEdit = event.target.closest("[data-local-edit]");
    if (localEdit) {
      openLocalEdit(localEdit.dataset.localEdit);
      return;
    }

    const localDelete = event.target.closest("[data-local-delete]");
    if (localDelete) {
      deleteLocalTrack(localDelete.dataset.localDelete);
      return;
    }

    const queuePagePlay = event.target.closest("[data-queue-page-play]");
    if (queuePagePlay) {
      const index = Number(queuePagePlay.dataset.queuePagePlay);
      const song = state.queue[index];
      if (song) {
        state.pageSongs = state.queue.slice();
        state.queueIndex = index;
        loadTrack(song);
      }
      return;
    }

    const queuePageRemove = event.target.closest("[data-queue-page-remove]");
    if (queuePageRemove) {
      removeQueueItem(Number(queuePageRemove.dataset.queuePageRemove));
      renderQueuePage();
      return;
    }

    const queuePageClear = event.target.closest("[data-queue-page-clear]");
    if (queuePageClear) {
      state.queue = [];
      state.queueIndex = -1;
      renderQueuePage();
      showToast("播放队列已清空");
      return;
    }

    const themeMode = event.target.closest("[data-theme-mode]");
    if (themeMode) {
      state.theme = themeMode.dataset.themeMode;
      writePref("sy-theme", state.theme);
      applyTheme();
      renderSettingsPage();
      return;
    }

    const toggleSetting = event.target.closest("[data-toggle-setting]");
    if (toggleSetting) {
      if (toggleSetting.dataset.toggleSetting === "adaptive") {
        state.adaptiveColor = !state.adaptiveColor;
        writePref("sy-adaptive-color", state.adaptiveColor ? "1" : "0");
        if (!state.adaptiveColor) clearCoverColor();
        else if (state.current?.cover) applyCoverColor(state.current.cover);
      } else if (toggleSetting.dataset.toggleSetting === "fade") {
        state.fadeEnabled = !state.fadeEnabled;
        writePref("sy-fade", state.fadeEnabled ? "1" : "0");
        if (!state.fadeEnabled) audio.volume = state.volume;
      }
      renderSettingsPage();
      return;
    }

    const installPwa = event.target.closest("[data-install-pwa]");
    if (installPwa) {
      if (state.deferredInstallPrompt) {
        state.deferredInstallPrompt.prompt();
        state.deferredInstallPrompt = null;
      } else {
        showToast("浏览器地址栏菜单中可以安装此应用");
      }
      return;
    }

    const clearLocal = event.target.closest("[data-clear-local]");
    if (clearLocal) {
      localStorage.removeItem("yx-recent");
      localStorage.removeItem("sy-search-history");
      state.searchHistory = [];
      showToast("本地记录已清理");
      return;
    }

    const settingsLogout = event.target.closest("[data-settings-logout]");
    if (settingsLogout) {
      onLogout();
      return;
    }

    const collect = event.target.closest("[data-collect-playlist]");
    if (collect) {
      toggleCollectPlaylist(collect.dataset.collectPlaylist, collect);
      return;
    }

    const playlistComments = event.target.closest("[data-comments-playlist]");
    if (playlistComments) {
      openComments(
        {
          id: playlistComments.dataset.commentsPlaylist,
          name: playlistComments.dataset.commentsName || "歌单"
        },
        "playlist"
      );
      return;
    }

    const collectArtist = event.target.closest("[data-collect-artist]");
    if (collectArtist) {
      toggleCollectArtist(collectArtist.dataset.collectArtist, collectArtist);
      return;
    }

    const importCloud = event.target.closest("[data-cloud-import]");
    if (importCloud) {
      importToCloud(importCloud.dataset.cloudImport, importCloud.dataset.level, importCloud);
      return;
    }

    const like = event.target.closest("[data-like]");
    if (like) {
      const id = like.dataset.like;
      const song =
        state.pageSongs.find((item) => item.id === id) ||
        state.queue.find((item) => item.id === id) ||
        (state.current?.id === id ? state.current : null);
      if (song) toggleLike(song);
      return;
    }

    const playAll = event.target.closest("[data-play-all]");
    if (playAll) {
      if (state.pageSongs.length) playQueue(state.pageSongs, 0);
      else showToast("这个列表暂时没有歌曲");
      return;
    }

    const shuffle = event.target.closest("[data-play-shuffle]");
    if (shuffle) {
      const shuffled = [...state.pageSongs];
      for (let i = shuffled.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      if (shuffled.length) playQueue(shuffled, 0);
      return;
    }

    const playlist = event.target.closest("[data-playlist]");
    if (playlist) {
      navigate(`playlist/${playlist.dataset.playlist}`);
      return;
    }

    const artist = event.target.closest("[data-artist]");
    if (artist) {
      navigate(`artist/${artist.dataset.artist}`);
      return;
    }

    const album = event.target.closest("[data-album]");
    if (album) {
      navigate(`album/${album.dataset.album}`);
      return;
    }

    const nav = event.target.closest("[data-nav]");
    if (nav) {
      navigate(nav.dataset.nav);
      return;
    }

    const searchType = event.target.closest("[data-search-type]");
    if (searchType) {
      navigate(
        `search?q=${encodeURIComponent(state.route.q)}&type=${searchType.dataset.searchType}`
      );
      return;
    }

    const searchHistory = event.target.closest("[data-search-history]");
    if (searchHistory) {
      const q = searchHistory.dataset.searchHistory;
      recordSearch(q);
      navigate(`search?q=${encodeURIComponent(q)}`);
      return;
    }

    const parseTab = event.target.closest("[data-parse-tab]");
    if (parseTab) {
      navigate(`parse?tab=${parseTab.dataset.parseTab}`);
      return;
    }

    const parsePlaylistOpen = event.target.closest("[data-parse-playlist-open]");
    if (parsePlaylistOpen) {
      openPlaylistParse(parsePlaylistOpen.dataset.parsePlaylistOpen);
      return;
    }

    const parseSongButton = event.target.closest("[data-parse-song]");
    if (parseSongButton) {
      runParseSong();
      return;
    }

    const parsePlaylistButton = event.target.closest("[data-parse-playlist]");
    if (parsePlaylistButton) {
      runParsePlaylist();
      return;
    }

    const parseTrackButton = event.target.closest("[data-parse-track]");
    if (parseTrackButton) {
      parseTrackInline(parseTrackButton.dataset.parseTrack, parseTrackButton);
      return;
    }

    const copyButton = event.target.closest("[data-copy-url]");
    if (copyButton) {
      copyText(copyButton.dataset.copyUrl);
      return;
    }

    const playParsed = event.target.closest("[data-play-parsed]");
    if (playParsed) {
      const song = state.parseSongResult?.song;
      if (song) playQueue([song], 0);
      return;
    }

    const login = event.target.closest("[data-open-login]");
    if (login) {
      openLogin();
      return;
    }

    const retry = event.target.closest("[data-retry]");
    if (retry) {
      route();
      return;
    }

    const queueItem = event.target.closest("[data-queue-index]");
    if (queueItem) {
      playIndex(Number(queueItem.dataset.queueIndex));
      return;
    }

    const row = event.target.closest(".song-row[data-index]");
    if (row) {
      playIndex(Number(row.dataset.index));
    }
  }

  /* ---------------- renderers ---------------- */

  function renderLoading() {
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="loading-state"><span class="spinner"></span><span>正在加载音乐…</span></div>
      </div>`;
  }

  function renderError(message) {
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="empty-state">
          <span class="empty-icon">${icon("alert")}</span>
          <h2>加载失败</h2>
          <p>${esc(message)}</p>
          <button class="primary-button" data-retry type="button">${icon("refresh")}重试</button>
        </div>
      </div>`;
  }

  function renderLoginPrompt(title, copy) {
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="empty-state">
          <span class="empty-icon">${icon("login")}</span>
          <h2>${esc(title)}</h2>
          <p>${esc(copy)}</p>
          <button class="primary-button" data-open-login type="button">${icon("login")}登录网易云</button>
        </div>
      </div>`;
  }

  function renderHome(data) {
    const hour = new Date().getHours();
    const greeting = hour < 6 ? "夜深了" : hour < 12 ? "早上好" : hour < 18 ? "下午好" : "晚上好";
    const date = new Intl.DateTimeFormat("zh-CN", {
      month: "long",
      day: "numeric",
      weekday: "long"
    }).format(new Date());
    const playlists = data.playlists || [];
    const newSongs = data.newSongs || [];
    const spotlight = playlists[0] || null;
    const today = new Date().getDate();

    els.page.innerHTML = `
      <div class="page-inner">
        <div class="page-head">
          <div>
            <p class="eyebrow">FOR YOU / DAILY MIX</p>
            <h1>${greeting}</h1>
            <p class="sub">${date} · 今天想听点什么？</p>
          </div>
          <span class="date-chip">${date}</span>
        </div>

        <div class="home-feature-grid">
          <div class="feature-stack">
            <button class="feature-card" data-nav="daily" type="button">
              <span class="feature-icon">${String(today).padStart(2, "0")}</span>
              <span class="feature-copy"><strong>每日推荐</strong><p>根据你的音乐口味生成，每天更新</p></span>
            </button>
            <button class="feature-card" data-nav="liked" type="button">
              <span class="feature-icon">${icon("heart")}</span>
              <span class="feature-copy"><strong>喜欢的音乐</strong><p>${state.user ? "回到你收藏的旋律" : "登录后查看你收藏的歌曲"}</p></span>
            </button>
          </div>
          ${
            spotlight
              ? `<button class="feature-spotlight" data-playlist="${esc(spotlight.id)}" type="button">
                  <img src="${esc(imgUrl(spotlight.cover, 500))}" alt="" />
                  <span class="feature-spotlight-copy">
                    <span>FEATURED PLAYLIST</span>
                    <strong>${esc(spotlight.name)}</strong>
                    <p>${esc(spotlight.creator)} · ${formatCount(spotlight.playCount)} 次播放</p>
                  </span>
                </button>`
              : `<div class="feature-spotlight"><span class="feature-spotlight-copy"><span>FEATURED</span><strong>发现你的下一首歌</strong><p>从搜索开始</p></span></div>`
          }
        </div>

        <div class="section-head">
          <div><h2>推荐歌单</h2><p>根据口味挑选的今日歌单</p></div>
          <button class="section-more" data-nav="discover" type="button">发现更多</button>
        </div>
        ${renderPlaylistGrid(playlists, 10)}

        <div class="section-head">
          <div><h2>新歌速递</h2><p>刚刚上新的声音</p></div>
          <button class="section-more" data-nav="discover" type="button">查看全部</button>
        </div>
        ${renderSongTable(newSongs)}
      </div>`;
  }

  function renderDiscover(home, charts) {
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="page-head">
          <div><p class="eyebrow">DISCOVER / EXPLORE</p><h1>发现音乐</h1><p class="sub">从歌单、排行榜和新歌里找到下一首单曲循环</p></div>
        </div>
        <div class="section-head"><div><h2>推荐歌单</h2><p>编辑挑选的今日歌单</p></div></div>
        ${renderPlaylistGrid(home.playlists || [], 10)}
        <div class="section-head"><div><h2>排行榜</h2><p>正在流行的声音</p></div><button class="section-more" data-nav="toplist" type="button">全部榜单</button></div>
        ${renderChartGrid(charts.slice(0, 3))}
        <div class="section-head"><div><h2>新歌速递</h2><p>最近上新的歌曲</p></div></div>
        ${renderSongTable(home.newSongs || [])}
      </div>`;
  }

  function renderToplist(items) {
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="page-head">
          <div><p class="eyebrow">CHARTS / TRENDING</p><h1>排行榜</h1><p class="sub">网易云音乐实时榜单</p></div>
        </div>
        <div class="chart-grid">${items.map(renderChartCard).join("")}</div>
      </div>`;
  }

  function renderPlaylistPage(playlist, songs) {
    els.page.innerHTML = `
      <div class="page-inner">
        ${renderDetailHeader({
          eyebrow: "PLAYLIST",
          title: playlist.name,
          cover: playlist.cover,
          meta: `${playlist.creator} · ${formatCount(playlist.playCount)} 次播放 · ${playlist.trackCount} 首`,
          description: playlist.description,
          playlistId: playlist.id,
          parsePlaylistId: playlist.id,
          collectPlaylistId: playlist.id,
          collected: playlist.subscribed
        })}
        ${renderSongTable(songs)}
      </div>`;
  }

  function renderArtistPage(artist, songs) {
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="detail-header">
          <div class="detail-cover" style="border-radius:50%"><img src="${esc(imgUrl(artist.cover, 400))}" alt="" /></div>
          <div class="detail-copy">
            <p class="eyebrow">ARTIST</p>
            <h1>${esc(artist.name)}</h1>
            <div class="detail-meta"><span>${formatCount(artist.fansCount)} 位粉丝</span>${artist.alias?.length ? `<span class="dot"></span><span>${esc(artist.alias.join(" / "))}</span>` : ""}</div>
            <p class="detail-desc">${esc(artist.briefDesc || "网易云音乐歌手")}</p>
            <div class="detail-actions">
              <button class="primary-button" data-play-all type="button">${icon("play")}播放全部</button>
              <button class="ghost-button" data-play-shuffle type="button">随机播放</button>
              <button class="ghost-button collect-button ${artist.followed ? "active" : ""}" data-collect-artist="${esc(artist.id)}" type="button">${icon("star")}${artist.followed ? "已关注" : "收藏歌手"}</button>
            </div>
          </div>
        </div>
        ${renderSongTable(songs)}
      </div>`;
  }

  function renderAlbumPage(album, songs) {
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="detail-header">
          <div class="detail-cover"><img src="${esc(imgUrl(album.cover, 500))}" alt="" /></div>
          <div class="detail-copy">
            <p class="eyebrow">ALBUM</p>
            <h1>${esc(album.name)}</h1>
            <div class="detail-meta"><span>${esc(album.artist)}</span><span class="dot"></span><span>${songs.length} 首</span>${album.company ? `<span class="dot"></span><span>${esc(album.company)}</span>` : ""}</div>
            <div class="detail-actions">
              <button class="primary-button" data-play-all type="button">${icon("play")}播放全部</button>
              <button class="ghost-button" data-play-shuffle type="button">随机播放</button>
              ${album.artistId ? `<button class="ghost-button" data-artist="${esc(album.artistId)}" type="button">${icon("user")}歌手</button>` : ""}
            </div>
          </div>
        </div>
        ${renderSongTable(songs)}
      </div>`;
  }


  function renderCollectionPage({ eyebrow, title, subtitle, cover, songs, playlist }) {
    els.page.innerHTML = `
      <div class="page-inner">
        ${renderDetailHeader({
          eyebrow,
          title,
          cover,
          meta: subtitle,
          description: playlist?.description || "",
          playlistId: playlist?.id || ""
        })}
        ${renderSongTable(songs)}
      </div>`;
  }

  function renderRecentPage() {
    const songs = getRecent();
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="page-head">
          <div><p class="eyebrow">HISTORY / RECENT</p><h1>最近播放</h1><p class="sub">保存在本机浏览器中的播放记录</p></div>
        </div>
        ${songs.length ? renderSongTable(songs) : renderInlineEmpty("还没有播放记录", "播放过的歌曲会出现在这里。")}
      </div>`;
  }

  function renderLocalPage() {
    const allTracks = state.localTracks || [];
    const selectedPlaylist = state.localPlaylists.find(
      (item) => item.id === state.localPlaylistFilter
    );
    const tracks = selectedPlaylist
      ? allTracks.filter((track) => selectedPlaylist.trackIds.includes(track.id))
      : allTracks;
    state.localVisibleTracks = tracks;
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="page-head">
          <div><p class="eyebrow">LOCAL LIBRARY</p><h1>本地音乐</h1><p class="sub">本地文件、离线播放与信息编辑，不上传服务器</p></div>
          <button class="primary-button" id="localPickBtn" type="button">${icon("folder")}添加本地音乐</button>
        </div>
        <input id="localFile" type="file" accept="audio/*,.flac,.mp3,.m4a,.wav,.ogg" multiple hidden />
        <p class="parse-hint">文件保存在浏览器 IndexedDB 中，不会上传。支持批量添加音频；歌曲名、歌手、专辑和封面可在本地编辑。</p>
        <div class="local-playlists">
          <button class="${!selectedPlaylist ? "active" : ""}" data-local-filter="all" type="button">全部 ${allTracks.length}</button>
          ${state.localPlaylists
            .map(
              (playlist) =>
                `<button class="${playlist.id === state.localPlaylistFilter ? "active" : ""}" data-local-filter="${esc(playlist.id)}" type="button">${esc(playlist.name)} ${playlist.trackIds.length}</button>`
            )
            .join("")}
          <button class="local-playlist-create" data-create-local-playlist type="button">+ 新建歌单</button>
        </div>
        ${
          tracks.length
            ? `<div class="local-list">${tracks
                .map(
                  (track, index) => `
                  <div class="local-row">
                    <span class="parse-track-index">${index + 1}</span>
                    <span class="parse-track-cover">${track.cover ? `<img src="${esc(imgUrl(track.cover, 80))}" alt="" loading="lazy" />` : icon("music")}</span>
                    <span class="parse-track-copy"><strong>${esc(track.name)}</strong><small>${esc(track.artist || "未知歌手")} · ${esc(track.album || "本地音乐")}</small></span>
                    <span class="local-format">${esc(track.format || "AUDIO")}</span>
                    <span class="local-size">${formatBytes(track.size)}</span>
                    <span class="cloud-actions">
                      <button class="cloud-action" data-local-play="${index}" type="button">播放</button>
                      <button class="cloud-action" data-local-add="${esc(track.id)}" type="button">加入</button>
                      <button class="cloud-action" data-local-edit="${esc(track.id)}" type="button">编辑</button>
                      <button class="cloud-action danger" data-local-delete="${esc(track.id)}" type="button">删除</button>
                    </span>
                  </div>`
                )
                .join("")}</div>`
            : renderInlineEmpty(
                selectedPlaylist ? "这个本地歌单还是空的" : "还没有本地音乐",
                "点击右上角添加音频文件，开始离线播放。"
              )
        }
      </div>`;
  }


  function renderProfilePage(data, playlists) {
    state.favoritesPlaylists = playlists || [];
    state.profileData = data;
    const profile = data.profile || {};
    const sub = data.subcount || {};
    const tab = state.profileTab || "overview";
    const tabContent =
      tab === "playlists"
        ? `<div class="section-head"><div><h2>我的歌单</h2><p>创建和收藏的歌单</p></div><button class="section-more" data-create-playlist type="button">+ 新建歌单</button></div>${renderOwnPlaylistList(playlists)}`
        : tab === "favorites"
          ? `<div class="center-grid">
              <button class="center-card" data-nav="favorites" type="button"><span>${icon("star")}</span><strong>我的收藏</strong><small>${formatCount(sub.subPlaylistCount || 0)} 个歌单 · ${formatCount(sub.artistCount || 0)} 位歌手</small></button>
              <button class="center-card" data-nav="liked" type="button"><span>${icon("heart")}</span><strong>喜欢的音乐</strong><small>收藏的单曲</small></button>
              <button class="center-card" data-nav="recent" type="button"><span>${icon("clock")}</span><strong>最近播放</strong><small>本机播放记录</small></button>
            </div>`
          : tab === "account"
            ? `<div class="settings-grid">
                <section class="setting-card">
                  <h3>账号</h3>
                  <p>当前登录：${esc(profile.nickname || "网易云用户")}</p>
                  <div class="setting-row"><span>用户 ID</span><code>${esc(profile.userId || "")}</code></div>
                  <div class="setting-row"><span>Cookie 保存</span><span>${state.rememberLogin ? "30 天" : "本次会话"}</span></div>
                  <div class="setting-row"><span>切换账号</span><button class="ghost-button" data-switch-account type="button">切换</button></div>
                  <div class="setting-row"><span>退出登录</span><button class="ghost-button" data-settings-logout type="button">退出</button></div>
                </section>
                <section class="setting-card">
                  <h3>更多</h3>
                  <p>管理播放、外观与安装。</p>
                  <div class="setting-row"><span>设置</span><button class="ghost-button" data-nav="settings" type="button">打开设置</button></div>
                  <div class="setting-row"><span>播放队列</span><button class="ghost-button" data-nav="queue" type="button">查看队列</button></div>
                  <div class="setting-row"><span>本地音乐</span><button class="ghost-button" data-nav="local" type="button">打开本地音乐</button></div>
                </section>
              </div>`
            : `<div class="center-grid">
                <button class="center-card" data-nav="favorites" type="button"><span>${icon("star")}</span><strong>我的收藏</strong><small>${formatCount(sub.subPlaylistCount || 0)} 个歌单 · ${formatCount(sub.artistCount || 0)} 位歌手</small></button>
                <button class="center-card" data-nav="liked" type="button"><span>${icon("heart")}</span><strong>喜欢的音乐</strong><small>收藏的单曲</small></button>
                <button class="center-card" data-nav="cloud" type="button"><span>${icon("cloud")}</span><strong>音乐云盘</strong><small>上传与转存</small></button>
                <button class="center-card" data-nav="local" type="button"><span>${icon("folder")}</span><strong>本地音乐</strong><small>离线播放</small></button>
                <button class="center-card" data-nav="queue" type="button"><span>${icon("list")}</span><strong>播放队列</strong><small>${state.queue.length} 首待播放</small></button>
                <button class="center-card" data-nav="settings" type="button"><span>${icon("settings")}</span><strong>设置</strong><small>主题、音质、PWA</small></button>
              </div>
              <div class="section-head"><div><h2>最近播放</h2><p>继续上次的音乐</p></div><button class="section-more" data-nav="recent" type="button">全部记录</button></div>
              ${renderRecentPreview()}`;

    els.page.innerHTML = `
      <div class="page-inner">
        <div class="profile-hero">
          <span class="profile-avatar"><img src="${esc(imgUrl(profile.avatarUrl, 200))}" alt="" /></span>
          <div class="profile-copy">
            <p class="eyebrow">PERSONAL CENTER</p>
            <h1>${esc(profile.nickname || "网易云用户")}</h1>
            <p>${esc(profile.signature || "用音乐记录此刻。")}</p>
            <div class="profile-stats">
              <span><strong>${formatCount(sub.createdPlaylistCount || 0)}</strong>创建歌单</span>
              <span><strong>${formatCount(sub.subPlaylistCount || 0)}</strong>收藏歌单</span>
              <span><strong>${formatCount(sub.artistCount || 0)}</strong>关注歌手</span>
              <span><strong>${formatCount(sub.programCount || 0)}</strong>收藏视频</span>
            </div>
            <div class="profile-links">
              <button data-nav="favorites" type="button">${icon("star")}我的收藏</button>
              <button data-nav="local" type="button">${icon("folder")}本地音乐</button>
              <button data-nav="cloud" type="button">${icon("cloud")}音乐云盘</button>
              <button data-nav="settings" type="button">${icon("settings")}设置</button>
            </div>
          </div>
        </div>

        <div class="profile-tabs">
          <button class="${tab === "overview" ? "active" : ""}" data-profile-tab="overview" type="button">概览</button>
          <button class="${tab === "playlists" ? "active" : ""}" data-profile-tab="playlists" type="button">我的歌单</button>
          <button class="${tab === "favorites" ? "active" : ""}" data-profile-tab="favorites" type="button">收藏</button>
          <button class="${tab === "account" ? "active" : ""}" data-profile-tab="account" type="button">账号</button>
        </div>
        ${tabContent}
      </div>`;
  }

  function renderRecentPreview() {
    const recent = getRecent().slice(0, 6);
    if (!recent.length) {
      return renderInlineEmpty("还没有播放记录", "播放过的歌曲会出现在这里。");
    }
    return `<div class="center-recent-list">${recent
      .map(
        (song, index) => `
        <button class="center-recent-row" data-recent-play="${index}" type="button">
          <span class="parse-track-cover"><img src="${esc(imgUrl(song.cover, 80))}" alt="" loading="lazy" /></span>
          <span class="parse-track-copy"><strong>${esc(song.name)}</strong><small>${esc(song.artistText)}</small></span>
          <span>${formatTime((song.duration || 0) / 1000)}</span>
        </button>`
      )
      .join("")}</div>`;
  }

  function renderOwnPlaylistList(items) {
    if (!items.length) {
      return renderInlineEmpty("还没有歌单", "创建第一个歌单，把喜欢的歌收进去。");
    }
    return `<div class="own-playlist-list">${items
      .map(
        (playlist) => `
        <div class="own-playlist-row">
          <img src="${esc(imgUrl(playlist.cover, 80))}" alt="" loading="lazy" />
          <span class="own-playlist-copy"><strong>${esc(playlist.name)}</strong><small>${playlist.trackCount || 0} 首</small></span>
          <button class="cloud-action" data-playlist="${esc(playlist.id)}" type="button">打开</button>
          <button class="cloud-action" data-edit-playlist="${esc(playlist.id)}" type="button">编辑</button>
        </div>`
      )
      .join("")}</div>`;
  }

  function renderFavoritesPage(playlists, artists) {
    const tab = state.favoritesTab;
    const content =
      tab === "artists"
        ? artists.length
          ? renderArtistGrid(artists)
          : renderInlineEmpty("还没有收藏歌手", "在歌手页点击收藏，就会出现在这里。")
        : playlists.length
          ? renderPlaylistGrid(playlists, 50)
          : renderInlineEmpty("还没有收藏歌单", "去发现页收藏喜欢的歌单。");
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="page-head">
          <div><p class="eyebrow">COLLECTION</p><h1>我的收藏</h1><p class="sub">收藏的歌单和歌手</p></div>
          <button class="primary-button" data-create-playlist type="button">${icon("plus")}新建歌单</button>
        </div>
        <div class="favorites-tabs">
          <button class="${tab === "playlists" ? "active" : ""}" data-favorites-tab="playlists" type="button">收藏歌单</button>
          <button class="${tab === "artists" ? "active" : ""}" data-favorites-tab="artists" type="button">关注歌手</button>
        </div>
        ${content}
      </div>`;
  }

  function renderCloudPage() {
    const items = state.cloudSongs || [];
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="page-head">
          <div><p class="eyebrow">CLOUD MUSIC</p><h1>音乐云盘</h1><p class="sub">上传音频、播放、纠正和删除云盘歌曲</p></div>
          <span class="date-chip">${items.length} 首</span>
        </div>
        <div class="cloud-upload">
          <div class="cloud-upload-copy">
            <strong>上传到网易云音乐云盘</strong>
            <span>支持 MP3 / FLAC / M4A 等音频文件，上传后可在云盘列表中播放。</span>
          </div>
          <input id="cloudFile" type="file" accept="audio/*,.flac,.mp3,.m4a,.wav" />
          <button class="primary-button" id="cloudPickBtn" type="button">${icon("cloud")}选择音频</button>
          <span class="cloud-upload-progress" id="cloudUploadProgress"></span>
        </div>
        ${
          items.length
            ? `<div class="cloud-list">${items
                .map(
                  (song, index) => `
                  <div class="cloud-row">
                    <span class="parse-track-index">${index + 1}</span>
                    <span class="parse-track-cover"><img src="${esc(imgUrl(song.cover, 80))}" alt="" loading="lazy" /></span>
                    <span class="parse-track-copy"><strong>${esc(song.name)}</strong><small>${esc(song.artistText)}</small></span>
                    <span class="cloud-album parse-track-album">${esc(song.album || "云盘")}</span>
                    <span class="cloud-size parse-size">${song.fileSize ? formatBytes(song.fileSize) : "—"}</span>
                    <span class="cloud-actions">
                      <button class="cloud-action" data-cloud-play="${index}" type="button">播放</button>
                      <button class="cloud-action" data-cloud-match="${index}" type="button">纠正</button>
                      <button class="cloud-action danger" data-cloud-delete="${esc(song.id)}" type="button">删除</button>
                    </span>
                  </div>`
                )
                .join("")}</div>`
            : state.cloudLoading
              ? '<div class="loading-state"><span class="spinner"></span><span>云盘同步中，首次加载可能需要 20 秒…</span></div>'
              : renderInlineEmpty("云盘还是空的", "上传第一首歌曲，或从音质解析页一键转存。")
        }
      </div>`;
  }

  function renderQueuePage() {
    const queue = state.queue;
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="page-head">
          <div><p class="eyebrow">PLAY QUEUE</p><h1>播放队列</h1><p class="sub">当前播放列表，共 ${queue.length} 首</p></div>
          <button class="ghost-button" data-queue-page-clear type="button">清空队列</button>
        </div>
        ${
          queue.length
            ? `<div class="parse-result">${queue
                .map(
                  (song, index) => `
                  <div class="queue-page-row">
                    <span class="parse-track-index">${index + 1}</span>
                    <span class="parse-track-cover"><img src="${esc(imgUrl(song.cover, 80))}" alt="" loading="lazy" /></span>
                    <span class="parse-track-copy"><strong>${esc(song.name)}</strong><small>${esc(song.artistText)}</small></span>
                    <span class="parse-track-album queue-page-album">${esc(song.album || "—")}</span>
                    <span class="parse-track-duration">${formatTime((song.duration || 0) / 1000)}</span>
                    <span class="queue-page-actions">
                      <button class="cloud-action" data-queue-page-play="${index}" type="button">播放</button>
                      <button class="cloud-action danger" data-queue-page-remove="${index}" type="button">移除</button>
                    </span>
                  </div>`
                )
                .join("")}</div>`
            : renderInlineEmpty("队列是空的", "播放歌曲后会加入这里。")
        }
      </div>`;
  }

  function renderSettingsPage() {
    const theme = state.theme;
    const quality = state.level;
    els.page.innerHTML = `
      <div class="page-inner">
        <div class="page-head">
          <div><p class="eyebrow">PREFERENCES</p><h1>设置</h1><p class="sub">外观、播放、账号与 PWA</p></div>
        </div>
        <div class="settings-grid">
          <section class="setting-card">
            <h3>外观主题</h3>
            <p>Light / Dark / Auto，跟随系统或手动选择。</p>
            <div class="theme-options">
              <button class="${theme === "auto" ? "active" : ""}" data-theme-mode="auto" type="button">${icon("auto")}自动</button>
              <button class="${theme === "light" ? "active" : ""}" data-theme-mode="light" type="button">${icon("sun")}浅色</button>
              <button class="${theme === "dark" ? "active" : ""}" data-theme-mode="dark" type="button">${icon("moon")}深色</button>
            </div>
            <div class="setting-row"><span>封面主题色自适应</span><button class="setting-toggle ${state.adaptiveColor ? "on" : ""}" data-toggle-setting="adaptive" type="button" aria-label="封面主题色自适应"></button></div>
          </section>
          <section class="setting-card">
            <h3>播放</h3>
            <p>默认音质与渐入渐出。</p>
            <div class="setting-row"><span>默认音质</span>
              <select id="settingsQuality">
                <option value="standard" ${quality === "standard" ? "selected" : ""}>标准 128k</option>
                <option value="higher" ${quality === "higher" ? "selected" : ""}>较高 192k</option>
                <option value="exhigh" ${quality === "exhigh" ? "selected" : ""}>极高 320k</option>
                <option value="lossless" ${quality === "lossless" ? "selected" : ""}>无损 FLAC</option>
                <option value="hires" ${quality === "hires" ? "selected" : ""}>Hi-Res</option>
              </select>
            </div>
            <div class="setting-row"><span>音乐渐入渐出</span><button class="setting-toggle ${state.fadeEnabled ? "on" : ""}" data-toggle-setting="fade" type="button" aria-label="音乐渐入渐出"></button></div>
          </section>
          <section class="setting-card">
            <h3>PWA</h3>
            <p>安装到桌面/主屏幕，像原生应用一样打开。</p>
            <div class="setting-row"><span>安装声屿</span><button class="ghost-button" data-install-pwa type="button">安装</button></div>
          </section>
          <section class="setting-card">
            <h3>账号与数据</h3>
            <p>${state.user ? `已登录：${esc(state.user.nickname || "")}` : "当前未登录"}</p>
            <div class="setting-row"><span>最近搜索 / 播放记录</span><button class="ghost-button" data-clear-local type="button">清理本地记录</button></div>
            <div class="setting-row"><span>登录状态</span>${state.user ? `<button class="ghost-button" data-settings-logout type="button">退出登录</button>` : `<button class="ghost-button" data-open-login type="button">去登录</button>`}</div>
          </section>
        </div>
      </div>`;
  }

  function renderSearch(routeInfo, data) {
    const type = routeInfo.type;
    const title = routeInfo.q ? `“${esc(routeInfo.q)}” 的搜索结果` : "搜索";
    let content = "";

    if (!data.items?.length) {
      content = renderInlineEmpty("没有找到相关内容", "换一个关键词，或者切换到其他搜索类型试试。");
    } else if (type === 1000) {
      content = renderPlaylistGrid(data.items, 20);
    } else if (type === 100) {
      content = renderArtistGrid(data.items);
    } else if (type === 10) {
      content = renderAlbumGrid(data.items);
    } else {
      content = renderSongTable(data.items);
    }

    els.page.innerHTML = `
      <div class="page-inner">
        <div class="page-head">
          <div><p class="eyebrow">SEARCH / RESULTS</p><h1>${title}</h1><p class="sub">共找到 ${data.total || data.items?.length || 0} 条结果</p></div>
        </div>
        <div class="search-tabs">
          <button class="${type === 1 ? "active" : ""}" data-search-type="1" type="button">单曲</button>
          <button class="${type === 10 ? "active" : ""}" data-search-type="10" type="button">专辑</button>
          <button class="${type === 1000 ? "active" : ""}" data-search-type="1000" type="button">歌单</button>
          <button class="${type === 100 ? "active" : ""}" data-search-type="100" type="button">歌手</button>
        </div>
        ${
          state.searchHistory.length
            ? `<div class="search-history"><span>最近搜索</span>${state.searchHistory
                .map(
                  (item) =>
                    `<button data-search-history="${esc(item)}" type="button">${esc(item)}</button>`
                )
                .join("")}</div>`
            : ""
        }
        ${content}
      </div>`;
  }

  function renderParsePage() {
    const tab = state.parseTab === "playlist" ? "playlist" : "single";
    state.parseTab = tab;

    els.page.innerHTML = `
      <div class="page-inner">
        <div class="page-head">
          <div>
            <p class="eyebrow">QUALITY LAB / DOWNLOAD</p>
            <h1>音质解析</h1>
            <p class="sub">解析单曲或歌单的全部音质档位，查看真实码率并下载</p>
          </div>
          <span class="date-chip">8 QUALITY LEVELS</span>
        </div>

        <div class="parse-tabs">
          <button class="${tab === "single" ? "active" : ""}" data-parse-tab="single" type="button">${icon("wave")}单曲解析</button>
          <button class="${tab === "playlist" ? "active" : ""}" data-parse-tab="playlist" type="button">${icon("list")}歌单解析</button>
        </div>

        <section class="parse-panel">
          ${tab === "single" ? renderParseSinglePane() : renderParsePlaylistPane()}
        </section>
      </div>`;

    const songInput = $("parseSongInput");
    const playlistInput = $("parsePlaylistInput");
    if (songInput) songInput.value = state.parseSongInput;
    if (playlistInput) playlistInput.value = state.parsePlaylistInput;
  }

  function renderParseSinglePane() {
    return `
      <div class="parse-intro">
        <div>
          <h2>单曲音质解析</h2>
          <p>输入歌曲 ID 或网易云歌曲链接，一次解析母带、Hi-Res、无损、空间音频等 8 个档位。结果来自当前账号权限与接口真实返回。</p>
        </div>
        <span class="parse-badge">SINGLE TRACK</span>
      </div>
      <div class="parse-search">
        <input id="parseSongInput" type="text" placeholder="歌曲 ID 或链接，例如 1330348068 / https://music.163.com/song?id=..." autocomplete="off" spellcheck="false" />
        <button class="primary-button" data-parse-song type="button">${icon("wave")}开始解析</button>
      </div>
      <p class="parse-hint">支持 songs/xxx、song?id=xxx、纯数字 ID。解析过程会依次请求各音质档位，通常需要 2–5 秒。</p>
      <div id="parseSingleResult">${state.parseSongResult ? renderParseSongResult(state.parseSongResult) : renderParseEmpty("输入歌曲 ID 开始解析", "解析后会列出全部音质、真实码率、文件大小与下载入口。")}</div>`;
  }

  function renderParsePlaylistPane() {
    return `
      <div class="parse-intro">
        <div>
          <h2>歌单批量查看</h2>
          <p>输入歌单 ID 或链接，先读取歌单全部歌曲，再对任意一首歌展开 8 档音质解析。适合逐首挑选音质后下载。</p>
        </div>
        <span class="parse-badge">PLAYLIST MODE</span>
      </div>
      <div class="parse-search">
        <input id="parsePlaylistInput" type="text" placeholder="歌单 ID 或链接，例如 3778678 / https://music.163.com/playlist?id=..." autocomplete="off" spellcheck="false" />
        <button class="primary-button" data-parse-playlist type="button">${icon("list")}读取歌单</button>
      </div>
      <p class="parse-hint">最多读取前 500 首歌曲。点击歌曲右侧「解析」，会在当前歌单内展开该歌曲的全部音质与下载按钮。</p>
      <div id="parsePlaylistResult">${state.parsePlaylistResult ? renderParsePlaylistResult(state.parsePlaylistResult) : renderParseEmpty("输入歌单 ID 开始读取", "读取歌单后可以逐首解析，不会一次性请求整个歌单的所有音质，避免触发接口风控。")}</div>`;
  }

  function renderParseSongResult(data) {
    const song = data.song || {};
    const tag = LEVEL_TAG[song.maxLevel];
    return `
      <div class="parse-result">
        <div class="parse-song-head">
          <span class="parse-cover"><img src="${esc(imgUrl(song.cover, 200))}" alt="" /></span>
          <div class="parse-song-copy">
            <h3>${esc(song.name)}</h3>
            <p>${esc(song.artistText)} · ${esc(song.album || "未知专辑")}</p>
            <div class="parse-meta">
              <span>ID ${esc(song.id)}</span>
              <span>${formatTime((song.duration || 0) / 1000)}</span>
              ${tag ? `<span>${tag.text} 最高</span>` : ""}
            </div>
          </div>
          <div class="parse-actions">
            <button class="ghost-button" data-play-parsed type="button">${icon("play")}播放</button>
          </div>
        </div>
        ${renderQualityTable(data.items, song.id)}
        ${renderParseNote()}
      </div>`;
  }

  function renderParsePlaylistResult(data) {
    const playlist = data.playlist || {};
    const songs = data.songs || [];
    return `
      <div class="parse-result">
        <div class="parse-song-head">
          <span class="parse-cover"><img src="${esc(imgUrl(playlist.cover, 200))}" alt="" /></span>
          <div class="parse-song-copy">
            <h3>${esc(playlist.name)}</h3>
            <p>${esc(playlist.creator || "网易云音乐")} · ${formatCount(playlist.playCount)} 次播放</p>
            <div class="parse-meta">
              <span>${songs.length} 首已读取</span>
              <span>共 ${data.trackCount || songs.length} 首</span>
              ${data.partial ? "<span>仅显示前 500 首</span>" : ""}
            </div>
          </div>
          <div class="parse-actions">
            <button class="ghost-button" data-playlist="${esc(playlist.id)}" type="button">${icon("music")}打开歌单</button>
          </div>
        </div>
        <div class="parse-track-list">
          ${songs.map((song, index) => renderParseTrackBlock(song, index)).join("")}
        </div>
        ${renderParseNote("歌单模式不会预解析所有音质。点击歌曲右侧「解析」，按需展开该歌曲的 8 个档位。")}
      </div>`;
  }

  function renderParseTrackBlock(song, index) {
    const cached = state.parseTrackCache.get(song.id);
    const tag = LEVEL_TAG[song.maxLevel];
    return `
      <div class="parse-track-block" id="parse-track-${esc(song.id)}">
        <div class="parse-track-row" data-song-id="${esc(song.id)}">
          <span class="parse-track-index">${index + 1}</span>
          <span class="parse-track-cover"><img src="${esc(imgUrl(song.cover, 80))}" alt="" loading="lazy" /></span>
          <span class="parse-track-copy"><strong>${esc(song.name)}</strong><small>${esc(song.artistText)}</small></span>
          <span class="parse-track-album">${esc(song.album || "—")}</span>
          <span class="parse-track-quality">${tag ? `<span class="quality-tag ${tag.className}">${tag.text}</span>` : "—"}</span>
          <span class="parse-track-duration">${formatTime((song.duration || 0) / 1000)}</span>
          <span class="parse-track-actions"><button class="parse-track-button" data-parse-track="${esc(song.id)}" type="button">${cached ? "重新解析" : "解析"}</button></span>
        </div>
        <div class="parse-track-panel-container">${cached ? renderParseQualityPanel(cached) : ""}</div>
      </div>`;
  }

  function renderParseQualityPanel(data) {
    return `
      <div class="parse-track-panel">
        ${renderQualityTable(data.items, data.song?.id, true)}
        <div class="parse-note">${icon("alert")}<span>下载的是当前账号与版权允许的音频；试听档位会下载试听片段。</span></div>
      </div>`;
  }

  function renderQualityTable(items, songId, compact = false) {
    return `
      <div class="parse-quality-table${compact ? " is-compact" : ""}">
        <div class="parse-quality-head"><span>音质档位</span><span>状态</span><span>实际信息</span><span>大小</span><span>操作</span></div>
        ${(items || []).map((item) => renderQualityRow(item, songId)).join("")}
      </div>`;
  }

  function renderQualityRow(item, songId) {
    const info = parseStatusInfo(item.status);
    const actual = item.actualLabel || info.label;
    const detail = item.url
      ? `${actual} · ${formatBitrate(item.br)}`
      : "未返回可用地址";
    const sub = item.url
      ? `${String(item.type || "—").toUpperCase()} · ${item.sr || "—"} Hz${item.trialSeconds ? ` · 试听 ${item.trialSeconds}s` : ""}`
      : item.reason || "当前账号或版权未返回链接";
    const downloadUrl = item.url
      ? `/api/download?id=${encodeURIComponent(songId)}&level=${encodeURIComponent(item.key)}`
      : "";
    return `
      <div class="parse-quality-row is-${esc(item.status)}">
        <span class="parse-level"><i class="parse-level-dot"></i><span><strong>${esc(item.label)}</strong><small>${esc(item.expected)}</small></span></span>
        <span class="parse-status ${esc(item.status)}">${esc(info.text)}</span>
        <span class="parse-detail">${esc(detail)}<small>${esc(sub)}</small></span>
        <span class="parse-size">${item.size ? formatBytes(item.size) : "—"}</span>
        <span class="parse-row-actions">
          ${item.url ? `<button class="parse-copy" data-copy-url="${esc(item.url)}" type="button">${icon("link")}复制</button>` : ""}
          ${item.url ? `<button class="parse-copy" data-cloud-import="${esc(songId)}" data-level="${esc(item.key)}" type="button">${icon("cloud")}转存</button>` : ""}
          ${item.url ? `<a class="parse-download" href="${esc(downloadUrl)}" download>${icon("download")}下载</a>` : `<span class="parse-download is-disabled">${icon("download")}下载</span>`}
        </span>
      </div>`;
  }

  function renderParseNote(copy = "") {
    return `<div class="parse-note">${icon("alert")}<span>${esc(copy || "解析结果来自网易云接口，直链约 20 分钟失效。下载按钮通过本站 Worker 流式转发，不暴露 API 地址。")}</span></div>`;
  }

  function renderParseEmpty(title, copy) {
    return `<div class="parse-empty">${icon("wave")}<strong>${esc(title)}</strong><p>${esc(copy)}</p></div>`;
  }

  function parseStatusInfo(status) {
    if (status === "available") return { text: "完整", label: "完整音频" };
    if (status === "fallback") return { text: "回落", label: "回落音质" };
    if (status === "trial") return { text: "试听", label: "试听片段" };
    return { text: "不可用", label: "不可用" };
  }

  function onPlayerMoreAction(event) {
    const action = event.target.closest("[data-player-action]")?.dataset.playerAction;
    if (!action) return;
    els.playerMoreMenu.hidden = true;
    if (action === "parse") oneClickParseCurrent();
    else if (action === "comments") {
      if (state.current) openComments(state.current);
      else showToast("先播放一首歌");
    } else if (action === "mv") {
      if (state.current?.mvid) openMv(state.current.mvid);
      else showToast("当前歌曲没有 MV");
    } else if (action === "desktop-lyrics") {
      openDesktopLyrics();
    } else if (action === "sleep") {
      cycleSleepTimer();
    }
  }

  function oneClickParseCurrent() {
    if (!state.current?.id) {
      showToast("先播放一首歌再一键解析");
      return;
    }
    if (state.current.local) {
      showToast("本地音乐无需解析");
      return;
    }
    openSongParse(state.current.id);
  }

  function openSongParse(id) {
    if (!id) return;
    state.parseTab = "single";
    state.parseSongInput = String(id);
    state.parseSongResult = null;
    state.parseAutoKey = "";
    navigate(`parse?tab=single&id=${encodeURIComponent(id)}&auto=1`);
  }

  function openPlaylistParse(id) {
    if (!id) return;
    state.parseTab = "playlist";
    state.parsePlaylistInput = id;
    state.parsePlaylistResult = null;
    state.parseTrackCache.clear();
    state.parseAutoKey = "";
    navigate(`parse?tab=playlist&id=${encodeURIComponent(id)}&auto=1`);
  }

  async function runParseSong() {
    const input = $("parseSongInput");
    const container = $("parseSingleResult");
    const button = document.querySelector("[data-parse-song]");
    const raw = input?.value.trim() || "";
    state.parseSongInput = raw;
    const id = extractSongId(raw);

    if (!id) {
      if (container) container.innerHTML = `<div class="parse-error">请输入有效的歌曲 ID 或网易云歌曲链接。</div>`;
      input?.focus();
      return;
    }
    if (button) {
      button.disabled = true;
      button.textContent = "解析中…";
    }
    if (container) {
      container.innerHTML = `<div class="parse-loading"><span class="spinner"></span><span>正在请求 8 个音质档位…</span></div>`;
    }

    try {
      const data = await api(`/api/parse/song?id=${encodeURIComponent(id)}`);
      state.parseSongResult = data;
      if (container) container.innerHTML = renderParseSongResult(data);
    } catch (error) {
      if (container) {
        container.innerHTML = `<div class="parse-error">${esc(error?.message || "解析失败，请稍后重试")}</div>`;
      }
    } finally {
      if (button) {
        button.disabled = false;
        button.innerHTML = `${icon("wave")}开始解析`;
      }
    }
  }

  async function runParsePlaylist() {
    const input = $("parsePlaylistInput");
    const container = $("parsePlaylistResult");
    const button = document.querySelector("[data-parse-playlist]");
    const raw = input?.value.trim() || "";
    state.parsePlaylistInput = raw;
    const id = extractPlaylistId(raw);

    if (!id) {
      if (container) container.innerHTML = `<div class="parse-error">请输入有效的歌单 ID 或网易云歌单链接。</div>`;
      input?.focus();
      return;
    }
    if (button) {
      button.disabled = true;
      button.textContent = "读取中…";
    }
    if (container) {
      container.innerHTML = `<div class="parse-loading"><span class="spinner"></span><span>正在读取歌单歌曲…</span></div>`;
    }

    try {
      const data = await api(`/api/parse/playlist?id=${encodeURIComponent(id)}`);
      state.parsePlaylistResult = data;
      state.parseTrackCache.clear();
      if (container) container.innerHTML = renderParsePlaylistResult(data);
    } catch (error) {
      if (container) {
        container.innerHTML = `<div class="parse-error">${esc(error?.message || "歌单读取失败，请稍后重试")}</div>`;
      }
    } finally {
      if (button) {
        button.disabled = false;
        button.innerHTML = `${icon("list")}读取歌单`;
      }
    }
  }

  async function parseTrackInline(songId, button) {
    if (!songId) return;
    const block = document.getElementById(`parse-track-${songId}`);
    const panel = block?.querySelector(".parse-track-panel-container");
    if (!block || !panel) return;

    if (state.parseTrackCache.has(songId)) {
      panel.innerHTML = renderParseQualityPanel(state.parseTrackCache.get(songId));
      return;
    }

    button.disabled = true;
    button.textContent = "解析中…";
    panel.innerHTML = `<div class="parse-loading" style="min-height:100px;margin:0 0 10px"><span class="spinner"></span><span>正在解析 8 个音质档位…</span></div>`;

    try {
      const data = await api(`/api/parse/song?id=${encodeURIComponent(songId)}`);
      state.parseTrackCache.set(songId, data);
      panel.innerHTML = renderParseQualityPanel(data);
      button.textContent = "重新解析";
    } catch (error) {
      panel.innerHTML = `<div class="parse-error">${esc(error?.message || "解析失败")}</div>`;
      button.textContent = "重试";
    } finally {
      button.disabled = false;
    }
  }

  function extractSongId(value) {
    const text = String(value || "").trim();
    if (!text) return "";
    const linked = text.match(/[?&#]id=(\d{1,20})/);
    if (linked) return linked[1];
    if (/^\d{1,20}$/.test(text)) return text;
    const path = text.match(/\/song\/(\d{1,20})/);
    if (path) return path[1];
    return "";
  }

  function extractPlaylistId(value) {
    const text = String(value || "").trim();
    if (!text) return "";
    const linked = text.match(/[?&#]id=(\d{1,20})/);
    if (linked) return linked[1];
    if (/^\d{1,20}$/.test(text)) return text;
    const path = text.match(/\/playlist\/(\d{1,20})/);
    if (path) return path[1];
    return "";
  }

  function onPageInput(event) {
    if (event.target.id === "parseSongInput") {
      state.parseSongInput = event.target.value;
    } else if (event.target.id === "parsePlaylistInput") {
      state.parsePlaylistInput = event.target.value;
    }
  }

  function onPageKeydown(event) {
    if (event.key !== "Enter" || event.isComposing) return;
    if (event.target.id === "parseSongInput") {
      event.preventDefault();
      runParseSong();
    } else if (event.target.id === "parsePlaylistInput") {
      event.preventDefault();
      runParsePlaylist();
    }
  }

  async function copyText(text, message = "音频直链已复制") {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(message);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        showToast(message);
      } catch {
        showToast("复制失败，请手动选择");
      }
      area.remove();
    }
  }

  function formatBytes(value) {
    const bytes = Number(value);
    if (!Number.isFinite(bytes) || bytes <= 0) return "—";
    if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  /* ---------------- theme / color / spectrum ---------------- */

  function applyTheme() {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const resolved =
      state.theme === "auto" ? (prefersDark ? "dark" : "light") : state.theme;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themePreference = state.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", resolved === "light" ? "#f3f5fa" : "#111722");
  }

  function clearCoverColor() {
    document.body.classList.remove("has-cover-color");
    document.body.style.removeProperty("--cover-accent");
  }

  function applyCoverColor(url) {
    if (!state.adaptiveColor || !url) return;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 24;
        canvas.height = 24;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(image, 0, 0, 24, 24);
        const data = ctx.getImageData(0, 0, 24, 24).data;
        let r = 0;
        let g = 0;
        let b = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          const rr = data[i];
          const gg = data[i + 1];
          const bb = data[i + 2];
          const max = Math.max(rr, gg, bb);
          const min = Math.min(rr, gg, bb);
          if (max - min < 18 || max < 30) continue;
          r += rr;
          g += gg;
          b += bb;
          count += 1;
        }
        if (!count) {
          applyFallbackCoverColor(state.current?.id);
          return;
        }
        r = Math.round(r / count);
        g = Math.round(g / count);
        b = Math.round(b / count);
        document.body.style.setProperty("--cover-accent", `rgb(${r} ${g} ${b})`);
        document.body.classList.add("has-cover-color");
      } catch {
        applyFallbackCoverColor(state.current?.id);
      }
    };
    image.onerror = () => applyFallbackCoverColor(state.current?.id);
    image.src = imgUrl(url, 120);
  }

  function applyFallbackCoverColor(seed) {
    const text = String(seed || "shengyu");
    let hash = 0;
    for (let i = 0; i < text.length; i += 1) {
      hash = (hash * 31 + text.charCodeAt(i)) % 360;
    }
    document.body.style.setProperty("--cover-accent", `hsl(${hash} 58% 48%)`);
    document.body.classList.add("has-cover-color");
  }

  function startSpectrum() {
    const canvas = els.spectrumCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      if (els.nowPlaying.hidden) {
        state.spectrumFrame = requestAnimationFrame(draw);
        return;
      }
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);
      const active = Boolean(state.current && !audio.paused);
      const now = performance.now() / 1000;
      const bars = 52;
      const gap = 3;
      const barWidth = (width - gap * (bars - 1)) / bars;
      const color =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--cover-accent")
          .trim() || "#ff5b62";
      ctx.fillStyle = color;
      for (let i = 0; i < bars; i += 1) {
        const wave = Math.sin(now * 3 + i * 0.55) * 0.5 + 0.5;
        const wave2 = Math.sin(now * 1.7 - i * 0.9) * 0.5 + 0.5;
        const level = active
          ? 0.16 + wave * 0.45 + wave2 * 0.3
          : 0.08 + wave * 0.06;
        const barHeight = Math.max(2, level * height);
        ctx.globalAlpha = 0.45 + level * 0.55;
        ctx.fillRect(
          i * (barWidth + gap),
          height - barHeight,
          barWidth,
          barHeight
        );
      }
      ctx.globalAlpha = 1;
      state.spectrumFrame = requestAnimationFrame(draw);
    };
    cancelAnimationFrame(state.spectrumFrame);
    draw();
  }

  /* ---------------- app modals / comments / mv ---------------- */

  function openAppModal(name) {
    const map = {
      comments: els.commentsModal,
      mv: els.mvModal,
      playlist: els.playlistModal,
      localEdit: els.localEditModal,
      addToPlaylist: els.addToPlaylistModal
    };
    const modal = map[name];
    if (modal) modal.hidden = false;
  }

  function closeAppModal(name) {
    if (name === "comments") {
      els.commentsModal.hidden = true;
      state.comments = null;
    } else if (name === "mv") {
      els.mvModal.hidden = true;
      try {
        els.mvVideo.pause();
        els.mvVideo.removeAttribute("src");
        els.mvVideo.load();
      } catch {
        /* ignore */
      }
    } else if (name === "playlist") {
      els.playlistModal.hidden = true;
    } else if (name === "localEdit") {
      els.localEditModal.hidden = true;
    } else if (name === "addToPlaylist") {
      els.addToPlaylistModal.hidden = true;
    }
  }

  async function openComments(target, type = "music") {
    if (!target?.id) return;
    state.commentsSong = target;
    state.commentsType = type;
    els.commentsTitle.textContent = `${target.name} · 评论`;
    els.commentsList.innerHTML =
      '<div class="parse-loading" style="min-height:140px;border:0"><span class="spinner"></span><span>正在加载评论…</span></div>';
    openAppModal("comments");
    try {
      const data = await api(
        `/api/comments?id=${encodeURIComponent(target.id)}&type=${encodeURIComponent(type)}&limit=30`
      );
      state.comments = data;
      els.commentsList.innerHTML = renderComments(data);
    } catch (error) {
      els.commentsList.innerHTML = `<div class="parse-error">${esc(error?.message || "评论加载失败")}</div>`;
    }
  }

  function renderComments(data) {
    const all = [...(data.hot || []), ...(data.items || [])];
    const seen = new Set();
    const items = all.filter((item) => {
      if (!item.id || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
    if (!items.length) return '<div class="parse-empty">还没有评论</div>';
    return items
      .map(
        (item) => `
        <div class="comment-item">
          <span class="comment-avatar"><img src="${esc(imgUrl(item.user.avatarUrl, 60))}" alt="" loading="lazy" /></span>
          <div class="comment-copy">
            <strong>${esc(item.user.nickname)}</strong>
            <p>${esc(item.content)}</p>
            ${item.replied ? `<div class="comment-reply">回复 ${esc(item.replied.nickname)}：${esc(item.replied.content)}</div>` : ""}
            <small>${formatDate(item.time)} · 赞 ${formatCount(item.likedCount)}</small>
          </div>
        </div>`
      )
      .join("");
  }

  function formatDate(timestamp) {
    const value = Number(timestamp);
    if (!value) return "";
    return new Intl.DateTimeFormat("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(value));
  }

  async function onSubmitComment(event) {
    event.preventDefault();
    if (!state.user) {
      openLogin();
      return;
    }
    const content = els.commentInput.value.trim();
    if (!content || !state.commentsSong) return;
    const button = els.commentForm.querySelector("button");
    button.disabled = true;
    try {
      await postJson("/api/comment", {
        id: state.commentsSong.id,
        type: state.commentsType === "playlist" ? 2 : 0,
        content
      });
      els.commentInput.value = "";
      showToast("评论已发布");
      await openComments(state.commentsSong, state.commentsType);
    } catch (error) {
      showToast(error?.message || "评论失败");
    } finally {
      button.disabled = false;
    }
  }

  async function openMv(mvid) {
    if (!mvid) return;
    els.mvTitle.textContent = "正在加载 MV…";
    els.mvVideo.removeAttribute("src");
    openAppModal("mv");
    try {
      const data = await api(`/api/mv?id=${encodeURIComponent(mvid)}`);
      els.mvTitle.textContent = `${data.mv.name}${data.mv.artist ? ` · ${data.mv.artist}` : ""}`;
      if (data.url) {
        els.mvVideo.src = data.url;
        els.mvVideo.load();
      } else {
        showToast("MV 地址暂不可用");
      }
    } catch (error) {
      showToast(error?.message || "MV 加载失败");
    }
  }

  /* ---------------- playlist / collect / cloud ---------------- */

  function openPlaylistModal(playlist = null) {
    if (!state.user) {
      openLogin();
      return;
    }
    state.playlistEditId = playlist?.id || "";
    els.playlistModalTitle.textContent = playlist?.id ? "编辑歌单" : "新建歌单";
    els.playlistNameInput.value = playlist?.name || "";
    els.playlistDescInput.value = playlist?.description || "";
    els.playlistPrivateInput.checked = Boolean(playlist?.privacy);
    openAppModal("playlist");
    setTimeout(() => els.playlistNameInput.focus(), 80);
  }

  async function onSubmitPlaylist(event) {
    event.preventDefault();
    if (!state.user) {
      openLogin();
      return;
    }
    const name = els.playlistNameInput.value.trim();
    if (!name) {
      showToast("请输入歌单名称");
      return;
    }
    const button = els.playlistForm.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      if (state.playlistEditId) {
        await postJson("/api/playlist/update", {
          id: state.playlistEditId,
          name,
          desc: els.playlistDescInput.value.trim()
        });
        showToast("歌单已更新");
      } else {
        await postJson("/api/playlist/create", {
          name,
          desc: els.playlistDescInput.value.trim(),
          private: els.playlistPrivateInput.checked
        });
        showToast("歌单已创建");
      }
      closeAppModal("playlist");
      route();
    } catch (error) {
      showToast(error?.message || "保存失败");
    } finally {
      button.disabled = false;
    }
  }

  async function toggleCollectPlaylist(id, button) {
    if (!state.user) {
      openLogin();
      return;
    }
    const active = button.classList.contains("active");
    button.disabled = true;
    try {
      await postJson("/api/playlist/subscribe", { id, like: !active });
      button.classList.toggle("active", !active);
      button.innerHTML = `${icon("star")}${!active ? "已收藏" : "收藏歌单"}`;
      showToast(!active ? "已收藏歌单" : "已取消收藏");
    } catch (error) {
      showToast(error?.message || "操作失败");
    } finally {
      button.disabled = false;
    }
  }

  async function toggleCollectArtist(id, button) {
    if (!state.user) {
      openLogin();
      return;
    }
    const active = button.classList.contains("active");
    button.disabled = true;
    try {
      await postJson("/api/artist/subscribe", { id, like: !active });
      button.classList.toggle("active", !active);
      button.innerHTML = `${icon("star")}${!active ? "已关注" : "收藏歌手"}`;
      showToast(!active ? "已收藏歌手" : "已取消收藏");
    } catch (error) {
      showToast(error?.message || "操作失败");
    } finally {
      button.disabled = false;
    }
  }

  async function onPageChange(event) {
    if (event.target.id === "cloudFile") {
      const file = event.target.files?.[0];
      if (file) await uploadCloudFile(file);
      event.target.value = "";
    } else if (event.target.id === "localFile") {
      const files = Array.from(event.target.files || []);
      if (files.length) await addLocalFiles(files);
      event.target.value = "";
    } else if (event.target.id === "settingsQuality") {
      setQuality(event.target.value);
      showToast("默认音质已更新");
    }
  }

  async function uploadCloudFile(file) {
    if (!state.user) {
      openLogin();
      return;
    }
    const progress = $("cloudUploadProgress");
    if (progress) progress.textContent = "上传中…";
    const form = new FormData();
    form.append("songFile", file, file.name);
    try {
      const response = await fetch("/api/cloud/upload", {
        method: "POST",
        body: form
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "上传失败");
      showToast("已上传到音乐云盘");
      route();
    } catch (error) {
      if (progress) progress.textContent = "";
      showToast(error?.message || "上传失败");
    }
  }

  async function importToCloud(id, level, button) {
    if (!state.user) {
      openLogin();
      return;
    }
    if (!id) return;
    button.disabled = true;
    button.textContent = "转存中…";
    try {
      await postJson("/api/cloud/import", { id, level });
      showToast("已转存到音乐云盘");
      button.textContent = "已转存";
    } catch (error) {
      showToast(error?.message || "转存失败");
      button.textContent = "转存云盘";
    } finally {
      button.disabled = false;
    }
  }

  async function matchCloudSong(index, button) {
    const song = state.cloudSongs[index];
    if (!song) return;
    if (!state.user?.userId) {
      showToast("请先登录");
      return;
    }
    if (!song.md5) {
      showToast("这首歌缺少匹配信息");
      return;
    }
    button.disabled = true;
    try {
      await postJson("/api/cloud/match", {
        uid: state.user.userId,
        sid: song.id,
        md5: song.md5
      });
      showToast("已提交纠正");
    } catch (error) {
      showToast(error?.message || "纠正失败");
    } finally {
      button.disabled = false;
    }
  }

  async function deleteCloudSong(id, button) {
    if (!id) return;
    if (!window.confirm("确定从云盘删除这首歌吗？")) return;
    button.disabled = true;
    try {
      await postJson("/api/cloud/delete", { id });
      showToast("已从云盘删除");
      route();
    } catch (error) {
      showToast(error?.message || "删除失败");
      button.disabled = false;
    }
  }

  async function addLocalFiles(files) {
    const tracks = [];
    for (const file of files) {
      const base = file.name.replace(/\.[^.]+$/, "");
      const parts = base.split(" - ");
      const artist = parts.length > 1 ? parts[0].trim() : "未知歌手";
      const name = parts.length > 1 ? parts.slice(1).join(" - ").trim() : base;
      const format = (file.name.split(".").pop() || "audio").toUpperCase();
      const track = {
        id: crypto.randomUUID(),
        name,
        artist,
        artistText: artist,
        album: "本地音乐",
        cover: "",
        format,
        size: file.size,
        addedAt: Date.now(),
        local: true,
        blob: file
      };
      await putLocalTrack(track);
      tracks.push(track);
    }
    state.localTracks = await getLocalTracks();
    state.pageSongs = state.localTracks;
    renderLocalPage();
    showToast(`已添加 ${tracks.length} 首本地音乐`);
  }

  function openLocalEdit(id) {
    const track = state.localTracks.find((item) => item.id === id);
    if (!track) return;
    state.localEditId = id;
    els.localNameInput.value = track.name || "";
    els.localArtistInput.value = track.artist || "";
    els.localAlbumInput.value = track.album || "";
    els.localCoverInput.value = track.cover || "";
    openAppModal("localEdit");
  }

  async function onSubmitLocalEdit(event) {
    event.preventDefault();
    const track = state.localTracks.find((item) => item.id === state.localEditId);
    if (!track) return;
    const updated = {
      ...track,
      name: els.localNameInput.value.trim() || track.name,
      artist: els.localArtistInput.value.trim() || "未知歌手",
      artistText: els.localArtistInput.value.trim() || track.artist || "未知歌手",
      album: els.localAlbumInput.value.trim() || "本地音乐",
      cover: els.localCoverInput.value.trim()
    };
    await putLocalTrack(updated);
    state.localTracks = state.localTracks.map((item) =>
      item.id === updated.id ? updated : item
    );
    closeAppModal("localEdit");
    renderLocalPage();
    showToast("本地音乐信息已更新");
  }

  async function deleteLocalTrack(id) {
    if (!window.confirm("确定删除这首本地音乐吗？")) return;
    try {
      await removeLocalTrack(id);
      state.localTracks = state.localTracks.filter((item) => item.id !== id);
      state.pageSongs = state.localTracks;
      renderLocalPage();
      showToast("已删除本地音乐");
    } catch {
      showToast("删除失败");
    }
  }

  function renderDetailHeader({ eyebrow, title, cover, meta, description, playlistId, parsePlaylistId, collectPlaylistId, collected }) {
    return `
      <div class="detail-header">
        <div class="detail-cover"><img src="${esc(imgUrl(cover, 500))}" alt="" /></div>
        <div class="detail-copy">
          <p class="eyebrow">${esc(eyebrow)}</p>
          <h1>${esc(title)}</h1>
          <div class="detail-meta">${meta ? `<span>${esc(meta)}</span>` : ""}${playlistId ? `<span class="dot"></span><span>ID ${esc(playlistId)}</span>` : ""}</div>
          ${description ? `<p class="detail-desc">${esc(description)}</p>` : ""}
          <div class="detail-actions">
            <button class="primary-button" data-play-all type="button">${icon("play")}播放全部</button>
            <button class="ghost-button" data-play-shuffle type="button">随机播放</button>
            ${collectPlaylistId ? `<button class="ghost-button collect-button ${collected ? "active" : ""}" data-collect-playlist="${esc(collectPlaylistId)}" type="button">${icon("star")}${collected ? "已收藏" : "收藏歌单"}</button>` : ""}
            ${playlistId ? `<button class="ghost-button" data-comments-playlist="${esc(playlistId)}" data-comments-name="${esc(title)}" type="button">${icon("comment")}评论</button>` : ""}
            ${parsePlaylistId ? `<button class="ghost-button" data-parse-playlist-open="${esc(parsePlaylistId)}" type="button">${icon("wave")}一键解析歌单</button>` : ""}
          </div>
        </div>
      </div>`;
  }

  function renderPlaylistGrid(items, limit = 10) {
    if (!items.length) return renderInlineEmpty("暂无歌单", "稍后再来看看。");
    return `<div class="playlist-grid">${items
      .slice(0, limit)
      .map(
        (playlist) => `
        <button class="playlist-card" data-playlist="${esc(playlist.id)}" type="button">
          <span class="playlist-cover">
            <img src="${esc(imgUrl(playlist.cover, 300))}" alt="" loading="lazy" />
            <span class="play-count">${icon("play")}${formatCount(playlist.playCount)}</span>
            <span class="play-fab">${icon("play")}</span>
          </span>
          <strong class="playlist-name">${esc(playlist.name)}</strong>
          <span class="playlist-creator">${esc(playlist.creator)}</span>
        </button>`
      )
      .join("")}</div>`;
  }

  function renderArtistGrid(items) {
    return `<div class="artist-grid">${items
      .map(
        (artist) => `
        <button class="artist-card" data-artist="${esc(artist.id)}" type="button">
          <img src="${esc(imgUrl(artist.cover, 200))}" alt="" loading="lazy" />
          <strong>${esc(artist.name)}</strong>
          <span>${formatCount(artist.fansCount)} 粉丝</span>
        </button>`
      )
      .join("")}</div>`;
  }

  function renderAlbumGrid(items) {
    return `<div class="playlist-grid">${items
      .map(
        (album) => `
        <button class="playlist-card" data-album="${esc(album.id)}" type="button">
          <span class="playlist-cover">
            <img src="${esc(imgUrl(album.cover, 300))}" alt="" loading="lazy" />
            <span class="play-count">${album.size || 0} 首</span>
          </span>
          <strong class="playlist-name">${esc(album.name)}</strong>
          <span class="playlist-creator">${esc(album.artist)}</span>
        </button>`
      )
      .join("")}</div>`;
  }

  function renderChartGrid(items) {
    if (!items.length) return renderInlineEmpty("暂无榜单", "稍后再来看看。");
    return `<div class="chart-grid">${items.map(renderChartCard).join("")}</div>`;
  }

  function renderChartCard(item) {
    return `
      <button class="chart-card" data-playlist="${esc(item.id)}" type="button">
        <img src="${esc(imgUrl(item.cover, 200))}" alt="" loading="lazy" />
        <span class="chart-info"><strong>${esc(item.name)}</strong><span>${esc(item.updateFrequency || "网易云音乐榜单")}</span><span>${formatCount(item.playCount)} 次播放</span></span>
      </button>`;
  }

  function renderSongTable(songs) {
    if (!songs.length) return renderInlineEmpty("暂无歌曲", "换一个页面看看。");
    const rows = songs
      .map((song, index) => {
        const active = state.current?.id === song.id;
        const playing = active && !audio.paused;
        const tag = LEVEL_TAG[song.maxLevel] || null;
        const liked = state.likedIds.has(song.id);
        return `
          <div class="song-row ${active ? "active" : ""}" data-index="${index}" data-id="${esc(song.id)}">
            <span class="song-index">${playing ? equalizerMarkup() : index + 1}</span>
            <div class="song-title-cell">
              <span class="song-thumb"><img src="${esc(imgUrl(song.cover, 100))}" alt="" loading="lazy" /></span>
              <span class="song-copy"><strong>${esc(song.name)}</strong><small>${esc(song.artistText)}</small></span>
            </div>
            <span class="song-album">${esc(song.album || "—")}</span>
            <span class="song-quality">${tag ? `<span class="quality-tag ${tag.className}">${tag.text}</span>` : ""}</span>
            <span class="song-duration">${formatTime((song.duration || 0) / 1000)}</span>
            <span class="row-actions-cell">
              <button class="row-parse" data-parse-song-id="${esc(song.id)}" type="button" aria-label="一键解析">${icon("wave")}</button>
              <button class="row-like ${liked ? "liked" : ""}" data-like="${esc(song.id)}" type="button" aria-label="喜欢">${icon(liked ? "heart-fill" : "heart")}</button>
            </span>
          </div>`;
      })
      .join("");

    return `
      <div class="song-table">
        <div class="song-table-head"><span>#</span><span>标题</span><span>专辑</span><span>音质</span><span>时长</span><span></span></div>
        ${rows}
      </div>`;
  }

  function renderInlineEmpty(title, copy) {
    return `<div class="empty-state" style="min-height:240px"><span class="empty-icon">${icon("music")}</span><h2>${esc(title)}</h2><p>${esc(copy)}</p></div>`;
  }

  /* ---------------- player ---------------- */

  function playIndex(index) {
    const song = state.pageSongs[index];
    if (!song) return;
    if (state.current?.id === song.id && audio.src) {
      togglePlay();
      return;
    }
    state.queue = state.pageSongs.slice();
    state.queueIndex = index;
    loadTrack(song);
  }

  function setQuality(level) {
    if (!QUALITY[level]) return;
    state.level = level;
    els.qualitySelect.value = level;
    els.npQualitySelect.value = level;
    writePref("yx-level", level);
    if (state.current) {
      loadTrack(state.current, {
        autoplay: !audio.paused,
        seek: audio.currentTime || 0
      });
    }
  }

  function playQueue(songs, index = 0) {
    if (!songs.length) return;
    state.queue = songs.slice();
    state.queueIndex = index;
    loadTrack(songs[index]);
  }

  async function loadLocalTrack(song, { autoplay = true, seek = 0 } = {}) {
    state.current = { ...song };
    state.audioInfo = {
      url: "",
      br: 0,
      type: String(song.format || "audio").toLowerCase(),
      actualLevel: "local",
      actualLabel: "本地文件",
      trialSeconds: 0,
      fallback: false
    };
    state.pendingSeek = seek;
    renderPlayer();
    renderNowPlaying(false);
    if (song.cover) applyCoverColor(song.cover);
    else applyFallbackCoverColor(song.id);
    if (state.localObjectUrl) URL.revokeObjectURL(state.localObjectUrl);
    state.localObjectUrl = URL.createObjectURL(song.blob);
    if (!audio.paused) audio.pause();
    audio.volume = state.fadeEnabled ? 0 : state.volume;
    audio.src = state.localObjectUrl;
    audio.load();
    state.lyricSongId = "";
    renderLyrics([]);
    updateMediaSession(song);
    syncRows();
    updateQueueUI();
    if (autoplay) {
      try {
        await audio.play();
      } catch {
        showToast("浏览器阻止了自动播放，请点击播放按钮");
      }
    }
  }

  async function loadTrack(song, options = {}) {
    if (!song) return;
    const seq = ++state.loadSeq;
    const autoplay = options.autoplay !== false;
    const seek = Number(options.seek || 0);
    const wasPlaying = !audio.paused;

    if (song.local && song.blob) {
      return loadLocalTrack(song, { autoplay, seek });
    }

    state.current = { ...song };
    state.audioInfo = null;
    state.pendingSeek = seek;
    renderPlayer();
    renderNowPlaying(false);

    try {
      const data = await api(
        `/api/song?id=${encodeURIComponent(song.id)}&level=${encodeURIComponent(
          state.level
        )}`
      );
      if (seq !== state.loadSeq) return;

      state.current = { ...song, ...(data.song || {}) };
      state.audioInfo = data.audio || null;
      renderPlayer();
      renderNowPlaying(false);
      applyCoverColor(state.current.cover);
      updateMvButton();

      if (!data.audio?.url) {
        showToast(
          data.audioError || "当前歌曲没有可用音频，可能受版权或账号限制"
        );
        updatePlayerIcon();
        return;
      }

      if (!audio.paused) audio.pause();
      audio.volume = state.fadeEnabled ? 0 : state.volume;
      audio.src = data.audio.url;
      audio.load();
      loadLyrics(state.current.id);
      updateMediaSession(state.current);
      recordRecent(state.current);
      syncRows();
      updateQueueUI();

      if (autoplay || wasPlaying) {
        try {
          await audio.play();
        } catch {
          showToast("浏览器阻止了自动播放，请点击播放按钮");
        }
      }
    } catch (error) {
      if (seq !== state.loadSeq) return;
      state.audioInfo = null;
      showToast(error?.message || "解析音频失败");
      updatePlayerIcon();
      syncRows();
    }
  }

  function renderPlayer() {
    const song = state.current;
    if (!song) {
      els.playerTitle.textContent = "未播放";
      els.playerArtists.textContent = "选择一首歌开始";
      els.playerAvatar.classList.remove("has-image");
      els.playerCoverImg.removeAttribute("src");
      els.songLink.href = "https://music.163.com";
      els.playerLike.classList.remove("liked");
      if (els.mvBtn) els.mvBtn.hidden = true;
      return;
    }

    els.playerTitle.textContent = song.name || "未知歌曲";
    els.playerArtists.textContent = song.artistText || "未知歌手";
    if (els.mvBtn) els.mvBtn.hidden = !song.mvid;
    if (els.playerMoreMv) els.playerMoreMv.hidden = !song.mvid;
    const externalLink = els.playerMoreMenu.querySelector(
      '[data-player-action="external"]'
    );
    if (externalLink) {
      externalLink.href = song.local
        ? "#/local"
        : `https://music.163.com/#/song?id=${encodeURIComponent(song.id)}`;
    }
    els.songLink.href = song.local
      ? "#/local"
      : `https://music.163.com/#/song?id=${encodeURIComponent(song.id)}`;
    els.playerLike.classList.toggle("liked", state.likedIds.has(song.id));

    const cover = imgUrl(song.cover, 96);
    els.playerAvatar.classList.toggle("has-image", Boolean(cover));
    if (cover) {
      els.playerCoverImg.onerror = () =>
        els.playerAvatar.classList.remove("has-image");
      els.playerCoverImg.src = cover;
    } else {
      els.playerCoverImg.removeAttribute("src");
    }

    document.title = `${song.name || "声屿"} · 声屿`;
  }

  function updateMvButton() {
    if (els.mvBtn) els.mvBtn.hidden = !state.current?.mvid;
    if (els.playerMoreMv) els.playerMoreMv.hidden = !state.current?.mvid;
  }

  function renderNowPlaying(open = false) {
    const song = state.current;
    if (!song) {
      els.npTitle.textContent = "未播放";
      els.npArtists.textContent = "选择一首歌开始";
      els.npAlbum.textContent = "";
      els.npQuality.textContent = "—";
      return;
    }

    els.npTitle.textContent = song.name || "未知歌曲";
    els.npArtists.textContent = song.artistText || "未知歌手";
    els.npAlbum.textContent = song.album || "";
    els.npQualitySelect.value = state.level;
    const cover = imgUrl(song.cover, 700);
    if (cover) {
      els.npCover.src = cover;
      els.npCover.parentElement.classList.remove("no-image");
      els.npBackdrop.style.backgroundImage = `url("${cover.replace(
        /["\\\n\r]/g,
        ""
      )}")`;
    } else {
      els.npCover.removeAttribute("src");
      els.npCover.parentElement.classList.add("no-image");
      els.npBackdrop.style.backgroundImage = "";
    }

    const info = state.audioInfo;
    if (info?.actualLevel === "local") {
      els.npQuality.textContent = "本地文件";
    } else if (info) {
      const label = info.actualLabel || QUALITY[info.actualLevel]?.label || "—";
      els.npQuality.textContent = info.trialSeconds
        ? `${label} · 试听 ${info.trialSeconds}s`
        : `${label} · ${formatBitrate(info.br)}${info.fallback ? " · 回落" : ""}`;
    } else {
      els.npQuality.textContent = "解析中…";
    }
    updateNpIcon();

    if (open) {
      els.nowPlaying.hidden = false;
      updateActiveLyric(audio.currentTime || 0, true);
    }
  }

  function openNowPlaying() {
    if (!state.current) {
      showToast("先播放一首歌");
      return;
    }
    els.nowPlaying.hidden = false;
    renderNowPlaying(false);
    updateActiveLyric(audio.currentTime || 0, true);
  }

  function closeNowPlaying() {
    els.nowPlaying.hidden = true;
  }

  function togglePlay() {
    if (!state.current) {
      if (state.pageSongs.length) playIndex(0);
      else showToast("先选择一首歌");
      return;
    }
    if (!audio.src) {
      loadTrack(state.current, { autoplay: true, seek: 0 });
      return;
    }
    if (audio.paused) audio.play().catch(() => showToast("播放失败"));
    else if (state.fadeEnabled) {
      fadeAudioTo(0, 260);
      window.setTimeout(() => {
        if (!audio.paused) audio.pause();
      }, 270);
    } else audio.pause();
  }

  function playAdjacent(direction) {
    if (!state.queue.length) {
      if (!state.pageSongs.length) return;
      state.queue = state.pageSongs.slice();
      state.queueIndex = Math.max(
        0,
        state.pageSongs.findIndex((song) => song.id === state.current?.id)
      );
    }

    if (direction > 0 && state.playMode === "shuffle" && state.queue.length > 1) {
      playRandomTrack();
      return;
    }

    let index = state.queueIndex;
    if (index < 0) {
      index = state.queue.findIndex((song) => song.id === state.current?.id);
    }
    if (index < 0) index = 0;
    const next =
      (index + direction + state.queue.length) % state.queue.length;
    state.queueIndex = next;
    loadTrack(state.queue[next]);
  }

  function playRandomTrack() {
    if (!state.queue.length) return;
    if (state.queue.length === 1) {
      state.queueIndex = 0;
      loadTrack(state.queue[0]);
      return;
    }
    let next = state.queueIndex;
    while (next === state.queueIndex) {
      next = Math.floor(Math.random() * state.queue.length);
    }
    state.queueIndex = next;
    loadTrack(state.queue[next]);
  }

  function replayCurrent() {
    if (!state.current) return;
    try {
      audio.currentTime = 0;
      audio.play().catch(() => showToast("播放失败"));
    } catch {
      showToast("播放失败");
    }
  }

  function handlePlaybackEnded() {
    if (state.playMode === "single") {
      replayCurrent();
      return;
    }
    if (state.playMode === "shuffle" && state.queue.length > 1) {
      playRandomTrack();
      return;
    }
    if (state.queue.length > 1) {
      playAdjacent(1);
      return;
    }
    replayCurrent();
  }

  function cyclePlayMode() {
    const order = ["loop", "single", "shuffle"];
    const current = order.indexOf(state.playMode);
    state.playMode = order[(current + 1) % order.length];
    writePref("sy-play-mode", state.playMode);
    updatePlayModeUI();
    showToast(
      state.playMode === "single"
        ? "单曲循环"
        : state.playMode === "shuffle"
          ? "随机播放"
          : "列表循环"
    );
  }

  function updatePlayModeUI() {
    const mode = state.playMode;
    const iconName =
      mode === "single" ? "repeat-one" : mode === "shuffle" ? "shuffle" : "repeat";
    const label =
      mode === "single" ? "单曲循环" : mode === "shuffle" ? "随机播放" : "列表循环";
    els.playModeIcon.innerHTML = `<use href="#i-${iconName}"></use>`;
    els.playModeBtn.setAttribute("aria-label", label);
    els.playModeBtn.title = label;
    els.playModeBtn.classList.toggle("is-active", mode !== "loop");
  }

  function clearSleepTimer() {
    if (state.sleepTimerId) {
      window.clearTimeout(state.sleepTimerId);
      state.sleepTimerId = 0;
    }
    state.sleepMinutes = 0;
    if (els.sleepTimerBtn) {
      els.sleepTimerBtn.classList.remove("is-active");
      els.sleepTimerBtn.title = "睡眠定时：关闭";
      els.sleepTimerBtn.setAttribute("aria-label", "睡眠定时：关闭");
    }
    const menuLabel = els.playerMoreMenu?.querySelector(
      '[data-player-action="sleep"] span'
    );
    if (menuLabel) menuLabel.textContent = "睡眠定时";
  }

  function cycleSleepTimer() {
    const order = [0, 15, 30, 60];
    const current = order.indexOf(state.sleepMinutes);
    const next = order[(current + 1) % order.length];
    if (state.sleepTimerId) {
      window.clearTimeout(state.sleepTimerId);
      state.sleepTimerId = 0;
    }
    state.sleepMinutes = next;
    if (!next) {
      clearSleepTimer();
      showToast("睡眠定时已关闭");
      return;
    }
    state.sleepTimerId = window.setTimeout(() => {
      audio.pause();
      clearSleepTimer();
      showToast("睡眠定时结束，已暂停播放");
    }, next * 60 * 1000);
    els.sleepTimerBtn.classList.add("is-active");
    els.sleepTimerBtn.title = `睡眠定时：${next} 分钟后暂停`;
    els.sleepTimerBtn.setAttribute("aria-label", `睡眠定时：${next} 分钟后暂停`);
    const menuLabel = els.playerMoreMenu?.querySelector(
      '[data-player-action="sleep"] span'
    );
    if (menuLabel) menuLabel.textContent = `${next} 分钟后暂停`;
    showToast(`睡眠定时：${next} 分钟后暂停`);
  }

  function updatePlayerIcon() {
    const playing = Boolean(state.current && audio.src && !audio.paused);
    els.playIcon.innerHTML = `<use href="#i-${playing ? "pause" : "play"}"></use>`;
    els.playBtn.setAttribute("aria-label", playing ? "暂停" : "播放");
    updateNpIcon();
    els.player.classList.toggle("is-playing", playing);
  }

  function updateNpIcon() {
    const playing = Boolean(state.current && audio.src && !audio.paused);
    els.npPlayIcon.innerHTML = `<use href="#i-${playing ? "pause" : "play"}"></use>`;
  }

  function syncRows() {
    const currentId = state.current?.id;
    const playing = Boolean(currentId && audio.src && !audio.paused);

    for (const row of els.page.querySelectorAll(".song-row[data-index]")) {
      const active = row.dataset.id === currentId;
      row.classList.toggle("active", active);
      const index = row.querySelector(".song-index");
      if (index) {
        index.innerHTML = active && playing ? equalizerMarkup() : String(Number(row.dataset.index) + 1);
      }
      const like = row.querySelector(".row-like");
      if (like) {
        const liked = state.likedIds.has(row.dataset.id);
        like.classList.toggle("liked", liked);
        like.innerHTML = icon(liked ? "heart-fill" : "heart");
      }
    }
  }

  function seekFromRange(range) {
    return () => {
      if (!state.duration) return;
      audio.currentTime = (Number(range.value) / 1000) * state.duration;
    };
  }

  function updateProgressUI(current, duration) {
    const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
    const safeCurrent = Number.isFinite(current) && current > 0 ? current : 0;
    const ratio = safeDuration ? Math.min(1, safeCurrent / safeDuration) : 0;

    els.currentTime.textContent = formatTime(safeCurrent);
    els.duration.textContent = formatTime(safeDuration);
    els.npCurrent.textContent = formatTime(safeCurrent);
    els.npDuration.textContent = formatTime(safeDuration);
    els.progress.value = String(Math.round(ratio * 1000));
    els.npProgress.value = String(Math.round(ratio * 1000));
    els.progress.style.setProperty("--progress", `${Math.round(ratio * 100)}%`);
    els.npProgress.style.setProperty("--progress", `${Math.round(ratio * 100)}%`);
    updateMediaPosition();
  }

  function fadeAudioTo(target, duration = 400) {
    if (state.fadeTimer) {
      window.clearInterval(state.fadeTimer);
      state.fadeTimer = 0;
    }
    const start = audio.volume;
    const end = Math.max(0, Math.min(Number(target) || 0, 1));
    const started = performance.now();
    state.fadeTimer = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - started) / duration);
      audio.volume = start + (end - start) * progress;
      if (progress >= 1) {
        window.clearInterval(state.fadeTimer);
        state.fadeTimer = 0;
        audio.volume = end;
      }
    }, 30);
  }

  function updateVolumeUI(volume) {
    const normalized = Math.max(0, Math.min(volume, 1));
    els.volume.style.setProperty("--progress", `${Math.round(normalized * 100)}%`);
    els.muteBtn.innerHTML = icon(normalized === 0 ? "muted" : "volume");
  }

  function updateMediaPosition() {
    if (!("mediaSession" in navigator) || !state.duration || audio.paused) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: state.duration,
        playbackRate: audio.playbackRate || 1,
        position: Math.min(audio.currentTime || 0, state.duration)
      });
    } catch {
      /* ignore */
    }
  }

  function updateMediaSession(song) {
    if (!("mediaSession" in navigator) || !("MediaMetadata" in window)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.name || "未知歌曲",
        artist: song.artistText || "未知歌手",
        album: song.album || "",
        artwork: song.cover
          ? [{ src: imgUrl(song.cover, 500), sizes: "500x500", type: "image/jpeg" }]
          : []
      });
    } catch {
      /* ignore */
    }
  }

  /* ---------------- lyrics ---------------- */

  async function openDesktopLyrics() {
    if (state.desktopLyricsWindow && !state.desktopLyricsWindow.closed) {
      state.desktopLyricsWindow.focus();
      return;
    }
    try {
      let win;
      if ("documentPictureInPicture" in window) {
        win = await window.documentPictureInPicture.requestWindow({
          width: 820,
          height: 190
        });
        const style = win.document.createElement("style");
        style.textContent = `
          html,body{margin:0;height:100%;background:#0b1018;overflow:hidden}
          body{display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:"PingFang SC","Microsoft YaHei",sans-serif;text-align:center;color:#fff}
          #line{font-size:30px;font-weight:700;text-shadow:0 2px 18px rgba(255,91,98,.5);line-height:1.5}
          #next{margin-top:12px;color:rgba(255,255,255,.45);font-size:17px}
          #brand{position:fixed;right:14px;bottom:10px;color:rgba(255,255,255,.3);font-size:10px;letter-spacing:.1em}
        `;
        win.document.head.appendChild(style);
      } else {
        win = window.open("", "shengyu-desktop-lyrics", "width=820,height=190");
        if (!win) throw new Error("弹窗被浏览器拦截");
        win.document.write(`<!doctype html><html><head><title>声屿桌面歌词</title><style>
          html,body{margin:0;height:100%;background:#0b1018;overflow:hidden}
          body{display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:"PingFang SC","Microsoft YaHei",sans-serif;text-align:center;color:#fff}
          #line{font-size:30px;font-weight:700;text-shadow:0 2px 18px rgba(255,91,98,.5);line-height:1.5}
          #next{margin-top:12px;color:rgba(255,255,255,.45);font-size:17px}
          #brand{position:fixed;right:14px;bottom:10px;color:rgba(255,255,255,.3);font-size:10px;letter-spacing:.1em}
        </style></head><body><div id="line">声屿桌面歌词</div><div id="next">播放歌曲后显示同步歌词</div><div id="brand">SHENGYU · DESKTOP LYRICS</div></body></html>`);
      }
      state.desktopLyricsWindow = win;
      win.document.body.innerHTML =
        '<div id="line">声屿桌面歌词</div><div id="next">播放歌曲后显示同步歌词</div><div id="brand">SHENGYU · DESKTOP LYRICS</div>';
      updateDesktopLyrics();
      showToast("桌面歌词已打开");
    } catch (error) {
      showToast(error?.message || "浏览器不支持桌面歌词");
    }
  }

  function updateDesktopLyrics() {
    const win = state.desktopLyricsWindow;
    if (!win || win.closed) return;
    try {
      const line = win.document.getElementById("line");
      const next = win.document.getElementById("next");
      if (!line) return;
      if (!state.current) {
        line.textContent = "声屿桌面歌词";
        next.textContent = "播放歌曲后显示同步歌词";
        return;
      }
      const index = state.activeLyric;
      const active = state.lyrics[index];
      const nextLine = state.lyrics[index + 1];
      line.textContent = active?.text || state.current.name || "声屿";
      next.textContent = nextLine?.text || `${state.current.name} · ${state.current.artistText || ""}`;
    } catch {
      /* ignore */
    }
  }

  function loadLyrics(songId) {
    if (!songId || state.lyricSongId === songId) return;
    state.lyricSongId = songId;
    state.lyrics = [];
    state.lyricEls = [];
    state.activeLyric = -1;

    api(`/api/lyric?id=${encodeURIComponent(songId)}`)
      .then((data) => {
        if (state.current?.id !== songId) return;
        const lines = data.yrc ? parseYrc(data.yrc) : parseLrc(data.lrc || "");
        const translations = parseLrc(data.translated || "");
        const map = new Map(
          translations.map((line) => [line.time.toFixed(2), line.text])
        );
        renderLyrics(
          lines.map((line) => ({
            ...line,
            translation: map.get(line.time.toFixed(2)) || ""
          }))
        );
      })
      .catch(() => {
        if (state.current?.id === songId) renderLyrics([]);
      });
  }

  function parseYrc(text) {
    if (!text) return [];
    const lines = [];
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.match(/^\[(\d+),(\d+)\](.*)$/);
      if (!line) continue;
      const start = Number(line[1]) / 1000;
      const duration = Number(line[2]) / 1000;
      const words = [];
      const wordPattern = /\((\d+),(\d+),\d+\)([^()]*)/g;
      for (const match of line[3].matchAll(wordPattern)) {
        const word = match[3];
        if (!word) continue;
        words.push({
          time: Number(match[1]) / 1000,
          duration: Number(match[2]) / 1000,
          text: word
        });
      }
      const content = words.map((word) => word.text).join("");
      if (!content) continue;
      lines.push({
        time: start,
        duration,
        text: content,
        words,
        translation: ""
      });
    }
    return lines.sort((a, b) => a.time - b.time);
  }

  function parseLrc(text) {
    if (!text) return [];
    const lines = [];
    const pattern = /\[(\d{1,2}):(\d{2})(?:[.:](\d{2,3}))?\]/g;
    for (const raw of text.split(/\r?\n/)) {
      const times = [...raw.matchAll(pattern)];
      if (!times.length) continue;
      const content = raw.replace(/\[[^\]]+\]/g, "").trim();
      if (!content) continue;
      for (const match of times) {
        const minutes = Number(match[1] || 0);
        const seconds = Number(match[2] || 0);
        const fraction = match[3]
          ? Number(`0.${match[3].padEnd(3, "0").slice(0, 3)}`)
          : 0;
        lines.push({
          time: minutes * 60 + seconds + fraction,
          text: content,
          translation: ""
        });
      }
    }
    return lines.sort((a, b) => a.time - b.time);
  }

  function renderLyrics(lines) {
    state.lyrics = lines;
    state.lyricEls = [];
    state.activeLyric = -1;
    els.npLyrics.replaceChildren();

    if (!lines.length) {
      const empty = document.createElement("p");
      empty.className = "lyric-empty";
      empty.textContent = "纯音乐 / 暂无歌词";
      els.npLyrics.appendChild(empty);
      return;
    }

    for (const line of lines) {
      const node = document.createElement("p");
      node.className = "lyric-line";
      node.dataset.time = String(line.time);
      if (line.words?.length) {
        for (const word of line.words) {
          const span = document.createElement("span");
          span.className = "lyric-word";
          span.dataset.time = String(word.time);
          span.dataset.duration = String(word.duration || 0);
          span.textContent = word.text;
          node.appendChild(span);
        }
      } else {
        node.appendChild(document.createTextNode(line.text));
      }
      if (line.translation) {
        const translation = document.createElement("span");
        translation.className = "lyric-translation";
        translation.textContent = line.translation;
        node.appendChild(translation);
      }
      els.npLyrics.appendChild(node);
      state.lyricEls.push(node);
    }

    updateActiveLyric(audio.currentTime || 0, true);
  }

  function updateActiveLyric(time, force = false) {
    if (!state.lyricEls.length) return;
    let low = 0;
    let high = state.lyricEls.length - 1;
    let index = -1;
    while (low <= high) {
      const mid = (low + high) >> 1;
      if (state.lyrics[mid].time <= time + 0.12) {
        index = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    if (index === state.activeLyric && !force) {
      updateLyricWords(index, time);
      return;
    }
    state.lyricEls[state.activeLyric]?.classList.remove("active");
    const active = state.lyricEls[index];
    if (active) {
      active.classList.add("active");
      if (!els.nowPlaying.hidden) {
        const top =
          active.offsetTop -
          els.npLyrics.clientHeight / 2 +
          active.clientHeight / 2;
        els.npLyrics.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    }
    state.activeLyric = index;
    updateLyricWords(index, time);
    updateDesktopLyrics();
  }

  function updateLyricWords(index, time) {
    state.lyricEls.forEach((line, lineIndex) => {
      const words = line.querySelectorAll(".lyric-word");
      if (!words.length) return;
      for (const word of words) {
        const start = Number(word.dataset.time || 0);
        const duration = Number(word.dataset.duration || 0);
        const isActive = lineIndex === index && time >= start && time < start + Math.max(duration, 0.25);
        const isSung = lineIndex < index || (lineIndex === index && time >= start + Math.max(duration, 0.25));
        word.classList.toggle("active", isActive);
        word.classList.toggle("sung", isSung);
      }
    });
  }

  /* ---------------- queue ---------------- */

  function removeQueueItem(index) {
    if (!Number.isInteger(index) || index < 0 || index >= state.queue.length) {
      return;
    }
    state.queue.splice(index, 1);
    if (state.queueIndex > index) state.queueIndex -= 1;
    else if (state.queueIndex === index) {
      state.queueIndex = Math.min(state.queueIndex, state.queue.length - 1);
    }
    renderQueue();
    showToast("已从播放队列移除");
  }

  function renderQueue() {    els.queueCount.textContent = `${state.queue.length} 首`;
    if (!state.queue.length) {
      els.queueList.innerHTML =
        '<div class="empty-state" style="min-height:200px"><p>队列还是空的</p></div>';
      return;
    }
    els.queueList.innerHTML = state.queue
      .map(
        (song, index) => `
        <div class="queue-item ${state.current?.id === song.id ? "active" : ""}" data-queue-index="${index}">
          <img src="${esc(imgUrl(song.cover, 80))}" alt="" loading="lazy" />
          <span class="queue-copy"><strong>${esc(song.name)}</strong><span>${esc(song.artistText)}</span></span>
          <button class="queue-remove" data-queue-remove="${index}" type="button" aria-label="从队列移除">${icon("close")}</button>
        </div>`
      )
      .join("");
  }

  function updateQueueUI() {
    els.queueCount.textContent = `${state.queue.length} 首`;
    if (!els.queueDrawer.hidden) renderQueue();
  }

  /* ---------------- likes / recent ---------------- */

  async function toggleLike(song) {
    if (!state.user) {
      openLogin();
      return;
    }
    const liked = state.likedIds.has(song.id);
    try {
      await postJson("/api/like", { id: song.id, like: !liked });
      if (liked) state.likedIds.delete(song.id);
      else state.likedIds.add(song.id);
      renderPlayer();
      syncRows();
      showToast(liked ? "已取消喜欢" : "已添加到我喜欢的音乐");
    } catch (error) {
      if (error.status === 401) openLogin();
      else showToast(error.message || "操作失败");
    }
  }

  async function loadLikedIds() {
    if (!state.user) return;
    try {
      const data = await api("/api/liked");
      state.likedIds = new Set((data.songs || []).map((song) => song.id));
      renderPlayer();
      syncRows();
    } catch {
      /* ignore */
    }
  }

  function recordRecent(song) {
    const recent = getRecent().filter((item) => item.id !== song.id);
    recent.unshift({ ...song });
    writeJsonPref("yx-recent", recent.slice(0, 100));
  }

  function getRecent() {
    try {
      const value = JSON.parse(readPref("yx-recent", "[]"));
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function getCachedCloudSongs() {
    try {
      const value = JSON.parse(readPref("sy-cloud-cache", "[]"));
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function getSearchHistory() {
    try {
      const value = JSON.parse(readPref("sy-search-history", "[]"));
      return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
    } catch {
      return [];
    }
  }

  function recordSearch(query) {
    const q = String(query || "").trim();
    if (!q) return;
    state.searchHistory = [q, ...state.searchHistory.filter((item) => item !== q)].slice(0, 8);
    writeJsonPref("sy-search-history", state.searchHistory);
  }

  function openLocalDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("shengyu-local", 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("tracks")) {
          db.createObjectStore("tracks", { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function getLocalTracks() {
    try {
      const db = await openLocalDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("tracks", "readonly");
        const request = tx.objectStore("tracks").getAll();
        request.onsuccess = () =>
          resolve(
            (request.result || []).sort((a, b) => Number(b.addedAt || 0) - Number(a.addedAt || 0))
          );
        request.onerror = () => reject(request.error);
      });
    } catch {
      return [];
    }
  }

  async function putLocalTrack(track) {
    const db = await openLocalDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("tracks", "readwrite");
      tx.objectStore("tracks").put(track);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function removeLocalTrack(id) {
    const db = await openLocalDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("tracks", "readwrite");
      tx.objectStore("tracks").delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  function getLocalPlaylists() {
    try {
      const value = JSON.parse(readPref("sy-local-playlists", "[]"));
      return Array.isArray(value)
        ? value.filter((item) => item && item.id && item.name)
        : [];
    } catch {
      return [];
    }
  }

  function saveLocalPlaylists() {
    writeJsonPref("sy-local-playlists", state.localPlaylists);
  }

  function createLocalPlaylist() {
    const name = window.prompt("本地歌单名称");
    if (!name || !name.trim()) return;
    state.localPlaylists.push({
      id: crypto.randomUUID(),
      name: name.trim(),
      trackIds: []
    });
    saveLocalPlaylists();
    renderLocalPage();
    showToast("本地歌单已创建");
  }

  function addTrackToLocalPlaylist(trackId, playlistId) {
    const playlist = state.localPlaylists.find((item) => item.id === playlistId);
    if (!playlist) return;
    if (!playlist.trackIds.includes(trackId)) playlist.trackIds.push(trackId);
    saveLocalPlaylists();
    showToast("已加入本地歌单");
  }

  /* ---------------- auth ---------------- */

  async function initAuth() {
    try {
      const config = await api("/api/auth/config");
      state.apiConfigured = Boolean(config.apiConfigured);
    } catch {
      state.apiConfigured = false;
    }

    els.apiStatus.classList.toggle("is-off", !state.apiConfigured);
    els.apiStatusText.textContent = state.apiConfigured ? "API READY" : "NO API";

    if (!state.apiConfigured) {
      setGuest();
      return;
    }

    try {
      const session = await api("/api/auth/session");
      if (session.loggedIn && session.profile) {
        setUser(session.profile);
      } else {
        setGuest();
      }
    } catch {
      setGuest();
    }
  }

  function updateAccountMenuMeta() {
    if (!state.user) {
      els.accountMenuMeta.textContent = "";
      return;
    }
    const vip = Number(state.user.vipType || 0) > 0 ? "黑胶VIP · " : "";
    els.accountMenuMeta.textContent = `${vip}${
      state.rememberLogin ? "Cookie 已保存 30 天" : "本次会话有效"
    }`;
  }

  function setUser(profile) {
    const previousUserId = readPref("sy-user-id", "");
    state.user = profile || null;
    if (profile) {
      const nextUserId = String(profile.userId || "");
      if (previousUserId && previousUserId !== nextUserId) {
        state.cloudSongs = [];
        try {
          localStorage.removeItem("sy-cloud-cache");
        } catch {
          /* ignore */
        }
      }
      if (nextUserId) writePref("sy-user-id", nextUserId);
    }
    if (!profile) {
      setGuest();
      return;
    }

    els.loginBtn.hidden = true;
    els.topUser.hidden = false;
    els.sidebarLogin.hidden = true;
    els.sidebarProfile.hidden = false;
    els.topUserName.textContent = profile.nickname || "网易云用户";
    els.sidebarUserName.textContent = profile.nickname || "网易云用户";
    els.sidebarVip.hidden = !(Number(profile.vipType || 0) > 0);
    els.accountMenuName.textContent = profile.nickname || "网易云用户";
    updateAccountMenuMeta();

    const avatar = imgUrl(profile.avatarUrl, 96);
    applyAvatar(els.topAvatar, els.topAvatarImg, avatar, profile.nickname);
    applyAvatar(
      els.sidebarAvatar,
      els.sidebarAvatarImg,
      avatar,
      profile.nickname
    );
    applyAvatar(
      els.accountMenuAvatar,
      els.accountMenuAvatarImg,
      avatar,
      profile.nickname
    );
    loadSidebarPlaylists();
    loadLikedIds();
  }

  function setGuest() {
    state.user = null;
    state.likedIds.clear();
    state.cloudSongs = [];
    try {
      localStorage.removeItem("sy-cloud-cache");
      localStorage.removeItem("sy-user-id");
    } catch {
      /* ignore */
    }
    els.loginBtn.hidden = false;
    els.topUser.hidden = true;
    els.sidebarLogin.hidden = false;
    els.sidebarProfile.hidden = true;
    els.sidebarPlaylists.innerHTML =
      '<p class="sidebar-empty">登录后显示歌单</p>';
    els.playerLike.classList.remove("liked");
    closeAccountMenu();
  }

  function applyAvatar(wrap, image, src, nickname) {
    if (!wrap || !image) return;
    const avatarWrap = wrap.classList.contains("avatar")
      ? wrap
      : wrap.parentElement;
    const fallback = avatarWrap.querySelector("span");
    if (fallback) fallback.textContent = (nickname || "云").slice(0, 1);
    avatarWrap.classList.toggle("has-image", Boolean(src));
    if (src) {
      image.onload = () => avatarWrap.classList.add("has-image");
      image.onerror = () => avatarWrap.classList.remove("has-image");
      image.src = src;
    }
  }

  async function loadSidebarPlaylists() {
    if (!state.user) return;
    try {
      const data = await api("/api/user/playlists");
      const items = (data.items || []).slice(0, 30);
      if (!items.length) {
        els.sidebarPlaylists.innerHTML =
          '<p class="sidebar-empty">还没有创建或收藏歌单</p>';
        return;
      }
      els.sidebarPlaylists.innerHTML = items
        .map(
          (playlist) => `
          <button class="sidebar-playlist" data-side-playlist="${esc(
            playlist.id
          )}" type="button" title="${esc(playlist.name)}">
            <img src="${esc(imgUrl(playlist.cover, 60))}" alt="" loading="lazy" />
            <span>${esc(playlist.name)}</span>
          </button>`
        )
        .join("");
      els.sidebarPlaylists
        .querySelectorAll("[data-side-playlist]")
        .forEach((button) => {
          button.addEventListener("click", () =>
            navigate(`playlist/${button.dataset.sidePlaylist}`)
          );
        });
    } catch {
      els.sidebarPlaylists.innerHTML =
        '<p class="sidebar-empty">歌单加载失败</p>';
    }
  }

  function toggleAccountMenu() {
    if (!state.user) return;
    els.accountMenu.hidden = !els.accountMenu.hidden;
  }

  function closeAccountMenu() {
    els.accountMenu.hidden = true;
  }

  function switchAccount() {
    closeAccountMenu();
    showToast("登录新账号后将替换当前登录态");
    openLogin();
  }

  function openLogin() {
    closeAccountMenu();
    closeNowPlaying();
    els.queueDrawer.hidden = true;
    els.loginModal.hidden = false;
    els.loginDialog.classList.toggle("is-unconfigured", !state.apiConfigured);
    els.loginConfigNote.hidden = state.apiConfigured;
    switchAuthTab(state.activeAuthTab || "qr");
  }

  function closeLogin() {
    els.loginModal.hidden = true;
    stopQr();
    state.qrKey = "";
    els.qrImage.hidden = true;
    els.qrImage.removeAttribute("src");
    els.qrLoading.hidden = false;
    els.qrUser.hidden = true;
    hideMessage(els.phoneMessage);
    hideMessage(els.passwordMessage);
    hideMessage(els.cookieMessage);
  }

  function switchAuthTab(tab) {
    state.activeAuthTab = tab;
    els.loginTabs.querySelectorAll("button[data-auth-tab]").forEach((button) => {
      button.classList.toggle("active", button.dataset.authTab === tab);
    });
    document.querySelectorAll("[data-auth-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.authPanel !== tab;
    });
    hideMessage(els.phoneMessage);
    hideMessage(els.passwordMessage);
    hideMessage(els.cookieMessage);

    if (tab === "qr") {
      if (state.apiConfigured) {
        if (!state.qrKey || els.qrImage.hidden) loadQr();
        else startQr();
      } else {
        els.qrLoading.hidden = false;
        els.qrLoading.textContent = "配置 NETEASE_API_BASE 后可扫码登录";
        els.qrTip.textContent = "扫码登录需要连接 NeteaseCloudMusicApi";
      }
    } else {
      stopQr();
      const target =
        tab === "phone"
          ? els.phoneInput
          : tab === "password"
            ? els.accountInput
            : els.cookieInput;
      setTimeout(() => target?.focus(), 80);
    }
  }

  async function loadQr() {
    if (!state.apiConfigured || state.qrStarting) return;
    state.qrStarting = true;
    stopQr();
    state.qrKey = "";
    els.qrImage.hidden = true;
    els.qrImage.removeAttribute("src");
    els.qrUser.hidden = true;
    els.qrLoading.hidden = false;
    els.qrLoading.innerHTML = '<span class="spinner"></span><span>正在获取二维码…</span>';
    els.qrTip.textContent = "正在向网易云申请登录二维码…";

    try {
      const data = await api("/api/auth/qr-start");
      if (els.loginModal.hidden || state.activeAuthTab !== "qr") return;
      if (!data.qrimg) throw new Error("接口没有返回二维码图片");
      state.qrKey = data.key;
      els.qrImage.onload = () => {
        els.qrLoading.hidden = true;
        els.qrImage.hidden = false;
      };
      els.qrImage.src = data.qrimg;
      els.qrTip.textContent = "打开网易云音乐 App，扫描二维码登录";
      startQr();
    } catch (error) {
      els.qrLoading.innerHTML = `<span>二维码获取失败</span>`;
      els.qrTip.textContent = error?.message || "二维码获取失败";
    } finally {
      state.qrStarting = false;
    }
  }

  function startQr() {
    stopQr();
    if (!state.qrKey) return;
    state.qrTimer = window.setInterval(checkQr, 1600);
  }

  function stopQr() {
    if (state.qrTimer) {
      window.clearInterval(state.qrTimer);
      state.qrTimer = 0;
    }
  }

  async function checkQr() {
    if (!state.qrKey || state.qrBusy || els.loginModal.hidden) return;
    state.qrBusy = true;
    try {
      const data = await api(
        `/api/auth/qr-check?key=${encodeURIComponent(state.qrKey)}&remember=${
          state.rememberLogin ? "1" : "0"
        }`
      );

      if (data.status === 800) {
        stopQr();
        state.qrKey = "";
        els.qrImage.hidden = true;
        els.qrLoading.hidden = false;
        els.qrLoading.innerHTML =
          '<span class="spinner"></span><span>二维码已过期，正在刷新…</span>';
        els.qrTip.textContent = "二维码已过期，正在刷新…";
        setTimeout(() => {
          if (!els.loginModal.hidden && state.activeAuthTab === "qr") loadQr();
        }, 900);
        return;
      }

      if (data.status === 801) {
        els.qrUser.hidden = true;
        els.qrTip.textContent = "等待扫码…请打开网易云音乐 App";
        return;
      }

      if (data.status === 802) {
        els.qrUser.hidden = false;
        els.qrNickname.textContent = data.nickname || "已扫码";
        if (data.avatarUrl) els.qrAvatar.src = imgUrl(data.avatarUrl, 100);
        els.qrTip.textContent = "扫描成功，请在手机上确认登录";
        return;
      }

      if (data.status === 803) {
        stopQr();
        await completeLogin(
          data.profile,
          state.rememberLogin ? "扫码登录成功，Cookie 已保存 30 天" : "扫码登录成功，本次会话有效"
        );
      }
    } catch (error) {
      els.qrTip.textContent = error?.message || "二维码状态检查失败";
    } finally {
      state.qrBusy = false;
    }
  }

  async function completeLogin(profile, message) {
    if (profile) setUser(profile);
    else {
      try {
        const session = await api("/api/auth/session");
        if (session.loggedIn && session.profile) setUser(session.profile);
        else setGuest();
      } catch {
        setGuest();
      }
    }

    closeLogin();
    showToast(message || "登录成功");
    route();
    refreshAudio();
  }

  async function onSendCaptcha(event) {
    event.preventDefault();
    if (state.captchaLeft > 0) return;
    const phone = els.phoneInput.value.trim();
    if (!/^\d{5,15}$/.test(phone)) {
      showMessage(els.phoneMessage, "请输入正确的手机号");
      return;
    }

    els.sendCaptcha.disabled = true;
    els.sendCaptcha.textContent = "发送中…";
    hideMessage(els.phoneMessage);
    try {
      const data = await postJson("/api/auth/captcha", {
        phone,
        countrycode: els.phoneCountry.value
      });
      showMessage(els.phoneMessage, data.message || "验证码已发送", "success");
      startCaptchaCountdown();
    } catch (error) {
      showMessage(els.phoneMessage, error.message);
      els.sendCaptcha.disabled = false;
      els.sendCaptcha.textContent = "获取验证码";
    }
  }

  function startCaptchaCountdown() {
    if (state.captchaTimer) clearInterval(state.captchaTimer);
    state.captchaLeft = 60;
    els.sendCaptcha.disabled = true;
    els.sendCaptcha.textContent = "60s";
    state.captchaTimer = setInterval(() => {
      state.captchaLeft -= 1;
      if (state.captchaLeft <= 0) {
        clearInterval(state.captchaTimer);
        state.captchaTimer = 0;
        state.captchaLeft = 0;
        els.sendCaptcha.disabled = false;
        els.sendCaptcha.textContent = "重新获取";
        return;
      }
      els.sendCaptcha.textContent = `${state.captchaLeft}s`;
    }, 1000);
  }

  async function onPhoneLogin(event) {
    event.preventDefault();
    const phone = els.phoneInput.value.trim();
    const captcha = els.captchaInput.value.trim();
    if (!/^\d{5,15}$/.test(phone)) {
      showMessage(els.phoneMessage, "请输入正确的手机号");
      return;
    }
    if (!/^\d{4,8}$/.test(captcha)) {
      showMessage(els.phoneMessage, "请输入短信验证码");
      return;
    }

    const button = els.phoneLoginForm.querySelector(".login-submit");
    busy(button, true, "登录中…");
    hideMessage(els.phoneMessage);
    try {
      const data = await postJson("/api/auth/login-phone", {
        phone,
        captcha,
        countrycode: els.phoneCountry.value,
        remember: state.rememberLogin
      });
      await completeLogin(
        data.profile,
        state.rememberLogin ? "登录成功，Cookie 已保存 30 天" : "登录成功，本次会话有效"
      );
    } catch (error) {
      showMessage(els.phoneMessage, error.message);
    } finally {
      busy(button, false, "登录");
    }
  }

  async function onPasswordLogin(event) {
    event.preventDefault();
    const account = els.accountInput.value.trim();
    const password = els.passwordInput.value;
    if (!account) {
      showMessage(els.passwordMessage, "请输入手机号或邮箱");
      return;
    }
    if (!password) {
      showMessage(els.passwordMessage, "请输入密码");
      return;
    }

    const button = els.passwordLoginForm.querySelector(".login-submit");
    busy(button, true, "登录中…");
    hideMessage(els.passwordMessage);
    try {
      const data = await postJson("/api/auth/login-password", {
        account,
        password,
        countrycode: els.passwordCountry.value,
        remember: state.rememberLogin
      });
      await completeLogin(
        data.profile,
        state.rememberLogin ? "登录成功，Cookie 已保存 30 天" : "登录成功，本次会话有效"
      );
    } catch (error) {
      showMessage(els.passwordMessage, error.message);
    } finally {
      busy(button, false, "登录");
    }
  }

  async function onCookieLogin() {
    const cookie = els.cookieInput.value.trim();
    if (!cookie) {
      showMessage(els.cookieMessage, "请粘贴网易云 Cookie");
      return;
    }
    if (!cookie.includes("MUSIC_U")) {
      showMessage(els.cookieMessage, "Cookie 中必须包含 MUSIC_U");
      return;
    }

    busy(els.cookieLoginBtn, true, "登录中…");
    hideMessage(els.cookieMessage);
    try {
      const data = await postJson("/api/auth/cookie", {
        cookie,
        remember: state.rememberLogin
      });
      await completeLogin(
        data.profile,
        state.rememberLogin ? "Cookie 登录成功，已保存 30 天" : "Cookie 登录成功，本次会话有效"
      );
    } catch (error) {
      showMessage(els.cookieMessage, error.message);
    } finally {
      busy(els.cookieLoginBtn, false, "使用 Cookie 登录");
    }
  }

  async function onLogout() {
    try {
      await postJson("/api/auth/logout", {});
    } catch {
      /* ignore */
    }
    setGuest();
    showToast("已退出登录");
    route();
    refreshAudio();
  }

  function refreshAudio() {
    if (!state.current || !audio.src) return;
    loadTrack(state.current, {
      autoplay: !audio.paused,
      seek: audio.currentTime || 0
    });
  }

  function showMessage(node, message, tone = "error") {
    node.textContent = message;
    node.hidden = false;
    node.style.color = tone === "success" ? "var(--green)" : "#ff8e95";
  }

  function hideMessage(node) {
    node.hidden = true;
    node.textContent = "";
  }

  function busy(button, isBusy, text) {
    button.disabled = isBusy;
    button.textContent = text;
  }

  /* ---------------- api / utils ---------------- */

  class ApiError extends Error {
    constructor(message, status = 0) {
      super(message);
      this.status = status;
    }
  }

  async function api(path) {
    let response;
    try {
      response = await fetch(path, { headers: { Accept: "application/json" } });
    } catch {
      throw new ApiError("网络请求失败，请检查连接", 0);
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      /* handled below */
    }

    if (!response.ok || !data?.ok) {
      throw new ApiError(
        data?.error || `请求失败（HTTP ${response.status}）`,
        response.status
      );
    }
    return data;
  }

  async function postJson(path, body) {
    let response;
    try {
      response = await fetch(path, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body || {})
      });
    } catch {
      throw new ApiError("网络请求失败，请检查连接", 0);
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      /* handled below */
    }

    if (!response.ok || !data?.ok) {
      throw new ApiError(
        data?.error || `请求失败（HTTP ${response.status}）`,
        response.status
      );
    }
    return data;
  }

  function icon(name) {
    return `<svg aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  }

  function equalizerMarkup() {
    return '<span class="equalizer" aria-hidden="true"><i></i><i></i><i></i></span>';
  }

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
      const map = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };
      return map[char];
    });
  }

  function imgUrl(value, size) {
    if (!value) return "";
    try {
      const url = new URL(value);
      if (url.protocol !== "http:" && url.protocol !== "https:") return "";
      url.protocol = "https:";
      url.searchParams.set("param", `${size}y${size}`);
      return url.href;
    } catch {
      return "";
    }
  }

  function formatTime(seconds) {
    const value = Number(seconds);
    if (!Number.isFinite(value) || value <= 0) return "0:00";
    const total = Math.floor(value);
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
  }

  function formatBitrate(value) {
    const bitrate = Number(value);
    if (!bitrate) return "—";
    if (bitrate >= 1000000) return `${(bitrate / 1000000).toFixed(2)} Mbps`;
    return `${Math.round(bitrate / 1000)} kbps`;
  }

  function formatCount(value) {
    const count = Number(value);
    if (!Number.isFinite(count) || count <= 0) return "0";
    if (count >= 100000000) return `${(count / 100000000).toFixed(1)}亿`;
    if (count >= 10000) return `${(count / 10000).toFixed(1)}万`;
    return String(Math.round(count));
  }

  function showToast(message) {
    clearTimeout(state.toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add("show");
    state.toastTimer = setTimeout(() => {
      els.toast.classList.remove("show");
    }, 3200);
  }

  function readPref(key, fallback) {
    try {
      return localStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  }

  function writePref(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* ignore */
    }
  }

  function writeJsonPref(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  }
})();
