
'use strict';
const $ = id => document.getElementById(id);
// Shared limits and validation
const MAX_CURRENCIES = 10;
const MAX_INTEGER_DIGITS = 15;
const MAX_FRACTION_DIGITS = 10;
const AMOUNT_PATTERN = /^\d{0,15}(\.\d{0,10})?$/;
// Local upstream SVG masks inherit the control's current color.
const icon = k => `<span class="material-icon" aria-hidden="true" style="mask-image:url('assets/icons/material-${k}.svg?v=20261126-2');-webkit-mask-image:url('assets/icons/material-${k}.svg?v=20261126-2')"></span>`;
$('refresh').innerHTML = icon('refresh');
$('swap').innerHTML = icon('swap');
$('add').innerHTML = icon('plus') + ' Add currency';
$('close').innerHTML = icon('close');
$('searchIcon').innerHTML = icon('search');
$('rateInfo').innerHTML = icon('info');
$('historyToggle').innerHTML = icon('history');
$('shareToggle').innerHTML = icon('share');
// One tooltip controller for icon actions, timestamps and rate information.
const tooltip = $('sharedTooltip');
const TOOLTIP_HOVER_DELAY = 650;
let tipAnchor = null, tipFocus = null, tipHover = null, tipTouch = null, tipTimer = 0, tipShowTimer = 0, tipDescribedFocus = null;
function cancelTooltipShow() { clearTimeout(tipShowTimer); tipShowTimer = 0; }
const tipTarget = el => el instanceof Element ? el.closest('[data-tooltip]') : null;
function positionTooltip() {
    if (!tipAnchor || !tipAnchor.isConnected || !tipAnchor.getClientRects().length || tipAnchor.closest('[hidden]')) {
        hideTooltip();
        return;
    }
    const r = tipAnchor.getBoundingClientRect(), w = tooltip.offsetWidth, h = tooltip.offsetHeight;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) {
        hideTooltip();
        return;
    }
    const left = Math.max(8, Math.min(innerWidth - w - 8, r.left + (r.width - w) / 2));
    const above = r.top - h - 6, below = r.bottom + 6;
    tooltip.style.left = left + 'px';
    tooltip.style.top = Math.max(8, Math.min(innerHeight - h - 8, above >= 8 ? above : below)) + 'px';
}
function hideTooltip() {
    cancelTooltipShow();
    clearTimeout(tipTimer);
    if (tipAnchor) {
        tipAnchor.removeAttribute('aria-describedby');
        if (tipAnchor.id === 'rateInfo')
            tipAnchor.setAttribute('aria-expanded', 'false');
    }
    if (tipDescribedFocus)
        tipDescribedFocus.removeAttribute('aria-describedby');
    tipDescribedFocus = null;
    tipAnchor = null;
    tooltip.hidden = true;
}
function resetTooltip() { tipHover = null; tipFocus = null; tipTouch = null; hideTooltip(); }
function showTooltip(el) {
    cancelTooltipShow();
    clearTimeout(tipTimer);
    if (!el || !el.isConnected || el.disabled || !el.dataset.tooltip)
        return;
    if (tipAnchor !== el)
        hideTooltip();
    tipAnchor = el;
    // A modal dialog occupies the top layer, so its tooltips must live inside it.
    const host = el.closest('dialog[open]') || document.body;
    if (tooltip.parentElement !== host)
        host.append(tooltip);
    tooltip.textContent = el.dataset.tooltip;
    tooltip.toggleAttribute('data-long', el.hasAttribute('data-tooltip-long'));
    tooltip.hidden = false;
    el.setAttribute('aria-describedby', tooltip.id);
    if (tipFocus && tipFocus !== el && tipFocus.contains(el)) {
        tipFocus.setAttribute('aria-describedby', tooltip.id);
        tipDescribedFocus = tipFocus;
    }
    if (el.id === 'rateInfo')
        el.setAttribute('aria-expanded', 'true');
    positionTooltip();
}
function leaveTooltip() { clearTimeout(tipTimer); tipTimer = setTimeout(() => { if (!tipHover && !tipFocus && !tipTouch && !tooltip.matches(':hover'))
    hideTooltip(); }, 180); }
