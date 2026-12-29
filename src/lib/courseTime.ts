// 과정 이름에 적힌 수업 시간으로 한 달 수업 시간과 시간당 교습비를 계산한다.
// 서울·충남·제주 교육청 자료는 '초등수학A(4주)(주2회,회210분)', '영어(일60분*주5회*4.2주)'처럼
// 시간이 적힌 곳이 많다. 뜻이 분명한 표기만 읽고, 애매하면 계산하지 않는다.

import { detectSessionsPerWeek } from './neisClassify';
import type { Course } from './realData';

/** 주 수가 적혀 있지 않으면 한 달을 4주로 본다 (회당 금액 계산과 같은 기준) */
const WEEKS = 4;

/** 한 번 수업이 20분~10시간을 벗어나면 잘못 읽은 것으로 본다 */
const okSession = (minutes: number) => minutes >= 20 && minutes <= 600;

/** 과정 이름에서 알아낸 한 달 수업 시간(분). 모르면 null */
export function monthlyMinutes(name: string): number | null {
  // '1,920분'의 쉼표만 지운다. '(60*3,720분)'의 쉼표는 구분자다
  const t = name.replace(/(?<![*\d])(\d{1,2}),(?=\d{3}\s*분)/g, '$1');
  // '수학4+반복훈련 학습(150분…)'처럼 적히지 않은 시간이 더 있을 수 있는 과정은 계산하지 않는다
  if (t.includes('+')) return null;
  const perWeek = detectSessionsPerWeek(t);
  const byTotal = (total: number) => {
    if (total < 60 || total > 16000) return null;
    return perWeek && !okSession(total / (perWeek * 4.2)) ? null : total;
  };

  const monthly = t.match(/월\s*(\d{2,5})\s*분/);
  if (monthly) return byTotal(Number(monthly[1]));

  const times = [...t.matchAll(/(\d{1,5}(?:\.\d+)?)\s*분(?![기반단])/g)];
  if (times.length !== 1) return null;
  const minutes = Number(times[0][1]);
  const perClass = /(?:일|회|회당)\s*$/.test(t.slice(0, times[0].index));
  const product = t.match(/분\s*\*\s*(주)?\s*(\d{1,2})\s*(?:일|회)(?:\s*\*\s*(\d{1,2}(?:\.\d+)?)\s*(?:주|회))?/);
  // 하루 수업이 10시간을 넘을 수는 없으니 '(주3회, 1,920분)', '(1320분)'은 한 달 전체 시간이다
  if (minutes >= 600 && !product) return perClass ? null : byTotal(minutes);
  if (!okSession(minutes)) return null;

  const weeksIn = t.match(/(?<![\d.])([45](?:\.\d+)?)\s*주(?=\s*[)*,\]])/);
  const weeks = weeksIn ? Number(weeksIn[1]) : WEEKS;

  // '70분*2일*4주', '일68분*주4회*4.2주', '35분*2일*4회', '60분*24회'(한 달 24회, 60분 단위로 센 곳도 있다)
  if (product) {
    const times2 = Number(product[2]);
    const span = product[3] ? Number(product[3]) : null;
    if (span !== null) return times2 <= 7 && span >= 3.5 && span <= 5.5 ? minutes * times2 * span : null;
    if (product[1]) return times2 <= 7 ? minutes * times2 * weeks : null;
    return times2 >= 8 && times2 <= 62 ? minutes * times2 : null;
  }

  // '월11회, 회240분'
  const perMonth = t.match(/월\s*(\d{1,2})\s*회/);
  if (perMonth) return perClass && Number(perMonth[1]) <= 31 ? minutes * Number(perMonth[1]) : null;

  // '주2회,회210분', '일60분,주5회'. 한 번인지 한 주인지 안 적혀 있으면 바로 붙어 있는 것만 ('주5회60분', '60분/주1회')
  if (!perWeek) return null;
  const adjacent = /주\s*\d\s*[회일]\s*[,/]?\s*\d+\s*분|\d+\s*분\s*[,/]?\s*주\s*\d\s*[회일]/.test(t);
  return perClass || adjacent ? minutes * perWeek * weeks : null;
}

export interface HourlyPrice {
  /** 한 달 수업 시간 */
  hours: number;
  /** 시간당 교습비 */
  price: number;
}

/** 과정 이름에 수업 시간이 적혀 있으면 시간당 교습비 */
export function hourlyPrice(c: Pick<Course, 'name' | 'price' | 'excluded'>): HourlyPrice | null {
  if (c.excluded) return null;
  const minutes = monthlyMinutes(c.name);
  if (!minutes) return null;
  const hours = minutes / 60;
  const price = c.price / hours;
  // 이 범위를 벗어나면 시간을 잘못 적었거나 잘못 읽은 것이다
  return price >= 1500 && price <= 300000 ? { hours, price } : null;
}
