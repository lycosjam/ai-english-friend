/* =========================================================
   js/myth-sync.js · Google Drive (appDataFolder) 다기기 자동 동기화
   - 1학년(olympus-math-1-save.json) / 2학년(olympus-math-2-save.json) 자동 분리 저장
   - Google Identity Services(GIS) OAuth 2.0 + Drive API v3 (최소 권한: drive.appdata)
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

  /* Google Cloud Console에서 발급한 웹 OAuth 2.0 클라이언트 ID를 여기에 넣으면
     모든 기기에서 별도 입력 없이 바로 구글 로그인으로 동기화할 수 있어요! */
  const DEFAULT_CLIENT_ID = '927102495161-nvou792mc2pnkauorpi5itr6cbqa3661.apps.googleusercontent.com';

  const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
  const GIS_SRC = 'https://accounts.google.com/gsi/client';

  // math_bank_2_myth_ 접두어를 쓰지 않아 1학년·2학년 앱 간 클라이언트 ID와 로그인 토큰을 공유!
  const KEY_CLIENT_ID = 'olympus_gdrive_client_id_v1';
  const KEY_AUTH = 'olympus_gdrive_auth_v1';
  const KEY_ENABLED = 'olympus_gdrive_enabled_v1';
  const KEY_META_PREFIX = 'olympus_gdrive_meta_';

  const TOKEN_BUFFER_MS = 90 * 1000;
  const UPLOAD_DEBOUNCE_MS = 2200;

  let gisLoadPromise = null;
  let tokenClient = null;
  let tokenClientForId = '';
  let pendingTokenResolve = null;
  let pendingTokenReject = null;

  let cachedFileId = null;
  let cachedFileName = '';
  let debounceTimer = null;
  let isSyncing = false;
  let isApplyingRemote = false;
  let lastError = '';
  let lastActionLabel = '';

  const statusListeners = [];
  const remoteAppliedListeners = [];

  /* URL 파라미터(?gd_cid=...)로 전달된 클라이언트 ID 자동 등록 (기기 간 간편 설정용) */
  (function absorbClientIdFromUrl() {
    try {
      const sp = new URLSearchParams(global.location.search || '');
      const cid = (sp.get('gd_cid') || '').trim();
      if (cid && cid.indexOf('.apps.googleusercontent.com') > 0) {
        global.localStorage.setItem(KEY_CLIENT_ID, cid);
        sp.delete('gd_cid');
        const nextUrl = global.location.pathname + (sp.toString() ? '?' + sp.toString() : '') + (global.location.hash || '');
        if (global.history && global.history.replaceState) {
          global.history.replaceState(null, '', nextUrl);
        }
      }
    } catch (_) {}
  })();

  function getStoreKey() {
    return (MythRPG.state && MythRPG.state.STORE_KEY) || 'math_bank_2_myth_rpg_v1';
  }

  function isGrade1() {
    return getStoreKey().indexOf('math_bank_1_') === 0;
  }

  function getCloudFileName() {
    return isGrade1() ? 'olympus-math-1-save.json' : 'olympus-math-2-save.json';
  }

  function getGradeLabel() {
    return isGrade1() ? '1학년' : '2학년';
  }

  function getMetaKey() {
    return KEY_META_PREFIX + (isGrade1() ? 'g1' : 'g2');
  }

  function getClientId() {
    try {
      const saved = (global.localStorage.getItem(KEY_CLIENT_ID) || '').trim();
      if (saved) return saved;
    } catch (_) {}
    return (DEFAULT_CLIENT_ID || '').trim();
  }

  function setClientId(cid) {
    const clean = String(cid || '').trim();
    try {
      if (clean) global.localStorage.setItem(KEY_CLIENT_ID, clean);
      else global.localStorage.removeItem(KEY_CLIENT_ID);
    } catch (_) {}
    tokenClient = null;
    tokenClientForId = '';
    cachedFileId = null;
    emitStatus();
    return clean;
  }

  function isEnabled() {
    try {
      return global.localStorage.getItem(KEY_ENABLED) === '1';
    } catch (_) {
      return false;
    }
  }

  function setEnabled(flag) {
    try {
      if (flag) global.localStorage.setItem(KEY_ENABLED, '1');
      else global.localStorage.removeItem(KEY_ENABLED);
    } catch (_) {}
  }

  function loadAuth() {
    try {
      const raw = global.localStorage.getItem(KEY_AUTH);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      return (obj && typeof obj === 'object') ? obj : null;
    } catch (_) {
      return null;
    }
  }

  function saveAuth(auth) {
    try {
      if (!auth) global.localStorage.removeItem(KEY_AUTH);
      else global.localStorage.setItem(KEY_AUTH, JSON.stringify(auth));
    } catch (_) {}
  }

  function loadMeta() {
    try {
      const raw = global.localStorage.getItem(getMetaKey());
      return raw ? JSON.parse(raw) : { lastSyncAt: 0, lastMode: '' };
    } catch (_) {
      return { lastSyncAt: 0, lastMode: '' };
    }
  }

  function saveMeta(meta) {
    try {
      global.localStorage.setItem(getMetaKey(), JSON.stringify(meta || {}));
    } catch (_) {}
  }

  function hasValidToken() {
    const a = loadAuth();
    return !!(a && a.accessToken && Number(a.expiresAt) > (Date.now() + TOKEN_BUFFER_MS));
  }

  function getAccessToken() {
    const a = loadAuth();
    if (!a || !a.accessToken || Number(a.expiresAt) <= (Date.now() + TOKEN_BUFFER_MS)) return null;
    return a.accessToken;
  }

  function getStatus() {
    const cid = getClientId();
    const auth = loadAuth();
    const meta = loadMeta();
    const valid = hasValidToken();
    const enabled = isEnabled();
    let state = 'unconfigured';
    if (cid) {
      if (isSyncing) state = 'syncing';
      else if (valid) state = 'connected';
      else if (enabled) state = 'reauth';
      else state = 'disconnected';
    }
    return {
      state: state, // 'unconfigured' | 'disconnected' | 'reauth' | 'connected' | 'syncing'
      configured: !!cid,
      hasDefaultClientId: !!DEFAULT_CLIENT_ID,
      clientId: cid,
      connected: valid,
      enabled: enabled,
      syncing: isSyncing,
      userEmail: (auth && auth.userEmail) || '',
      userName: (auth && auth.userName) || '',
      lastSyncAt: Number(meta.lastSyncAt) || 0,
      lastActionLabel: lastActionLabel,
      lastError: lastError,
      fileName: getCloudFileName(),
      gradeLabel: getGradeLabel()
    };
  }

  function emitStatus() {
    const st = getStatus();
    statusListeners.forEach(function (fn) {
      try { fn(st); } catch (_) {}
    });
  }

  function onStatusChange(fn) {
    if (typeof fn === 'function') statusListeners.push(fn);
    return function () {
      const i = statusListeners.indexOf(fn);
      if (i >= 0) statusListeners.splice(i, 1);
    };
  }

  function onRemoteApplied(fn) {
    if (typeof fn === 'function') remoteAppliedListeners.push(fn);
    return function () {
      const i = remoteAppliedListeners.indexOf(fn);
      if (i >= 0) remoteAppliedListeners.splice(i, 1);
    };
  }

  function emitRemoteApplied(payload) {
    remoteAppliedListeners.forEach(function (fn) {
      try { fn(payload); } catch (_) {}
    });
  }

  /* Google Identity Services 스크립트 필요 시에만 동적 로드 */
  function loadGIS() {
    if (global.google && global.google.accounts && global.google.accounts.oauth2) {
      return Promise.resolve();
    }
    if (gisLoadPromise) return gisLoadPromise;
    gisLoadPromise = new Promise(function (resolve, reject) {
      const existing = document.querySelector('script[data-olympus-gis="1"]');
      if (existing) {
        existing.addEventListener('load', function () { resolve(); });
        existing.addEventListener('error', function () {
          gisLoadPromise = null;
          reject(new Error('Google 로그인 스크립트를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'));
        });
        return;
      }
      const sc = document.createElement('script');
      sc.src = GIS_SRC;
      sc.async = true;
      sc.defer = true;
      sc.setAttribute('data-olympus-gis', '1');
      sc.onload = function () {
        if (global.google && global.google.accounts && global.google.accounts.oauth2) {
          resolve();
        } else {
          gisLoadPromise = null;
          reject(new Error('Google 로그인 모듈 초기화에 실패했어요.'));
        }
      };
      sc.onerror = function () {
        gisLoadPromise = null;
        reject(new Error('Google 로그인 스크립트를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'));
      };
      document.head.appendChild(sc);
    });
    return gisLoadPromise;
  }

  function ensureTokenClient() {
    const cid = getClientId();
    if (!cid) {
      return Promise.reject(new Error('먼저 Google OAuth 클라이언트 ID를 입력해 주세요.'));
    }
    return loadGIS().then(function () {
      if (tokenClient && tokenClientForId === cid) return tokenClient;
      tokenClientForId = cid;
      tokenClient = global.google.accounts.oauth2.initTokenClient({
        client_id: cid,
        scope: SCOPE,
        callback: function (resp) {
          const res = pendingTokenResolve;
          const rej = pendingTokenReject;
          pendingTokenResolve = null;
          pendingTokenReject = null;
          if (!resp || resp.error || !resp.access_token) {
            const msg = (resp && (resp.error_description || resp.error)) || 'Google 로그인이 취소되었어요.';
            if (rej) rej(new Error(msg));
            return;
          }
          const expiresInSec = Math.max(60, Number(resp.expires_in) || 3500);
          const prev = loadAuth() || {};
          const nextAuth = {
            accessToken: resp.access_token,
            expiresAt: Date.now() + expiresInSec * 1000,
            userEmail: prev.userEmail || '',
            userName: prev.userName || ''
          };
          saveAuth(nextAuth);
          setEnabled(true);
          if (res) res(nextAuth);
        },
        error_callback: function (err) {
          const rej = pendingTokenReject;
          pendingTokenResolve = null;
          pendingTokenReject = null;
          const msg = (err && err.type === 'popup_closed')
            ? 'Google 로그인 창이 닫혔어요.'
            : ((err && (err.message || err.type)) || 'Google 로그인 팝업을 열지 못했어요.');
          if (rej) rej(new Error(msg));
        }
      });
      return tokenClient;
    });
  }

  function requestToken(promptMode) {
    return ensureTokenClient().then(function (client) {
      return new Promise(function (resolve, reject) {
        pendingTokenResolve = resolve;
        pendingTokenReject = reject;
        try {
          client.requestAccessToken({ prompt: promptMode });
        } catch (err) {
          pendingTokenResolve = null;
          pendingTokenReject = null;
          reject(err);
        }
      });
    });
  }

  /* Drive API v3 요청 헬퍼 */
  function driveFetch(url, opts) {
    const token = getAccessToken();
    if (!token) {
      return Promise.reject(Object.assign(new Error('Google 로그인 세션이 만료되었어요. 다시 연결해 주세요.'), { code: 401 }));
    }
    const headers = Object.assign({ Authorization: 'Bearer ' + token }, (opts && opts.headers) || {});
    const fetchOpts = Object.assign({}, opts || {}, { headers: headers });
    return global.fetch(url, fetchOpts).then(function (res) {
      if (res.status === 401) {
        const prev = loadAuth();
        if (prev) {
          saveAuth({ accessToken: '', expiresAt: 0, userEmail: prev.userEmail || '', userName: prev.userName || '' });
        }
        cachedFileId = null;
        emitStatus();
        throw Object.assign(new Error('Google 로그인 시간이 만료되어 재연결이 필요해요.'), { code: 401 });
      }
      if (!res.ok) {
        return res.text().catch(function () { return ''; }).then(function (txt) {
          throw Object.assign(new Error('Google Drive 오류 (' + res.status + ')' + (txt ? ': ' + txt.slice(0, 120) : '')), { code: res.status });
        });
      }
      return res;
    });
  }

  function fetchUserInfoQuietly() {
    return driveFetch('https://www.googleapis.com/drive/v3/about?fields=user(displayName,emailAddress)', { method: 'GET' })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        const u = data && data.user;
        if (u && (u.emailAddress || u.displayName)) {
          const auth = loadAuth() || {};
          auth.userEmail = u.emailAddress || auth.userEmail || '';
          auth.userName = u.displayName || auth.userName || '';
          saveAuth(auth);
          emitStatus();
        }
      })
      .catch(function () {
        // 사용자 정보 조회 실패 시에도 동기화 본 기능은 정상 동작
      });
  }

  function findCloudFile() {
    const fileName = getCloudFileName();
    if (cachedFileId && cachedFileName === fileName) {
      return Promise.resolve({ id: cachedFileId, name: fileName });
    }
    const q = encodeURIComponent("name='" + fileName + "' and trashed=false");
    const url = 'https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=' + q + '&fields=files(id,name,modifiedTime)&orderBy=modifiedTime%20desc&pageSize=5';
    return driveFetch(url, { method: 'GET' })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        const files = (data && data.files) || [];
        if (!files.length) {
          cachedFileId = null;
          cachedFileName = fileName;
          return null;
        }
        cachedFileId = files[0].id;
        cachedFileName = fileName;
        return files[0];
      });
  }

  function downloadCloudFile(fileId) {
    const url = 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fileId) + '?alt=media';
    return driveFetch(url, { method: 'GET' })
      .then(function (res) { return res.json(); });
  }

  function uploadCloudFile(payload, existingFileId) {
    const fileName = getCloudFileName();
    const jsonBody = JSON.stringify(payload);
    if (existingFileId) {
      const patchUrl = 'https://www.googleapis.com/upload/drive/v3/files/' + encodeURIComponent(existingFileId) + '?uploadType=media&fields=id,modifiedTime';
      return driveFetch(patchUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: jsonBody
      })
        .then(function (res) { return res.json(); })
        .catch(function (err) {
          if (err && err.code === 404) {
            cachedFileId = null;
            return uploadCloudFile(payload, null);
          }
          throw err;
        });
    }

    const boundary = 'olympus_sync_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    const metaPart = JSON.stringify({
      name: fileName,
      parents: ['appDataFolder'],
      mimeType: 'application/json'
    });
    const multipartBody =
      '--' + boundary + '\r\n' +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      metaPart + '\r\n' +
      '--' + boundary + '\r\n' +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      jsonBody + '\r\n' +
      '--' + boundary + '--';

    const postUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime';
    return driveFetch(postUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'multipart/related; boundary=' + boundary },
      body: multipartBody
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data && data.id) {
          cachedFileId = data.id;
          cachedFileName = fileName;
        }
        return data;
      });
  }

  /* 핵심 스마트 동기화: mode = 'auto' | 'push' | 'pull' */
  function syncNow(mode) {
    mode = mode || 'auto';
    if (isSyncing) {
      return Promise.resolve({ ok: false, skipped: true, reason: '이미 동기화 중이에요.' });
    }
    if (!hasValidToken()) {
      return Promise.resolve({ ok: false, needAuth: true, reason: '구글 계정 연결이 필요해요.' });
    }
    isSyncing = true;
    lastError = '';
    emitStatus();

    const localSnap = MythRPG.state.getCloudSnapshot();
    const localFresh = MythRPG.state.isFreshState();

    return findCloudFile()
      .then(function (fileInfo) {
        if (mode === 'push') {
          if (!localSnap.updatedAt) localSnap.updatedAt = Date.now();
          return uploadCloudFile(localSnap, fileInfo ? fileInfo.id : null).then(function () {
            return { action: 'pushed', message: '☁️ 구글 드라이브에 저장했어요!' };
          });
        }

        if (!fileInfo) {
          if (mode === 'pull') {
            return { action: 'empty', message: '구글 드라이브에 아직 저장된 ' + getGradeLabel() + ' 기록이 없어요.' };
          }
          // 클라우드에 파일이 없으면 현재 로컬 상태를 첫 저장
          if (!localSnap.updatedAt) localSnap.updatedAt = Date.now();
          return uploadCloudFile(localSnap, null).then(function () {
            return { action: 'pushed', message: '☁️ 구글 드라이브에 첫 동기화를 완료했어요!' };
          });
        }

        return downloadCloudFile(fileInfo.id).then(function (cloudSnap) {
          const validCloud = cloudSnap && typeof cloudSnap === 'object' && cloudSnap.state;
          if (!validCloud) {
            if (mode === 'pull') {
              throw new Error('클라우드 백업 데이터가 손상되었어요.');
            }
            if (!localSnap.updatedAt) localSnap.updatedAt = Date.now();
            return uploadCloudFile(localSnap, fileInfo.id).then(function () {
              return { action: 'pushed', message: '☁️ 구글 드라이브에 새로 저장했어요!' };
            });
          }

          const cloudTs = Number(cloudSnap.updatedAt) || Number(cloudSnap.state.updatedAt) || 0;
          const localTs = Number(localSnap.updatedAt) || 0;
          const cloudFresh = MythRPG.state.isFreshState(cloudSnap.state);

          const shouldPull =
            mode === 'pull' ||
            (localFresh && !cloudFresh) ||
            (cloudTs > localTs + 1500);

          if (shouldPull) {
            isApplyingRemote = true;
            try {
              MythRPG.state.applyCloudSnapshot(cloudSnap);
            } finally {
              isApplyingRemote = false;
            }
            emitRemoteApplied(cloudSnap);
            return { action: 'pulled', message: '☁️ 구글 드라이브에서 최신 진행 상태를 불러왔어요!' };
          }

          if (localTs > cloudTs + 1500 || (cloudFresh && !localFresh)) {
            return uploadCloudFile(localSnap, fileInfo.id).then(function () {
              return { action: 'pushed', message: '☁️ 현재 기기의 최신 진행 상태를 저장했어요!' };
            });
          }

          return { action: 'noop', message: '☁️ 이미 최신 상태예요!' };
        });
      })
      .then(function (res) {
        isSyncing = false;
        lastActionLabel = res.message || '';
        saveMeta({ lastSyncAt: Date.now(), lastMode: res.action });
        emitStatus();
        return Object.assign({ ok: true }, res);
      })
      .catch(function (err) {
        isSyncing = false;
        lastError = (err && err.message) || '동기화 중 오류가 발생했어요.';
        emitStatus();
        return { ok: false, error: lastError, code: err && err.code };
      });
  }

  /* 사용자 클릭으로 구글 로그인 + 즉시 스마트 동기화 */
  function connect(opts) {
    opts = opts || {};
    const promptMode = (opts.prompt != null) ? opts.prompt : (isEnabled() ? '' : 'select_account');
    lastError = '';
    emitStatus();
    return requestToken(promptMode)
      .then(function () {
        emitStatus();
        fetchUserInfoQuietly();
        return syncNow(opts.mode || 'auto');
      })
      .catch(function (err) {
        // silent('') 실패 시 계정 선택 팝업으로 한 번 더 시도 (사용자 직접 클릭인 경우)
        if (promptMode === '' && !opts.silentOnly) {
          return requestToken('select_account').then(function () {
            emitStatus();
            fetchUserInfoQuietly();
            return syncNow(opts.mode || 'auto');
          });
        }
        lastError = (err && err.message) || 'Google 로그인에 실패했어요.';
        emitStatus();
        return { ok: false, error: lastError };
      });
  }

  function disconnect() {
    const auth = loadAuth();
    if (debounceTimer) {
      global.clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    try {
      if (auth && auth.accessToken && global.google && global.google.accounts && global.google.accounts.oauth2) {
        global.google.accounts.oauth2.revoke(auth.accessToken, function () {});
      }
    } catch (_) {}
    saveAuth(null);
    setEnabled(false);
    cachedFileId = null;
    lastError = '';
    lastActionLabel = '연결이 해제되었어요.';
    emitStatus();
  }

  /* 로컬 진행도 변경 시 디바운스 자동 업로드 */
  function notifyLocalChange() {
    if (isApplyingRemote) return;
    if (!hasValidToken()) return;
    if (debounceTimer) global.clearTimeout(debounceTimer);
    debounceTimer = global.setTimeout(function () {
      debounceTimer = null;
      if (hasValidToken() && !isSyncing) {
        syncNow('push');
      }
    }, UPLOAD_DEBOUNCE_MS);
  }

  /* 앱 시작/복귀 시 이미 유효 토큰이 있으면 조용히 최신 상태 체크 */
  function autoSyncOnWake() {
    if (!getClientId() || !isEnabled()) return Promise.resolve({ ok: false, skipped: true });
    if (hasValidToken()) {
      return syncNow('auto');
    }
    // 토큰 만료 상태에서는 팝업 방해 없이 재연결 배지만 표시
    emitStatus();
    return Promise.resolve({ ok: false, needAuth: true });
  }

  function formatSyncTime(ts) {
    if (!ts) return '아직 없음';
    const diff = Math.max(0, Date.now() - ts);
    if (diff < 60 * 1000) return '방금 전';
    if (diff < 60 * 60 * 1000) return Math.floor(diff / 60000) + '분 전';
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + hh + ':' + mm;
  }

  function getShareConfigUrl() {
    const cid = getClientId();
    if (!cid) return '';
    try {
      const u = new URL(global.location.href);
      u.searchParams.set('gd_cid', cid);
      return u.toString();
    } catch (_) {
      return '';
    }
  }

  MythRPG.sync = {
    SCOPE: SCOPE,
    getClientId: getClientId,
    setClientId: setClientId,
    getStatus: getStatus,
    hasValidToken: hasValidToken,
    connect: connect,
    disconnect: disconnect,
    syncNow: syncNow,
    notifyLocalChange: notifyLocalChange,
    autoSyncOnWake: autoSyncOnWake,
    onStatusChange: onStatusChange,
    onRemoteApplied: onRemoteApplied,
    formatSyncTime: formatSyncTime,
    getShareConfigUrl: getShareConfigUrl
  };
})(window);