document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch')
        return;
    if (tooltip.contains(e.target)) {
        clearTimeout(tipTimer);
        return;
    }
    const el = tipTarget(e.target);
    if (!el || el === tipTarget(e.relatedTarget))
        return;
    tipHover = el;
    tipTouch = null;
    cancelTooltipShow();
    clearTimeout(tipTimer);
    if (tipAnchor === el && !tooltip.hidden)
        return;
    if (tipAnchor)
        hideTooltip();
    // Only show after the pointer has stayed on the same control.
    tipShowTimer = setTimeout(() => { tipShowTimer = 0; if (tipHover === el && el.isConnected && el.getClientRects().length && !el.closest('[hidden]'))
        showTooltip(el); }, TOOLTIP_HOVER_DELAY);
});
document.addEventListener('pointerout', e => {
    if (e.pointerType === 'touch')
        return;
    if (tooltip.contains(e.target)) {
        if (!tooltip.contains(e.relatedTarget))
            leaveTooltip();
        return;
    }
    const el = tipTarget(e.target);
    if (!el || el === tipTarget(e.relatedTarget))
        return;
    if (tipHover === el) {
        tipHover = null;
        cancelTooltipShow();
    }
    leaveTooltip();
});
document.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible'))
        return;
    const el = tipTarget(e.target) || e.target.querySelector?.('time[data-tooltip]');
    if (el) {
        tipFocus = e.target;
        showTooltip(el);
    }
});
document.addEventListener('focusout', e => { if (tipFocus === e.target) {
    tipFocus.removeAttribute('aria-describedby');
    tipFocus = null;
    leaveTooltip();
} });
document.addEventListener('pointerdown', e => {
    if (tooltip.contains(e.target))
        return;
    const el = tipTarget(e.target);
    if (el?.hasAttribute('data-tooltip-touch'))
        return;
    resetTooltip();
});
$('rateInfo').addEventListener('click', e => {
    if (e.pointerType === 'mouse' || (tipHover && e.detail !== 0))
        return;
    if (e.detail === 0) {
        showTooltip($('rateInfo'));
        return;
    }
    if (tipTouch) {
        tipTouch = null;
        hideTooltip();
    }
    else {
        tipTouch = $('rateInfo');
        showTooltip(tipTouch);
    }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') {
    cancelTooltipShow();
    if (!tooltip.hidden) {
        resetTooltip();
        e.preventDefault();
        e.stopImmediatePropagation();
    }
} }, true);
window.addEventListener('resize', () => { if (!tooltip.hidden)
    positionTooltip(); });
window.addEventListener('scroll', () => { if (!tooltip.hidden)
    positionTooltip(); }, true);
