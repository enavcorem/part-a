// ===== יישומון: טבלה וגרף, כמו בשאלה 1 בבגרות =====
// למה לא היישומון של מט"ח עצמו: נבדק ב-1.12. מחוץ לבחינה הוא לא שומר בכלל
// (אין לו את ה-API של iTest), וה-postMessage שלו מודיע רק "נענה", בלי מה
// שנבנה. לכן אי אפשר לבדוק ממנו. היישומון של מט"ח מוטמע לתרגול (cet-sim),
// והיישומון כאן מחקה אותו ובודק את עצמו.
//
// מחקים בכוונה את מה שמפיל בבחינה:
// - תא עם פסיק, % או מילה הוא "לא מספר", והגרף כולו לא נוצר (אותה הודעה
//   כמו אצל מט"ח).
// - בגרף נקודות ציר X מתחיל ב-0. שנים כמו 2021 נדחסות לקצה, ולכן כותבים 21.
// - עמודה מסומנת בלי כותרת נכנסת למקרא בשם "משתנה I".
//
// { type: 'sim', key: 'pa-sim-…', label: 'השם בלוח המורה', rows: 6, cols: 1,
//   check: {
//     x: ['כוח', ['אחר', 'שאר'], …], // הקטגוריות שצריכות להיות בטבלה (בכל סדר). מערך = שמות חלופיים
//     years: true,                   // ציר X הוא שנים: 2021 ו-21 שניהם נכונים
//     series: [[60, 50, …]],         // ערך לכל קטגוריה, לפי הסדר של x. סדרה = עמודה
//     seriesTitles: [['2023'], …],   // רשות: מילה שחייבת להופיע בכותרת העמודה
//     charts: ['pie'],               // סוגי גרף שמתאימים: pie / bar / points
//     chartWhy: { bar: 'רמז…' },     // רשות: רמז לסוג גרף לא מתאים
//     unit: 'אלפ',                   // רשות: מילה שחייבת להופיע באחת הכותרות
//     valueHint: '…',                // רשות: איך לבדוק ערך שגוי (ברירת מחדל: מול הטקסט)
//     missingHint: '…',              // רשות: רמז כשחסרה שורה עם שמות חלופיים ("אחר")
//   } }
//
// מה נשמר (החלטת המורה, 1.12): רק סיכום קצר בלוח המורה, אחרי "בדיקה":
// סוג הגרף, והאם הטבלה והכותרות נכונות. הטבלה עצמה נשמרת רק במכשיר.

import * as Store from './store.js';
import { getStudent, isPreview } from '../../js/progress.js';
import { renderChart } from './chart.js';
import { ensureStatusEl, openOverlay, askInline } from './itest.js';

const LOCAL = 'parta_sim_v1_';
const ROMAN = ['I', 'II', 'III'];
const MAX_COLS = 3;
const CHART_NAMES = { pie: 'פאי', bar: 'עמודות', points: 'נקודות' };
const CET_ERROR = 'סוג התוכן לא מאפשר הצגה בגרף שבחרת. יש לשנות את הנתונים או לבחור בסוג גרף אחר.';

