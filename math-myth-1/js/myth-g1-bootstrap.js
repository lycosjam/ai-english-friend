/* =========================================================
   math-myth-1/js/myth-g1-bootstrap.js
   1학년용 localStorage 키 분리 프록시 (math_bank_2_myth_* -> math_bank_1_myth_*)
   ========================================================= */
(function (global) {
  'use strict';
  const SRC_PREFIX = 'math_bank_2_myth_';
  const DST_PREFIX = 'math_bank_1_myth_';

  function mapKey(key) {
    if (typeof key === 'string' && key.indexOf(SRC_PREFIX) === 0) {
      return DST_PREFIX + key.slice(SRC_PREFIX.length);
    }
    return key;
  }

  try {
    const proto = global.Storage && global.Storage.prototype;
    if (proto) {
      const origGet = proto.getItem;
      const origSet = proto.setItem;
      const origRemove = proto.removeItem;

      proto.getItem = function (key) {
        return origGet.call(this, this === global.localStorage ? mapKey(key) : key);
      };
      proto.setItem = function (key, val) {
        return origSet.call(this, this === global.localStorage ? mapKey(key) : key, val);
      };
      proto.removeItem = function (key) {
        return origRemove.call(this, this === global.localStorage ? mapKey(key) : key);
      };
    }
  } catch (_) {}
})(window);