$('picker').addEventListener('close', () => { if ($('picker').contains(tooltip)) {
    resetTooltip();
    document.body.append(tooltip);
} });
const flagRegions = { EUR: 'EU', ANG: 'CW', XCG: 'CW', XAF: null, XOF: null, XCD: null, XPF: null, XDR: null, XAU: null, XAG: null, XPT: null, XPD: null, XXX: null, XSU: null, XUA: null, XTS: null };
const flagAssets = new Set('AD AE AF AL AM AO AR AU AW AX AZ BA BB BD BG BH BI BM BN BO BR BS BT BW BY BZ CA CD CH CL CM CN CO CR CU CV CW CZ DJ DK DO DZ EG ER ET EU FI FJ FK GB GE GG GH GI GM GN GT GY HK HN HR HT HU IC ID IL IM IN IQ IR IS JE JM JO JP KE KG KH KM KP KR KW KY KZ LA LB LK LR LS LT LY MA MD MG MK MM MN MO MR MU MV MW MX MY MZ NA NG NI NO NP NZ OM PA PE PG PH PK PL PY QA RO RS RU RW SA SB SC SD SE SG SH SL SN SO SR SS ST SV SY SZ TH TJ TM TN TO TR TT TW TZ UA UG UN US UY UZ VE VN VU WS YE ZA ZM ZW'.split(' '));
function flag(c) { const region = Object.hasOwn(flagRegions, c) ? flagRegions[c] : c.slice(0, 2); return `<span class="flagbadge" aria-hidden="true">${flagAssets.has(region) ? `<img alt="" draggable="false" src="assets/flags/${region.toLowerCase()}.svg?v=20261126-2">` : icon('globe')}</span>`; }
// Storage and frequently used currencies
const PREF = 'longanancial.currency.prefs.v1', CACHE = 'longanancial.currency.rates.v1', USAGE = 'longanancial.currency.usage.v1';
function read(key) { try {
    return JSON.parse(localStorage.getItem(key));
}
catch {
    return null;
} }
function write(key, value) { try {
    localStorage.setItem(key, JSON.stringify(value));
}
catch { } }
const validCode = c => typeof c === 'string' && /^[A-Z]{3}$/.test(c);
const usage = Object.create(null);
const savedUsage = read(USAGE);
if (savedUsage && typeof savedUsage === 'object')
    for (const [c, v] of Object.entries(savedUsage))
        if (validCode(c) && Number.isSafeInteger(v?.count) && v.count > 0 && Number.isFinite(v.last))
            usage[c] = { count: v.count, last: v.last };
function recordUse(c) { usage[c] = { count: Math.min(Number.MAX_SAFE_INTEGER, (usage[c]?.count || 0) + 1), last: Date.now() }; write(USAGE, usage); }
function topUsed(list) { return list.filter(c => usage[c] && rates[c] > 0 && !codes.includes(c)).sort((a, b) => usage[b].count - usage[a].count || usage[b].last - usage[a].last || a.localeCompare(b)).slice(0, 3); }
// Converter state and shared-link parsing
const stored = read(PREF);
let codes = Array.isArray(stored?.codes) ? [...new Set(stored.codes.filter(validCode))].slice(0, MAX_CURRENCIES) : ['USD', 'EUR'];
if (codes.length < 2)
    codes = ['USD', 'EUR'];
let anchor = codes.includes(stored?.anchor) ? stored.anchor : codes[0];
let raw = typeof stored?.raw === 'string' && AMOUNT_PATTERN.test(stored.raw) ? stored.raw : '100';
// A valid shared conversion takes precedence over saved converter preferences.
function parseShared(search) {
    const p = new URLSearchParams(search);
    if (!p.has('from') || !p.has('to') || !p.has('amount'))
        return null;
    const extras = p.get('extra');
    const list = [p.get('from'), p.get('to'), ...(extras ? extras.split(',') : [])];
    const a = p.get('anchor') ?? list[0], n = p.get('amount');
    if (list.length > MAX_CURRENCIES || !list.every(validCode) || new Set(list).size !== list.length || !list.includes(a) || !AMOUNT_PATTERN.test(n) || !/[0-9]/.test(n))
        return null;
    return { codes: list, anchor: a, raw: n };
}
const shared = parseShared(location.search);
if (shared) {
    codes = shared.codes;
    anchor = shared.anchor;
    raw = shared.raw;
}
let rates = { USD: 1 }, dates = {}, loading = true, failed = false, editing = null, pickIndex = null, toastTimer;
let lastChecked = 0, inFlight = false;
// Currency metadata and amount formatting
const names = new Intl.DisplayNames(['en'], { type: 'currency', fallback: 'code' });
const name = c => names.of(c) || c;
const popular = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'PHP', 'INR', 'KRW', 'MXN', 'SGD', 'HKD', 'NZD', 'THB', 'IDR', 'VND', 'BRL', 'AED', 'SAR', 'ZAR', 'SEK', 'NOK', 'DKK', 'PLN', 'TWD', 'MYR'];
const allCodes = () => [...new Set([...popular, ...Object.keys(rates), ...codes])];
function symbol(c) { try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find(x => x.type === 'currency')?.value || c;
}
catch {
    return c;
} }
function decimals(c) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: c }).resolvedOptions().maximumFractionDigits; }
function format(n, c, group = true) { return Number.isFinite(n) ? new Intl.NumberFormat('en-US', { useGrouping: group, minimumFractionDigits: decimals(c), maximumFractionDigits: Math.max(decimals(c), n !== 0 && Math.abs(n) < Math.pow(10, -decimals(c)) ? Math.min(10, Math.max(2, Math.ceil(-Math.log10(Math.abs(n))) + 2)) : 0) }).format(n) : ''; }
const numeric = () => raw === '' || raw === '.' ? 0 : Number(raw);
function value(c) { let n = numeric(); if (c === anchor || n === 0)
    return n; return rates[anchor] > 0 && rates[c] > 0 ? n / rates[anchor] * rates[c] : NaN; }