function el(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

// מספר "נקי" בלבד, כמו ביישומון: בלי פסיק, סימן או מילה
const isNum = (s) => /^-?\d+(\.\d+)?$/.test(String(s).trim());

// למה התא הוא לא מספר — כדי לכתוב רמז מדויק
function whyNotNum(s) {
  const t = String(s).trim();
  if (/\d,\d/.test(t)) return `"${t}": פסיק בתוך מספר. כותבים בלי פסיק`;
  if (/%/.test(t)) return `"${t}": סימן אחוז. כותבים רק את המספר, ו"באחוזים" בכותרת`;
  if (/[₪$]|ש"ח|ש״ח/.test(t)) return `"${t}": סימן מטבע. כותבים רק את המספר, והמטבע בכותרת`;
  if (/[א-תa-zA-Z]/.test(t)) return `"${t}": מילה בתוך התא. כותבים רק את המספר, והמילה בכותרת`;
  return `"${t}": זה לא מספר`;
}

const norm = (s) => String(s || '').replace(/["'״׳]/g, '').replace(/\s+/g, ' ').trim();

// ===== מצב =====
// start (10.12, "תקנו את הגרף"): היישומון נפתח עם גרף שבור, ו"להתחיל מחדש" חוזר אליו.
// { xTitle, cols: ['כותרת', ''], rows: [['כוח', '60,000'], …], chart, graphTitle, axisX, axisY, connect }
function startState(block) {
  const s = block.start;
  const cols = s.cols.map((t) => ({ title: t, on: true }));
  const rows = s.rows.map((r) => ({ x: r[0], v: cols.map((c, i) => (r[i + 1] ?? '')), on: true }));
  while (rows.length < (block.rows || rows.length)) rows.push({ x: '', v: Array(cols.length).fill(''), on: true });
  return {
    xTitle: s.xTitle || '', cols, rows,
    chart: s.chart || '', graphTitle: s.graphTitle || '', axisX: s.axisX || '', axisY: s.axisY || '',
    connect: s.connect !== false,
  };
}
function emptyState(block) {
  if (block.start) return startState(block);
  const cols = Math.min(block.cols || 1, MAX_COLS);
  const rows = block.rows || 6;
  return {
    xTitle: '',
    cols: Array.from({ length: cols }, () => ({ title: '', on: true })),
    rows: Array.from({ length: rows }, () => ({ x: '', v: Array(cols).fill(''), on: true })),
    chart: '', graphTitle: '', axisX: '', axisY: '', connect: true,
  };
}
// הטבלה נשמרת במכשיר בלבד, ולכל תלמידה בנפרד: במחשב משותף בכיתה, מי שנכנסת
// אחרי חברה לא תראה את הטבלה שלה. בתצוגת מורה — מפתח משלה.
function localKey(block) {
  const who = isPreview() ? 'preview' : ((getStudent() || {}).id || 'anon');
  return `${LOCAL}${who}_${block.key}`;
}
function loadState(block) {
  try {
    const s = JSON.parse(localStorage.getItem(localKey(block)) || 'null');
    if (s && Array.isArray(s.rows) && Array.isArray(s.cols)) return s;
  } catch (e) { /* מכשיר בלי אחסון — מתחילים מאפס */ }
  return emptyState(block);
}
function saveState(block, st) {
  try { localStorage.setItem(localKey(block), JSON.stringify(st)); } catch (e) { /* לא קריטי */ }
}

// השורות שנכנסות לגרף: מסומנות ולא ריקות לגמרי
const liveRows = (st) => st.rows.filter((r) => r.on && (String(r.x).trim() || r.v.some((v) => String(v).trim())));
const liveCols = (st) => st.cols.map((c, i) => ({ ...c, i })).filter((c) => c.on);
const colName = (c) => (c.title.trim() || `משתנה ${ROMAN[c.i]}`);

// ===== הגרף =====
// מחזיר { node } או { error, cells }
function buildChart(st) {
  const rows = liveRows(st);
  const cols = liveCols(st);
  if (!st.chart) return { error: 'בחרו סוג גרף.' };
  if (!rows.length || !cols.length) return { error: 'אין נתונים בטבלה.' };
  const bad = [];
  rows.forEach((r) => cols.forEach((c) => {
    const v = String(r.v[c.i] ?? '').trim();
    if (v && !isNum(v)) bad.push(whyNotNum(v));
  }));
  if (st.chart === 'points') rows.forEach((r) => { if (String(r.x).trim() && !isNum(r.x)) bad.push(`"${r.x}" בציר X: בגרף נקודות גם ציר X חייב להיות מספר`); });
  if (bad.length) return { error: CET_ERROR, cells: [...new Set(bad)] };

  const num = (v) => (String(v).trim() === '' ? 0 : Number(v));
  if (st.chart === 'points') return { node: drawPoints(st, rows, cols, num) };

  const categories = rows.map((r) => String(r.x).trim());
  if (st.chart === 'pie') {
    // פאי מציג משתנה אחד בלבד: הראשון שמסומן
    const c = cols[0];
    return { node: renderChart({ kind: 'pie', title: st.graphTitle, categories, series: [{ name: colName(c), values: rows.map((r) => num(r.v[c.i])) }], legend: true, pieShare: true }) };
  }
  return { node: renderChart({
    kind: 'bar', title: st.graphTitle, categories, legend: true, valueLabels: true,
    series: cols.map((c) => ({ name: colName(c), values: rows.map((r) => num(r.v[c.i])) })),
    xLabel: st.axisX, yLabel: st.axisY,
  }) };
}

// גרף נקודות כמו ביישומון: שני הצירים מתחילים ב-0
const NS = 'http://www.w3.org/2000/svg';
function sv(tag, attrs = {}, text) {
  const n = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  if (text !== undefined) n.textContent = text;
  return n;
}
function niceMax(v) {
  if (v <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(v));
  const m = v / pow;
  const step = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10;
  return step * pow;
}
function drawPoints(st, rows, cols, num) {
  const fig = el('figure', 'block pa-chart');
  if (st.graphTitle) fig.appendChild(el('figcaption', 'pa-chart-title')).textContent = st.graphTitle;
  if (cols.length > 1 || cols[0].title) {
    const legend = el('div', 'pa-chart-legend');
    cols.forEach((c, k) => {
      const it = el('span', `pa-legend-item pa-s${(k % 4) + 1}`, '<i class="pa-legend-swatch"></i>');
      it.appendChild(document.createTextNode(colName(c)));
      legend.appendChild(it);
    });
    fig.appendChild(legend);
  }
  const W = 640, H = 320, M = { top: 16, right: 20, bottom: 52, left: 64 };
  const pw = W - M.left - M.right, ph = H - M.top - M.bottom;
  const xs = rows.map((r) => num(r.x));
  const ys = rows.flatMap((r) => cols.map((c) => num(r.v[c.i])));
  const xMax = niceMax(Math.max(...xs)), yMax = niceMax(Math.max(...ys));
  const X = (v) => M.left + (v / xMax) * pw;
  const Y = (v) => M.top + ph - (v / yMax) * ph;
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'pa-chart-svg', role: 'img', 'aria-label': st.graphTitle || 'גרף נקודות' });
  for (let k = 0; k <= 5; k++) {
    const yv = (yMax / 5) * k, xv = (xMax / 5) * k;
    svg.appendChild(sv('line', { x1: M.left, x2: W - M.right, y1: Y(yv), y2: Y(yv), class: 'pa-grid' }));
    svg.appendChild(sv('text', { x: M.left - 8, y: Y(yv) + 4, 'text-anchor': 'end', class: 'pa-tick' }, String(+yv.toFixed(2))));
    svg.appendChild(sv('text', { x: X(xv), y: H - M.bottom + 18, 'text-anchor': 'middle', class: 'pa-tick' }, String(+xv.toFixed(2))));
  }
  svg.appendChild(sv('line', { x1: M.left, x2: M.left, y1: M.top, y2: M.top + ph, class: 'pa-axis' }));
  svg.appendChild(sv('line', { x1: M.left, x2: W - M.right, y1: M.top + ph, y2: M.top + ph, class: 'pa-axis' }));
  cols.forEach((c, k) => {
    const pts = rows.map((r) => [num(r.x), num(r.v[c.i])]).sort((a, b) => a[0] - b[0]);
    const cls = `pa-s${(k % 4) + 1}`;
    if (st.connect && pts.length > 1) svg.appendChild(sv('polyline', { points: pts.map(([a, b]) => `${X(a)},${Y(b)}`).join(' '), class: `pa-line ${cls}`, fill: 'none' }));
    pts.forEach(([a, b]) => svg.appendChild(sv('circle', { cx: X(a), cy: Y(b), r: 5, class: `pa-dot ${cls}` })));
  });
  if (st.axisX) svg.appendChild(sv('text', { x: M.left + pw / 2, y: H - 8, 'text-anchor': 'middle', class: 'pa-axis-label' }, st.axisX));
  if (st.axisY) svg.appendChild(sv('text', { x: 16, y: M.top + ph / 2, 'text-anchor': 'middle', transform: `rotate(-90 16 ${M.top + ph / 2})`, class: 'pa-axis-label' }, st.axisY));
  fig.appendChild(svg);
  return fig;
}

// ===== בדיקה =====
function sameNum(a, b) { return isNum(a) && Math.abs(Number(a) - b) <= Math.max(0.051, Math.abs(b) * 0.001); }

// want יכול להיות מערך של שמות חלופיים: ['אחר', 'שאר', 'עצמאי']
function matchX(cell, want, years) {
  if (Array.isArray(want)) return want.some((w) => matchX(cell, w, years));
  const c = norm(cell);
  if (years && isNum(c)) {
    const n = Number(c), w = Number(want);
    return n === w || n === w % 100;
  }
  const w = norm(want);
  return c === w || (c.length >= 2 && (c.includes(w) || w.includes(c)));
}

// מחזיר רשימת { ok, text } ועוד סיכום ללוח המורה
function runCheck(block, st) {
  const ck = block.check || {};
  const out = [];
  const rows = liveRows(st);
  const cols = liveCols(st);

  // 1. הטבלה
  const tableIssues = [];
  const notNum = [];
  rows.forEach((r) => cols.forEach((c) => { const v = String(r.v[c.i] ?? '').trim(); if (v && !isNum(v)) notNum.push(whyNotNum(v)); }));
  if (notNum.length) tableIssues.push(...new Set(notNum));
  const rowFor = (want) => rows.find((r) => matchX(r.x, want, ck.years));
  const missing = (ck.x || []).filter((w) => !rowFor(w));
  // שורה עם שמות חלופיים (למשל "אחר") היא המוקש עצמו, ולכן לא מסגירים את שמה
  const named = missing.filter((w) => !Array.isArray(w));
  if (named.length) tableIssues.push(`חסר בציר X: ${named.join(', ')}`);
  if (named.length < missing.length) tableIssues.push(ck.missingHint || 'חסרה שורה. האם מה שבטבלה מסתכם לשלם?');
  const extra = rows.filter((r) => !(ck.x || []).some((w) => matchX(r.x, w, ck.years)));
  if (extra.length) tableIssues.push(`שורה מיותרת: ${extra.map((r) => `"${String(r.x).trim() || 'בלי שם'}"`).join(', ')}. מוחקים, או מבטלים את הסימון שלה`);
  // כל סדרה צריכה עמודה שכל הערכים בה נכונים
  const usedCols = new Set();
  const nSeries = (ck.series || []).length;
  if (nSeries > 1 && cols.length < nSeries) tableIssues.push(`חסרה עמודה: יש כאן ${nSeries} משתנים, ולכל אחד עמודה משלו (הכפתור "+ עמודה")`);
  // אלפים (1.12, החלטת המורה): 60 עם "באלפים" בכותרת זו המלצה, לא חובה.
  // כשיש unit, גם המספר המלא (60000, בלי פסיק) נכון, ואז לא צריך לכתוב יחידה.
  const scales = ck.unit ? [1, 1000] : [1];
  const colFits = (c, vals, sc) => (ck.x || []).every((w, k) => { const r = rowFor(w); return r && sameNum(r.v[c.i], vals[k] * sc); });
  let shortUsed = false;
  let longUsed = false;
  (ck.series || []).forEach((vals, si) => {
    let hitScale = 1;
    const hit = cols.find((c) => !usedCols.has(c.i) && scales.some((sc) => { if (colFits(c, vals, sc)) { hitScale = sc; return true; } return false; }));
    if (hit && hitScale === 1) shortUsed = true;
    if (hit && hitScale > 1) longUsed = true;
    if (hit) {
      usedCols.add(hit.i);
      const need = ck.seriesTitles && ck.seriesTitles[si];
      if (need && !need.some((w) => hit.title.includes(w))) tableIssues.push(`כותרת העמודה "${colName(hit)}" לא אומרת מה יש בה (למשל ${need[0]})`);
    } else if (!missing.length && !notNum.length && cols.length >= nSeries) {
      // העמודה הכי קרובה לסדרה, ואילו שורות בה לא מתאימות
      const free = cols.filter((c) => !usedCols.has(c.i));
      const scoreAt = (c, sc) => (ck.x || []).filter((w, k) => { const r = rowFor(w); return r && sameNum(r.v[c.i], vals[k] * sc); }).length;
      const bestSc = (c) => scales.reduce((a, sc) => (scoreAt(c, sc) > scoreAt(c, a) ? sc : a), 1);
      const score = (c) => scoreAt(c, bestSc(c));
      const best = free.sort((a, b) => score(b) - score(a))[0];
      const bsc = best ? bestSc(best) : 1;
      if (bsc === 1) shortUsed = true;
      const wrong = best ? (ck.x || []).filter((w, k) => !sameNum(rowFor(w).v[best.i], vals[k] * bsc)).map((w) => (Array.isArray(w) ? 'השורה שהוספתם' : w)) : [];
      const where = wrong.length ? `: ${wrong.slice(0, 3).join(', ')}` : '';
      tableIssues.push(`${nSeries > 1 ? `בעמודה "${best ? colName(best) : ''}" יש` : 'יש'} ערך שלא מתאים${where}. ${ck.valueHint || 'בדקו מול הטקסט, ושימו לב לשנה וליחידות'}`);
    }
  });
  const extraCols = cols.filter((c) => !usedCols.has(c.i));
  if (!tableIssues.length && extraCols.length) tableIssues.push(`עמודה מסומנת שלא שייכת לשאלה: "${colName(extraCols[0])}". מבטלים את הסימון שלה, אחרת היא נכנסת למקרא`);
  const tableOk = tableIssues.length === 0;
  out.push({ ok: tableOk, text: tableOk ? 'הטבלה: הנתונים הנכונים, ורק הם' : `הטבלה: ${tableIssues[0]}` });
  tableIssues.slice(1, 3).forEach((t) => out.push({ ok: false, text: t, sub: true }));

  // 2. סוג הגרף
  const charts = ck.charts || [];
  let chartOk = charts.includes(st.chart);
  let chartText;
  if (!st.chart) chartText = 'סוג הגרף: עוד לא נבחר';
  else if (!chartOk) chartText = `סוג הגרף: ${CHART_NAMES[st.chart]} לא מתאים כאן. ${(ck.chartWhy && ck.chartWhy[st.chart]) || ''}`;
  else if (st.chart === 'points' && rows.some((r) => isNum(r.x) && Number(r.x) >= 1000)) {
    chartOk = false;
    chartText = 'סוג הגרף: נקודות מתאים, אבל הציר מתחיל ב-0, והשנים נדחסו לקצה. כתבו 21 במקום 2021';
  } else if (st.chart === 'pie' && cols.length > 1) {
    chartOk = false;
    chartText = 'סוג הגרף: פאי מציג משתנה אחד בלבד. בטלו את הסימון של העמודות האחרות';
  } else chartText = `סוג הגרף: ${CHART_NAMES[st.chart]}, מתאים`;
  out.push({ ok: chartOk, text: chartText });

  // 3. כותרות
  const titleIssues = [];
  if (!st.graphTitle.trim()) titleIssues.push('אין כותרת לגרף');
  cols.forEach((c) => { if (!c.title.trim()) titleIssues.push(`לעמודה ${ROMAN[c.i]} אין כותרת, ולכן במקרא יופיע "משתנה ${ROMAN[c.i]}"`); });
  if (!st.xTitle.trim()) titleIssues.push('לעמודת ציר X אין כותרת');
  if (st.chart && st.chart !== 'pie' && (!st.axisX.trim() || !st.axisY.trim())) titleIssues.push('חסרה כותרת לאחד הצירים');
  // ולהפך (26.12): מספר מלא (36000) ליד "באלפים" בכותרת אומר 36 מיליון
  if (ck.unit && longUsed && [st.graphTitle, st.axisY, st.axisX, ...cols.map((c) => c.title)].some((t) => String(t || '').includes(ck.unit))) titleIssues.push('בטבלה מספרים מלאים, ובכותרת כתוב "באלפים". יחד זה יוצא פי 1,000. מקצרים את המספרים, או מוחקים "באלפים"');
  if (ck.unit && (shortUsed || !(ck.series || []).length) && ![st.graphTitle, st.axisY, st.axisX, ...cols.map((c) => c.title)].some((t) => String(t || '').includes(ck.unit))) titleIssues.push(`לא כתוב באיזו יחידה המספרים (למשל "ב${ck.unit}ים")`);
  const titlesOk = titleIssues.length === 0;
  out.push({ ok: titlesOk, text: titlesOk ? 'הכותרות: יש כותרת לגרף, לעמודות ולצירים' : `הכותרות: ${titleIssues[0]}` });
  titleIssues.slice(1, 3).forEach((t) => out.push({ ok: false, text: t, sub: true }));

  const mark = (b) => (b ? '✔' : '✖');
  const display = `גרף: ${CHART_NAMES[st.chart] || 'לא נבחר'} · טבלה ${mark(tableOk)} · סוג גרף ${mark(chartOk)} · כותרות ${mark(titlesOk)}`;
  return { out, all: tableOk && chartOk && titlesOk, summary: { chart: st.chart || null, table: tableOk, chartOk, titles: titlesOk }, display };
}

// ===== הציור =====
function renderSim(block) {
  ensureStatusEl();
  const unitId = Store.currentUnitId();
  const st = loadState(block);
  const wrap = el('div', 'block pa-sim');
  if (block.task) wrap.appendChild(el('div', 'pa-sim-task', block.task));

  const tableBox = el('div', 'pa-sim-tablebox');
  const chartBox = el('div', 'pa-sim-chartbox');
  const result = el('div', 'pa-sim-result');
  result.setAttribute('aria-live', 'polite');
  const persist = () => saveState(block, st);

  function input(value, onInput, cls = '', ltr = false, label = '') {
    const i = el('input', cls);
    i.type = 'text';
    i.value = value;
    if (ltr) i.dir = 'ltr';
    if (label) i.setAttribute('aria-label', label);
    i.addEventListener('input', () => { onInput(i.value); persist(); });
    return i;
  }
  function checkbox(on, onChange, label) {
    const c = el('input', 'pa-sim-cb');
    c.type = 'checkbox';
    c.checked = on;
    c.setAttribute('aria-label', label);
    c.addEventListener('change', () => { onChange(c.checked); persist(); drawTable(); });
    return c;
  }

  function drawTable() {
    tableBox.innerHTML = '';
    const scroll = el('div', 'pa-sim-scroll');
    const t = el('table', 'pa-sim-table');
    // שורת הכותרות
    const head = el('tr');
    head.appendChild(el('th', 'pa-sim-num'));
    const thX = el('th', 'pa-sim-xhead', '<div class="pa-sim-colname">ציר X</div>');
    thX.appendChild(input(st.xTitle, (v) => { st.xTitle = v; }, 'pa-sim-title', false, 'כותרת עמודת ציר X'));
    head.appendChild(thX);
    st.cols.forEach((c, i) => {
      const th = el('th', `pa-sim-vhead pa-s${i + 1}${c.on ? '' : ' is-off'}`);
      const top = el('div', 'pa-sim-colname');
      top.appendChild(checkbox(c.on, (on) => { c.on = on; }, `להציג את משתנה ${ROMAN[i]} בגרף`));
      top.appendChild(document.createTextNode(` משתנה ${ROMAN[i]}`));
      if (st.cols.length > 1) {
        const del = el('button', 'pa-sim-del', '🗑');
        del.type = 'button';
        del.title = 'מחיקת העמודה';
        del.setAttribute('aria-label', `מחיקת עמודה ${ROMAN[i]}`);
        del.addEventListener('click', () => { st.cols.splice(i, 1); st.rows.forEach((r) => r.v.splice(i, 1)); persist(); drawTable(); });
        top.appendChild(del);
      }
      th.appendChild(top);
      th.appendChild(input(c.title, (v) => { c.title = v; }, 'pa-sim-title', false, `כותרת משתנה ${ROMAN[i]}`));
      head.appendChild(th);
    });
    t.appendChild(head);
    st.rows.forEach((r, ri) => {
      const tr = el('tr', r.on ? '' : 'is-off');
      const tdN = el('td', 'pa-sim-num');
      tdN.appendChild(checkbox(r.on, (on) => { r.on = on; }, `להציג את שורה ${ri + 1} בגרף`));
      tdN.appendChild(document.createTextNode(` ${ri + 1}`));
      tr.appendChild(tdN);
      const tdX = el('td');
      tdX.appendChild(input(r.x, (v) => { r.x = v; }, 'pa-sim-cell', false, `שורה ${ri + 1}, ציר X`));
      tr.appendChild(tdX);
      st.cols.forEach((c, ci) => {
        const td = el('td');
        td.appendChild(input(r.v[ci] ?? '', (v) => { r.v[ci] = v; }, 'pa-sim-cell', true, `שורה ${ri + 1}, משתנה ${ROMAN[ci]}`));
        tr.appendChild(td);
      });
      t.appendChild(tr);
    });
    scroll.appendChild(t);
    tableBox.appendChild(scroll);
    // היישומון מוסיף שורות לבד. כאן — בכפתור
    const addRow = el('button', 'btn btn-secondary pa-sim-addrow', '+ שורה');
    addRow.type = 'button';
    addRow.addEventListener('click', () => { st.rows.push({ x: '', v: Array(st.cols.length).fill(''), on: true }); persist(); drawTable(); });
    const bar = el('div', 'pa-sim-addbar');
    bar.appendChild(addRow);
    // הוספת משתנה. ביישומון של מט"ח זה ה-+ שליד הכותרות; כאן מתחת לטבלה, כדי שייראה גם בטלפון
    if (st.cols.length < MAX_COLS) {
      const add = el('button', 'btn btn-secondary pa-sim-add', '+ עמודה (משתנה)');
      add.type = 'button';
      add.addEventListener('click', () => { st.cols.push({ title: '', on: true }); st.rows.forEach((r) => r.v.push('')); persist(); drawTable(); });
      bar.appendChild(add);
    }
    tableBox.appendChild(bar);
  }

  // בחירת סוג גרף וכותרות
  const panel = el('div', 'pa-sim-panel');
  const types = el('div', 'pa-sim-types');
  types.setAttribute('role', 'radiogroup');
  types.setAttribute('aria-label', 'בחירת סוג גרף');
  const titlesBox = el('div', 'pa-sim-titles');
  function drawTypes() {
    types.innerHTML = '<div class="pa-sim-types-label">בחירת סוג גרף</div>';
    [['pie', '◔'], ['bar', '▮▮'], ['points', '⋰']].forEach(([k, icon]) => {
      const b = el('button', `pa-sim-type${st.chart === k ? ' is-on' : ''}`, `<span class="pa-sim-type-icon" aria-hidden="true">${icon}</span>${CHART_NAMES[k]}`);
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(st.chart === k));
      b.addEventListener('click', () => { st.chart = k; persist(); drawTypes(); drawTitles(); });
      types.appendChild(b);
    });
  }
  function field(label, key) {
    const f = el('label', 'pa-sim-field');
    f.appendChild(el('span', '', label));
    f.appendChild(input(st[key], (v) => { st[key] = v; }, 'pa-sim-title'));
    return f;
  }
  function drawTitles() {
    titlesBox.innerHTML = '';
    if (!st.chart) { titlesBox.appendChild(el('p', 'muted', 'בחרו סוג גרף, כדי לכתוב כותרות וליצור את הגרף.')); return; }
    titlesBox.appendChild(field('כותרת לגרף', 'graphTitle'));
    if (st.chart !== 'pie') {
      titlesBox.appendChild(field('כותרת לציר ה-X', 'axisX'));
      titlesBox.appendChild(field('כותרת לציר ה-Y', 'axisY'));
    }
    if (st.chart === 'points') {
      const c = el('label', 'pa-sim-field pa-sim-inline');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = st.connect;
      cb.addEventListener('change', () => { st.connect = cb.checked; persist(); });
      c.appendChild(cb);
      c.appendChild(document.createTextNode(' קו חיבור'));
      titlesBox.appendChild(c);
    }
    const make = el('button', 'btn btn-primary', 'צרו גרף');
    make.type = 'button';
    make.addEventListener('click', drawChart);
    titlesBox.appendChild(make);
  }
  function drawChart() {
    chartBox.innerHTML = '';
    const res = buildChart(st);
    if (res.error) {
      const box = el('div', 'pa-sim-error');
      box.appendChild(el('p', '', res.error));
      if (res.cells && res.cells.length) {
        const ul = el('ul');
        res.cells.slice(0, 4).forEach((c) => ul.appendChild(el('li', '', '')).append(c));
        box.appendChild(el('p', 'pa-sim-error-why', 'מה הפריע:'));
        box.appendChild(ul);
      }
      chartBox.appendChild(box);
      return;
    }
    chartBox.appendChild(res.node);
  }

  // בדיקה: ✔/✖ לכל אחד משלושת הדברים, ושמירת הסיכום ללוח המורה
  const checkBtn = el('button', 'btn btn-secondary pa-sim-check', '✔ בדיקה');
  checkBtn.type = 'button';
  checkBtn.addEventListener('click', () => {
    drawChart();
    const r = runCheck(block, st);
    result.innerHTML = '';
    const ul = el('ul', 'pa-sim-checklist');
    r.out.forEach((it) => {
      const li = el('li', `${it.ok ? 'is-ok' : 'is-bad'}${it.sub ? ' is-sub' : ''}`);
      li.appendChild(el('span', 'pa-sim-mark', it.ok ? '✔' : '✖'));
      li.appendChild(document.createTextNode(` ${it.text}`));
      ul.appendChild(li);
    });
    result.appendChild(ul);
    if (r.all) result.appendChild(el('p', 'pa-sim-done', block.done || '🎯 הגרף מוכן, וככה הוא צריך להיראות בבגרות.'));
    if (unitId && block.key) Store.setValue(unitId, block.key, block.label || block.key, r.summary, r.display);
  });

  const reset = el('button', 'btn btn-link pa-sim-reset', 'להתחיל מחדש');
  reset.type = 'button';
  reset.addEventListener('click', () => {
    const msg = block.start ? 'הטבלה תחזור לגרף שקיבלנו.' : 'כל מה שבטבלה יימחק.';
    if (!askInline(reset, msg, 'כן, להתחיל מחדש')) return;
    reset.previousElementSibling?.remove();
    reset.dataset.asked = '';
    reset.textContent = 'להתחיל מחדש';
    Object.assign(st, emptyState(block));
    persist(); drawTable(); drawTypes(); drawTitles(); chartBox.innerHTML = ''; result.innerHTML = '';
    if (block.start && st.chart) drawChart();
  });

  drawTable(); drawTypes(); drawTitles();
  // גרף שבור מוצג מיד, כדי שיהיה מה לתקן
  if (block.start && st.chart) drawChart();
  panel.appendChild(types);
  panel.appendChild(titlesBox);
  const frame = el('div', 'pa-sim-frame');
  frame.appendChild(tableBox);
  frame.appendChild(panel);
  frame.appendChild(chartBox);
  wrap.appendChild(frame);
  const actions = el('div', 'pa-sim-actions');
  actions.appendChild(checkBtn);
  actions.appendChild(reset);
  wrap.appendChild(actions);
  wrap.appendChild(result);
  return wrap;
}

// ===== cet-sim: היישומון של מט"ח, מוטמע לתרגול =====
// אי אפשר לקרוא ממנו ושום דבר לא נשמר. אם הוא לא נטען (רשת של בית ספר, אתר
// שהשתנה) — יש קישור לחלון חדש.
// { type: 'cet-sim', url, height: 620, caption }
function renderCetSim(block) {
  const wrap = el('div', 'block pa-cetsim');
  const box = el('div', 'pa-cetsim-box');
  const f = el('iframe');
  f.src = block.url;
  f.title = 'היישומון של מט"ח';
  f.loading = 'lazy';
  f.style.height = `${block.height || 620}px`;
  box.appendChild(f);
  wrap.appendChild(box);
  const note = el('p', 'pa-cetsim-note');
  note.innerHTML = `${block.caption || 'היישומון לא נטען?'} <a href="${block.url}" target="_blank" rel="noopener">פתחו אותו בחלון חדש ↗</a>`;
  wrap.appendChild(note);
  return wrap;
}

// ===== חלון צף: היישומון מעל מסך הבחינה =====
// כמו במט"ח (נבדק ב-1.12 מול הדמיה 2023): השאלה מימין, קטע המידע משמאל,
// והיישומון נפתח בחלון נפרד שאפשר להזיז, להגדיל ולמזער. כאן זה חלון בתוך
// הדף, ולא חלון דפדפן, כדי שלא יהיה קשה לחזור ללומדה.
function openSimWindow(block, host) {
  let win = host.querySelector('.pa-simwin');
  if (win) { win.hidden = false; win.classList.remove('is-min'); win.querySelector('.pa-simwin-x').focus(); return; }
  win = el('div', 'pa-simwin');
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', 'היישומון');
  const bar = el('div', 'pa-simwin-bar');
  bar.appendChild(el('span', 'pa-simwin-title', '📊 היישומון'));
  const min = el('button', 'pa-simwin-btn', '—');
  min.type = 'button';
  min.setAttribute('aria-label', 'מזעור');
  const x = el('button', 'pa-simwin-btn pa-simwin-x', '✕');
  x.type = 'button';
  x.setAttribute('aria-label', 'סגירת היישומון');
  bar.appendChild(min);
  bar.appendChild(x);
  win.appendChild(bar);
  const body = el('div', 'pa-simwin-body');
  body.appendChild(renderSim({ ...block, task: '' }));
  win.appendChild(body);

  min.addEventListener('click', () => {
    win.classList.toggle('is-min');
    min.textContent = win.classList.contains('is-min') ? '▢' : '—';
    min.setAttribute('aria-label', win.classList.contains('is-min') ? 'הגדלה' : 'מזעור');
  });
  // סגירה רק מסתירה: הטבלה נשארת כמו שהיא כשפותחים שוב
  x.addEventListener('click', () => { win.hidden = true; });

  // גרירה מהסרגל
  bar.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    const r = win.getBoundingClientRect();
    const dx = e.clientX - r.left;
    const dy = e.clientY - r.top;
    bar.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const left = Math.min(Math.max(ev.clientX - dx, 8 - r.width + 80), window.innerWidth - 80);
      const top = Math.min(Math.max(ev.clientY - dy, 0), window.innerHeight - 40);
      win.style.left = `${left}px`;
      win.style.top = `${top}px`;
      win.style.right = 'auto';
      win.style.bottom = 'auto';
    };
    const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up);
  });

  host.appendChild(win);
  x.focus();
}

