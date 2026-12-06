import test from 'node:test';
import assert from 'node:assert/strict';
import { Validator } from '../js/utils/validation.js';
import { LocalStorageManager } from '../js/utils/localStorage.js';

test('personal information requires identity, contact and role', () => {
  const errors = Validator.validatePersonalInfo({});
  assert.ok(errors.some(x => x.includes('Full name')));
  assert.ok(errors.some(x => x.includes('Email')));
  assert.ok(errors.some(x => x.includes('Professional title')));
});

test('invalid contact information is rejected', () => {
  const errors = Validator.validatePersonalInfo({ fullName: 'Ada Lovelace', email: 'not-an-email', professionalTitle: 'Developer', phone: 'abc' });
  assert.ok(errors.some(x => x.includes('Email format')));
  assert.ok(errors.some(x => x.includes('Phone number')));
});

test('date ranges reject an end before the start', () => {
  const errors = Validator.validateWorkExperience({ company: 'Example', position: 'Developer', startDate: '2025-01-01', endDate: '2024-01-01' });
  assert.ok(errors.some(x => x.includes('Start date cannot be after end date')));
});

test('resume data is isolated by user and can be cleared', () => {
  const data = new Map();
  globalThis.localStorage = { setItem: (k,v) => data.set(k,v), getItem: k => data.get(k) ?? null, removeItem: k => data.delete(k) };
  const store = new LocalStorageManager();
  store.setUserId('user-a');
  assert.equal(store.saveResumeData({ personalInfo: { fullName: 'Ada' } }), true);
  store.setUserId('user-b');
  assert.notEqual(store.loadResumeData().personalInfo.fullName, 'Ada');
  store.setUserId('user-a');
  assert.equal(store.loadResumeData().personalInfo.fullName, 'Ada');
  assert.equal(store.clearResumeData(), true);
  assert.equal(store.loadResumeData().personalInfo.fullName, '');
  delete globalThis.localStorage;
});
