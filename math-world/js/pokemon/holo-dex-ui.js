/* =========================================================
   js/pokemon/holo-dex-ui.js · 실물 TCG 3D 틸트 홀로그램 카드 & 포켓몬 카드 도감 모달
   ========================================================= */
import {
  cleanWordText,
  isSpeaking,
  stopSpeech,
  speakEnglish,
  speakKorean,
  speakSequence,
  playPokeCrySafe
} from './tts-adapter.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

/* ===================== 실물 TCG 퀄리티 3D 틸트 홀로그램 카드 (pokemon-cards-css 스타일) ===================== */
const RARITY_STYLES = {
  C:  { label: 'COMMON', short: 'C',  hp: 60,  power: 30,  stars: '●',   border: '#94A3B8', badge: '#64748B' },
  R:  { label: 'HOLO R', short: 'R',  hp: 90,  power: 50,  stars: '★',   border: '#38BDF8', badge: '#0284C7' },
  SR: { label: 'PRISM SR', short: 'SR', hp: 140, power: 90,  stars: '★★',  border: '#A855F7', badge: '#7C3AED' },
  EX: { label: 'FULL-ART EX', short: 'EX', hp: 220, power: 150, stars: '★★★', border: '#F59E0B', badge: '#D97706' }
};

const TYPE_CARD_THEMES = {
  electric: { bg1: '#FEF08A', bg2: '#F59E0B', bg3: '#B45309', ink: '#1E293B', frame: '#FACC15', artBg: 'radial-gradient(circle at 50% 42%, #FEF9C3 0%, #FACC15 55%, #B45309 100%)' },
  fire:     { bg1: '#FED7AA', bg2: '#F97316', bg3: '#9A3412', ink: '#1E293B', frame: '#FB923C', artBg: 'radial-gradient(circle at 50% 42%, #FFEDD5 0%, #F97316 55%, #7C2D12 100%)' },
  water:    { bg1: '#BAE6FD', bg2: '#0EA5E9', bg3: '#1E3A8A', ink: '#0F172A', frame: '#38BDF8', artBg: 'radial-gradient(circle at 50% 42%, #E0F2FE 0%, #0284C7 55%, #1E3A8A 100%)' },
  grass:    { bg1: '#BBF7D0', bg2: '#22C55E', bg3: '#14532D', ink: '#0F172A', frame: '#4ADE80', artBg: 'radial-gradient(circle at 50% 42%, #DCFCE7 0%, #16A34A 55%, #14532D 100%)' },
  psychic:  { bg1: '#E9D5FF', bg2: '#A855F7', bg3: '#4C1D95', ink: '#1E1B4B', frame: '#C084FC', artBg: 'radial-gradient(circle at 50% 42%, #F3E8FF 0%, #9333EA 55%, #3B0764 100%)' },
  ghost:    { bg1: '#DDD6FE', bg2: '#6D28D9', bg3: '#2E1065', ink: '#F8FAFC', frame: '#A78BFA', artBg: 'radial-gradient(circle at 50% 42%, #EDE9FE 0%, #6D28D9 55%, #1E1B4B 100%)' },
  dragon:   { bg1: '#C7D2FE', bg2: '#6366F1', bg3: '#1E1B4B', ink: '#F8FAFC', frame: '#818CF8', artBg: 'radial-gradient(circle at 50% 42%, #E0E7FF 0%, #4F46E5 50%, #1E1B4B 100%)' },
  dark:     { bg1: '#CBD5E1', bg2: '#334155', bg3: '#0F172A', ink: '#F8FAFC', frame: '#64748B', artBg: 'radial-gradient(circle at 50% 42%, #475569 0%, #1E293B 55%, #020617 100%)' },
  steel:    { bg1: '#E2E8F0', bg2: '#94A3B8', bg3: '#334155', ink: '#0F172A', frame: '#CBD5E1', artBg: 'radial-gradient(circle at 50% 42%, #F8FAFC 0%, #94A3B8 55%, #334155 100%)' },
  fairy:    { bg1: '#FBCFE8', bg2: '#EC4899', bg3: '#831843', ink: '#1E293B', frame: '#F472B6', artBg: 'radial-gradient(circle at 50% 42%, #FCE7F3 0%, #EC4899 55%, #831843 100%)' },
  fighting: { bg1: '#FECACA', bg2: '#DC2626', bg3: '#7F1D1D', ink: '#1E293B', frame: '#EF4444', artBg: 'radial-gradient(circle at 50% 42%, #FEE2E2 0%, #DC2626 55%, #7F1D1D 100%)' },
  normal:   { bg1: '#F1F5F9', bg2: '#CBD5E1', bg3: '#64748B', ink: '#0F172A', frame: '#E2E8F0', artBg: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #CBD5E1 55%, #475569 100%)' }
};

export function createHoloDexUI(deps) {
  const {
    POKEDEX,
    DEX_MAP,
    getPokemonById,
    getTypeMeta,
    getElementColor,
    getEvoStageLabel,
    getMeaningForWord,
    pokeHomeArtUrl,
    pokeImgFallbackAttr
  } = deps;

  function renderHoloCardHtml(pokeId, cardRecord, opts = {}) {
    const p = getPokemonById(pokeId);
    const t = getTypeMeta(p.type);
    const ec = getElementColor(p.type);
    const rs = RARITY_STYLES[p.rarity] || RARITY_STYLES.C;
    const theme = TYPE_CARD_THEMES[p.type] || TYPE_CARD_THEMES.normal;
    const words = (cardRecord && Array.isArray(cardRecord.words) && cardRecord.words.length)
      ? cardRecord.words
      : [];
    const lastWord = opts.stampWord || (words.length ? words[words.length - 1] : '');
    const cleanStamp = lastWord && lastWord !== 'START' ? cleanWordText(lastWord) : '';
    const stampMeaning = cleanStamp ? (opts.stampMeaning || getMeaningForWord(cleanStamp)) : '';
    const evoStageLbl = getEvoStageLabel(p);
    const evoNext = p.evoTo ? getPokemonById(p.evoTo) : null;
    const compactCls = opts.compact ? ' is-compact' : '';
    const hpVal = rs.hp + ((p.id % 5) * 10);
    const dexNo = 'No.' + String(p.id).padStart(3, '0');

    return (
      '<div class="pk-holo-wrap' + compactCls + '">' +
        '<div class="pk-holo-card pk-rarity-' + p.rarity + ' pk-type-' + p.type + '" data-tilt-card="1"' +
          ' style="--card-bg1:' + theme.bg1 + ';--card-bg2:' + theme.bg2 + ';--card-bg3:' + theme.bg3 + ';--card-ink:' + theme.ink + ';--card-frame:' + theme.frame + ';--art-bg:' + theme.artBg + ';--el-color:' + ec.hex + ';--pointer-x:50%;--pointer-y:50%;--rotate-x:0deg;--rotate-y:0deg;--mx:50%;--my:50%;--posx:50%;--posy:50%;--hyp:0;--o:0.45;">' +
          '<div class="pk-card-inner">' +
            '<div class="pk-tcg-head">' +
              '<span class="pk-tcg-stage">' + evoStageLbl + '</span>' +
              '<span class="pk-card-name" data-speak-ko="' + p.ko + '">' + p.ko + '</span>' +
              '<span class="pk-tcg-hp"><small>HP</small>' + hpVal + '</span>' +
              '<span class="pk-tcg-orb" style="background:' + ec.hex + ';" title="' + t.ko + '">' + t.icon + '</span>' +
            '</div>' +
            '<div class="pk-card-art-frame">' +
              '<button type="button" class="pk-card-art-box" data-cry-id="' + p.id + '" title="터치하면 포켓몬 울음소리가 나와요!">' +
                '<img class="pk-card-art" src="' + pokeHomeArtUrl(p.id) + '" alt="' + p.ko + '" ' + pokeImgFallbackAttr(p.id) + ' />' +
              '</button>' +
              '<div class="pk-tcg-caption">' + dexNo + ' · ' + t.ko + ' 타입 · ' + rs.label + '</div>' +
            '</div>' +
            '<div class="pk-tcg-skill">' +
              (cleanStamp
                ? '<button type="button" class="pk-word-stamp" data-speak-pair-en="' + cleanStamp + '" data-speak-pair-ko="' + stampMeaning + '">' +
                    '<span class="pk-skill-orb" style="background:' + ec.hex + ';">' + t.icon + '</span>' +
                    '<span class="pk-skill-word-col">' +
                      '<span class="pk-skill-word">' + cleanStamp + '</span>' +
                      (stampMeaning ? '<span class="pk-skill-mean">' + stampMeaning + '</span>' : '') +
                    '</span>' +
                    '<span class="pk-skill-dmg">' + rs.power + '</span>' +
                  '</button>'
                : '<div class="pk-word-stamp is-starter">' +
                    '<span class="pk-skill-orb" style="background:' + ec.hex + ';">⭐</span>' +
                    '<span class="pk-skill-word-col">' +
                      '<span class="pk-skill-word">기본 파트너</span>' +
                      '<span class="pk-skill-mean">함께 모험하는 첫 친구</span>' +
                    '</span>' +
                    '<span class="pk-skill-dmg">' + rs.power + '</span>' +
                  '</div>') +
            '</div>' +
            '<div class="pk-tcg-foot">' +
              '<span class="pk-card-evo">' + dexNo + ' · ' + (evoNext ? ('진화 → ' + evoNext.ko) : '✨ 최종진화') + '</span>' +
              '<span class="pk-tcg-stars">' + rs.stars + ' ' + rs.short + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="pk-card-prism"></div>' +
          '<div class="pk-card-shine"></div>' +
          '<div class="pk-card-sparkle"></div>' +
          '<div class="pk-card-glare"></div>' +
        '</div>' +
      '</div>'
    );
  }

  /* 손가락 드래그 / 마우스 3D 기울기(Tilt) + pokemon-cards-css 다층 홀로그램(Foil + Prism + Sparkle + Glare) 바인딩 */
  function bindHoloCardTilt(containerEl) {
    if (!containerEl) return;
    containerEl.querySelectorAll('[data-tilt-card="1"]').forEach((card) => {
      let activePid = null;

      const applyTilt = (clientX, clientY) => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
        const rotY = (px - 0.5) * 34;
        const rotX = (0.5 - py) * 28;
        const hyp = Math.min(1, Math.hypot(px - 0.5, py - 0.5) * 1.65);

        const pxPct = `${(px * 100).toFixed(1)}%`;
        const pyPct = `${(py * 100).toFixed(1)}%`;
        const bgX = `${(50 + (px - 0.5) * 72).toFixed(1)}%`;
        const bgY = `${(50 + (py - 0.5) * 72).toFixed(1)}%`;

        card.classList.add('is-tilting');
        card.style.setProperty('--pointer-x', pxPct);
        card.style.setProperty('--pointer-y', pyPct);
        card.style.setProperty('--rotate-x', `${rotX.toFixed(1)}deg`);
        card.style.setProperty('--rotate-y', `${rotY.toFixed(1)}deg`);
        card.style.setProperty('--mx', pxPct);
        card.style.setProperty('--my', pyPct);
        card.style.setProperty('--posx', bgX);
        card.style.setProperty('--posy', bgY);
        card.style.setProperty('--hyp', hyp.toFixed(2));
        card.style.setProperty('--o', '0.96');
        card.style.transform = `perspective(800px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) scale3d(1.045, 1.045, 1.045)`;
      };

      const resetTilt = () => {
        activePid = null;
        card.classList.remove('is-tilting');
        card.style.setProperty('--pointer-x', '50%');
        card.style.setProperty('--pointer-y', '50%');
        card.style.setProperty('--rotate-x', '0deg');
        card.style.setProperty('--rotate-y', '0deg');
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '50%');
        card.style.setProperty('--posx', '50%');
        card.style.setProperty('--posy', '50%');
        card.style.setProperty('--hyp', '0');
        card.style.setProperty('--o', '0.45');
        card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      };

      card.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button[data-speak-pair-en], button[data-speak-en], button[data-speak-ko]')) return;
        activePid = e.pointerId;
        if (card.setPointerCapture) {
          try { card.setPointerCapture(e.pointerId); } catch (_) {}
        }
        applyTilt(e.clientX, e.clientY);
      });
      card.addEventListener('pointermove', (e) => {
        if (activePid !== null && e.pointerId === activePid) {
          applyTilt(e.clientX, e.clientY);
        } else if (e.pointerType === 'mouse') {
          applyTilt(e.clientX, e.clientY);
        }
      });
      card.addEventListener('pointerup', resetTilt);
      card.addEventListener('pointercancel', resetTilt);
      card.addEventListener('pointerleave', resetTilt);
    });

    // 일러스트 터치 → 실제 포켓몬 울음소리 재생
    containerEl.querySelectorAll('[data-cry-id]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const cid = Number(el.getAttribute('data-cry-id'));
        if (cid) {
          playPokeCrySafe(cid);
          el.classList.remove('is-cry-pop');
          void el.offsetWidth;
          el.classList.add('is-cry-pop');
        }
      });
    });

    // 정복한 영단어 & 한글 뜻 스탬프 배지 터치 → 영어 발음 후 한글 뜻 재생
    containerEl.querySelectorAll('[data-speak-pair-en]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isSpeaking()) return;
        const en = el.getAttribute('data-speak-pair-en');
        const ko = el.getAttribute('data-speak-pair-ko');
        const seq = [{ text: en, lang: 'en', pauseMs: 220 }];
        if (ko) seq.push({ text: ko, lang: 'ko', pauseMs: 0 });
        speakSequence(seq);
      });
    });

    // 전역 터치 발음 바인딩
    containerEl.querySelectorAll('[data-speak-en]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isSpeaking()) return;
        speakEnglish(el.getAttribute('data-speak-en'));
      });
    });
    containerEl.querySelectorAll('[data-speak-ko]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isSpeaking()) return;
        speakKorean(el.getAttribute('data-speak-ko'));
      });
    });
  }

  /* ===================== 포켓몬 카드 도감 모달 ===================== */
  function openDexModal(opts = {}) {
    const onPartnerChanged = opts.onPartnerChanged || (() => {});
    const onClosed = opts.onClosed || (() => {});
    let root = document.getElementById('world-modal-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'world-modal-root';
      document.body.appendChild(root);
    }

    let tab = 'owned'; // 'owned' | 'all'
    let inspectId = null;

    function render() {
      const pk = WorldApp.state.getPokemonState();
      const cardsMap = pk.cards || {};
      const ownedIds = Object.keys(cardsMap).map(Number).filter((id) => DEX_MAP.has(id));
      const partnerId = pk.partnerId || 25;

      if (inspectId !== null) {
        const p = getPokemonById(inspectId);
        const rec = cardsMap[String(inspectId)] || null;
        const isPartner = partnerId === inspectId;
        const words = (rec && Array.isArray(rec.words)) ? rec.words.filter((w) => w !== 'START') : [];

        root.innerHTML =
          '<div class="w-backdrop">' +
            '<div class="w-modal pk-dex-modal" role="dialog" aria-modal="true" aria-label="포켓몬 카드 상세">' +
              '<div class="w-modal-head pk-modal-head">' +
                '<button type="button" class="pk-back-btn" id="pk-det-back">← 도감</button>' +
                '<h2 class="w-modal-title">' + p.ko + ' 카드</h2>' +
                '<button type="button" class="w-close-btn" id="pk-dex-close">✕</button>' +
              '</div>' +
              '<div class="w-modal-body pk-det-body">' +
                '<div class="pk-tilt-hint">👆 카드를 드래그하면 3D 홀로그램이 반짝여요 · 일러스트 터치→울음소리!</div>' +
                renderHoloCardHtml(inspectId, rec) +
                (words.length > 0
                  ? '<div class="pk-word-chips">' +
                      words.map((w) => {
                        const cw = cleanWordText(w);
                        const cm = getMeaningForWord(cw);
                        return '<button type="button" class="pk-word-chip" data-speak-pair-en="' + cw + '" data-speak-pair-ko="' + cm + '">' + cw + (cm ? (' · ' + cm) : '') + '</button>';
                      }).join('') +
                    '</div>'
                  : '') +
                '<div class="pk-det-actions">' +
                  '<button type="button" class="w-primary-btn is-blue" id="pk-det-cry">울음소리</button>' +
                  (rec
                    ? '<button type="button" class="w-primary-btn ' + (isPartner ? 'is-slate' : 'is-green') + '" id="pk-det-partner"' + (isPartner ? ' disabled' : '') + '>' +
                        (isPartner ? '⭐ 현재 파트너' : '⭐ 파트너로 지정하기') +
                      '</button>'
                    : '<button type="button" class="w-primary-btn is-slate" disabled>🔒 아직 미보유</button>') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';

        bindHoloCardTilt(root);
        document.getElementById('pk-det-back').addEventListener('click', () => {
          stopSpeech();
          inspectId = null;
          render();
        });
        document.getElementById('pk-dex-close').addEventListener('click', () => {
          stopSpeech();
          root.innerHTML = '';
          onClosed();
        });
        document.getElementById('pk-det-cry').addEventListener('click', () => {
          if (isSpeaking()) return;
          playPokeCrySafe(inspectId);
          speakKorean(p.ko);
        });
        const partnerBtn = document.getElementById('pk-det-partner');
        if (partnerBtn && rec && !isPartner) {
          partnerBtn.addEventListener('click', () => {
            WorldApp.state.setPokemonPartner(inspectId);
            playPokeCrySafe(inspectId);
            onPartnerChanged({ id: inspectId, name: p.ko, ko: p.ko });
            render();
          });
        }
        return;
      }

      const list = tab === 'owned'
        ? POKEDEX.filter((p) => !!cardsMap[String(p.id)])
        : POKEDEX;

      const partnerP = getPokemonById(partnerId);

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal pk-dex-modal" role="dialog" aria-modal="true" aria-label="포켓몬 카드 도감">' +
            '<div class="w-modal-head pk-modal-head">' +
              '<h2 class="w-modal-title">📖 포켓몬 도감 (' + ownedIds.length + '/' + POKEDEX.length + ')</h2>' +
              '<button type="button" class="w-close-btn" id="pk-dex-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="pk-partner-banner">' +
                '<img class="pk-partner-mini" src="' + pokeHomeArtUrl(partnerP.id) + '" alt="' + partnerP.ko + '" ' + pokeImgFallbackAttr(partnerP.id) + ' />' +
                '<div class="pk-partner-info"><b>⭐ 현재 파트너: ' + partnerP.ko + '</b><small>보유 카드를 눌러 실물 3D 홀로그램 감상 & 파트너 교체!</small></div>' +
              '</div>' +
              '<div class="pk-dex-tabs">' +
                '<button type="button" class="pk-dex-tab' + (tab === 'owned' ? ' is-active' : '') + '" data-dtab="owned">보유 카드 (' + ownedIds.length + ')</button>' +
                '<button type="button" class="pk-dex-tab' + (tab === 'all' ? ' is-active' : '') + '" data-dtab="all">전체 도감 (' + POKEDEX.length + ')</button>' +
              '</div>' +
              '<div class="pk-dex-grid">' +
                list.map((p) => {
                  const rec = cardsMap[String(p.id)];
                  const owned = !!rec;
                  const isPart = partnerId === p.id;
                  const rs = RARITY_STYLES[p.rarity] || RARITY_STYLES.C;
                  return (
                    '<button type="button" class="pk-dex-tile' + (owned ? ' is-owned' : ' is-locked') + (isPart ? ' is-partner' : '') + '" data-pid="' + p.id + '" style="' + (owned ? ('border-color:' + rs.border + ';') : '') + '">' +
                      '<span class="pk-tile-rar" style="background:' + (owned ? rs.badge : '#94A3B8') + ';color:#FFFFFF;">' + p.rarity + '</span>' +
                      (isPart ? '<span class="pk-tile-star">⭐</span>' : '') +
                      '<img class="pk-tile-img" loading="lazy" src="' + pokeHomeArtUrl(p.id) + '" alt="' + p.ko + '" ' + pokeImgFallbackAttr(p.id) + ' />' +
                      '<span class="pk-tile-name">' + (owned ? p.ko : '???') + '</span>' +
                    '</button>'
                  );
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('pk-dex-close').addEventListener('click', () => {
        stopSpeech();
        root.innerHTML = '';
        onClosed();
      });
      root.querySelectorAll('[data-dtab]').forEach((b) => {
        b.addEventListener('click', () => {
          tab = b.getAttribute('data-dtab');
          render();
        });
      });
      root.querySelectorAll('[data-pid]').forEach((b) => {
        b.addEventListener('click', () => {
          const pid = Number(b.getAttribute('data-pid'));
          if (!cardsMap[String(pid)]) return;
          inspectId = pid;
          playPokeCrySafe(pid);
          render();
        });
      });
    }

    render();
  }

  return { renderHoloCardHtml, bindHoloCardTilt, openDexModal };
}
