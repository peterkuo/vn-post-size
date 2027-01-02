'use strict';

const el = id => document.getElementById(id);
const storageKey = 'vn-post-size.language';
const stateKey = 'vn-post-size.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  carrier: 'vnpost',
  divisor: 6000,
  lengthCm: 35,
  widthCm: 25,
  heightCm: 20,
  actualKg: 1.5
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function updateLawNotice() {
  const banner = el('lawWarning');
  banner.hidden = !needsLawReview();
  banner.textContent = currentLang() === 'en'
    ? 'Review due. Check the latest official guidance before using these estimates.'
    : 'Đã đến hạn rà soát. Hãy kiểm tra thông báo chính thức mới nhất trước khi dùng kết quả.';
  for (const node of document.querySelectorAll('.law-source')) {
    node.textContent = LAW_META.taxYear + ' · ' + LAW_META.authority;
    node.title = LAW_META.officialUrl;
  }
}
document.addEventListener('visibilitychange', updateLawNotice);
window.addEventListener('pageshow', updateLawNotice);

function translate() {
  updateLawNotice();
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'vn-post-size', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderDiagram(res) {
  const svg = el('parcelSvg');
  if (!svg) return;
  const t = messages[currentLang()];
  const { config, spec, longestCm, girthPlusLengthCm, volumetricKg, chargeableKg } = res;
  const { lengthCm, widthCm, heightCm, actualKg } = config;

  const nodes = [];

  // Left: proportional isometric parcel box (x: 24..210, y: 18..194)
  const maxDim = Math.max(lengthCm, widthCm, heightCm, 1);
  const scale = 88 / maxDim;
  const bx = Math.max(18, lengthCm * scale);
  const by = Math.max(14, widthCm * scale * 0.65);
  const bz = Math.max(14, heightCm * scale * 0.78);

  const cx = 112;
  const cy = 114;
  // Isometric projection vectors
  const dxL = -0.82 * bx * 0.55;
  const dyL = 0.42 * bx * 0.55;
  const dxW = 0.82 * by * 0.68;
  const dyW = 0.42 * by * 0.68;
  const dz = -bz * 0.78;

  const p0 = [cx, cy - dz * 0.35]; // front-bottom
  const pL = [p0[0] + dxL, p0[1] + dyL];
  const pW = [p0[0] + dxW, p0[1] + dyW];
  const pB = [pL[0] + dxW, pL[1] + dyW];

  const t0 = [p0[0], p0[1] + dz];
  const tL = [pL[0], pL[1] + dz];
  const tW = [pW[0], pW[1] + dz];
  const tB = [pB[0], pB[1] + dz];

  const poly = pts => pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const fillTop = res.status === 'oversized' ? '#faeae8' : res.billedBy === 'volumetric' ? '#fbf2e1' : '#e6eee9';
  const strokeCol = res.status === 'oversized' ? '#a63429' : res.billedBy === 'volumetric' ? '#9a5b13' : '#2f5746';

  nodes.push(svgEl('polygon', { points: poly([t0, tL, tB, tW]), fill: fillTop, stroke: strokeCol, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
  nodes.push(svgEl('polygon', { points: poly([t0, tL, pL, p0]), fill: '#fffef9', stroke: strokeCol, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
  nodes.push(svgEl('polygon', { points: poly([t0, tW, pW, p0]), fill: '#ebe8dd', stroke: strokeCol, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
  nodes.push(svgEl('text', {
    x: 112, y: 196, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11.5, 'font-weight': 600
  }, `${lengthCm} × ${widthCm} × ${heightCm} cm`));

  // Right: 4 crisp gauge bars (Weight Actual vs Vol, Longest side, L+Girth)
  const gx = 240;
  const gw = 372;
  const barH = 14;

  function addBar(y, title, valText, ratio, color, limitRatio = null) {
    nodes.push(svgEl('text', { x: gx, y: y - 5, fill: '#5b665e', 'font-size': 11.5, 'font-weight': 600 }, title));
    nodes.push(svgEl('text', { x: gx + gw, y: y - 5, 'text-anchor': 'end', fill: '#252f28', 'font-size': 11.5, 'font-weight': 700 }, valText));
    nodes.push(svgEl('rect', { x: gx, y, width: gw, height: barH, rx: 5, fill: '#ebe8dd' }));
    const w = Math.max(4, Math.min(1, ratio) * gw);
    nodes.push(svgEl('rect', { x: gx, y, width: w, height: barH, rx: 5, fill: color }));
    if (limitRatio !== null && limitRatio > 0 && limitRatio <= 1) {
      const lx = gx + limitRatio * gw;
      nodes.push(svgEl('line', {
        x1: lx, y1: y - 2, x2: lx, y2: y + barH + 2,
        stroke: '#a63429', 'stroke-width': 1.6, 'stroke-dasharray': '3 2'
      }));
    }
  }

  const maxWScale = Math.max(spec.stdMaxWeightKg, chargeableKg, 1) * 1.15;
  addBar(34, t.legendActual, `${actualKg.toFixed(2)} kg`, actualKg / maxWScale, '#2f5746', spec.stdMaxWeightKg / maxWScale);
  addBar(78, t.legendVol, `${volumetricKg.toFixed(2)} kg`, volumetricKg / maxWScale, '#c27820', spec.stdMaxWeightKg / maxWScale);

  const sideLimit = spec.stdMaxSideCm;
  const maxSideScale = Math.max(sideLimit * 1.15, longestCm, 1);
  addBar(
    126,
    t.bdSizeRatio.split('/')[0].trim(),
    `${longestCm} / ${sideLimit} cm`,
    longestCm / maxSideScale,
    longestCm > spec.hardMaxSideCm ? '#a63429' : longestCm > sideLimit ? '#c27820' : '#2f5746',
    sideLimit / maxSideScale
  );

  const girthLimit = spec.hardMaxGirthLengthCm;
  const maxGirthScale = Math.max(girthLimit * 1.1, girthPlusLengthCm, 1);
  addBar(
    174,
    'L + 2(W+H)',
    `${girthPlusLengthCm} / ${girthLimit} cm`,
    girthPlusLengthCm / maxGirthScale,
    girthPlusLengthCm > girthLimit ? '#a63429' : '#2f5746',
    girthLimit / maxGirthScale
  );

  svg.replaceChildren(...nodes);
}

function validateParcel() {
  const bad = document.querySelector('.controls-card input:invalid');
  const warning = el('parcelError');
  warning.hidden = !bad;
  document.querySelector('.hero-card').hidden = !!bad;
  document.querySelector('.chart-card').hidden = !!bad;
  el('copySummary').disabled = !!bad;
  if (!bad) return;
  const label = document.querySelector('label[for="' + bad.id + '"]');
  warning.textContent = (label?.textContent || bad.id) + ' · ' + bad.min + '–' + bad.max + ' · Δ ' + bad.step;
  el('chargeableValue').textContent = '—';
  el('statusPill').textContent = '';
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateParcel(state);
  state = res.config;

  const pill = el('statusPill');
  const statusMap = {
    ok: t.statusOk,
    volume: t.statusVolume,
    bulky: t.statusBulky,
    oversized: res.flags.includes('weightHard')
      ? (currentLang() === 'vi' ? 'Vượt khối lượng tối đa' : 'Over weight limit') +
        (res.flags.some(flag => flag === 'sideHard' || flag === 'girthHard') ? ' · ' + t.statusOversized : '')
      : t.statusOversized
  };
  pill.dataset.status = res.status;
  pill.textContent = statusMap[res.status];

  el('chargeableValue').textContent = res.chargeableKg.toFixed(2) + ' ' + t.kgUnit;
  if (res.billedBy === 'volumetric') {
    el('billedBasis').textContent = t.billedVol.replace('{diff}', Math.abs(res.diffKg).toFixed(2));
  } else if (res.billedBy === 'actual') {
    el('billedBasis').textContent = t.billedAct;
  } else {
    el('billedBasis').textContent = t.billedEq;
  }

  el('actualVsVolValue').textContent = t.actualVsVolFmt
    .replace('{act}', state.actualKg.toFixed(2))
    .replace('{vol}', res.volumetricKg.toFixed(2));

  for (const btn of document.querySelectorAll('[data-carrier]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.carrier === state.carrier));
  }
  for (const btn of document.querySelectorAll('[data-divisor]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.divisor) === state.divisor));
  }

  const syncNum = (id, val) => {
    const inp = el(id);
    if (document.activeElement !== inp) inp.value = String(val);
  };
  syncNum('len', state.lengthCm);
  syncNum('wid', state.widthCm);
  syncNum('hei', state.heightCm);
  syncNum('wt', state.actualKg);

  el('bdVolWeight').textContent = res.volumetricKg.toFixed(2) + ' ' + t.kgUnit;
  el('bdBoxVol').textContent = Math.round(res.volumeCm3).toLocaleString('en-US') + ' cm³';
  el('bdSizeRatio').textContent = `${res.longestCm} / ${res.girthPlusLengthCm} ${t.cmUnit}`;

  if (res.billedBy !== 'volumetric') {
    el('bdPackTip').textContent = t.packTipOk;
  } else if (res.maxSafeHeightCm >= 1) {
    el('bdPackTip').textContent = t.packTipHeight.replace('{h}', String(res.maxSafeHeightCm));
  } else {
    el('bdPackTip').textContent = t.packTipTooSmall;
  }

  renderDiagram(res);
  validateParcel();
}

// Carrier & Divisor events
for (const btn of document.querySelectorAll('[data-carrier]')) {
  btn.onclick = () => {
    const carrier = btn.dataset.carrier;
    if (carrier === state.carrier) return;
    const defaultDiv = CARRIERS[carrier].defaultDivisor;
    state = normalizeConfig({ ...state, carrier, divisor: defaultDiv });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-divisor]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, divisor: Number(btn.dataset.divisor) });
    saveState();
    render();
  };
}

function wireStepper(inputId, downId, upId, field, step, minVal) {
  el(downId).onclick = () => {
    state = normalizeConfig({ ...state, [field]: Math.max(minVal, state[field] - step) });
    saveState();
    render();
  };
  el(upId).onclick = () => {
    state = normalizeConfig({ ...state, [field]: state[field] + step });
    saveState();
    render();
  };
  el(inputId).oninput = () => {
    if (!el(inputId).validity.valid) return validateParcel();
    const v = Number(el(inputId).value);
    if (Number.isFinite(v) && v >= minVal) {
      state = normalizeConfig({ ...state, [field]: v });
      saveState();
      render();
    }
  };

}

wireStepper('len', 'lenDown', 'lenUp', 'lengthCm', 5, 1);
wireStepper('wid', 'widDown', 'widUp', 'widthCm', 5, 1);
wireStepper('hei', 'heiDown', 'heiUp', 'heightCm', 5, 1);
wireStepper('wt', 'wtDown', 'wtUp', 'actualKg', 0.5, 0.1);

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = evaluateParcel(state);
  const carrierName = state.carrier === 'vnpost' ? t.carrierVnpost
    : state.carrier === 'vtp' ? t.carrierVtp : t.carrierGhtk;
  const statusMap = {
    ok: t.statusOk,
    volume: t.statusVolume,
    bulky: t.statusBulky,
    oversized: res.flags.includes('weightHard')
      ? (currentLang() === 'vi' ? 'Vượt khối lượng tối đa' : 'Over weight limit') +
        (res.flags.some(flag => flag === 'sideHard' || flag === 'girthHard') ? ' · ' + t.statusOversized : '')
      : t.statusOversized
  };
  const text = t.summaryTemplate
    .replace('{carrier}', carrierName)
    .replace('{divisor}', String(state.divisor))
    .replace('{l}', String(state.lengthCm))
    .replace('{w}', String(state.widthCm))
    .replace('{h}', String(state.heightCm))
    .replace('{vol}', Math.round(res.volumeCm3).toLocaleString('en-US'))
    .replace('{act}', state.actualKg.toFixed(2))
    .replace('{volKg}', res.volumetricKg.toFixed(2))
    .replace('{chg}', res.chargeableKg.toFixed(2))
    .replace('{status}', statusMap[res.status]);

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { canUndo: true, durationMs: 3600 });
};

if (undoBtn) {
  undoBtn.onclick = () => {
    if (!lastUndoSnapshot) return;
    state = normalizeConfig(lastUndoSnapshot);
    lastUndoSnapshot = null;
    saveState();
    render();
    toast.classList.remove('show', 'has-action');
    undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  };
}

translate();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