function persist() { write(PREF, { codes, anchor, raw }); }
// History records deliberate edits only, never startup or rate refreshes.
const HISTORY = 'longanancial.currency.history.v1', HISTORY_LIMIT = 20, HISTORY_DELAY = 2000;
const historyToggle = $('historyToggle'), historyPanel = $('historyPanel'), historyList = $('historyList'), historyClear = $('historyClear');
$('shareToggle').onclick = shareConversion;
function historyKey(h) { return JSON.stringify([h.codes, h.anchor, Number(h.raw)]); }
function validHistory(h) { return Array.isArray(h?.codes) && h.codes.length >= 2 && h.codes.length <= MAX_CURRENCIES && h.codes.every(validCode) && new Set(h.codes).size === h.codes.length && h.codes.includes(h.anchor) && typeof h.raw === 'string' && AMOUNT_PATTERN.test(h.raw) && Number(h.raw) > 0 && Number.isFinite(h.at) && h.at > 0 && validCode(h.target) && h.codes.includes(h.target) && h.target !== h.anchor && Number.isFinite(h.result) && h.result >= 0; }
const historySaved = read(HISTORY);
let conversionHistory = Array.isArray(historySaved) ? historySaved.filter(validHistory).slice(0, HISTORY_LIMIT) : [];
let historyTimer = 0, historyPending = false;
function cancelHistory() { clearTimeout(historyTimer); historyTimer = 0; historyPending = false; }
function scheduleHistory() { clearTimeout(historyTimer); historyPending = true; historyTimer = setTimeout(commitHistory, HISTORY_DELAY); }
function commitHistory() { if (!historyPending)
    return; cancelHistory(); const target = codes.find(c => c !== anchor); const result = value(target); if (!(numeric() > 0) || !Number.isFinite(result))
    return; const item = { codes: [...codes], anchor, raw, at: Date.now(), target, result }; if (!validHistory(item))
    return; const key = historyKey(item); conversionHistory = [item, ...conversionHistory.filter(h => historyKey(h) !== key)].slice(0, HISTORY_LIMIT); write(HISTORY, conversionHistory); if (!historyPanel.hidden)
    renderHistory(); }
