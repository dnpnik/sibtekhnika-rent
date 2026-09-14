import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRequest, COMPANY_EMAIL } from '../request.mjs';

test('Russian text, newlines and URL metacharacters survive the email link', () => {
  const description = 'Котлован 5×6 м & погрузка?\nВысота < 3 м #важно';
  const result = buildRequest({ task: 'earth', description, location: 'Омск, участок № 2', period: '21–22 сентября', duration: '2 смены' });
  const url = new URL(result.mailto);
  assert.equal(url.pathname, COMPANY_EMAIL);
  assert.equal(url.searchParams.get('subject'), result.subject);
  assert.equal(url.searchParams.get('body'), result.body);
  assert.ok(result.body.includes(description));
  assert.ok(result.body.includes('2 смены'));
  assert.equal([...url.searchParams].length, 2);
});

test('Missing optional fields stay unknown and do not invent rental conditions', () => {
  const result = buildRequest({ task: 'other', description: 'Нужна техника для работ на участке' });
  assert.equal((result.body.match(/уточним при согласовании/g) || []).length, 3);
  assert.ok(!result.body.includes('undefined'));
  assert.ok(!result.body.includes('null'));
});

test('Empty or whitespace-only descriptions cannot create a request', () => {
  for (const description of ['', ' \n\t ', undefined]) {
    assert.throws(() => buildRequest({ task: 'earth', description }), /Опишите/);
  }
});

test('Unexpected category input cannot leak into subject and length is bounded', () => {
  const result = buildRequest({ task: '__proto__', description: 'Я'.repeat(1500), location: 'Омск\r\nУчасток' });
  assert.equal(result.subject, 'Запрос на аренду техники — Другая задача');
  assert.ok(!result.body.includes('[object Object]'));
  assert.ok(!result.body.includes('Я'.repeat(901)));
  assert.ok(!result.body.includes('\r'));
});

test('Emoji at the length boundary and lone surrogates cannot break email encoding', () => {
  for (const description of ['a'.repeat(899) + '🚜', '🚜'.repeat(450), 'Работы \ud800 на участке \udc00']) {
    const result = buildRequest({ description });
    assert.equal(new URL(result.mailto).searchParams.get('body'), result.body);
    assert.ok(!result.body.includes('\ufffd'));
  }
});
