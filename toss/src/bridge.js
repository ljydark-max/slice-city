// 토스(앱인토스) 다리: 게임(index.html)은 window.SliceToss 만 알면 된다
import { submitGameCenterLeaderBoardScore, openGameCenterLeaderboard, isMinVersionSupported, graniteEvent, closeView } from '@apps-in-toss/web-framework';

const MIN = { android: '5.221.0', ios: '5.221.0' };   // 게임센터 리더보드 최소 토스앱 버전
const supported = () => { try { return isMinVersionSupported(MIN); } catch { return false; } };

window.SliceToss = {
  available: supported(),
  async submit(score) {                                 // 판이 끝난 뒤에만 부른다
    if (!supported()) return false;
    try { const r = await submitGameCenterLeaderBoardScore({ score: String(score) }); return r?.statusCode === 'SUCCESS'; }
    catch (e) { console.warn('리더보드 점수 제출 실패', e); return false; }
  },
  async open() { if (supported()) await openGameCenterLeaderboard(); },
  close() { return closeView(); },
};
dispatchEvent(new Event('slicetoss'));

// 시스템 뒤로 가기: 게임이 처리(일시정지·그만두기 확인·끝내기 확인)하고, 처리 못 하면 닫기
try {
  graniteEvent.addEventListener('backEvent', {
    onEvent: () => { if (!window.SliceGame?.back?.()) closeView(); },
    onError: e => console.warn('backEvent', e),
  });
} catch (e) { console.warn('backEvent 구독 실패', e); }
