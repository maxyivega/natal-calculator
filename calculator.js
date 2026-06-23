/*
  NATAL — Financing Calculator
  Shared logic file — hosted on GitHub Pages
  https://USERNAME.github.io/natal-calculator/calculator.js

  HOW IT WORKS:
  Each Squarespace product page sets window.NC_CONFIG with 3 per-lot values,
  then loads this script. This file injects all CSS and runs the full calculator.

  To update design or logic across ALL listings: edit this file and push to GitHub.
  To reprice a lot: change pricePerSqm in that page's Code Block only.

  Last updated: 2026-06-23 01:00
*/

(function () {

  /* ================================================================
     GLOBAL DEFAULTS
     These apply to every listing. Edit here to change across all pages.
     Per-lot overrides (community, lotSqm, pricePerSqm) come from
     window.NC_CONFIG set inline on each product page.
     ================================================================ */

  var DEFAULTS = {
    community        : 'NATAL',
    lotSqm           : 0,
    pricePerSqm      : 0,
    minDownPct       : 10,
    minTermYears     : 1,
    maxTermYears     : 14,
    cashDiscountRate : 0.55,
    termDiscountPerYear : 0.01,
    downBonusTiers: [
      { minDownPct: 95, bonusRate: 0.51 },
      { minDownPct: 90, bonusRate: 0.48 },
      { minDownPct: 85, bonusRate: 0.45 },
      { minDownPct: 80, bonusRate: 0.42 },
      { minDownPct: 75, bonusRate: 0.39 },
      { minDownPct: 70, bonusRate: 0.36 },
      { minDownPct: 65, bonusRate: 0.33 },
      { minDownPct: 60, bonusRate: 0.30 },
      { minDownPct: 55, bonusRate: 0.27 },
      { minDownPct: 50, bonusRate: 0.24 },
      { minDownPct: 45, bonusRate: 0.21 },
      { minDownPct: 40, bonusRate: 0.18 },
      { minDownPct: 35, bonusRate: 0.15 },
      { minDownPct: 30, bonusRate: 0.12 },
      { minDownPct: 25, bonusRate: 0.09 },
      { minDownPct: 20, bonusRate: 0.06 },
      { minDownPct: 15, bonusRate: 0.03 },
      { minDownPct: 10, bonusRate: 0.00 },
    ],
  };

  // Merge per-lot config over defaults
  var CONFIG = {};
  for (var k in DEFAULTS) { CONFIG[k] = DEFAULTS[k]; }
  var perLot = window.NC_CONFIG || {};
  for (var k in perLot) { CONFIG[k] = perLot[k]; }


  /* ================================================================
     CSS INJECTION
     ================================================================ */

  var css = [
    '#nc, #nc * { box-sizing: border-box; }',
    '#nc h2, #nc p { margin: 0; padding: 0; }',

    '#nc {',
    '  --c-bg:          #FFFFFF;',
    '  --c-text:        #111111;',
    '  --c-muted:       #888888;',
    '  --c-border:      #DDDDDD;',
    '  --c-accent:      #111111;',
    '  --c-green:       #2D9A6E;',
    '  --c-green-track: #74C69D;',
    '  --c-green-bg:    #EAFAF1;',
    '  --font: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, "Segoe UI", Arial, sans-serif;',
    '  font-family: var(--font);',
    '  max-width: 600px;',
    '  margin: 0 auto;',
    '  padding: 80px 56px;',
    '  background: var(--c-bg);',
    '}',

    '.nc-community { display: block; font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: var(--c-muted); font-weight: 600; margin-bottom: 20px; }',
    '.nc-title { font-size: 32px; font-weight: 300; color: var(--c-text); line-height: 1.15; margin-bottom: 14px; letter-spacing: -0.01em; }',
    '.nc-subtitle { font-size: 14px; color: var(--c-muted); margin-bottom: 72px; }',
    '.nc-inputs { margin-bottom: 0; }',
    '.nc-field { margin-bottom: 64px; }',
    '.nc-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0; }',
    '#nc-your-price-row { margin-top: 14px; }',
    '.nc-row-right { display: flex; align-items: baseline; gap: 12px; }',
    '.nc-label { font-size: 10px; letter-spacing: 0.20em; text-transform: uppercase; color: var(--c-muted); font-weight: 600; font-family: var(--font); }',
    '.nc-val { font-size: 22px; font-weight: 400; color: var(--c-text); letter-spacing: -0.01em; }',
    '.nc-val-secondary { font-size: 15px; color: var(--c-muted); }',
    '.nc-val-note { font-size: 12px; color: var(--c-muted); letter-spacing: 0.01em; }',

    '.nc-sqm-price-row { margin-top: 18px; }',
    '#nc-price-sqm-val { color: var(--c-green); }',
    '#nc-your-price-val  { color: var(--c-green); }',
    '#nc-your-price-note { color: var(--c-green); opacity: 0.8; }',

    '.nc-savings-active .nc-result-label { color: var(--c-green) !important; }',
    '.nc-savings-active .nc-result-num   { color: var(--c-green) !important; }',
    '.nc-result-cell .nc-result-label, .nc-result-cell .nc-result-num { transition: color 0.2s ease; }',

    '.nc-price-bar { height: 1px; background: var(--c-border); margin-top: 24px; }',

    '#nc .nc-slider { -webkit-appearance: none; appearance: none; width: 100%; height: 1px; background: var(--c-border); border-radius: 1px; outline: none; cursor: pointer; display: block; margin-top: 24px; margin-bottom: 18px; }',
    '#nc .nc-slider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 22px; height: 22px; border-radius: 50%; background: var(--c-accent); cursor: pointer; border: 3px solid var(--c-bg); box-shadow: 0 1px 8px rgba(0,0,0,0.18); transition: transform 0.12s ease; }',
    '#nc .nc-slider::-webkit-slider-thumb:active { transform: scale(1.15); }',
    '#nc .nc-slider::-moz-range-thumb { width: 22px; height: 22px; border-radius: 50%; background: var(--c-accent); cursor: pointer; border: 3px solid var(--c-bg); box-shadow: 0 1px 8px rgba(0,0,0,0.18); }',

    '.nc-range-ends { display: flex; justify-content: space-between; font-size: 11px; color: var(--c-muted); letter-spacing: 0.02em; }',
    '.nc-divider { height: 1px; background: var(--c-border); margin: 16px 0 68px; }',

    '.nc-results { border: 1px solid var(--c-border); border-radius: 6px; padding: 64px 52px 60px; }',
    '.nc-result-primary { text-align: center; padding-bottom: 56px; border-bottom: 1px solid var(--c-border); margin-bottom: 56px; }',
    '.nc-result-label { font-size: 10px; letter-spacing: 0.20em; text-transform: uppercase; color: var(--c-muted); font-weight: 600; margin-bottom: 20px; font-family: var(--font); }',
    '.nc-result-big { font-size: 64px; font-weight: 200; color: var(--c-text); letter-spacing: -0.03em; line-height: 1; transition: all 0.15s ease; }',
    '.nc-result-sub { font-size: 14px; color: var(--c-muted); margin-top: 18px; }',
    '.nc-result-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 44px; margin-bottom: 52px; }',
    '.nc-result-cell .nc-result-label { margin-bottom: 12px; }',
    '.nc-result-num { font-size: 21px; font-weight: 400; color: var(--c-text); letter-spacing: -0.01em; }',

    '.nc-badge { border-radius: 4px; padding: 28px 32px; transition: border-color 0.25s ease, background 0.25s ease; }',
    '.nc-badge-default { border: 1px dashed var(--c-border); background: transparent; }',
    '.nc-badge-active { border: 1px solid var(--c-green-track); background: var(--c-green-bg); }',
    '.nc-badge-title { font-size: 10px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; margin-bottom: 10px; transition: color 0.2s ease; font-family: var(--font); }',
    '.nc-badge-default .nc-badge-title { color: var(--c-muted); }',
    '.nc-badge-active  .nc-badge-title { color: var(--c-green); }',
    '.nc-badge-note { font-size: 13px; line-height: 1.7; }',
    '.nc-badge-default .nc-badge-note { color: var(--c-muted); }',
    '.nc-badge-active  .nc-badge-note { color: var(--c-text); }',

    '.nc-hidden { display: none !important; }',

    '@media (max-width: 640px) {',
    '  #nc { padding: 64px 40px; }',
    '  .nc-results { padding: 52px 40px 48px; }',
    '  .nc-result-big { font-size: 54px; }',
    '  .nc-result-grid { gap: 36px; }',
    '}',
    '@media (max-width: 420px) {',
    '  #nc { padding: 48px 24px; }',
    '  .nc-title { font-size: 26px; }',
    '  .nc-subtitle { margin-bottom: 56px; }',
    '  .nc-field { margin-bottom: 52px; }',
    '  .nc-divider { margin: 12px 0 56px; }',
    '  .nc-results { padding: 44px 28px 40px; }',
    '  .nc-result-primary { padding-bottom: 44px; margin-bottom: 44px; }',
    '  .nc-result-big { font-size: 48px; }',
    '  .nc-result-grid { gap: 28px; margin-bottom: 40px; }',
    '  .nc-badge { padding: 22px 24px; }',
    '}',
  ].join('\n');

  var styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);


  /* ================================================================
     HELPERS
     ================================================================ */

  function fmtUSD(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  function fmtUSDExact(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtYears(n) {
    return n + (n === 1 ? ' year' : ' years');
  }

  function fmtPct(rate) {
    return Math.round(rate * 100) + '%';
  }

  function getDownBonusRate(downPct) {
    var tiers = CONFIG.downBonusTiers;
    for (var i = 0; i < tiers.length; i++) {
      if (downPct >= tiers[i].minDownPct) return tiers[i].bonusRate;
    }
    return 0;
  }

  function getTermDiscountRate(termYrs) {
    return Math.max(0, (CONFIG.maxTermYears - termYrs) * CONFIG.termDiscountPerYear);
  }


  /* ================================================================
     SLIDER FILLS
     ================================================================ */

  var GREEN = '#74C69D';
  var GRAY  = '#DDDDDD';

  function updateSliderFills(downPct, termYrs, isCash) {
    var downFill = (downPct - CONFIG.minDownPct) / (100 - CONFIG.minDownPct) * 100;
    downSlider.style.background =
      'linear-gradient(to right,' +
      GREEN + ' 0%,' + GREEN + ' ' + downFill + '%,' +
      GRAY  + ' ' + downFill + '%,' + GRAY + ' 100%)';

    if (!isCash) {
      var termSpan = CONFIG.maxTermYears - CONFIG.minTermYears;
      var termFill = (CONFIG.maxTermYears - termYrs) / termSpan * 100;
      var grayEnd  = 100 - termFill;
      termSlider.style.background =
        'linear-gradient(to right,' +
        GRAY  + ' 0%,' + GRAY  + ' ' + grayEnd + '%,' +
        GREEN + ' ' + grayEnd + '%,' + GREEN + ' 100%)';
    }
  }


  /* ================================================================
     ELEMENT REFERENCES
     ================================================================ */

  var root           = document.getElementById('nc');
  var lotSqmVal      = root.querySelector('#nc-lot-sqm-val');
  var priceSqmVal    = root.querySelector('#nc-price-sqm-val');
  var communityLabel = root.querySelector('#nc-community-label');
  var fixedPriceVal  = root.querySelector('#nc-fixed-price-val');
  var yourPriceRow   = root.querySelector('#nc-your-price-row');
  var yourPriceVal   = root.querySelector('#nc-your-price-val');
  var yourPriceNote  = root.querySelector('#nc-your-price-note');
  var downSlider     = root.querySelector('#nc-down-slider');
  var downPctVal     = root.querySelector('#nc-down-pct-val');
  var downDollarVal  = root.querySelector('#nc-down-dollar-val');
  var downRangeEnds  = root.querySelector('#nc-down-range-ends');
  var termSlider     = root.querySelector('#nc-term-slider');
  var termField      = root.querySelector('#nc-term-field');
  var termVal        = root.querySelector('#nc-term-val');
  var termRangeEnds  = root.querySelector('#nc-term-range-ends');
  var primaryLabel   = root.querySelector('#nc-primary-label');
  var monthlyEl      = root.querySelector('#nc-monthly');
  var primarySub     = root.querySelector('#nc-primary-sub');
  var downResult     = root.querySelector('#nc-down-result');
  var financedResult = root.querySelector('#nc-financed-result');
  var totalResult    = root.querySelector('#nc-total-result');
  var savingsResult  = root.querySelector('#nc-savings-result');
  var savingsCell    = root.querySelector('#nc-savings-cell');
  var badge          = root.querySelector('#nc-badge');
  var badgeTitle     = root.querySelector('#nc-badge-title');
  var badgeNote      = root.querySelector('#nc-badge-note');


  /* ================================================================
     INIT
     ================================================================ */

  communityLabel.textContent = CONFIG.community;
  fixedPriceVal.textContent  = fmtUSDExact(CONFIG.lotSqm * CONFIG.pricePerSqm);
  lotSqmVal.textContent      = CONFIG.lotSqm.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  downSlider.min   = CONFIG.minDownPct;
  downSlider.max   = 100;
  downSlider.value = CONFIG.minDownPct;
  downRangeEnds.children[0].textContent = CONFIG.minDownPct + '%';
  downRangeEnds.children[1].textContent = '100% — Cash';

  termSlider.min   = CONFIG.minTermYears;
  termSlider.max   = CONFIG.maxTermYears;
  termSlider.value = CONFIG.maxTermYears;
  termRangeEnds.children[0].textContent = fmtYears(CONFIG.minTermYears);
  termRangeEnds.children[1].textContent = fmtYears(CONFIG.maxTermYears);


  /* ================================================================
     CALCULATE
     ================================================================ */

  function calculate() {
    var list    = CONFIG.lotSqm * CONFIG.pricePerSqm;
    var downPct = parseInt(downSlider.value, 10);
    var termYrs = parseInt(termSlider.value, 10);
    var isCash  = downPct >= 100;

    // ── Cash path ──
    if (isCash) {
      var cashSaving = list * CONFIG.cashDiscountRate;
      var cashTotal  = list - cashSaving;

      downPctVal.textContent    = '100%';
      downDollarVal.textContent = fmtUSD(cashTotal);
      yourPriceRow.classList.add('nc-hidden');
      termField.classList.add('nc-hidden');
      updateSliderFills(100, CONFIG.maxTermYears, true);

      priceSqmVal.textContent    = '$' + Math.round(cashTotal / CONFIG.lotSqm) + ' / m²';

      downResult.textContent     = fmtUSD(cashTotal);
      financedResult.textContent = '—';
      totalResult.textContent    = fmtUSD(cashTotal);
      savingsResult.textContent  = fmtUSD(cashSaving);
      savingsCell.classList.add('nc-savings-active');

      primaryLabel.textContent = 'Total Purchase Price';
      monthlyEl.textContent    = fmtUSD(cashTotal);
      primarySub.textContent   = 'Full cash payment — best available rate';

      badge.className        = 'nc-badge nc-badge-active';
      badgeTitle.textContent = 'Cash Purchase — ' + fmtPct(CONFIG.cashDiscountRate) + ' Off';
      badgeNote.textContent  = 'Paying in full qualifies you for our best rate. You save ' + fmtUSD(cashSaving) + '.';
      return;
    }

    // ── Financed path ──
    var downBonus     = getDownBonusRate(downPct);
    var termRate      = getTermDiscountRate(termYrs);
    var effPrice      = list * (1 - downBonus);
    var downAmt       = effPrice * (downPct / 100);
    var financed      = effPrice - downAmt;
    var termSaving    = financed * termRate;
    var finalFinanced = financed - termSaving;
    var monthly       = finalFinanced / (termYrs * 12);
    var totalPaid     = downAmt + finalFinanced;
    var totalSaving   = list - totalPaid;
    var hasDown       = downBonus > 0;
    var hasTerm       = termRate  > 0;

    downPctVal.textContent    = downPct + '%';
    downDollarVal.textContent = fmtUSD(downAmt);
    termVal.textContent       = fmtYears(termYrs);
    termField.classList.remove('nc-hidden');
    updateSliderFills(downPct, termYrs, false);

    // Your Price — shows total cost whenever any discount is active
    if (totalSaving > 0) {
      yourPriceRow.classList.remove('nc-hidden');
      yourPriceVal.textContent  = fmtUSD(totalPaid);
      if (hasDown && hasTerm) {
        yourPriceNote.textContent = '(down + term discount)';
      } else if (hasDown) {
        yourPriceNote.textContent = '(' + fmtPct(downBonus) + ' off list)';
      } else {
        yourPriceNote.textContent = '(' + fmtPct(termRate) + ' off financed)';
      }
    } else {
      yourPriceRow.classList.add('nc-hidden');
    }

    priceSqmVal.textContent    = '$' + Math.round(totalPaid / CONFIG.lotSqm) + ' / m²';

    downResult.textContent     = fmtUSD(downAmt);
    financedResult.textContent = fmtUSD(finalFinanced);
    totalResult.textContent    = fmtUSD(totalPaid);
    savingsResult.textContent  = totalSaving > 0 ? fmtUSD(totalSaving) : '—';
    savingsCell.classList.toggle('nc-savings-active', totalSaving > 0);

    primaryLabel.textContent = 'Monthly Payment';
    monthlyEl.textContent    = fmtUSD(monthly);
    primarySub.textContent   = 'per month for ' + fmtYears(termYrs);

    if (hasDown && hasTerm) {
      badge.className        = 'nc-badge nc-badge-active';
      badgeTitle.textContent = 'Down Payment + Term Discount';
      badgeNote.textContent  =
        fmtPct(downBonus) + ' off list price from your down payment commitment, ' +
        'plus ' + fmtPct(termRate) + ' off your financed balance from your ' +
        fmtYears(termYrs) + ' term. You save ' + fmtUSD(totalSaving) + ' total.';
    } else if (hasDown) {
      badge.className        = 'nc-badge nc-badge-active';
      badgeTitle.textContent = 'Down Payment Discount — ' + fmtPct(downBonus) + ' Off';
      badgeNote.textContent  =
        'Your ' + downPct + '% down payment commitment earns ' +
        fmtPct(downBonus) + ' off list price. ' +
        'Shorten your term to stack an additional discount. ' +
        'You save ' + fmtUSD(totalSaving) + '.';
    } else if (hasTerm) {
      badge.className        = 'nc-badge nc-badge-active';
      badgeTitle.textContent = fmtYears(termYrs) + ' Term Discount — ' + fmtPct(termRate) + ' Off Financed';
      badgeNote.textContent  =
        'Financing for ' + fmtYears(termYrs) + ' earns ' +
        fmtPct(termRate) + ' off your financed balance. ' +
        'Increase your down payment to stack an additional discount. ' +
        'You save ' + fmtUSD(totalSaving) + '.';
    } else {
      badge.className        = 'nc-badge nc-badge-default';
      badgeTitle.textContent = 'Standard Rate';
      badgeNote.textContent  =
        'Increase your down payment to 15% or more, or shorten your term ' +
        'below 14 years to unlock a discount.';
    }
  }

  downSlider.addEventListener('input', calculate);
  termSlider.addEventListener('input', calculate);
  calculate();

})();