// ===== sim-screen: שאלת יישומון במסך בסגנון הבגרות =====
// { type: 'sim-screen', article: <בלוק source>, ...כל השדות של sim }
//   או resources: [{ tab, html | source | chart }] במקום article (למשל תרשים)
//   real: URL — הקישור "היישומון" פותח את היישומון של מט"ח בלשונית חדשה, בלי בדיקה (4-5)
//   parts: [...] — סעיפים במסך, כמו ב-itest. המפתחות: `${key}-${item.id}`
//   start: {...} — ראו startState (בבלוק sim)
// בשקף: כרטיס עם כפתור. במסך: ה-task מימין, ובסופו קישור "היישומון" שפותח
// את החלון הצף. קטע המידע משמאל. הבדיקה והשמירה הן של בלוק sim הרגיל.
function renderSimScreen(block) {
  ensureStatusEl();
  const card = el('div', 'block pa-itest-card');
  card.appendChild(el('div', 'pa-itest-card-icon', '🖥️'));
  const body = el('div', 'pa-itest-card-body');
  body.appendChild(el('div', 'pa-itest-card-title', block.title || 'במסך הבחינה'));
  const open = el('button', 'btn btn-primary', 'פתחו במסך הבחינה ←');
  open.type = 'button';
  // real (4-5): היישומון של מט"ח בלשונית חדשה. ב-iframe הוא נשאר לבן גם בכרום
  // (נבדק ב-10.12), ולכן בלי חלון צף. מסך הבחינה נשאר פתוח בלשונית של הלומדה.
  const link = block.real
    ? `<a href="${block.real}" target="_blank" rel="noopener" class="pa-simlink">היישומון ↗</a>`
    : '<a href="#" class="pa-simlink" data-open-sim>היישומון</a>';
  const after = block.real ? ' הוא נפתח בלשונית חדשה, והשאלה נשארת פתוחה כאן.' : '';
  const intro = `${block.task || ''}<p class="pa-simlink-line">לצורך כך, פתחו את ${link}.${after}</p>`;
  const exam = {
    key: block.key,
    title: block.screenTitle || 'שאלת יישומון',
    questions: [{
      title: block.qTitle || 'שאלה 1',
      intro,
      // 10.12: סעיפים בתוך מסך הבחינה (נימוק, "האם ניתן לדעת"), כמו בבלוק itest
      parts: block.parts || [],
      resources: block.resources || (block.article ? [{ tab: 'קטע מידע', source: block.article }] : []),
    }],
  };
  open.addEventListener('click', () => openOverlay(exam, () => { open.textContent = 'המשיכו במסך הבחינה ←'; }, {
    afterQuestion: (qPane) => {
      const host = qPane.closest('.pa-itest');
      qPane.querySelectorAll('[data-open-sim]').forEach((a) => a.addEventListener('click', (e) => {
        e.preventDefault();
        openSimWindow(block, host);
      }));
    },
  }));
  body.appendChild(open);
  card.appendChild(body);
  return card;
}

export const BLOCKS = { sim: renderSim, 'cet-sim': renderCetSim, 'sim-screen': renderSimScreen };
// לבדיקות (בלי DOM)
export const _test = { isNum, whyNotNum, matchX, runCheck, emptyState };
