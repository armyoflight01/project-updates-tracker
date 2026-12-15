'use strict';

/**
 * Unit tests for the Project Code <select> helpers.
 *
 * Run with Node.js built-in test runner (no external dependencies):
 *   node --test tests/unit/projectCode.test.js
 */

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  AUTO_CODE_VALUE,
  formatFrdyCode,
  normalizeCustomProjectCode,
  isValidProjectCodeFormat,
  computeNextFrdyCode,
  buildFrdyDropdownOptions,
  buildProjectCodeOptions,
  validateRequiredProjectCode
} = require('../../js/projectCodeSelect.js');

test('buildProjectCodeOptions includes a disabled, empty default option first', () => {
  const opts = buildProjectCodeOptions(['FRDY-01', 'FRDY-02']);
  assert.equal(opts[0].value, '');
  assert.equal(opts[0].disabled, true);
  assert.equal(opts[0].label, '-- Select a Project Code --');
});

test('buildProjectCodeOptions creates one option per code with matching value and label', () => {
  const opts = buildProjectCodeOptions(['FRDY-01', 'FRDY-02']);
  const dataOptions = opts.slice(1);
  assert.deepEqual(dataOptions.map(o => o.value), ['FRDY-01', 'FRDY-02']);
  dataOptions.forEach(o => {
    assert.equal(o.label, o.value);
    assert.equal(o.disabled, false);
  });
});

test('buildProjectCodeOptions selects the default option when no selectedCode is given', () => {
  const opts = buildProjectCodeOptions(['FRDY-01']);
  assert.equal(opts[0].selected, true);
  assert.equal(opts[1].selected, false);
});

test('buildProjectCodeOptions marks the matching selectedCode option as selected', () => {
  const opts = buildProjectCodeOptions(['FRDY-01', 'FRDY-02'], 'FRDY-02');
  assert.equal(opts[0].selected, false);
  const selected = opts.find(o => o.value === 'FRDY-02');
  assert.equal(selected.selected, true);
  const other = opts.find(o => o.value === 'FRDY-01');
  assert.equal(other.selected, false);
});

test('buildProjectCodeOptions matches selectedCode case-insensitively', () => {
  const opts = buildProjectCodeOptions(['FRDY-03'], 'frdy-03');
  const selected = opts.find(o => o.value === 'FRDY-03');
  assert.equal(selected.selected, true);
  assert.equal(opts[0].selected, false);
});

test('buildProjectCodeOptions de-duplicates codes case-insensitively', () => {
  const opts = buildProjectCodeOptions(['FRDY-01', 'frdy-01', 'FRDY-02']);
  // default option + 2 unique codes
  assert.equal(opts.length, 3);
});

test('buildProjectCodeOptions falls back to default when selectedCode is not in the list', () => {
  const opts = buildProjectCodeOptions(['FRDY-01'], 'FRDY-99');
  assert.equal(opts[0].selected, true);
  assert.equal(opts.some(o => o.value === 'FRDY-99'), false);
});

test('buildProjectCodeOptions handles null/empty input safely', () => {
  assert.equal(buildProjectCodeOptions(null).length, 1);
  assert.equal(buildProjectCodeOptions([]).length, 1);
  assert.equal(buildProjectCodeOptions(['', '   ', null]).length, 1);
});

test('validateRequiredProjectCode rejects empty, blank, null and undefined', () => {
  assert.deepEqual(validateRequiredProjectCode(''), { valid: false, error: 'Project code is required' });
  assert.equal(validateRequiredProjectCode('   ').valid, false);
  assert.equal(validateRequiredProjectCode(null).valid, false);
  assert.equal(validateRequiredProjectCode(undefined).valid, false);
});

test('validateRequiredProjectCode accepts a non-empty code and trims it', () => {
  assert.deepEqual(validateRequiredProjectCode('FRDY-01'), { valid: true, error: '' });
  assert.deepEqual(validateRequiredProjectCode('  FRDY-02  '), { valid: true, error: '' });
});

test('formatFrdyCode pads single digits and preserves 10+ cleanly', () => {
  assert.equal(formatFrdyCode(1), 'FRDY-01');
  assert.equal(formatFrdyCode(9), 'FRDY-09');
  assert.equal(formatFrdyCode(10), 'FRDY-10');
  assert.equal(formatFrdyCode(11), 'FRDY-11');
  assert.equal(formatFrdyCode(12), 'FRDY-12');
});

