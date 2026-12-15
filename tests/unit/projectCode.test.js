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