function historyTime(at, now = Date.now()) {
    const seconds = Math.max(0, Math.floor((now - at) / 1000));
    if (seconds < 60)
        return 'just now';
    if (seconds < 3600)
        return Math.floor(seconds / 60) + 'm ago';
    if (seconds < 86400)
        return Math.floor(seconds / 3600) + 'h ago';
    if (seconds < 2592000)
        return Math.floor(seconds / 86400) + 'd ago';
    if (seconds < 31536000)
        return Math.floor(seconds / 2592000) + 'mo ago';
    return Math.floor(seconds / 31536000) + 'y ago';
}
function historyFullTime(at) { return new Date(at).toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', timeZoneName: 'short' }); }
function updateHistoryTimes() { if (historyPanel.hidden)
    return; const now = Date.now(); for (const time of historyList.querySelectorAll('time')) {
    const label = historyTime(Date.parse(time.dateTime), now);
    if (time.textContent !== label)
        time.textContent = label;
} }
function renderHistory() { if (tipAnchor && historyList.contains(tipAnchor)) {
    resetTooltip();
} historyList.replaceChildren(); historyClear.disabled = !conversionHistory.length; if (!conversionHistory.length) {
    const empty = document.createElement('div');
    empty.className = 'history-empty';
    empty.textContent = 'No recent conversions yet. Your conversions will appear here automatically.';
    historyList.append(empty);
    return;
} for (const h of conversionHistory) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'history-entry';
    const meta = document.createElement('div');
    meta.className = 'history-meta';
    const pair = document.createElement('span');
    pair.textContent = h.anchor + ' → ' + h.target + (h.codes.length > 2 ? ' · +' + (h.codes.length - 2) : '');
    const time = document.createElement('time');
    time.dateTime = new Date(h.at).toISOString();
    time.textContent = historyTime(h.at);
    time.dataset.tooltip = historyFullTime(h.at);
    meta.append(pair, time);
    const amounts = document.createElement('div');
    amounts.className = 'history-amounts';
    const a = document.createElement('span'), b = document.createElement('span'), arrow = document.createElement('span');
    a.textContent = symbol(h.anchor) + format(Number(h.raw), h.anchor);
    b.textContent = symbol(h.target) + format(h.result, h.target);
    arrow.innerHTML = icon('arrow');
    amounts.append(a, arrow, b);
    btn.append(meta, amounts);
    btn.onclick = () => { cancelHistory(); codes = [...h.codes]; anchor = h.anchor; raw = h.raw; render(); closeHistory(true); };
    historyList.append(btn);
} }
function sizeHistory() { if (historyPanel.hidden)
    return; const available = window.innerHeight - historyToggle.getBoundingClientRect().bottom - 17; historyPanel.style.setProperty('--history-height', Math.max(130, Math.min(380, available)) + 'px'); }
function closeHistory(focus = false) { if (historyPanel.hidden)
    return; historyPanel.hidden = true; if (tipAnchor && historyPanel.contains(tipAnchor)) {
    resetTooltip();
} historyToggle.setAttribute('aria-expanded', 'false'); if (focus)
    historyToggle.focus(); }
historyToggle.onclick = () => { if (!historyPanel.hidden) {
    closeHistory();
    return;
} commitHistory(); renderHistory(); historyPanel.hidden = false; historyToggle.setAttribute('aria-expanded', 'true'); sizeHistory(); };
historyClear.onclick = () => { cancelHistory(); conversionHistory = []; write(HISTORY, conversionHistory); renderHistory(); historyToggle.focus(); };
document.addEventListener('pointerdown', e => { if (!historyPanel.contains(e.target) && !historyToggle.contains(e.target))
    closeHistory(); });
