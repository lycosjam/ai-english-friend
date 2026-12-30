/* =========================================================
 * js/world/playground/map-slots.js · 영웅 & 포켓몬 공용 슬롯 예약·해제 관리자
 * - 설치 기구 슬롯(claimItemSlot / releaseItemSlot) 및 포켓몬 집 휴식 슬롯 관리
 * ========================================================= */

export function createPlaygroundSlotManager({ placedMap, pokemonHouse, houseActiveActors }) {
  function claimItemSlot(uid, actorId) {
    const rt = placedMap.get(uid);
    if (!rt || !rt.meta || !rt.built.group.visible) return null;

    const slots = rt.meta.slots || [];
    if (!slots.length) return null;

    // 이미 예약 중인 actor면 기존 슬롯 반환
    if (rt.activeActors.has(actorId)) {
      const prev = rt.activeActors.get(actorId);
      const slot = slots[prev.slotIndex] || slots[0];
      return Object.assign({}, slot, {
        uid: rt.uid,
        itemId: rt.itemId,
        itemDef: rt.itemDef,
        meta: rt.meta,
        animParts: rt.built.animParts
      });
    }

    const usedSlotIndices = new Set();
    rt.activeActors.forEach((info) => usedSlotIndices.add(info.slotIndex));

    let chosenIdx = -1;
    for (let i = 0; i < slots.length; i++) {
      if (!usedSlotIndices.has(i)) {
        chosenIdx = i;
        break;
      }
    }
    if (chosenIdx < 0) return null;

    const chosen = slots[chosenIdx];
    rt.activeActors.set(actorId, {
      slotIndex: chosenIdx,
      seatIndex: typeof chosen.seatIndex === 'number' ? chosen.seatIndex : chosenIdx,
      startedAt: performance.now()
    });

    return Object.assign({}, chosen, {
      uid: rt.uid,
      itemId: rt.itemId,
      itemDef: rt.itemDef,
      meta: rt.meta,
      animParts: rt.built.animParts
    });
  }

  function releaseItemSlot(uid, actorId) {
    const rt = placedMap.get(uid);
    if (!rt) return false;
    return rt.activeActors.delete(actorId);
  }

  function claimHouseRestSlot(actorId) {
    if (actorId === 'hero') {
      return Object.assign({}, pokemonHouse.meta.heroRestSlot, {
        doorPos: pokemonHouse.meta.doorPos,
        houseWx: pokemonHouse.meta.wx,
        houseWz: pokemonHouse.meta.wz
      });
    }
    const slots = pokemonHouse.meta.restSlots;
    if (houseActiveActors.has(actorId)) {
      const idx = houseActiveActors.get(actorId);
      const sl = slots[idx] || slots[0];
      return Object.assign({}, sl, {
        doorPos: pokemonHouse.meta.doorPos,
        houseWx: pokemonHouse.meta.wx,
        houseWz: pokemonHouse.meta.wz
      });
    }
    const used = new Set(houseActiveActors.values());
    for (let i = 0; i < slots.length; i++) {
      if (!used.has(i)) {
        houseActiveActors.set(actorId, i);
        return Object.assign({}, slots[i], {
          doorPos: pokemonHouse.meta.doorPos,
          houseWx: pokemonHouse.meta.wx,
          houseWz: pokemonHouse.meta.wz
        });
      }
    }
    return null;
  }

  function releaseHouseRestSlot(actorId) {
    return houseActiveActors.delete(actorId);
  }

  function releaseActorFromAll(actorId) {
    houseActiveActors.delete(actorId);
    placedMap.forEach((rt) => {
      rt.activeActors.delete(actorId);
    });
  }

  function getAvailablePlayTargets(excludeUid = null) {
    const list = [];
    placedMap.forEach((rt) => {
      if (excludeUid && rt.uid === excludeUid) return;
      if (!rt.built.group.visible) return;
      const totalSlots = (rt.meta && rt.meta.slots && rt.meta.slots.length) || 0;
      if (totalSlots > 0 && rt.activeActors.size < totalSlots) {
        list.push(rt);
      }
    });
    return list;
  }

  return {
    claimItemSlot,
    releaseItemSlot,
    claimHouseRestSlot,
    releaseHouseRestSlot,
    releaseActorFromAll,
    getAvailablePlayTargets
  };
}
