/* =========================================================
   js/ui/onboarding-modal.js · 멀티 가족 온보딩 (체험 시작 / 새 가족 만들기 / 6자리 배우자 합류)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function openOnboardingModal(opts) {
    opts = opts || {};
    const root = document.getElementById('modal-root');
    if (!root) return;

    const cloud = MathBank.cloud || null;
    const ctx = (cloud && cloud.getFamilyContext) ? cloud.getFamilyContext() : { configured: false, signedIn: false };
    let mode = ctx.needsOnboarding ? 'create' : 'welcome'; // 'welcome' | 'create' | 'join'
    let busy = false;
    let errMsg = '';

    let closed = false;

    function close(fromPopState) {
      if (closed) return;
      closed = true;
      root.innerHTML = '';
      if (UI.history && UI.history.unregisterModal) {
        UI.history.unregisterModal('onboarding', !!fromPopState);
      }
      if (opts.onDone) opts.onDone();
    }

    if (UI.history && UI.history.registerModal) {
      UI.history.registerModal('onboarding', close);
    }

    function render() {
      const fctx = (cloud && cloud.getFamilyContext) ? cloud.getFamilyContext() : { configured: false, signedIn: false };
      let bodyHTML = '';

      if (mode === 'welcome') {
        bodyHTML =
          '<div style="font-size:14px;color:var(--ink-700);line-height:1.6;">' +
            '구글 로그인 없이 <b>지금 바로 체험</b>하거나, 가족 공간을 만들어 엄마·아빠 폰과 <b>실시간 동기화</b>할 수 있어요.' +
          '</div>' +
          (fctx.configured
            ? '<button type="button" class="mb-btn-primary mb-btn-block" id="ob-google-login">🔐 Google 계정으로 로그인 · 동기화</button>'
            : '<div class="mb-card" style="background:var(--brand-50);border-color:var(--brand-200);font-size:13px;color:var(--brand-700);">현재 로컬 체험 모드로 설정되어 있어요. 나중에 설정에서 Firebase를 연결하면 가족 동기화를 켤 수 있습니다.</div>') +
          '<button type="button" class="mb-btn-soft mb-btn-block" id="ob-guest-start">⚡ 로그인 없이 이 기기에서 바로 시작</button>';
      } else if (mode === 'create') {
        bodyHTML =
          '<div class="mb-seg">' +
            '<button type="button" class="mb-seg-btn is-active" data-ob-mode="create">새 가족 만들기</button>' +
            '<button type="button" class="mb-seg-btn" data-ob-mode="join">배우자 6자리 합류</button>' +
          '</div>' +
          '<div class="mb-field">' +
            '<label for="ob-fam-name">가족 별칭</label>' +
            '<input class="mb-input" id="ob-fam-name" type="text" placeholder="예: 우리 가족" value="우리 가족" />' +
          '</div>' +
          '<div class="mb-field">' +
            '<label for="ob-invite-code">초대 코드 (운영자에게 받은 코드)</label>' +
            '<input class="mb-input" id="ob-invite-code" type="text" placeholder="예: MATH2026" autocomplete="off" />' +
          '</div>' +
          '<button type="button" class="mb-btn-primary mb-btn-block" id="ob-do-create"' + (busy ? ' disabled' : '') + '>' +
            (busy ? '가족 공간 만드는 중...' : '✅ 가족 공간 생성하고 시작') +
          '</button>';
      } else {
        bodyHTML =
          '<div class="mb-seg">' +
            '<button type="button" class="mb-seg-btn" data-ob-mode="create">새 가족 만들기</button>' +
            '<button type="button" class="mb-seg-btn is-active" data-ob-mode="join">배우자 6자리 합류</button>' +
          '</div>' +
          '<div style="font-size:13px;color:var(--ink-500);line-height:1.5;">' +
            '이미 만든 가족의 설정 화면에서 발급한 <b>6자리 숫자 합류 코드</b>를 입력하면 같은 아이 프로필과 학습 기록을 공유합니다.' +
          '</div>' +
          '<div class="mb-field">' +
            '<label for="ob-join-code">6자리 합류 코드</label>' +
            '<input class="mb-input tnum" id="ob-join-code" type="tel" inputmode="numeric" maxlength="6" placeholder="123456" />' +
          '</div>' +
          '<button type="button" class="mb-btn-primary mb-btn-block" id="ob-do-join"' + (busy ? ' disabled' : '') + '>' +
            (busy ? '가족 연결 중...' : '🔗 이 가족 공간에 합류') +
          '</button>';
      }

      root.innerHTML =
        '<div class="mb-modal-backdrop" id="ob-backdrop">' +
          '<div class="mb-modal-sheet" role="dialog" aria-modal="true" aria-label="가족 연결">' +
            '<div class="mb-modal-head">' +
              '<h2>👨‍👩‍👧‍👦 가족 동기화 설정</h2>' +
              '<button type="button" class="mb-icon-btn" id="ob-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="mb-modal-body">' +
              bodyHTML +
              (errMsg ? '<div style="padding:10px 12px;border-radius:10px;background:var(--err-bg);color:var(--err-ink);font-size:13px;font-weight:700;">' + esc(errMsg) + '</div>' : '') +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('ob-close').addEventListener('click', function () { close(false); });
      document.getElementById('ob-backdrop').addEventListener('click', function (e) {
        if (e.target.id === 'ob-backdrop') close(false);
      });

      root.querySelectorAll('[data-ob-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          errMsg = '';
          mode = btn.getAttribute('data-ob-mode');
          render();
        });
      });

      const guestBtn = document.getElementById('ob-guest-start');
      if (guestBtn) guestBtn.addEventListener('click', function () { close(false); });

      const loginBtn = document.getElementById('ob-google-login');
      if (loginBtn && cloud) {
        loginBtn.addEventListener('click', function () {
          errMsg = '';
          busy = true;
          render();
          cloud.signInGoogle().then(function (nextCtx) {
            busy = false;
            if (nextCtx && nextCtx.needsOnboarding) {
              mode = 'create';
              render();
            } else {
              if (UI.showToast) UI.showToast('가족 공간에 연결되었습니다.');
              close();
            }
          }).catch(function (err) {
            busy = false;
            errMsg = (err && err.message) || '구글 로그인에 실패했습니다.';
            render();
          });
        });
      }

      const createBtn = document.getElementById('ob-do-create');
      if (createBtn && cloud) {
        createBtn.addEventListener('click', function () {
          const famName = (document.getElementById('ob-fam-name').value || '').trim();
          const inviteCode = (document.getElementById('ob-invite-code').value || '').trim();
          errMsg = '';
          busy = true;
          render();
          cloud.createFamily({ familyName: famName, inviteCode: inviteCode, mergeGuest: true })
            .then(function () {
              busy = false;
              if (UI.showToast) UI.showToast('가족 공간이 생성되었습니다.');
              close();
            })
            .catch(function (err) {
              busy = false;
              errMsg = (err && err.message) || '가족 생성 실패: 초대 코드를 확인해 주세요.';
              render();
            });
        });
      }

      const joinBtn = document.getElementById('ob-do-join');
      if (joinBtn && cloud) {
        joinBtn.addEventListener('click', function () {
          const code = (document.getElementById('ob-join-code').value || '').trim();
          errMsg = '';
          busy = true;
          render();
          cloud.joinFamilyByCode(code, { mergeGuest: true })
            .then(function () {
              busy = false;
              if (UI.showToast) UI.showToast('가족 공간에 합류했습니다.');
              close();
            })
            .catch(function (err) {
              busy = false;
              errMsg = (err && err.message) || '합류 코드가 올바르지 않거나 만료되었습니다.';
              render();
            });
        });
      }
    }

    render();
  }

  UI.onboardingModal = { open: openOnboardingModal };
})(window);
