import assert from 'node:assert/strict';
import { test } from 'node:test';

import { daysText, daysUntil, dueText, maskDate, maskTime, parseDate, parseTime, shortDay, shortExpiry } from './dates.ts';

test('tarih çözümleme olmayan günleri reddeder', () => {
  assert.equal(parseDate('05.03.2026'), '2026-03-05');
  assert.equal(parseDate('29.02.2028'), '2028-02-29');
  assert.equal(parseDate('31.02.2026'), null);
  assert.equal(parseDate('5.3.2026'), null);
});

test('saat çözümleme', () => {
  assert.equal(parseTime('23:59'), '23:59');
  assert.equal(parseTime('24:00'), null);
  assert.equal(parseTime('8:30'), null);
});

test('yazarken biçimlendirme', () => {
  assert.equal(maskDate('05032026'), '05.03.2026');
  assert.equal(maskDate('050'), '05.0');
  assert.equal(maskTime('0830'), '08:30');
});

test('kalan gün gece yarısına göre hesaplanır', () => {
  const lateNight = new Date(2026, 2, 5, 23, 59);
  assert.equal(daysUntil('2026-03-06', lateNight), 1);
  assert.equal(daysUntil('2026-03-04', lateNight), -1);
  assert.equal(dueText(new Date(2026, 2, 6, 0, 5), lateNight), 'Yarın 00:05');
});

test('ajanda sütunu kısa gösterim', () => {
  const today = new Date(2026, 11, 20, 10);
  assert.equal(shortDay(new Date(2026, 11, 20, 23), today), 'Bugün');
  assert.equal(shortDay(new Date(2026, 11, 19), today), 'Dün');
  assert.equal(shortDay(new Date(2027, 7, 3), today), '3 Ağu');
  assert.deepEqual([-2, 0, 1, 5].map(shortExpiry), ['Geçti', 'Bugün', 'Yarın', '5 gün']);
});

test('gün özeti', () => {
  assert.equal(daysText([0, 1, 2, 3, 4]), 'Hafta içi');
  assert.equal(daysText([0, 2]), 'Pzt, Çar');
});