document.addEventListener('focusin', e => { if (!historyPanel.contains(e.target) && !historyToggle.contains(e.target))
    closeHistory(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !historyPanel.hidden) {
    e.preventDefault();
    closeHistory(true);
} });
window.addEventListener('resize', sizeHistory);
window.addEventListener('pagehide', commitHistory);
// Currency rows and amount editing
function makeRow(c, i) {
    const el = document.createElement('div');
    el.className = 'currency';
    el.dataset.code = c;
    el.innerHTML = `<div class="rowtop"><button class="choice" aria-label="Change ${i === 0 ? 'source' : 'destination'} currency, ${c}" aria-haspopup="dialog">${flag(c)}<span class="choice-text"><span class="role">${i === 0 ? 'From' : 'To'}</span><span class="currency-identity"><span class="code">${c}</span><span class="name"></span></span></span>${icon('chevron')}</button>${i > 1 ? `<button class="iconbtn remove" aria-label="Remove ${c}" data-tooltip="Remove currency">${icon('close')}</button>` : ''}</div><div class="amountline"><span class="symbol"></span><input class="amount" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="Amount in ${c}" placeholder="0.00"><button class="iconbtn copy" aria-label="Copy ${c} amount" data-tooltip="Copy amount">${icon('copy')}</button></div>`;
    el.querySelector('.name').textContent = name(c);
    el.querySelector('.symbol').textContent = symbol(c);
    el.querySelector('.symbol').classList.toggle('long', symbol(c).length > 1);
    el.querySelector('.choice').onclick = () => openPicker(i);
    el.querySelector('.copy').onclick = () => copy(c);
    const rm = el.querySelector('.remove');
    if (rm)
        rm.onclick = () => remove(i);
    const input = el.querySelector('.amount');
    el.querySelector('.amountline').addEventListener('click', e => { if (e.target !== input && !e.target.closest('button') && !input.readOnly)
        input.focus(); });
    input.addEventListener('focus', () => { editing = c; input.value = value(c) === 0 ? '' : c === anchor ? raw : format(value(c), c, false); fitAmount(input); });
    input.addEventListener('input', () => { const cleaned = input.value.replace(/,/g, '').replace(/[^0-9.]/g, ''); const [whole, ...rest] = cleaned.split('.'); const next = whole.slice(0, MAX_INTEGER_DIGITS) + (rest.length ? '.' + rest.join('').slice(0, MAX_FRACTION_DIGITS) : ''); input.value = next; anchor = c; raw = next; persist(); updateAmounts(); scheduleHistory(); });
    input.addEventListener('blur', () => { if (c === anchor && (raw === '' || raw === '.')) {
        raw = '0';
        persist();
    } editing = null; updateAmounts(); });
    input.addEventListener('keydown', e => { if (e.key === 'Enter')
        input.blur(); });
    return el;
}
function render() { if (tipAnchor?.closest('.currency')) {
    resetTooltip();
} editing = null; $('primary').replaceChildren(makeRow(codes[0], 0)); $('secondary').replaceChildren(makeRow(codes[1], 1)); $('extras').replaceChildren(...codes.slice(2).map((c, i) => makeRow(c, i + 2))); $('add').disabled = codes.length >= MAX_CURRENCIES; updateAmounts(); persist(); }
function fitAmount(input) { input.style.fontSize = ''; const size = parseFloat(getComputedStyle(input).fontSize); const canvas = fitAmount.canvas || (fitAmount.canvas = document.createElement('canvas')); const ctx = canvas.getContext('2d'); const style = getComputedStyle(input); ctx.font = `${style.fontWeight} ${size}px ${style.fontFamily}`; const w = ctx.measureText(input.value || input.placeholder).width; if (w > input.clientWidth - 4 && input.clientWidth > 0)
    input.style.fontSize = Math.max(19, Math.floor(size * (input.clientWidth - 4) / w)) + 'px'; }
window.addEventListener('resize', () => document.querySelectorAll('.amount').forEach(fitAmount));
function updateAmounts() { for (const el of document.querySelectorAll('.currency')) {
    const c = el.dataset.code, input = el.querySelector('.amount'), v = value(c);
    input.readOnly = c !== anchor && numeric() !== 0 && !(rates[c] > 0 && rates[anchor] > 0);
    input.placeholder = Number.isFinite(v) || c === editing ? format(0, c, false) : '—';
    if (c !== editing)
        input.value = format(v, c);
    fitAmount(input);
    el.querySelector('.copy').disabled = !Number.isFinite(v);
} updateStatus(); }
// Exchange-rate status
function setText(id, text) { const el = $(id); if (el.textContent !== text)
    el.textContent = text; }
