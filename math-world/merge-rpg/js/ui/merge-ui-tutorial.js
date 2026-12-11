/**
 * merge-rpg/js/ui/merge-ui-tutorial.js (v3.0)
 * 2단계 안내 배너: 꼬마 아폴론 소환 → 드래그 합체(테세우스 변신) → 전투 시작
 */
import { svgIcon } from './merge-ui-icons.js?v=20261211b';

export function renderTutorialBannerHTML(state) {
  if (!state || state.tutorialDone) return '';
  const hasSummoned = (state.stats.totalSummons || 0) > 0;
  const hasMerged = (state.stats.totalMerges || 0) > 0;

  let text = '1단계: 아래 [근거리 뽑기]로 꼬마 아폴론을 소환해 보세요!';
  if (hasSummoned && !hasMerged) {
    text = '2단계: 꼬마 아폴론 2명을 끌어다 겹치면 2단계 테세우스로 변신해요!';
  } else if (hasMerged) {
    text = '잘했어요! 이제 [전투 시작!] 버튼을 눌러 몬스터와 싸워 보세요!';
  }

  return `
    <div class="mrg-tuto-banner">
      <div class="mrg-tuto-text">${svgIcon('sparkle', 15)} <span>${text}</span></div>
      <button type="button" class="mrg-tuto-close" data-action="close-tuto">확인</button>
    </div>
  `;
}
