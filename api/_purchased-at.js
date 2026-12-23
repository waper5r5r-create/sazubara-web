// 이 콘텐츠를 처음 연 날(구매 기록의 저장 시각). 읽기만 한다. 구매했는지 판단은 _report-access.js가 한다.
// 못 찾거나 조회가 실패하면 null: 부르는 쪽은 날짜가 필요한 부분만 빼고 본문은 그대로 연다.
const { rowsAt, stageKey } = require('./_report-access');
const { linkedDeviceIds, deviceFilter } = require('./_account');

async function purchasedAt(deviceId, conceptId) {
  if (!deviceId) return null;
  try {
    const keys = [stageKey(conceptId, 'story'), stageKey(conceptId, 'detail')];
    const rows = await rowsAt('/paid_unlocks?device_id=' + deviceFilter(await linkedDeviceIds(deviceId)) + '&unlock_key=' + deviceFilter(keys) + '&select=created_at');
    const times = rows.map(r => Date.parse(r.created_at)).filter(Number.isFinite);
    return times.length ? new Date(Math.min(...times)) : null;
  } catch (e) { return null; }
}
module.exports = { purchasedAt };