function updateStatus() { const a = codes[0], b = codes[1]; const rate = rates[b] / rates[a]; setText('rate', Number.isFinite(rate) ? `1 ${a} = ${new Intl.NumberFormat('en-US', { maximumSignificantDigits: 7 }).format(rate)} ${b}` : loading ? 'Loading exchange rates…' : 'Exchange rates unavailable'); const ds = [...new Set(codes.filter(c => c !== 'USD').map(c => dates[c]).filter(Boolean))].sort(); const dateLabel = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); const stamp = ds.length ? ds.length === 1 ? dateLabel(ds[0]) : `${dateLabel(ds[0])} – ${dateLabel(ds.at(-1))}` : ''; setText('status', stamp || 'Rate date unavailable'); const dt = lastChecked ? new Date(lastChecked) : null; const day = dt && dt.toDateString() !== new Date().toDateString() ? dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' : ''; setText('checked', dt ? 'Last checked ' + day + dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' }) : 'Not checked yet'); $('checked').dataset.tooltip = dt ? 'Last successful rate check: ' + dt.toLocaleString() + ' (local time)' : 'No successful check yet'; $('refresh').disabled = loading; $('refresh').classList.toggle('is-loading', loading); $('refresh').setAttribute('aria-busy', String(loading)); setText('notice', failed ? (rates.EUR ? 'Refresh failed · showing previous rates' : 'Could not fetch rates. Check your connection.') : !loading && codes.some(c => !rates[c]) ? 'Some currencies unavailable' : ''); }
// Currency selection and arrangement
function choose(c) { if (pickIndex !== null && codes[pickIndex] === c) {
    $('picker').close();
    return;
} if (pickIndex === null) {
    if (codes.length < MAX_CURRENCIES && !codes.includes(c)) {
        codes.push(c);
        recordUse(c);
    }
}
else {
    const old = codes[pickIndex];
    if (old !== c) {
        recordUse(c);
        if (anchor === old)
            anchor = c;
        codes[pickIndex] = c;
    }
} $('picker').close(); render(); scheduleHistory(); }
function remove(i) { if (codes[i] === anchor) {
    const v = value(codes[0]);
    anchor = codes[0];
    if (Number.isFinite(v))
        raw = String(Number(v.toFixed(10)));
} codes.splice(i, 1); render(); scheduleHistory(); }
$('swap').onclick = () => { [codes[0], codes[1]] = [codes[1], codes[0]]; render(); scheduleHistory(); };
function sizePicker() {
    const viewport = window.visualViewport, picker = $('picker');
    if (!picker.open || !viewport) return;
    const height = Math.min(540, viewport.height * 0.8);
    picker.style.height = height + 'px';
    picker.style.setProperty('--picker-top', (viewport.offsetTop + (viewport.height - height) / 2) + 'px');
    picker.style.setProperty('--picker-bottom', 'auto');
}
window.visualViewport?.addEventListener('resize', sizePicker);
window.visualViewport?.addEventListener('scroll', sizePicker);
function openPicker(i) { pickIndex = i; $('pickerTitle').textContent = i === null ? 'Add currency' : 'Select currency'; $('search').value = ''; showOptions(); $('picker').showModal(); sizePicker(); $('search').focus(); }
function showOptions() {
    const q = $('search').value.trim().toLowerCase(), list = allCodes().filter(c => !q || `${c} ${name(c)}`.toLowerCase().includes(q));
    const options = $('options');
    options.replaceChildren();
    if (!list.length) {
        const empty = document.createElement('div');
        empty.className = 'empty';
        empty.textContent = 'No currencies found';
        options.append(empty);
        return;
    }
    const favorites = q ? [] : topUsed(list);
    const favoriteSet = new Set(favorites);
    function heading(label) { const el = document.createElement('div'); el.className = 'option-heading'; el.textContent = label; options.append(el); }
    function addOption(c) { const selected = pickIndex !== null && codes[pickIndex] === c; const btn = document.createElement('button'); btn.className = 'option'; const added = !selected && codes.includes(c), unavailable = !selected && !rates[c]; btn.disabled = added || unavailable; btn.innerHTML = `${flag(c)}<span class="choice-text"><span class="code">${c}</span><span class="name"></span></span>${selected ? icon('check') : added ? '<span class="option-note">Already added</span>' : unavailable ? '<span class="option-note">Rate unavailable</span>' : ''}`; btn.querySelector('.name').textContent = name(c); btn.onclick = () => choose(c); options.append(btn); }
    if (favorites.length) {
        heading('Frequently used');
        favorites.forEach(addOption);
        heading('All currencies');
    }
    list.filter(c => !favoriteSet.has(c)).forEach(addOption);
    options.scrollTop = 0;
}
$('search').oninput = showOptions;
$('search').onkeydown = e => { if (e.key === 'Enter') {
    e.preventDefault();
    $('options').querySelector('button:not(:disabled)')?.click();
} if (e.key === 'ArrowDown') {
    e.preventDefault();
    $('options').querySelector('button:not(:disabled)')?.focus();
} };
$('close').onclick = () => $('picker').close();
$('picker').addEventListener('click', e => { if (e.target === $('picker')) {
    const r = $('picker').getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        $('picker').close();
} });
$('add').onclick = () => openPicker(null);
// Clipboard and sharing
async function copyText(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    }
    catch { }
    const field = document.createElement('textarea'), previous = document.activeElement;
    field.value = text;
    field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none';
    field.readOnly = true;
    document.body.append(field);
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, field.value.length);
    let ok = false;
    try {
        ok = document.execCommand('copy');
    }
    catch { }
    field.remove();
    previous?.focus({ preventScroll: true });
    return ok;
}
async function copy(c) { const v = format(value(c), c, false); if (!v)
    return; notify(await copyText(v) ? 'Copied ' + c + ' amount' : 'Unable to copy'); }
