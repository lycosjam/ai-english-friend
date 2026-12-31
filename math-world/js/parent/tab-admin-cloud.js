/* =========================================================
 * js/parent/tab-admin-cloud.js · 부모 설정 모달 [관리 / 클라우드] 탭 (패턴 A)
 * - WorldApp._parentTabs.adminCloud 등록
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parentTabs = (WorldApp._parentTabs = WorldApp._parentTabs || {});

  function formatCloudTime(isoOrMs) {
    if (!isoOrMs) return '';
    try {
      const d = new Date(isoOrMs);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return '';
    }
  }

  function formatSummaryLine(sum) {
    if (!sum) return '데이터 없음';
    return '캐쉬 ' + Number(sum.cash || 0).toLocaleString('ko-KR') +
      ' · 영웅 ' + (sum.heroCount || 0) +
      ' · 장비 ' + (sum.itemCount || 0) +
      ' · 포켓몬 ' + (sum.pokemonCount || 0) +
      ' · 풀이 ' + (sum.totalSolved || 0);
  }

  function renderManageTab(ctx) {
    const escAttr = ctx.escAttr;
    const activeId = ctx.activeId;
    const profileName = ctx.profileName;
    const openAcc = ctx.openAcc;
    const snapMeta = ctx.snapMeta;
    const snapStr = ctx.snapStr;
    const cloudState = ctx.getCloudState();
    const cloudBusy = cloudState.cloudBusy;
    const cloudMetaPid = cloudState.cloudMetaPid;
    const cloudMetaState = cloudState.cloudMetaState;
    const cloudMeta = cloudState.cloudMeta;
    const cloudMetaErr = cloudState.cloudMetaErr;

    const cs = WorldApp.cloudSync;
    const auth = cs && cs.getAuthStatus ? cs.getAuthStatus() : { available: false, signedIn: false, ready: false, needsOnboarding: false, email: '', familyName: '' };
    if (auth.ready && cloudMetaPid !== activeId) {
      ctx.refreshCloudMeta(activeId, false);
    }
    const localSum = cs && cs.getLocalSummary ? cs.getLocalSummary(activeId) : null;

    let cloudBadgeHtml = '<small style="color:#64748B;">⚪ 미로그인</small>';
    if (auth.ready) {
      cloudBadgeHtml = '<small style="color:#059669;">🟢 ' + escAttr(auth.familyName || '가족 연결됨') + '</small>';
    } else if (auth.signedIn && auth.needsOnboarding) {
      cloudBadgeHtml = '<small style="color:#D97706;">🟡 가족 미연결</small>';
    }

    let cloudInnerHtml = '';
    if (!auth.signedIn) {
      cloudInnerHtml =
        '<div class="ps-cloud-box">' +
        '<div class="ps-cloud-meta"><strong>상태:</strong> 구글 계정에 로그인되어 있지 않아요.</div>' +
        '<div class="ps-cloud-meta">부모 폰·아이 기기 모두 같은 가족 계정으로 로그인하면, 원할 때 버튼으로 캐쉬·아이템·진행상황을 주고받을 수 있어요.</div>' +
        '</div>' +
        '<button type="button" class="w-primary-btn is-blue ps-btn-fix" id="btn-cloud-google-login" style="width:100%;"' + (cloudBusy ? ' disabled' : '') + '>🔐 구글 로그인</button>';
    } else if (auth.needsOnboarding || !auth.ready) {
      cloudInnerHtml =
        '<div class="ps-cloud-box">' +
        '<div class="ps-cloud-meta"><strong>계정:</strong> ' + escAttr(auth.email || auth.displayName || '구글 계정') + '</div>' +
        '<div class="ps-cloud-meta">구글 로그인은 되었지만 아직 <strong>가족 공간</strong>에 연결되지 않았어요. 문제은행(math-bank)에서 가족을 만들거나 6자리 합류 코드를 입력해 주세요.</div>' +
        '</div>' +
        '<a class="w-primary-btn is-blue ps-btn-fix" href="../math-bank/" target="_blank" rel="noopener" style="width:100%;text-align:center;text-decoration:none;display:block;box-sizing:border-box;">📚 문제은행에서 가족 연결하기</a>';
    } else {
      let cloudLineHtml = '<span style="color:#64748B;">확인 전</span>';
      if (cloudMetaState === 'loading') {
        cloudLineHtml = '<span style="color:#2563EB;">클라우드 저장본 조회 중...</span>';
      } else if (cloudMetaState === 'error') {
        cloudLineHtml = '<span style="color:#DC2626;">조회 실패: ' + escAttr(cloudMetaErr || '오류') + '</span>';
      } else if (cloudMetaState === 'loaded') {
        if (cloudMeta && cloudMeta.exists) {
          const tStr = formatCloudTime(cloudMeta.updatedAt || cloudMeta.updatedAtMs);
          const devStr = cloudMeta.deviceHint ? (' · ' + escAttr(cloudMeta.deviceHint)) : '';
          cloudLineHtml =
            (tStr ? '<span>' + escAttr(tStr) + devStr + '</span><br/>' : '') +
            escAttr(formatSummaryLine(cloudMeta.summary));
        } else {
          cloudLineHtml = '<span style="color:#64748B;">아직 저장된 클라우드 데이터가 없어요.</span>';
        }
      }
      const canDownload = Boolean(!cloudBusy && cloudMetaState === 'loaded' && cloudMeta && cloudMeta.exists);
      const prevBk = cloudMeta && cloudMeta.prevBackup && cloudMeta.prevBackup.exists ? cloudMeta.prevBackup : null;
      let prevBkHtml = '';
      if (prevBk) {
        const pTime = formatCloudTime(prevBk.updatedAt || prevBk.updatedAtMs);
        const pCash = Number((prevBk.summary && prevBk.summary.cash) || 0).toLocaleString('ko-KR');
        const pSolved = Number((prevBk.summary && prevBk.summary.totalSolved) || 0);
        prevBkHtml =
          '<button type="button" class="w-primary-btn is-slate ps-btn-fix" id="btn-cloud-restore-prev" style="width:100%;"' + (cloudBusy ? ' disabled' : '') + '>' +
          '↩️ 직전 클라우드 백업 복구 (' + (pTime ? escAttr(pTime) + ' · ' : '') + '캐쉬 ' + pCash + ' · 풀이 ' + pSolved + ')' +
          '</button>';
      }
      cloudInnerHtml =
        '<div class="ps-cloud-box">' +
        '<div class="ps-cloud-row">' +
        '<span class="ps-cloud-meta"><strong>🟢 ' + escAttr(auth.familyName || '우리 가족') + '</strong>' + (auth.email ? ' (' + escAttr(auth.email) + ')' : '') + '</span>' +
        '<button type="button" class="ps-cloud-mini-btn" id="btn-cloud-refresh"' + (cloudBusy ? ' disabled' : '') + '>🔄 새로고침</button>' +
        '</div>' +
        '<div class="ps-cloud-meta"><strong>📱 현재 기기 (' + escAttr(profileName) + '):</strong><br/>' + escAttr(formatSummaryLine(localSum)) + '</div>' +
        '<div class="ps-cloud-meta"><strong>☁️ 클라우드 (' + escAttr(profileName) + '):</strong><br/>' + cloudLineHtml + '</div>' +
        '</div>' +
        '<div class="ps-row-2">' +
        '<button type="button" class="w-primary-btn is-blue ps-btn-fix" id="btn-cloud-upload"' + (cloudBusy ? ' disabled' : '') + '>⬆️ 지금 클라우드로 올리기</button>' +
        '<button type="button" class="w-primary-btn is-green ps-btn-fix" id="btn-cloud-download"' + (canDownload ? '' : ' disabled') + '>⬇️ 클라우드에서 가져오기</button>' +
        '</div>' +
        prevBkHtml +
        '<div class="mini-hint">수동 동기화 전용 · 올리기 전 최신본 재확인 &amp; 직전 클라우드 1세대 자동 백업</div>';
    }

    const profileAccHtml = (parentTabs.audioProfile && parentTabs.audioProfile.renderProfileAccordion)
      ? parentTabs.audioProfile.renderProfileAccordion(ctx)
      : '';

    const xSt = (WorldApp.state && WorldApp.state.getChristmasGiftStatus)
      ? WorldApp.state.getChristmasGiftStatus(activeId)
      : { mode: 'auto', eventActive: false, claimedToday: false, totalClaims: 0 };
    const modeLabel = xSt.mode === 'on'
      ? '🎄 강제 ON'
      : (xSt.mode === 'off' ? '⚪ 꺼짐' : (xSt.eventActive ? '🎄 자동 활성' : '⚪ 기간 외'));
    const modeColor = xSt.eventActive ? '#DC2626' : '#64748B';
    const claimText = xSt.claimedToday
      ? ('✅ 오늘 수령 완료' + (xSt.totalClaims > 0 ? ' (누적 ' + xSt.totalClaims + '회)' : ''))
      : '🎁 미수령 (산타 터치 가능)';
    const claimColor = xSt.claimedToday ? '#15803D' : '#B45309';

    const townAccHtml = (WorldApp.townParentSection && WorldApp.townParentSection.render)
      ? WorldApp.townParentSection.render(ctx)
      : '';

    return (
      townAccHtml +
      '<details class="ps-acc" data-acc="cloud"' + (openAcc.cloud ? ' open' : '') + '>' +
      '<summary><span>☁️ 클라우드 수동 동기화</span>' + cloudBadgeHtml + '</summary>' +
      '<div class="ps-acc-body">' +
      cloudInnerHtml +
      '</div>' +
      '</details>' +

      profileAccHtml +

      '<details class="ps-acc" data-acc="christmas"' + (openAcc.christmas ? ' open' : '') + '>' +
      '<summary><span>🎄 크리스마스 이벤트 &amp; 산타</span><small style="color:' + modeColor + ';">' + modeLabel + '</small></summary>' +
      '<div class="ps-acc-body">' +
      '<div class="ps-row-3">' +
      '<button type="button" class="ps-seg-btn' + (xSt.mode === 'auto' ? ' is-active' : '') + '" data-xmas-mode="auto">자동<br/>(12/25까지)</button>' +
      '<button type="button" class="ps-seg-btn' + (xSt.mode === 'on' ? ' is-active' : '') + '" data-xmas-mode="on">강제 켜기<br/>(ON)</button>' +
      '<button type="button" class="ps-seg-btn' + (xSt.mode === 'off' ? ' is-active is-off' : '') + '" data-xmas-mode="off">끄기<br/>(OFF)</button>' +
      '</div>' +
      '<div class="ps-xmas-status">' +
      '<span>👦 ' + escAttr(profileName) + ' 오늘 상태</span>' +
      '<span style="color:' + claimColor + ';">' + claimText + '</span>' +
      '</div>' +
      '<button type="button" class="w-primary-btn ps-btn-fix" id="btn-christmas-summon" style="width:100%;background:linear-gradient(135deg,#EF4444,#DC2626);">🎅 산타 선물상자 바로 소환</button>' +
      '<button type="button" class="w-primary-btn is-slate ps-btn-fix" id="btn-christmas-reset-today" style="width:100%;">🎁 오늘 선물 수령 초기화</button>' +
      '<div class="mini-hint">자동 모드는 2026-12-25까지 활성화되며 12/26부터 기존 메인섬으로 자동 복원됩니다.</div>' +
      '</div>' +
      '</details>' +

      '<details class="ps-acc" data-acc="equip"' + (openAcc.equip ? ' open' : '') + '>' +
      '<summary><span>🧰 장비 관리</span><small style="color:#64748B;">' + escAttr(profileName) + '</small></summary>' +
      '<div class="ps-acc-body">' +
      '<div class="ps-row-2">' +
      '<button type="button" class="w-primary-btn ps-btn-fix" id="btn-unlock-all">✨ 모든 장비 개방</button>' +
      '<button type="button" class="w-primary-btn is-danger ps-btn-fix" id="btn-reset-equip">🔄 장비 초기화</button>' +
      '</div>' +
      '</div>' +
      '</details>' +

      '<details class="ps-acc" data-acc="backup"' + (openAcc.backup ? ' open' : '') + '>' +
      '<summary><span>💾 백업 · 복원 · 맞바꾸기</span><small style="color:#64748B;">전체</small></summary>' +
      '<div class="ps-acc-body">' +
      '<div class="ps-row-2">' +
      '<button type="button" class="w-primary-btn is-green ps-btn-fix" id="btn-save-stage-snap">💾 현재 저장</button>' +
      '<button type="button" class="w-primary-btn is-slate ps-btn-fix" id="btn-restore-snap"' + (snapMeta ? '' : ' disabled') + '>📂 불러오기</button>' +
      '</div>' +
      '<button type="button" class="w-primary-btn ps-btn-fix" id="btn-swap-p1-p2" style="width:100%;background:#7C3AED;">🔄 p1 ↔ p2 기기 데이터 맞바꾸기</button>' +
      '<div class="mini-hint">' + snapStr + '</div>' +
      '</div>' +
      '</details>'
    );
  }

  function bindManageTab(ctx) {
    const root = ctx.root;
    const activeId = ctx.activeId;
    const profileName = ctx.profileName;
    const profiles = ctx.profiles;

    if (WorldApp.townParentSection && WorldApp.townParentSection.bind) {
      WorldApp.townParentSection.bind(ctx);
    }

    const cloudLoginBtn = document.getElementById('btn-cloud-google-login');
    if (cloudLoginBtn) {
      cloudLoginBtn.addEventListener('click', function () {
        const cs = WorldApp.cloudSync;
        if (!cs || ctx.getCloudState().cloudBusy) return;
        ctx.setCloudState({ cloudBusy: true });
        ctx.setStatusNotice('🔐 구글 로그인 창을 여는 중...');
        ctx.render();
        cs.signInGoogle()
          .then(function (st) {
            ctx.setCloudState({ cloudBusy: false });
            if (st && st.ready) {
              ctx.setStatusNotice('🟢 ' + (st.familyName || '우리 가족') + '에 로그인했어요!');
              if (WorldApp.bankBridge && typeof WorldApp.bankBridge.syncFromCloud === 'function') {
                WorldApp.bankBridge.syncFromCloud(true).catch(function () {});
              }
              ctx.refreshCloudMeta(WorldApp.state.getActiveProfileId(), true);
            } else if (st && st.signedIn) {
              ctx.setStatusNotice('🟡 로그인 완료! 문제은행에서 가족 공간을 먼저 연결해 주세요.');
            } else {
              ctx.setStatusNotice('⚪ 로그인이 취소되었어요.');
            }
            if (ctx.isModalOpen()) ctx.render();
          })
          .catch(function (err) {
            ctx.setCloudState({ cloudBusy: false });
            ctx.setStatusNotice('⚠️ 로그인 실패: ' + ((err && err.message) ? err.message : '오류가 발생했어요.'));
            if (ctx.isModalOpen()) ctx.render();
          });
      });
    }
    const cloudRefreshBtn = document.getElementById('btn-cloud-refresh');
    if (cloudRefreshBtn) {
      cloudRefreshBtn.addEventListener('click', function () {
        if (ctx.getCloudState().cloudBusy) return;
        ctx.setStatusNotice('');
        ctx.refreshCloudMeta(activeId, true);
        ctx.render();
      });
    }
    const cloudUploadBtn = document.getElementById('btn-cloud-upload');
    if (cloudUploadBtn) {
      cloudUploadBtn.addEventListener('click', function () {
        const cs = WorldApp.cloudSync;
        if (!cs || ctx.getCloudState().cloudBusy) return;

        ctx.setCloudState({ cloudBusy: true });
        ctx.setStatusNotice('🔍 클라우드 최신 상태를 확인하는 중...');
        ctx.render();

        cs.inspectUploadRisk(activeId)
          .then(function (risk) {
            if (!ctx.isModalOpen()) { ctx.setCloudState({ cloudBusy: false }); return null; }
            ctx.setCloudState({
              cloudMetaPid: activeId,
              cloudMetaState: 'loaded',
              cloudMeta: risk.liveCloudMeta
            });

            const localNow = risk.localSummary;
            const liveCloud = risk.liveCloudMeta;

            if (risk.hasRisk) {
              const warnLines = [
                '⚠️ 주의! 클라우드 데이터가 더 최신이거나 진행도가 높습니다!',
                '',
                risk.reasons.map(function (r) { return '• ' + r; }).join('\n'),
                '',
                '📱 현재 기기: ' + formatSummaryLine(localNow),
                '☁️ 최신 클라우드: ' + formatSummaryLine(liveCloud && liveCloud.summary),
                '',
                '그래도 현재 기기 데이터로 클라우드를 덮어쓸까요?'
              ];
              if (!global.confirm(warnLines.join('\n'))) {
                ctx.setCloudState({ cloudBusy: false });
                ctx.setStatusNotice('🛡️ 업로드를 취소했어요. (클라우드 최신본 보호됨)');
                ctx.render();
                return null;
              }
              const secondCheck = [
                '🛑 한 번 더 확인합니다!',
                '',
                '정말로 [' + profileName + ']의 최신/상위 클라우드 데이터를 현재 기기 데이터로 덮어쓸까요?',
                '(덮어쓰기 직전 기존 클라우드 데이터는 직전 백업으로 자동 보관됩니다.)'
              ];
              if (!global.confirm(secondCheck.join('\n'))) {
                ctx.setCloudState({ cloudBusy: false });
                ctx.setStatusNotice('🛡️ 업로드를 취소했어요. (클라우드 최신본 보호됨)');
                ctx.render();
                return null;
              }
            } else {
              const msgLines = [
                '[' + profileName + '] 프로필의 현재 기기 데이터를 클라우드에 올릴까요?',
                '',
                '📱 현재 기기: ' + formatSummaryLine(localNow)
              ];
              if (liveCloud && liveCloud.exists) {
                msgLines.push('☁️ 기존 클라우드: ' + formatSummaryLine(liveCloud.summary));
                msgLines.push('', '기존 클라우드 저장본은 직전 백업으로 보관 후 덮어씁니다.');
              }
              if (!global.confirm(msgLines.join('\n'))) {
                ctx.setCloudState({ cloudBusy: false });
                ctx.setStatusNotice('');
                ctx.render();
                return null;
              }
            }

            ctx.setStatusNotice('⬆️ 클라우드로 올리는 중...');
            ctx.render();
            return cs.uploadProfile(activeId);
          })
          .then(function (res) {
            if (!res) return;
            const curMeta = ctx.getCloudState().cloudMeta;
            ctx.setCloudState({
              cloudBusy: false,
              cloudMetaPid: activeId,
              cloudMetaState: 'loaded',
              cloudMeta: {
                exists: true,
                profileId: activeId,
                profileName: profileName,
                updatedAt: res.updatedAt,
                updatedAtMs: res.updatedAtMs,
                deviceHint: res.deviceHint,
                summary: res.summary,
                prevBackup: res.prevBackup || (curMeta && curMeta.prevBackup) || { exists: false }
              }
            });
            if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
            ctx.setStatusNotice('⬆️ [' + profileName + '] 데이터를 클라우드에 올렸어요!');
            if (ctx.isModalOpen()) ctx.render();
          })
          .catch(function (err) {
            ctx.setCloudState({ cloudBusy: false });
            ctx.setStatusNotice('⚠️ 업로드 실패: ' + ((err && err.message) ? err.message : '오류가 발생했어요.'));
            if (ctx.isModalOpen()) ctx.render();
          });
      });
    }
    const cloudDownloadBtn = document.getElementById('btn-cloud-download');
    if (cloudDownloadBtn) {
      cloudDownloadBtn.addEventListener('click', function () {
        const cs = WorldApp.cloudSync;
        if (!cs || ctx.getCloudState().cloudBusy) return;
        const cloudMeta = ctx.getCloudState().cloudMeta;
        const localNow = cs.getLocalSummary(activeId);
        const msgLines = [
          '클라우드에 저장된 [' + profileName + '] 데이터를 이 기기로 가져올까요?',
          '',
          '☁️ 클라우드: ' + (cloudMeta && cloudMeta.summary ? formatSummaryLine(cloudMeta.summary) : '저장본 있음'),
          '📱 현재 기기: ' + formatSummaryLine(localNow),
          '',
          '현재 기기 데이터는 로컬 백업 후 클라우드 데이터로 교체됩니다.'
        ];
        if (!global.confirm(msgLines.join('\n'))) return;

        ctx.setCloudState({ cloudBusy: true });
        ctx.setStatusNotice('⬇️ 클라우드에서 가져오는 중...');
        ctx.render();
        ctx.onBeforeProfileSwitch();
        cs.downloadProfile(activeId)
          .then(function (res) {
            const curMeta = ctx.getCloudState().cloudMeta;
            const prevBkKeep = curMeta && curMeta.prevBackup ? curMeta.prevBackup : { exists: false };
            ctx.setCloudState({
              cloudBusy: false,
              cloudMetaPid: activeId,
              cloudMetaState: 'loaded',
              cloudMeta: {
                exists: true,
                profileId: activeId,
                profileName: profileName,
                updatedAt: res.updatedAt,
                updatedAtMs: res.updatedAtMs,
                deviceHint: res.deviceHint,
                summary: res.summary,
                prevBackup: prevBkKeep
              }
            });
            if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
            ctx.setStatusNotice('⬇️ 클라우드에서 [' + profileName + '] 데이터를 가져왔어요!');
            ctx.onSnapshotRestored();
            ctx.onPlaygroundDataChanged();
            if (ctx.isModalOpen()) ctx.render();
          })
          .catch(function (err) {
            ctx.setCloudState({ cloudBusy: false });
            ctx.setStatusNotice('⚠️ 가져오기 실패: ' + ((err && err.message) ? err.message : '오류가 발생했어요.'));
            if (ctx.isModalOpen()) ctx.render();
          });
      });
    }
    const cloudRestorePrevBtn = document.getElementById('btn-cloud-restore-prev');
    if (cloudRestorePrevBtn) {
      cloudRestorePrevBtn.addEventListener('click', function () {
        const cs = WorldApp.cloudSync;
        if (!cs || ctx.getCloudState().cloudBusy) return;
        const cloudMeta = ctx.getCloudState().cloudMeta;
        const prevBk = cloudMeta && cloudMeta.prevBackup && cloudMeta.prevBackup.exists ? cloudMeta.prevBackup : null;
        if (!prevBk) return;
        const pTime = formatCloudTime(prevBk.updatedAt || prevBk.updatedAtMs);
        const msgLines = [
          '[' + profileName + ']의 클라우드 저장본을 직전 백업으로 되돌릴까요?',
          '',
          '↩️ 복구할 직전 백업' + (pTime ? ' (' + pTime + ')' : '') + ': ' + formatSummaryLine(prevBk.summary),
          '☁️ 현재 클라우드: ' + formatSummaryLine(cloudMeta && cloudMeta.summary),
          '',
          '복구 후 필요하면 [⬇️ 클라우드에서 가져오기]를 눌러 이 기기에도 반영할 수 있어요.'
        ];
        if (!global.confirm(msgLines.join('\n'))) return;

        ctx.setCloudState({ cloudBusy: true });
        ctx.setStatusNotice('↩️ 직전 클라우드 백업을 복구하는 중...');
        ctx.render();
        cs.restorePrevBackup(activeId)
          .then(function (restored) {
            ctx.setCloudState({
              cloudBusy: false,
              cloudMetaPid: activeId,
              cloudMetaState: 'loaded',
              cloudMeta: restored
            });
            if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
            ctx.setStatusNotice('↩️ 직전 클라우드 백업으로 되돌렸어요! 필요시 [가져오기]를 눌러주세요.');
            if (ctx.isModalOpen()) ctx.render();
          })
          .catch(function (err) {
            ctx.setCloudState({ cloudBusy: false });
            ctx.setStatusNotice('⚠️ 백업 복구 실패: ' + ((err && err.message) ? err.message : '오류가 발생했어요.'));
            if (ctx.isModalOpen()) ctx.render();
          });
      });
    }

    if (parentTabs.audioProfile && parentTabs.audioProfile.bindProfileAccordion) {
      parentTabs.audioProfile.bindProfileAccordion(ctx);
    }

    // 크리스마스 이벤트 모드 · 산타 선물상자 소환 · 오늘 수령 초기화
    root.querySelectorAll('[data-xmas-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextMode = btn.getAttribute('data-xmas-mode') || 'auto';
        const applied = WorldApp.state.setChristmasMode ? WorldApp.state.setChristmasMode(nextMode) : nextMode;
        const activeNow = WorldApp.state.isChristmasEventActive ? WorldApp.state.isChristmasEventActive() : false;
        if (applied === 'on') {
          ctx.setStatusNotice('🎄 크리스마스 이벤트를 강제 켜기(ON)로 전환했어요!');
        } else if (applied === 'off') {
          ctx.setStatusNotice('⚪ 크리스마스 이벤트를 끄기(OFF)로 전환했어요.');
        } else {
          ctx.setStatusNotice(activeNow
            ? '🎄 크리스마스 자동 모드 (2026-12-25까지 활성 중!)'
            : '⚪ 크리스마스 자동 모드 (기간 외 · 기본 메인섬)');
        }
        ctx.onChristmasModeChanged(applied, activeNow);
        ctx.render();
      });
    });

    const xmasSummonBtn = document.getElementById('btn-christmas-summon');
    if (xmasSummonBtn) {
      xmasSummonBtn.addEventListener('click', function () {
        ctx.closeForSummon();
      });
    }

    const xmasResetBtn = document.getElementById('btn-christmas-reset-today');
    if (xmasResetBtn) {
      xmasResetBtn.addEventListener('click', function () {
        if (WorldApp.state.resetChristmasGiftToday) {
          WorldApp.state.resetChristmasGiftToday(activeId);
        }
        ctx.setStatusNotice('🎁 ' + profileName + '의 오늘 산타 선물 수령 상태를 초기화했어요!');
        ctx.onChristmasResetToday(activeId);
        ctx.render();
      });
    }

    const unlockAllBtn = document.getElementById('btn-unlock-all');
    if (unlockAllBtn) {
      unlockAllBtn.addEventListener('click', function () {
        if (!global.confirm(profileName + ' 프로필의 모든 영웅·장비를 개방할까요?')) return;
        WorldApp.state.unlockAllEquipment();
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
        ctx.setStatusNotice('✨ 모든 영웅과 장비를 개방했어요!');
        ctx.onSettingsChanged();
        ctx.render();
      });
    }
    const resetEquipBtn = document.getElementById('btn-reset-equip');
    if (resetEquipBtn) {
      resetEquipBtn.addEventListener('click', function () {
        if (!global.confirm(profileName + ' 프로필의 보유 캐쉬와 장비를 초기화할까요?')) return;
        WorldApp.state.resetEquipmentOnly();
        ctx.setStatusNotice('🔄 장비를 초기 상태로 되돌렸어요!');
        ctx.onEquipmentReset();
        ctx.render();
      });
    }
    const saveSnapBtn = document.getElementById('btn-save-stage-snap');
    if (saveSnapBtn) {
      saveSnapBtn.addEventListener('click', function () {
        WorldApp.state.saveSnapshot();
        ctx.setStatusNotice('💾 전체 프로필 백업 저장 완료!');
        ctx.onSettingsChanged();
        ctx.render();
      });
    }
    const restoreSnapBtn = document.getElementById('btn-restore-snap');
    if (restoreSnapBtn) {
      restoreSnapBtn.addEventListener('click', function () {
        if (!global.confirm('마지막 저장 백업으로 복원할까요?')) return;
        if (WorldApp.state.restoreSnapshot()) {
          ctx.setStatusNotice('📂 저장된 백업으로 복원했어요!');
          ctx.onSnapshotRestored();
          ctx.render();
        }
      });
    }
    const swapBtn = document.getElementById('btn-swap-p1-p2');
    if (swapBtn) {
      swapBtn.addEventListener('click', function () {
        const p1Meta = profiles.find(function (p) { return p.id === 'p1'; }) || { name: '아이 1' };
        const p2Meta = profiles.find(function (p) { return p.id === 'p2'; }) || { name: '아이 2' };
        if (!global.confirm('[' + p1Meta.name + ']와 [' + p2Meta.name + ']의 기기 데이터를 서로 맞바꿀까요? (실행 전 자동 백업됨)')) return;
        ctx.onBeforeProfileSwitch();
        const res = WorldApp.state.swapProfilesData();
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
        ctx.setStatusNotice('🔄 데이터 맞바꾸기 완료! (' + res.activeName + ')');
        ctx.onSnapshotRestored();
        ctx.render();
      });
    }
  }

  parentTabs.adminCloud = {
    formatCloudTime: formatCloudTime,
    formatSummaryLine: formatSummaryLine,
    renderManageTab: renderManageTab,
    bindManageTab: bindManageTab
  };
})(window);
