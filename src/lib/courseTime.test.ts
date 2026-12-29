import { describe, expect, it } from 'vitest';
import { hourlyPrice, monthlyMinutes } from './courseTime';

describe('과정 이름의 한 달 수업 시간', () => {
  it('교육청마다 다른 표기', () => {
    const cases: [string, number][] = [
      ['초등수학A(4주)(주2회,회210분)', 210 * 2 * 4],
      ['영어회화1(4.2주)(주3회,회당90분)', 90 * 3 * 4.2],
      ['바이엘(일60분*주5회*4.2주)', 60 * 5 * 4.2],
      ['초등수학A(70분*2일*4주)', 70 * 2 * 4],
      ['국사과(35분*2일*4회)', 35 * 2 * 4],
      ['중등수학주8시간(60분*32회)', 60 * 32],
      ['초등수학A (60*3, 756분)', 756],
      ['논술역사포럼(초등) (60*3,720분)', 720],
      ['고등수학B (주3회, 1,920분)', 1920],
      ['고등영어(1일 120분, 주5회, 월 2,400분)', 2400],
      ['피아노고급 (월850분)', 850],
      ['고등수학(월11회,회240분)', 240 * 11],
      ['과학중등(60분,주1회)', 60 * 4],
      ['피아노(주5회60분)', 60 * 5 * 4],
      ['재수종합C(600분*6일*4회)', 600 * 6 * 4],
    ];
    for (const [name, minutes] of cases) expect(monthlyMinutes(name), name).toBeCloseTo(minutes, 5);
  });

  it('시간이 없거나 애매하면 계산하지 않는다', () => {
    for (const name of ['중등수학', '수학(주3회)', '초등영어(70분)', '중등영어-주3회(90분)', '고등반(1분*1일*1주)', '중등수학A(일115.5분)', '1분반', '중등국어4+반복훈련 학습(150분*1일*4주)', '초등수학(주3회,회100분+월2회,회80분)', '영어(120분*1일*12주)'])
      expect(monthlyMinutes(name), name).toBeNull();
  });
});

describe('시간당 교습비', () => {
  it('금액을 한 달 수업 시간으로 나눈다', () => {
    const h = hourlyPrice({ name: '초등수학A(4주)(주2회,회210분)', price: 320000 })!;
    expect(h.hours).toBe(28);
    expect(Math.round(h.price)).toBe(11429);
  });

  it('비교에서 뺀 과정과 터무니없는 값은 보여 주지 않는다', () => {
    expect(hourlyPrice({ name: '특강(주2회,회60분)', price: 100000, excluded: '특강' })).toBeNull();
    expect(hourlyPrice({ name: '수학(주7회,회480분)', price: 40000 })).toBeNull();
  });
});
