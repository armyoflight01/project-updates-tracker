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
    buildProjectCodeOptions: buildProjectCodeOptions,
    validateRequiredProjectCode: validateRequiredProjectCode
  };
}));
