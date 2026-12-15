/**
 * Franchise Ready Saudi Arabia (فرنشايز ريدي السعودية)
 * Project Code <select> helpers.
 *
 * Pure, DOM-free functions so they can be unit tested in Node.js and reused
 * by the browser controller (js/app.js) to populate the Project Code dropdown
 * with values sourced from the `projects` database table (project_code column).
 *
 * UMD-style export:
 *   - Browser (via <script src="js/projectCodeSelect.js">) -> window.ProjectCodeSelect
 *   - Node.js (unit tests)                                  -> module.exports
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ProjectCodeSelect = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULT_OPTION_LABEL = '-- Select a Project Code --';
  var AUTO_CODE_VALUE = 'AUTO';
  var DEFAULT_PRESET_MAX = 10;
  var MAX_AUTO_RANGE_EXPANSION = 500;

  /**
   * Format a positive integer as FRDY-XX (minimum 2 digits, e.g. FRDY-01..FRDY-10, FRDY-11).
   *
   * @param {number} num
   * @param {number} [padWidth=2]
   * @returns {string}
   */
  function formatFrdyCode(num, padWidth) {
    var n = parseInt(num, 10);
    if (isNaN(n) || n < 1) n = 1;
    var width = parseInt(padWidth, 10);
    if (isNaN(width) || width < 2) width = 2;
    if (width > 6) width = 6;
    var str = String(n);
    while (str.length < width) {
      str = '0' + str;
    }
    return 'FRDY-' + str;
  }

  /**
   * Extract the numeric part from a FRDY-XX code, or null if not matching.
   *
   * @param {string} code
   * @returns {number|null}
   */
  function parseFrdyNumber(code) {
    if (code == null) return null;
    var match = String(code).trim().toUpperCase().match(/^FRDY[\s\-_]?(\d+)$/);
    if (!match) return null;
    var num = parseInt(match[1], 10);
    return (!isNaN(num) && num >= 1) ? num : null;
  }

  /**
   * Normalize user-entered custom project code input.
   * Examples:
   *   "7"        -> "FRDY-07"
   *   "15"       -> "FRDY-15"
   *   "frdy 12"  -> "FRDY-12"
   *   "FRDY-001" -> "FRDY-001"
   *
   * @param {string} raw
   * @returns {string}
   */
  function normalizeCustomProjectCode(raw) {
    var trimmed = raw == null ? '' : String(raw).trim().toUpperCase();
    if (!trimmed) return '';
    if (trimmed === AUTO_CODE_VALUE) return AUTO_CODE_VALUE;
    if (/^\d+$/.test(trimmed)) {
      var n = parseInt(trimmed, 10);
      if (isNaN(n) || n < 1) return '';
      var w = trimmed.length > 2 ? Math.min(6, trimmed.length) : 2;
      return formatFrdyCode(n, w);
    }
    var frdyMatch = trimmed.match(/^FRDY[\s\-_]?(\d+)$/);
    if (frdyMatch) {
      var digits = frdyMatch[1];
      var num = parseInt(digits, 10);
      if (isNaN(num) || num < 1) return '';
      var width = digits.length > 2 ? Math.min(6, digits.length) : 2;
      return formatFrdyCode(num, width);
    }
    return trimmed;
  }

  /**
   * Validate project code characters and length (matches backend rules).
   *
   * @param {string} code
   * @returns {boolean}
   */
  function isValidProjectCodeFormat(code) {
    if (code == null) return false;
    return /^[A-Z0-9][A-Z0-9\-_]{1,49}$/.test(String(code).trim().toUpperCase());
  }

  /**
   * Compute the next sequential FRDY-XX code after the highest existing FRDY number.
   * Examples:
   *   []                        -> "FRDY-01"
   *   ["FRDY-01" .. "FRDY-10"]  -> "FRDY-11"
   *   ["FRDY-01" .. "FRDY-11"]  -> "FRDY-12"
   *
   * @param {string[]} existingCodes
   * @returns {string}
   */
  function computeNextFrdyCode(existingCodes) {
    var list = Array.isArray(existingCodes) ? existingCodes : [];
    var used = new Set();
    var maxNum = 0;

    list.forEach(function (raw) {
      var code = raw == null ? '' : String(raw).trim().toUpperCase();
      if (!code) return;
      used.add(code);
      var num = parseFrdyNumber(code);
      if (num !== null && num > maxNum) {
        maxNum = num;
      }
    });

    var nextNum = maxNum + 1;
    while (used.has(formatFrdyCode(nextNum, 2))) {
      nextNum++;
    }
    return formatFrdyCode(nextNum, 2);
  }

  /**
   * Build dropdown options featuring:
   *   1. Auto (Next Sequential: FRDY-11, FRDY-12, etc.)
   *   2. FRDY-01 up to FRDY-10 (or dynamically further as projects grow)
   *   3. Any extra user-added custom codes or current project code in edit mode
   *
   * @param {object} [config]
   * @param {string[]} [config.existingCodes]       All codes currently used by projects.
   * @param {string}   [config.nextAutoCode]        Optional server-provided next sequential code.
   * @param {string}   [config.selectedCode]        Currently selected value ("AUTO" or a specific code).
   * @param {string}   [config.currentProjectCode]  Existing code of the project being edited.
   * @param {number}   [config.minCount=10]         Minimum FRDY-01..FRDY-NN preset count.
   * @param {string[]} [config.extraCodes]          Additional user-added codes to include.
   * @param {string}   [config.lang='en']           'en' or 'ar'.
   * @returns {Array<{value:string,label:string,disabled:boolean,selected:boolean,isAuto?:boolean,inUse?:boolean}>}
   */
  function buildFrdyDropdownOptions(config) {
    var cfg = config || {};
    var existing = Array.isArray(cfg.existingCodes) ? cfg.existingCodes : [];
    var extra = Array.isArray(cfg.extraCodes) ? cfg.extraCodes : [];
    var lang = cfg.lang === 'ar' ? 'ar' : 'en';
    var minCount = parseInt(cfg.minCount, 10);
    if (isNaN(minCount) || minCount < 1) minCount = DEFAULT_PRESET_MAX;

    var currentNorm = cfg.currentProjectCode == null ? '' : String(cfg.currentProjectCode).trim().toUpperCase();
    var usedByOthers = new Set();
    var maxRangeNum = 0;

    existing.forEach(function (raw) {
      var code = raw == null ? '' : String(raw).trim().toUpperCase();
      if (!code) return;
      if (code !== currentNorm) {
        usedByOthers.add(code);
      }
      var num = parseFrdyNumber(code);
      if (num !== null && num <= MAX_AUTO_RANGE_EXPANSION && num > maxRangeNum) {
        maxRangeNum = num;
      }
    });

    var serverAuto = cfg.nextAutoCode == null ? '' : String(cfg.nextAutoCode).trim().toUpperCase();
    var autoCode = (serverAuto && !usedByOthers.has(serverAuto))
      ? serverAuto
      : computeNextFrdyCode(existing);

    var autoNum = parseFrdyNumber(autoCode);
    if (autoNum !== null && autoNum <= MAX_AUTO_RANGE_EXPANSION && autoNum > maxRangeNum) {
      maxRangeNum = autoNum;
    }

    var rangeMax = minCount;
    if (maxRangeNum >= minCount) {
      rangeMax = Math.min(MAX_AUTO_RANGE_EXPANSION, maxRangeNum + 5);
    }

    var rawSelected = cfg.selectedCode != null && String(cfg.selectedCode).trim() !== ''
      ? String(cfg.selectedCode).trim().toUpperCase()
      : (currentNorm !== '' ? currentNorm : AUTO_CODE_VALUE);

    var options = [];
    var seen = new Set();

    // 1. Auto sequential option
    var autoLabel = lang === 'ar'
      ? ('تلقائي (التالي: ' + autoCode + ')')
      : ('Auto (Next: ' + autoCode + ')');

    options.push({
      value: AUTO_CODE_VALUE,
      label: autoLabel,
      disabled: false,
      selected: rawSelected === AUTO_CODE_VALUE,
      isAuto: true
    });

    // 2. FRDY-01 .. FRDY-10 (and dynamically beyond)
    var inUseSuffix = lang === 'ar' ? ' (مستخدم)' : ' (In Use)';
    var currentSuffix = lang === 'ar' ? ' (الحالي)' : ' (Current)';

    for (var i = 1; i <= rangeMax; i++) {
      var code = formatFrdyCode(i, 2);
      seen.add(code);
      var isCurrent = currentNorm !== '' && code === currentNorm;
      var inUse = usedByOthers.has(code);
      var label = code;
      if (isCurrent) {
        label = code + currentSuffix;
      } else if (inUse) {
        label = code + inUseSuffix;
      }

      options.push({
        value: code,
        label: label,
        disabled: inUse,
        selected: !inUse && rawSelected === code,
        inUse: inUse
      });
    }

    // 3. Extra codes: currentProjectCode (if outside range or non-FRDY), autoCode (if > rangeMax), user-added codes, selectedCode
    var extrasToEnsure = [];
    if (currentNorm) extrasToEnsure.push(currentNorm);
    if (autoCode && !seen.has(autoCode)) extrasToEnsure.push(autoCode);
    extra.forEach(function (c) {
      var norm = normalizeCustomProjectCode(c);
      if (norm && norm !== AUTO_CODE_VALUE) extrasToEnsure.push(norm);
    });
    if (rawSelected && rawSelected !== AUTO_CODE_VALUE && !seen.has(rawSelected)) {
      extrasToEnsure.push(rawSelected);
    }

    extrasToEnsure.forEach(function (code) {
      if (!code || seen.has(code)) return;
      seen.add(code);
      var isCurrent = currentNorm !== '' && code === currentNorm;
      var inUse = usedByOthers.has(code);
      var label = code;
      if (isCurrent) {
        label = code + currentSuffix;
      } else if (inUse) {
        label = code + inUseSuffix;
      }
      options.push({
        value: code,
        label: label,
        disabled: inUse,
        selected: !inUse && rawSelected === code,
        inUse: inUse
      });
    });

    // Ensure something is selected (fall back to Auto)
    if (!options.some(function (o) { return o.selected; })) {
      options[0].selected = true;
    }

    return options;
  }

  /**
   * Build the list of <option> configs for the Project Code select.
   *
   * @param {string[]} codes        Project codes from the `projects` table.
   * @param {string} [selectedCode] Code that should be pre-selected (edit mode).
   * @returns {Array<{value:string,label:string,disabled:boolean,selected:boolean}>}
   */
  function buildProjectCodeOptions(codes, selectedCode) {
    var list = Array.isArray(codes) ? codes : [];
    var selected = selectedCode == null ? '' : String(selectedCode).trim();

    var options = [{
      value: '',
      label: DEFAULT_OPTION_LABEL,
      disabled: true,
      selected: selected === ''
    }];

    var seen = new Set();
    list.forEach(function (raw) {
      var code = raw == null ? '' : String(raw).trim();
      if (!code) return;
      var key = code.toUpperCase();
      if (seen.has(key)) return; // de-duplicate case-insensitively
      seen.add(key);
      options.push({
        value: code,
        label: code,
        disabled: false,
        selected: selected !== '' && selected.toUpperCase() === key
      });
    });

    // If a selectedCode was requested but is not present in the list,
    // fall back to the default option so the select never shows a blank label.
    if (selected !== '' && !options.some(function (o) { return o.selected; })) {
      options[0].selected = true;
    }

    return options;
  }

  /**
   * Required-field validation for the Project Code select.
   *
   * @param {string} code
   * @returns {{valid:boolean,error:string}}
   */
  function validateRequiredProjectCode(code) {
    var value = code == null ? '' : String(code).trim();
    if (value === '') {
      return { valid: false, error: 'Project code is required' };
    }
    return { valid: true, error: '' };
  }

  return {
    DEFAULT_OPTION_LABEL: DEFAULT_OPTION_LABEL,
    AUTO_CODE_VALUE: AUTO_CODE_VALUE,
    DEFAULT_PRESET_MAX: DEFAULT_PRESET_MAX,
    formatFrdyCode: formatFrdyCode,
    parseFrdyNumber: parseFrdyNumber,
    normalizeCustomProjectCode: normalizeCustomProjectCode,
    isValidProjectCodeFormat: isValidProjectCodeFormat,
    computeNextFrdyCode: computeNextFrdyCode,
    buildFrdyDropdownOptions: buildFrdyDropdownOptions,
    buildProjectCodeOptions: buildProjectCodeOptions,
    validateRequiredProjectCode: validateRequiredProjectCode
  };
}));
