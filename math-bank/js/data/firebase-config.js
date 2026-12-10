/* =========================================================
   js/data/firebase-config.js · Firebase 공개 웹 설정
   - Firebase 콘솔 > 프로젝트 설정 > 내 앱(웹)의 공개 설정값 입력
   - apiKey가 비어 있으면 자동으로 비로그인 로컬 체험(Guest) 모드로 안전 작동
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  MathBank.firebaseConfig = {
    sdkVersion: '11.0.2',
    inviteRequired: true,
    firebase: {
      apiKey: 'AIzaSyCiqVN3PeCqMlVjRr7495CQ6YuHsGKBG-s',
      authDomain: 'ai-work-34a6a.firebaseapp.com',
      projectId: 'ai-work-34a6a',
      storageBucket: 'ai-work-34a6a.firebasestorage.app',
      messagingSenderId: '200180064513',
      appId: '1:200180064513:web:029f9760f8ffe178a43b00',
      measurementId: 'G-TYZJH7JLQ6'
    }
  };
})(window);
