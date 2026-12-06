/* =========================================================
   js/isolate.js · 기존 올림푸스 수학게임(math-myth-2)과 상태 완전 격리
   - myth-3d.js가 내부적으로 읽고 쓰는 'olympus_3d_unequip_v1' 키만
     math-world 전용 키('mathworld_v2_unequip_runtime')로 투명 리다이렉트
   - 기존 올림푸스 게임의 아이템/착용/벗기기 상태는 절대 읽거나 덮어쓰지 않음
   - 반면 speech.js의 구글 라이브 TTS API 키는 정상 공유 유지
   ========================================================= */
(function (global) {
  'use strict';
  const LEGACY_UNEQUIP_KEY = 'olympus_3d_unequip_v1';
  const WORLD_UNEQUIP_KEY = 'mathworld_v2_unequip_runtime';

  try {
    const proto = global.Storage && global.Storage.prototype;
    if (proto && !proto._mathWorldIsolated) {
      const origGet = proto.getItem;
      const origSet = proto.setItem;
      const origRem = proto.removeItem;

      proto.getItem = function (key) {
        if (this === global.localStorage && key === LEGACY_UNEQUIP_KEY) {
          return origGet.call(this, WORLD_UNEQUIP_KEY);
        }
        return origGet.call(this, key);
      };
      proto.setItem = function (key, val) {
        if (this === global.localStorage && key === LEGACY_UNEQUIP_KEY) {
          return origSet.call(this, WORLD_UNEQUIP_KEY, val);
        }
        return origSet.call(this, key, val);
      };
      proto.removeItem = function (key) {
        if (this === global.localStorage && key === LEGACY_UNEQUIP_KEY) {
          return origRem.call(this, WORLD_UNEQUIP_KEY);
        }
        return origRem.call(this, key);
      };
      proto._mathWorldIsolated = true;
    }
  } catch (e) {
    console.warn('Storage isolation fallback:', e);
  }
})(window);
