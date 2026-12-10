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

  function resolveUrl(relPath) {
    const clean = String(relPath || '').replace(/^\/+/, '');
    const base = detectedBaseUrl.endsWith('/') ? detectedBaseUrl : (detectedBaseUrl + '/');
    return base + clean + (detectedCacheVer || '');
  }

  function loadManifest() {
    if (manifestCache) return Promise.resolve(manifestCache);
    if (manifestPromise) return manifestPromise;
    manifestPromise = fetch(resolveUrl('grades/manifest.json'), { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('manifest.json 로드 실패: HTTP ' + res.status);
        return res.json();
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

  function injectScriptSequential(src) {
    if (loadedScripts[src]) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      if (typeof document === 'undefined') {
        reject(new Error('브라우저 DOM 환경이 아닙니다: ' + src));
        return;
      }
      const el = document.createElement('script');
      el.src = src;
      el.async = false;
      el.onload = function () {
        loadedScripts[src] = true;
        resolve();
      };
      el.onerror = function () {
        reject(new Error('스크립트 로드 실패: ' + src));
      };
      document.head.appendChild(el);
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
          return { grade: Number(gKey), ready: false, count: 0 };
        }
        let chain = Promise.resolve();
        entry.scripts.forEach(function (relPath) {
          const fullUrl = resolveUrl(relPath);
          chain = chain.then(function () {
            return injectScriptSequential(fullUrl);
          });
        });
        return chain.then(function () {
          loadedGrades[gKey] = true;
          return { grade: Number(gKey), ready: true, count: entry.scripts.length };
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