test('normalizeCustomProjectCode accepts numbers and FRDY variants', () => {
  assert.equal(normalizeCustomProjectCode('7'), 'FRDY-07');
  assert.equal(normalizeCustomProjectCode('15'), 'FRDY-15');
  assert.equal(normalizeCustomProjectCode('frdy 12'), 'FRDY-12');
  assert.equal(normalizeCustomProjectCode('FRDY_03'), 'FRDY-03');
  assert.equal(normalizeCustomProjectCode('PRJ-200'), 'PRJ-200');
  assert.equal(normalizeCustomProjectCode('0'), '');
  assert.equal(isValidProjectCodeFormat('FRDY-15'), true);
  assert.equal(isValidProjectCodeFormat('bad code!'), false);
});

test('computeNextFrdyCode automatically continues FRDY-11, FRDY-12 after FRDY-01..FRDY-10', () => {
  assert.equal(computeNextFrdyCode([]), 'FRDY-01');
  const firstTen = Array.from({ length: 10 }, (_, i) => formatFrdyCode(i + 1));
  assert.equal(computeNextFrdyCode(firstTen), 'FRDY-11');
  assert.equal(computeNextFrdyCode([...firstTen, 'FRDY-11']), 'FRDY-12');
  assert.equal(computeNextFrdyCode([...firstTen, 'FRDY-11', 'FRDY-12']), 'FRDY-13');
});

test('buildFrdyDropdownOptions includes Auto + FRDY-01..FRDY-10 when empty', () => {
  const opts = buildFrdyDropdownOptions({ existingCodes: [] });
  assert.equal(opts[0].value, AUTO_CODE_VALUE);
  assert.equal(opts[0].label, 'Auto (Next: FRDY-01)');
  assert.equal(opts[0].selected, true);
  const codes = opts.slice(1).map(o => o.value);
  assert.equal(codes[0], 'FRDY-01');
  assert.equal(codes[9], 'FRDY-10');
  assert.equal(codes.length, 10);
  assert.equal(opts.slice(1).every(o => !o.disabled), true);
});

test('buildFrdyDropdownOptions expands past FRDY-10 and disables in-use codes', () => {
  const existing = ['FRDY-01', 'FRDY-02', 'FRDY-03', 'FRDY-04', 'FRDY-05', 'FRDY-06', 'FRDY-07', 'FRDY-08', 'FRDY-09', 'FRDY-10'];
  const opts = buildFrdyDropdownOptions({ existingCodes: existing });
  assert.equal(opts[0].value, AUTO_CODE_VALUE);
  assert.equal(opts[0].label, 'Auto (Next: FRDY-11)');
  assert.equal(opts[0].selected, true);

  const frdy01 = opts.find(o => o.value === 'FRDY-01');
  assert.equal(frdy01.disabled, true);
  assert.equal(frdy01.label, 'FRDY-01 (In Use)');

  const frdy11 = opts.find(o => o.value === 'FRDY-11');
  const frdy12 = opts.find(o => o.value === 'FRDY-12');
  assert.equal(frdy11.disabled, false);
  assert.equal(frdy12.disabled, false);
});

test('buildFrdyDropdownOptions keeps currentProjectCode selectable in edit mode and supports extra user codes', () => {
  const opts = buildFrdyDropdownOptions({
    existingCodes: ['FRDY-01', 'FRDY-02', 'FRDY-03'],
    currentProjectCode: 'FRDY-02',
    selectedCode: 'FRDY-02',
    extraCodes: ['FRDY-25'],
    lang: 'en'
  });

  const current = opts.find(o => o.value === 'FRDY-02');
  assert.equal(current.disabled, false);
  assert.equal(current.selected, true);
  assert.equal(current.label, 'FRDY-02 (Current)');

  const otherUsed = opts.find(o => o.value === 'FRDY-01');
  assert.equal(otherUsed.disabled, true);

  const custom = opts.find(o => o.value === 'FRDY-25');
  assert.equal(custom.disabled, false);
  assert.equal(custom.label, 'FRDY-25');
});

test('buildFrdyDropdownOptions supports Arabic labels', () => {
  const opts = buildFrdyDropdownOptions({
    existingCodes: ['FRDY-01'],
    lang: 'ar'
  });
  assert.equal(opts[0].label, 'تلقائي (التالي: FRDY-02)');
  const used = opts.find(o => o.value === 'FRDY-01');
  assert.equal(used.label, 'FRDY-01 (مستخدم)');
});
