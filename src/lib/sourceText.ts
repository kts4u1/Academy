// 자료 출처(교육청 학원교습소정보 / 스포츠강좌이용권 / 전국체육시설)에 따라 화면에 쓰는 말.
// 체육시설 금액은 학원 교습비와 성격이 달라(바우처 가맹 시설이 등록한 강좌 결제금액) 같은 말로 부르지 않는다.

import type { DistrictData } from '../data/source';
import type { RealAcademy } from './realData';

type Source = RealAcademy['source'];

export function isSports(a: Pick<RealAcademy, 'source'>): boolean {
  return a.source === 'voucher' || a.source === 'facility';
}

/** 짧은 출처 이름 (갱신일 옆 괄호 등) */
export function sourceShort(source: Source): string {
  return source ? '국민체육진흥공단' : '교육청';
}

/** 금액을 부르는 말: '신고 교습비' / '바우처 등록 금액' */
export function priceName(source: Source): string {
  return source ? '바우처 등록 금액' : '신고 교습비';
}

/** 큰 금액 옆에 붙는 말 */
export function priceUnit(source: Source): string {
  return source ? '/ 월 · 바우처 등록 금액' : '/ 월 신고 교습비';
}

/** 금액이 없을 때 카드에 쓰는 말 */
export function noPriceText(a: Pick<RealAcademy, 'source' | 'courses'>): string {
  if (a.source === 'facility') return '금액 정보가 없어요 · 시·군·구에 신고된 체육시설 목록';
  if (a.source === 'voucher') return '비교할 수 있는 월 수강료가 없어요 (체험·회차권·1:1 등만 등록)';
  return a.courses.length === 0 ? '교육청 자료에 교습비가 공개되지 않았어요' : '비교할 수 있는 월 교습비가 없어요 (특강·1:1·재료비 등만 신고)';
}

/**
 * 시·구·군이나 공단·도시공사가 운영하는 공공체육시설 (이름으로 판단).
 * 이런 곳은 조례로 저소득층 요금을 깎아 주어, 바우처에 감면 요금을 등록하는 곳이 있다
 * (예: 상무국민체육센터 수영 1개월 2만원 = 청소년 요금 4만원의 절반).
 * '○○구청점'·'서구청 주짓수'처럼 동네 이름을 딴 사설 시설은 빼려고 '구청' 뒤에는 시설을 뜻하는 말만 받는다.
 */
const PUBLIC_FACILITY_RE = new RegExp(
  [
    '국민체육(센터|센타)',
    '국민체육진흥공단',
    '반다비',
    '(시설|도시)관리공단',
    '시설공단',
    '도시공사',
    '관리사업소',
    '(시|구|군)청(?=$|\\(|\\s*[가-힣]{0,12}(센터|센타|체육|수영|생활관|레포츠|운동장|커뮤니티))',
    '(시|구|군|도)립',
    '(시|구|군)민(체육|문화|회관|종합|생활)',
    '청소년(수련관|수련원|센터|문화의\\s*집|문화센터)',
    '문화체육(센터|센타)',
    '체육문화(센터|센타)',
    '체육회',
  ].join('|'),
);

/** 감면 요금일 수 있는 공공체육시설의 바우처 금액 */
export function isPublicSports(a: Pick<RealAcademy, 'source' | 'name'>): boolean {
  return a.source === 'voucher' && PUBLIC_FACILITY_RE.test(a.name);
}

export const PUBLIC_REDUCED_NOTE = '공공체육시설은 바우처에 저소득층 감면 요금을 등록하기도 해서, 일반 요금은 이보다 비쌀 수 있어요. 시설에 확인해 보세요';
export const PUBLIC_REDUCED_SHORT = '공공체육시설 · 감면 요금일 수 있어요 (일반 요금은 시설에 확인)';

/** 바우처 한도와 같은 금액이라 시세 비교에서 뺐다는 설명 */
export const VOUCHER_CAP_NOTE = '바우처 월 지원 한도와 같은 금액이라 시세 비교에서 뺐어요';

/** 자료 갱신일: 바우처 시설은 시설마다 날짜가 없어 체육 자료를 받은 날짜를 쓴다 */
export function loadedOf(academy: RealAcademy, data?: Pick<DistrictData, 'sports'> | null): string {
  return academy.loadedAt || (academy.source === 'voucher' ? (data?.sports?.fetchedAt.slice(0, 10) ?? '') : '');
}

/** 이만큼 신고가 바뀌지 않은 금액은 지금과 다를 수 있다고 알린다 */
const OLD_DAYS = 730;

/** 교습비 신고가 2년 넘게 바뀌지 않은 학원·교습소인지 (체육시설은 시설별 날짜가 없어 제외) */
export function isOldRecord(a: Pick<RealAcademy, 'source' | 'loadedAt'>, now: number = Date.now()): boolean {
  if (a.source || !a.loadedAt) return false;
  const t = Date.parse(a.loadedAt);
  return !Number.isNaN(t) && now - t > OLD_DAYS * 24 * 60 * 60 * 1000;
}

/** '2023-10-18' → '2023년 10월' */
export function monthLabel(date: string): string {
  return `${date.slice(0, 4)}년 ${Number(date.slice(5, 7))}월`;
}