function shareURL() {
    // Local prototypes use the planned public URL; hosted copies use their own address.
    const url = new URL(location.protocol === 'file:' ? 'https://currency.longanancial.com/' : location.origin + location.pathname);
    url.searchParams.set('from', codes[0]);
    url.searchParams.set('to', codes[1]);
    url.searchParams.set('amount', raw === '' || raw === '.' ? '0' : raw);
    if (codes.length > 2)
        url.searchParams.set('extra', codes.slice(2).join(','));
    if (anchor !== codes[0])
        url.searchParams.set('anchor', anchor);
    return url.href;
}
async function shareConversion() { notify(await copyText(shareURL()) ? 'Conversion link copied' : 'Unable to copy conversion link'); }
function notify(msg) { $('toast').textContent = msg; $('toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 1800); }
// Rate fetching and cache
function parseRows(rows) { if (!Array.isArray(rows))
    throw Error('Invalid response'); const r = { USD: 1 }, d = {}; for (const item of rows) {
    if (item?.base !== 'USD' || !validCode(item.quote) || typeof item.rate !== 'number' || !Number.isFinite(item.rate) || item.rate <= 0)
        continue;
    r[item.quote] = item.rate;
    if (/^\d{4}-\d{2}-\d{2}$/.test(item.date))
        d[item.quote] = item.date;
} if (!r.EUR)
    throw Error('Missing EUR rate'); return { r, d }; }
try {
    const saved = read(CACHE);
    if (saved?.rows) {
        const parsed = parseRows(saved.rows);
        rates = parsed.r;
        dates = parsed.d;
        if (Number.isFinite(saved.checkedAt) && saved.checkedAt > 0 && saved.checkedAt <= Date.now())
            lastChecked = saved.checkedAt;
    }
}
catch { }
async function load(manual = false) { if (inFlight)
    return; inFlight = true; loading = true; failed = false; updateStatus(); const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 12000); try {
    const res = await fetch('https://api.frankfurter.dev/v2/rates?base=USD', { signal: controller.signal, cache: manual ? 'no-cache' : 'default' });
    if (!res.ok)
        throw Error('HTTP ' + res.status);
    const rows = await res.json();
    const parsed = parseRows(rows);
    const oldCodes = Object.keys(rates).sort().join(',');
    rates = parsed.r;
    dates = parsed.d;
    lastChecked = Date.now();
    write(CACHE, { rows, checkedAt: lastChecked });
    if ($('picker').open && oldCodes !== Object.keys(rates).sort().join(','))
        showOptions();
}
catch {
    failed = true;
}
finally {
    clearTimeout(timer);
    inFlight = false;
    loading = false;
    updateAmounts();
} }
// Application startup
$('refresh').onclick = () => load(true);
render();
load();
setInterval(updateHistoryTimes, 10000);
document.addEventListener('visibilitychange', updateHistoryTimes);
