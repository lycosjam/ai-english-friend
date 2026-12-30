/* =========================================================
   js/world/pets/pokemon-3d-animate.js · 3D 포켓몬 실시간 모션 엔진
   - 이동 · 대기 호흡 · 돌봄(쓰다듬기/목욕/거품/헹구기/털기/먹기/기쁨) · 젤리 스쿼시
   - 팔·다리·귀·꼬리·날개·불꽃·소품(물수리검/불꽃 축구공/가스 오라) 프레임 애니메이션
   ========================================================= */

export function animatePokemon3D(entry, dt, t, isMoving, careMood = null) {
  if (!entry || !entry.group) return;
  const parts = entry.animParts || {};
  const body = parts.body || entry.group;
  const time = Number.isFinite(t) ? t : 0;
  const delta = Math.min(0.1, Math.max(0, Number(dt) || 0.016));
  const moving = !!isMoving;

  const moodMode = (careMood && typeof careMood === 'object')
    ? String(careMood.mode || 'idle')
    : (typeof careMood === 'string' ? careMood : 'idle');
  const moodProgress = (careMood && typeof careMood === 'object' && Number.isFinite(Number(careMood.progress)))
    ? Math.max(0, Math.min(1, Number(careMood.progress)))
    : 0;
  const isPetting = moodMode === 'petting';
  const isBathing = moodMode === 'bathing';
  const isSoapy = moodMode === 'soapy';
  const isRinsing = moodMode === 'rinsing';
  const isShakeOff = moodMode === 'shakeOff';
  const isEating = moodMode === 'eating';
  const isHappy = moodMode === 'happy';
  const isBathAny = isBathing || isSoapy || isRinsing || isShakeOff;
  const isExcited = isPetting || isEating || isHappy || isBathAny;

  if (entry.animStyle === 'jelly') {
    // 메타몽 전용 말랑 젤리 X/Y/Z 스쿼시 & 출렁임
    let speed = moving ? 8.5 : 3.2;
    let amp = moving ? 0.16 : 0.075;
    if (isShakeOff) {
      speed = 28.0;
      amp = 0.21 * Math.max(0.25, moodProgress);
    } else if (isRinsing) {
      speed = 20.0;
      amp = 0.14;
    } else if (isBathing) {
      speed = 16.5;
      amp = 0.14 + moodProgress * 0.07;
    } else if (isSoapy) {
      speed = 5.4;
      amp = 0.11;
    } else if (isPetting) {
      speed = 4.6;
      amp = 0.115 + moodProgress * 0.035;
    } else if (isEating) {
      speed = 14.5;
      amp = 0.18;
    } else if (isHappy) {
      speed = 11.5;
      amp = 0.17;
    }
    const wave = Math.sin(time * speed);
    const wave2 = Math.cos(time * speed * 0.7);
    const sy = (isRinsing ? 0.88 : 1) + wave * amp;
    const sx = (isRinsing ? 1.10 : 1) - wave * amp * 0.65 + wave2 * (amp * 0.25);
    const sz = (isRinsing ? 1.10 : 1) - wave * amp * 0.65 - wave2 * (amp * 0.25);
    body.scale.set(sx, sy, sz);
    body.position.y = (moving || isHappy || isEating) ? Math.abs(Math.sin(time * speed * 0.5)) * 0.11 : (isBathing ? Math.abs(wave) * 0.05 : 0);
    body.rotation.z = isShakeOff
      ? Math.sin(time * 48.0) * 0.30 * Math.max(0.2, moodProgress)
      : (isBathing
        ? Math.sin(time * 24.0) * 0.15
        : (isRinsing
          ? Math.sin(time * 32.0) * 0.08
          : (isSoapy
            ? Math.sin(time * 4.2) * 0.09
            : (isPetting
              ? Math.sin(time * 4.8) * 0.11
              : (isHappy ? Math.sin(time * 12.0) * 0.15 : (moving ? Math.sin(time * speed * 0.5) * 0.09 : Math.sin(time * 2.0) * 0.03))))));
    body.rotation.x = isEating ? Math.sin(time * 16.0) * 0.12 : (isRinsing ? 0.14 : (isPetting ? -0.06 : 0));
  } else {
    // 일반 포켓몬: 교감(먹기/쓰다듬기/목욕/헹구기/부르르 털기/기쁨) · 이동 · 대기 모션
    if (isShakeOff) {
      const env = Math.max(0.18, moodProgress);
      const whip = Math.sin(time * 52.0);
      const whip2 = Math.cos(time * 38.0);
      body.position.y = Math.abs(whip2) * 0.055 * env;
      body.rotation.z = whip * 0.28 * env;
      body.rotation.x = 0.08 + whip2 * 0.07 * env;
      const sy = 1 + whip2 * 0.06 * env;
      const sxz = 1 - whip2 * 0.04 * env;
      body.scale.set(sxz, sy, sxz);
    } else if (isRinsing) {
      const shiver = Math.sin(time * 40.0);
      body.position.y = -0.02 + Math.abs(shiver) * 0.015;
      body.rotation.x = 0.18 + Math.sin(time * 18.0) * 0.04;
      body.rotation.z = shiver * 0.075;
      body.scale.set(1.07, 0.89, 1.07);
    } else if (isBathing) {
      const shimmy = Math.sin(time * 24.0);
      const jitter = Math.sin(time * 38.0);
      const bounce = Math.abs(Math.sin(time * 11.5));
      body.position.y = bounce * 0.055;
      body.rotation.z = shimmy * (0.14 + moodProgress * 0.05);
      body.rotation.x = 0.06 + jitter * 0.04;
      const sy = 0.98 + bounce * 0.05;
      const sxz = 1.02 - bounce * 0.03;
      body.scale.set(sxz, sy, sxz);
    } else if (isSoapy) {
      const bob = Math.sin(time * 5.2);
      body.position.y = Math.max(0, bob * 0.045);
      body.rotation.z = Math.sin(time * 3.8) * 0.11;
      body.rotation.x = -0.03 + Math.sin(time * 2.6) * 0.03;
      body.scale.set(1.02 - bob * 0.02, 0.99 + bob * 0.03, 1.02 - bob * 0.02);
    } else if (isEating) {
      const chomp = Math.sin(time * 18.0);
      const bounce = Math.abs(Math.sin(time * 9.0));
      body.position.y = bounce * 0.09;
      body.rotation.x = 0.08 + chomp * 0.11;
      body.rotation.z = Math.sin(time * 9.0) * 0.05;
      const sy = 1 + chomp * 0.075;
      const sxz = 1 - chomp * 0.045;
      body.scale.set(sxz, sy, sxz);
    } else if (isPetting) {
      // 부드럽고 포근한 쓰다듬기: 느긋하게 기울이며 손길에 기대는 호흡
      const sway = Math.sin(time * 4.6);
      const purr = Math.sin(time * 6.0);
      const sy = 0.95 + purr * 0.042;
      const sxz = 1.04 - purr * 0.026;
      body.scale.set(sxz, sy, sxz);
      body.position.y = Math.max(0, purr * 0.018);
      body.rotation.z = sway * (0.095 + moodProgress * 0.04);
      body.rotation.x = -0.08 + Math.sin(time * 3.4) * 0.025;
    } else if (isHappy) {
      const joy = Math.sin(time * 13.5);
      body.position.y = Math.abs(joy) * 0.12;
      body.rotation.z = Math.sin(time * 11.5) * 0.14;
      body.rotation.x = Math.sin(time * 6.5) * 0.05;
      const sy = 1 + Math.abs(joy) * 0.065;
      const sxz = 1 - Math.abs(joy) * 0.035;
      body.scale.set(sxz, sy, sxz);
    } else if (moving) {
      const step = time * 10.5;
      body.position.y = Math.abs(Math.sin(step)) * 0.13;
      body.rotation.z = Math.sin(step) * 0.09;
      body.rotation.x = 0.07 + Math.sin(step * 2) * 0.03;
      body.scale.set(1, 1, 1);
    } else {
      const breath = Math.sin(time * 3.1);
      body.position.y = Math.max(0, breath * 0.025);
      body.rotation.z += (0 - body.rotation.z) * Math.min(1, delta * 10);
      body.rotation.x += (0 - body.rotation.x) * Math.min(1, delta * 10);
      body.scale.set(1 - breath * 0.018, 1 + breath * 0.028, 1 - breath * 0.018);
    }
  }

  // 팔다리 걷기 스윙 & 교감 흔들림 & 대기 복귀
  const limbSpeed = isShakeOff ? 34.0 : (isBathing ? 22.0 : (isRinsing ? 26.0 : (isPetting ? 5.2 : (isExcited ? 12.0 : 10.5))));
  const limbPhase = time * limbSpeed;
  const armSwing = isShakeOff
    ? Math.sin(limbPhase) * 0.62 * Math.max(0.25, moodProgress)
    : (isBathing
      ? Math.sin(limbPhase) * 0.44
      : (isRinsing
        ? Math.sin(limbPhase) * 0.25
        : (isPetting
          ? Math.sin(limbPhase) * 0.18
          : (isExcited ? Math.sin(limbPhase) * 0.35 : (moving ? Math.sin(limbPhase) * 0.42 : Math.sin(time * 3.1) * 0.06)))));
  const legSwing = moving ? Math.sin(limbPhase) * 0.52 : 0;

  if (parts.armL && parts.armR) {
    const bL = parts.armL.userData._baseRot || { x: 0, y: 0, z: 0 };
    const bR = parts.armR.userData._baseRot || { x: 0, y: 0, z: 0 };
    parts.armL.rotation.x = bL.x - armSwing;
    parts.armR.rotation.x = bR.x + armSwing;
  }
  if (parts.legL && parts.legR) {
    const bL = parts.legL.userData._baseRot || { x: 0, y: 0, z: 0 };
    const bR = parts.legR.userData._baseRot || { x: 0, y: 0, z: 0 };
    if (moving) {
      parts.legL.rotation.x = bL.x + legSwing;
      parts.legR.rotation.x = bR.x - legSwing;
    } else {
      parts.legL.rotation.x += (bL.x - parts.legL.rotation.x) * Math.min(1, delta * 12);
      parts.legR.rotation.x += (bR.x - parts.legR.rotation.x) * Math.min(1, delta * 12);
    }
  }

  // 귀 살랑임 애니메이션
  if (parts.earL && parts.earR) {
    const bL = parts.earL.userData._baseRot || { x: 0, y: 0, z: 0 };
    const bR = parts.earR.userData._baseRot || { x: 0, y: 0, z: 0 };
    const earBob = isShakeOff
      ? Math.sin(time * 52.0) * 0.34 * Math.max(0.25, moodProgress)
      : (isBathing
        ? Math.sin(time * 28.0) * 0.16
        : (isRinsing
          ? -0.22 + Math.sin(time * 32.0) * 0.08
          : (isPetting
            ? -0.10 + Math.sin(time * 4.8) * 0.06
            : (isExcited ? Math.sin(time * 12.0) * 0.10 : (moving ? Math.sin(time * 10.5) * 0.08 : Math.sin(time * 2.4) * 0.035)))));
    parts.earL.rotation.z = bL.z + earBob;
    parts.earR.rotation.z = bR.z - earBob;
  }

  // 보조 파츠: 꼬리 흔들기
  if (parts.tail) {
    const baseR = parts.tail.userData._baseRot || { x: 0, y: 0, z: 0 };
    const wSpeed = isShakeOff ? 40.0 : (isBathing ? 22.0 : (isPetting ? 5.6 : (isExcited ? (isHappy ? 13.5 : 9.4) : (moving ? 11.0 : 4.2))));
    const wAmp = isShakeOff ? 0.65 * Math.max(0.25, moodProgress) : (isBathing ? 0.42 : (isPetting ? 0.24 : (isExcited ? 0.36 : (moving ? 0.34 : 0.16))));
    parts.tail.rotation.y = baseR.y + Math.sin(time * wSpeed) * wAmp;
    parts.tail.rotation.z = baseR.z + Math.cos(time * wSpeed * 0.5) * (wAmp * 0.35);
  }

  // 보조 파츠: 리자몽 날개 퍼덕임
  if (parts.wingL && parts.wingR) {
    const flapSpeed = isExcited ? 8.2 : (moving ? 9.5 : 3.6);
    const flapAmp = isExcited ? 0.30 : (moving ? 0.36 : 0.14);
    const flap = Math.sin(time * flapSpeed) * flapAmp;
    const baseL = parts.wingL.userData._baseRot || { x: 0, y: 0, z: 0 };
    const baseR = parts.wingR.userData._baseRot || { x: 0, y: 0, z: 0 };
    parts.wingL.rotation.y = baseL.y - flap;
    parts.wingR.rotation.y = baseR.y + flap;
    parts.wingL.rotation.z = baseL.z - flap * 0.25;
    parts.wingR.rotation.z = baseR.z + flap * 0.25;
  }

  // 보조 파츠: 파이리·리자드·리자몽 꼬리 불꽃 일렁임
  if (parts.flame) {
    const boost = isExcited ? 1.18 : 1.0;
    const flick = (1 + Math.sin(time * 16.0) * 0.14 + Math.cos(time * 23.0) * 0.06) * boost;
    parts.flame.scale.set(1 + (flick - 1) * 0.5, flick, 1 + (flick - 1) * 0.5);
    parts.flame.rotation.z = Math.sin(time * 12.0) * (isExcited ? 0.18 : 0.12);
  }

  // 보조 파츠: 개굴닌자 물수리검 회전 · 에이스번 불꽃 축구공 부유
  if (parts.prop) {
    const pType = parts.prop.userData.propType;
    if (pType === 'shuriken') {
      const spinSpd = isHappy ? 15.0 : (isExcited ? 10.5 : (moving ? 10.5 : 4.8));
      parts.prop.rotation.z += delta * spinSpd;
    } else if (pType === 'fireball') {
      const baseP = parts.prop.userData._basePos || { x: 0.46, y: 0.24, z: 0.22 };
      const bobSpd = isExcited ? 9.2 : (moving ? 8.0 : 4.2);
      parts.prop.position.y = baseP.y + Math.sin(time * bobSpd) * (isExcited ? 0.11 : 0.085);
      parts.prop.rotation.x += delta * (isExcited ? 8.5 : (moving ? 6.0 : 2.6));
      parts.prop.rotation.y += delta * (isExcited ? 7.2 : (moving ? 5.2 : 2.2));
    } else {
      parts.prop.rotation.y += delta * (isExcited ? 6.0 : 3.0);
    }
  }
}
