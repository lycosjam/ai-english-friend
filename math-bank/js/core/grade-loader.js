/* =========================================================
   js/core/grade-loader.js · 학년별 문제은행 동적 지연 로더
   - grades/manifest.json을 읽어 선택된 학년(1/2/3)의 스크립트만 순차 로드
   - 자기 자신의 <script src>에서 math-bank 루트 경로를 자동 추론하므로
     math-world 등 외부 형제 폴더에서도 경로 수정 없이 정상 작동
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  let detectedBaseUrl = './';
  let detectedCacheVer = '';

  (function detectSelfBase() {
    try {
      if (typeof document === 'undefined') return;
      let cur = document.currentScript;
      if (!cur) {
        const list = document.getElementsByTagName('script');
        for (let i = list.length - 1; i >= 0; i--) {
          const s = list[i].getAttribute('src') || '';
          if (s.indexOf('grade-loader.js') !== -1) {
            cur = list[i];
            break;
          }
        }
      }
      if (cur && cur.src) {
        const url = new URL(cur.src, global.location ? global.location.href : 'http://localhost/');
        detectedCacheVer = url.search || '';
        const path = url.pathname;
        const idx = path.indexOf('/js/core/grade-loader.js');
        if (idx !== -1) {
          detectedBaseUrl = url.origin + path.slice(0, idx + 1);
        }
      }
    } catch (_) {}
  })();

  let manifestCache = null;
  let manifestPromise = null;
  const loadedScripts = {};
  const loadedGrades = {};
  const gradePromises = {};

  const MANIFEST_TIMEOUT_MS = 8000;
  const SCRIPT_TIMEOUT_MS = 12000;

  function normalizeScriptKey(src) {
    try {
      const u = new URL(src, global.location ? global.location.href : 'http://localhost/');
      return u.origin + u.pathname;
    } catch (_) {
      return String(src || '').split('?')[0];
    }
  }

  function scanExistingDomScripts() {
    try {
      if (typeof document === 'undefined') return;
      const list = document.getElementsByTagName('script');
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (s && s.src && !s.getAttribute('data-mb-pending')) {
          loadedScripts[normalizeScriptKey(s.src)] = true;
        }
      }
    } catch (_) {}
  }

  scanExistingDomScripts();

  function resolveUrl(relPath, extraQuery) {
    const clean = String(relPath || '').replace(/^\/+/, '');
    const base = detectedBaseUrl.endsWith('/') ? detectedBaseUrl : (detectedBaseUrl + '/');
    let url = base + clean + (detectedCacheVer || '');
    if (extraQuery) {
      url += (url.indexOf('?') === -1 ? '?' : '&') + extraQuery;
    }
    return url;
  }

  function fetchJsonWithTimeout(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      let settled = false;
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        if (ctrl) {
          try { ctrl.abort(); } catch (_) {}
        }
        reject(new Error('manifest.json 응답 시간 초과'));
      }, timeoutMs);

      const opts = { cache: 'no-cache' };
      if (ctrl) opts.signal = ctrl.signal;

      fetch(url, opts)
        .then(function (res) {
          if (!res.ok) throw new Error('manifest.json 로드 실패: HTTP ' + res.status);
          return res.json();
        })
        .then(function (json) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(json);
        })
        .catch(function (err) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(err);
        });
    });
  }

  function loadManifest() {
    if (manifestCache) return Promise.resolve(manifestCache);
    if (manifestPromise) return manifestPromise;
    manifestPromise = fetchJsonWithTimeout(resolveUrl('grades/manifest.json'), MANIFEST_TIMEOUT_MS)
      .catch(function () {
        return fetchJsonWithTimeout(resolveUrl('grades/manifest.json', '_retry=' + Date.now()), MANIFEST_TIMEOUT_MS);
      })
      .then(function (json) {
        manifestCache = json;
        return json;
      })
      .catch(function (err) {
        manifestPromise = null;
        throw err;
      });
    return manifestPromise;
  }

  function injectScriptOnce(src, key, timeoutMs) {
    return new Promise(function (resolve, reject) {
      if (typeof document === 'undefined') {
        reject(new Error('브라우저 DOM 환경이 아닙니다: ' + src));
        return;
      }
      let settled = false;
      const el = document.createElement('script');
      el.setAttribute('data-mb-pending', '1');
      el.src = src;
      // async = false: 병렬 다운로드하되 DOM 삽입 순서대로 정확히 실행 보장
      el.async = false;

      const timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        el.onload = el.onerror = null;
        if (el.parentNode) el.parentNode.removeChild(el);
        reject(new Error('스크립트 로드 시간 초과: ' + src));
      }, timeoutMs);

      el.onload = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        el.removeAttribute('data-mb-pending');
        loadedScripts[key] = true;
        resolve();
      };
      el.onerror = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        el.onload = el.onerror = null;
        if (el.parentNode) el.parentNode.removeChild(el);
        reject(new Error('스크립트 로드 실패: ' + src));
      };
      (document.head || document.documentElement).appendChild(el);
    });
  }

  function loadScriptsParallelOrdered(relPaths) {
    scanExistingDomScripts();
    const pending = [];
    relPaths.forEach(function (relPath) {
      const primaryUrl = resolveUrl(relPath);
      const key = normalizeScriptKey(primaryUrl);
      if (loadedScripts[key]) return;
      pending.push({ relPath: relPath, primaryUrl: primaryUrl, key: key });
    });
    if (!pending.length) return Promise.resolve(0);

    // 1차: 모든 미로드 스크립트를 async=false로 한 번에 삽입 -> HTTP/2 병렬 다운로드 + 매니페스트 순서 실행
    const tasks = pending.map(function (item) {
      return injectScriptOnce(item.primaryUrl, item.key, SCRIPT_TIMEOUT_MS)
        .catch(function () {
          return { failedItem: item };
        });
    });

    return Promise.all(tasks).then(function (results) {
      const failed = results
        .filter(function (r) { return r && r.failedItem; })
        .map(function (r) { return r.failedItem; });
      if (!failed.length) return pending.length;

      // 2차 폴백: 일시적 네트워크 지연/SW 교체로 누락된 파일만 캐시 우회 순차 재시도
      let retryChain = Promise.resolve();
      failed.forEach(function (item) {
        retryChain = retryChain.then(function () {
          if (loadedScripts[item.key]) return;
          const retryUrl = resolveUrl(item.relPath, '_retry=' + Date.now());
          return injectScriptOnce(retryUrl, item.key, SCRIPT_TIMEOUT_MS);
        });
      });
      return retryChain.then(function () { return pending.length; });
    });
  }

  function ensureGrade(grade) {
    const gKey = String(Number(grade || 1));
    if (loadedGrades[gKey]) {
      return Promise.resolve({ grade: Number(gKey), alreadyLoaded: true, count: 0 });
    }
    if (gradePromises[gKey]) return gradePromises[gKey];

    gradePromises[gKey] = loadManifest()
      .then(function (manifest) {
        const entry = manifest && manifest.grades && manifest.grades[gKey];
        if (!entry || !entry.ready || !Array.isArray(entry.scripts) || !entry.scripts.length) {
          loadedGrades[gKey] = true;
          return { grade: Number(gKey), ready: false, count: 0 };
        }
        return loadScriptsParallelOrdered(entry.scripts).then(function (loadedCount) {
          loadedGrades[gKey] = true;
          return { grade: Number(gKey), ready: true, count: loadedCount };
        });
      })
      .catch(function (err) {
        delete gradePromises[gKey];
        throw err;
      });

    return gradePromises[gKey];
  }

  function ensureGrades(grades) {
    const list = Array.isArray(grades) ? grades : [grades];
    let chain = Promise.resolve([]);
    const results = [];
    list.forEach(function (g) {
      chain = chain.then(function () {
        return ensureGrade(g).then(function (r) {
          results.push(r);
          return results;
        });
      });
    });
    return chain;
  }

  function ensureAllReady() {
    return loadManifest().then(function (manifest) {
      const readyGrades = Object.keys((manifest && manifest.grades) || {}).filter(function (k) {
        return manifest.grades[k] && manifest.grades[k].ready;
      });
      return ensureGrades(readyGrades);
    });
  }

  function getAvailableGrades() {
    if (!manifestCache || !manifestCache.grades) {
      return [
        { grade: 1, label: '초등 1학년', ready: true, loaded: !!loadedGrades['1'] },
        { grade: 2, label: '초등 2학년', ready: true, loaded: !!loadedGrades['2'] },
        { grade: 3, label: '초등 3학년', ready: false, loaded: !!loadedGrades['3'] }
      ];
    }
    return Object.keys(manifestCache.grades).map(function (k) {
      const g = manifestCache.grades[k];
      return {
        grade: Number(k),
        label: g.label || ('초등 ' + k + '학년'),
        ready: !!g.ready,
        semesters: g.semesters || [],
        scriptCount: (g.scripts || []).length,
        loaded: !!loadedGrades[k]
      };
    });
  }

  MathBank.gradeLoader = {
    getBaseUrl: function () { return detectedBaseUrl; },
    setBaseUrl: function (url) {
      if (url) detectedBaseUrl = String(url).endsWith('/') ? String(url) : (String(url) + '/');
    },
    setCacheVersion: function (v) {
      detectedCacheVer = v ? (String(v).startsWith('?') ? String(v) : ('?v=' + v)) : '';
    },
    loadManifest: loadManifest,
    ensureGrade: ensureGrade,
    ensureGrades: ensureGrades,
    ensureAllReady: ensureAllReady,
    isLoaded: function (grade) { return !!loadedGrades[String(Number(grade))]; },
    getAvailableGrades: getAvailableGrades
  };
})(window);
