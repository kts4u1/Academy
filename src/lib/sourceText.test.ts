import { describe, expect, it } from 'vitest';
import { isOldRecord, monthLabel, isPublicSports } from './sourceText';

const voucher = (name: string) => ({ source: 'voucher' as const, name });

describe('공공체육시설 감면 요금 안내', () => {
  it('국민체육센터·공단·도시공사·구청·청소년수련관은 공공체육시설', () => {
    for (const name of [
      '상무국민체육센터',
      '인천광역시시설관리공단계산국민체육센타',
      '시흥도시공사',
      '강남구청',
      '양천구청목동문화체육센터',
      '광양시청(광양수영장)',
      '남양주시청 호평센터',
      '서울시립노원청소년수련관',
      '동구청소년문화의집 아름드리',
      '서초구민체육센터',
      '괴산반다비체육센터',
      '홍천군체육회(홍천군 국민체육센터)',
    ])
      expect(isPublicSports(voucher(name)), name).toBe(true);
  });

  it('동네 이름을 딴 사설 시설과 교육청 학원은 아니다', () => {
    for (const name of ['서구청 주짓수', '영등포구청주짓수', '아이엔 요가앤필라테스 강서구청점', '용인대SM복싱클럽 계양구청점', '하이스포츠센터', '태권도문화체육관', 'VTA 논현학동수련관'])
      expect(isPublicSports(voucher(name)), name).toBe(false);
    expect(isPublicSports({ source: undefined, name: '구립 어린이집' })).toBe(false);
    expect(isPublicSports({ source: 'facility', name: '상무국민체육센터' })).toBe(false);
  });
});

describe('오래된 자료', () => {
  const now = Date.parse('2026-12-29');
  it('2년 넘게 신고가 바뀌지 않은 학원만', () => {
    expect(isOldRecord({ loadedAt: '2023-10-18' }, now)).toBe(true);
    expect(isOldRecord({ loadedAt: '2025-01-10' }, now)).toBe(false);
    expect(isOldRecord({ loadedAt: '' }, now)).toBe(false);
    expect(isOldRecord({ source: 'facility', loadedAt: '2020-01-01' }, now)).toBe(false);
    expect(monthLabel('2023-10-18')).toBe('2023년 10월');
  });
});
