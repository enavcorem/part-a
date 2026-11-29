// ===== מנוע רינדור שאלות: רב-ברירה / מספרי / התאמה =====
// שני מצבי הפעלה:
//  - "practice" (בתוך שיעור/מעבדה): משוב מיידי, ניסיון חוזר עם רמז, onSolved() כשנפתר.
//  - "exam" (במבחן): בחירה בלי חשיפה מיידית, ואז check()/reveal() בסיום המבחן.
// הוספת סוג שאלה חדש = הוספת מקרה כאן; שאר המנוע (unit-runner/quiz-runner) לא צריך להשתנות.
//
// שדה `chart` בשאלה (19.11): שאלת mc או numeric יכולה להחזיק chart: { type: '<בלוק רשום>', ... },
// והגרף מוצג מתחת לטקסט השאלה ומעל האפשרויות, בשיעור ובמבחן. הציור לא נעשה בקובץ הזה אלא
// ב-question-chart.js (renderContentQuestionPractice / renderContentQuestionExam), שאליו קוראים
// unit-runner ו-quiz-runner, ורק כשהסוג בתוכן הוא mc/numeric ממש. סוגים מותאמים של קורס
// ('chart-mc' וכד') קוראים ישירות לפונקציות כאן ומציירים את הגרף בעצמם, ולכן אסור שהציור יעבור לכאן:
// זה יצייר גרף פעמיים. validate-content בודק ש-chart הוא בלוק מוכר.
//
// תווית "✓ נכון / ✗ לא נכון" אחרי בדיקת מבחן מתווספת ב-quiz-runner.js, לכל סוג שאלה.
//
// שאלות "כתבי נוסחת אקסל" בטקסט חופשי הוסרו בכוונה — קשה מדי לכתוב תחביר
// מדויק בלי אקסל מול העיניים. תרגול נוסחאות נעשה עכשיו כ-mc: בוחרים בין
// כמה נוסחאות, כשהמסיחים משקפים טעויות נפוצות (טווח שגוי, פונקציה שגויה
// וכד').
//
// הרמזים המובנים והכפתורים (כשלא נכתב hint מפורש בתוכן) פונים בלשון
// התלמידה/תלמיד/רבים לפי student.gender ודגל voice של הקורס (phrases.js) — כל שאר הטקסט הפדגוגי בקבצי content/ נכתב בכוונה
// בלי לשון פנייה ישירה כדי שלא יצטרך שתי גרסאות.

import * as Progress from '../progress.js';
import { t } from './phrases.js';

function gender() {
  const s = Progress.getStudent();
  return s ? s.gender : 'f'; // phrases.voice() מנרמל (m / p / כל השאר = f)
}

function el(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

// ===================== PRACTICE MODE =====================

function practiceMC(question, onSolved) {
  const wrap = el('div', 'question-block');
  wrap.appendChild(el('div', 'question-prompt', question.prompt));
  const opts = el('div', 'options');
  const feedback = el('div', 'feedback');
  let solved = false;

  question.options.forEach((opt) => {
    const btn = el('button', 'btn-option', opt.text);
    btn.type = 'button';
    btn.addEventListener('click', () => {
      if (solved) return;
      if (opt.correct) {
        solved = true;
        btn.classList.add('correct');
        opts.querySelectorAll('.btn-option').forEach(b => b.disabled = true);
        feedback.className = 'feedback ok';
        feedback.textContent = 'כל הכבוד! 🎉 תשובה נכונה.';
        onSolved(true);
      } else {
        btn.classList.add('wrong');
        btn.disabled = true;
        feedback.className = 'feedback hint';
        feedback.textContent = opt.hint ? ('💡 ' + opt.hint) : t('try_again_hint', gender());
      }
    });
    opts.appendChild(btn);
  });

  wrap.appendChild(opts);
  wrap.appendChild(feedback);
  return wrap;
}

function practiceNumeric(question, onSolved) {
  const wrap = el('div', 'question-block');
  wrap.appendChild(el('div', 'question-prompt', question.prompt));
  const row = el('div', 'numeric-row');
  const input = el('input', 'input-field ltr-field');
  input.type = 'number';
  input.step = 'any';
  row.appendChild(input);
  if (question.unitLabel) row.appendChild(el('span', 'unit-label', question.unitLabel));
  const btn = el('button', 'btn btn-primary', t('check_btn', gender()));
  row.appendChild(btn);
  const feedback = el('div', 'feedback');
  let solved = false;

  const check = () => {
    if (solved) return;
    const val = parseFloat(input.value);
    if (Number.isNaN(val)) {
      feedback.className = 'feedback hint';
      feedback.textContent = 'צריך להזין מספר.';
      return;
    }
    const tolerance = question.tolerance || 0;
    if (Math.abs(val - question.answer) <= tolerance) {
      solved = true;
      feedback.className = 'feedback ok';
      feedback.textContent = 'כל הכבוד! 🎉 בדיוק נכון.';
      input.disabled = true;
      btn.disabled = true;
      onSolved(true);
    } else {
      feedback.className = 'feedback hint';
      feedback.textContent = question.hint ? ('💡 ' + question.hint) : t('check_again_hint', gender());
    }
  };
  btn.addEventListener('click', check);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });

  wrap.appendChild(row);
  wrap.appendChild(feedback);
  return wrap;
}

// מערבב עד שאף פריט לא נמצא במקום המקורי שלו (pairIndex === מיקום).
// בשני פריטים זה תמיד היפוך. מעל זה, בערך שליש מהערבובים עוברים כבר בניסיון הראשון.
function derange(items) {
  const a = items.slice();
  if (a.length < 2) return a;
  for (let tries = 0; tries < 50; tries++) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.every((x, i) => x.pairIndex !== i)) return a;
  }
  // גיבוי (כמעט לא קורה): הזזה מעגלית במקום אחד היא תמיד ערבוב בלי נקודות קבועות.
  return items.slice(1).concat(items[0]);
}

// 29.11: התאמה כמשחק. בוחרים פריט אחד מכל עמודה, באיזה סדר שרוצים.
// זוג נכון מקבל צבע משלו ומספר (גם בשביל מי שלא מבחין בצבעים), והפריט מהעמודה
// השנייה גולש לשורה של בן הזוג שלו. כך בסוף כל שורה היא זוג אחד, בצבע אחד,
// וברור מה ההתאמות הנכונות (בקשת המורה, 29.11). קודם הזוגות רק הוריקו
// ונשארו בשורות שונות, ולא היה ברור מי עם מי.
// מבנה: רשת אחת של שתי עמודות, והפריטים בסדר שמאל0, ימין0, שמאל1, ימין1...
// ככה השורות מיושרות לגובה, וסדר ה-Tab עובר שורה שורה. ההזזה היא החלפת שני
// צמתים ב-DOM, עם אנימציית FLIP (מודדים לפני ואחרי, ומחליקים מההפרש).
const MATCH_COLORS = 6; // pair-1 עד pair-6 ב-tokens.css, ואז חוזרים מההתחלה

function prefersReducedMotion() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function swapNodes(a, b) {
  const mark = document.createComment('');
  a.replaceWith(mark);
  b.replaceWith(a);
  mark.replaceWith(b);
}

function practiceMatch(question, onSolved) {
  const wrap = el('div', 'question-block');
  wrap.appendChild(el('div', 'question-prompt', question.prompt));
  wrap.appendChild(el('div', 'match-howto', 'בוחרים פריט אחד מכל עמודה. זוג נכון מקבל צבע ועובר לשורה שלו.'));
  const grid = el('div', 'match-grid');
  const feedback = el('div', 'feedback');
  feedback.setAttribute('role', 'status');

  const pairs = question.pairs;
  // 4.11: ערבוב אמיתי (Fisher–Yates), ואף פריט בימין לא נשאר מול בן הזוג שלו.
  // קודם היה sort(() => Math.random() - 0.5): ערבוב מוטה, שבשלושה פריטים השאיר
  // אותם הרבה פעמים בסדר המקורי, וההתאמה הייתה "אחד מול השני" (המורה, 4.11).
  const rightShuffled = derange(pairs.map((p, i) => ({ text: p.right, pairIndex: i })));

  const selected = { left: null, right: null };
  let matchedCount = 0;
  let busy = false; // בזמן משוב על טעות לא בוחרים, כדי שהרעידה לא תיקטע
  const rightAt = []; // rightAt[row] = הפריט מהעמודה השנייה שיושב עכשיו בשורה row

  // נגישות מקלדת: כל פריט הוא div לחיץ (לא button, כדי לשלוט בעיצוב בקלות),
  // אז צריך tabindex + role + מקש Enter/רווח בנוסף ל-click.
  function makeSelectable(item, onActivate) {
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.setAttribute('aria-pressed', 'false');
    item.addEventListener('click', onActivate);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onActivate(); }
    });
  }

  function makeItem(html, side, pairIndex) {
    const item = el('div', `match-item match-${side}`);
    item.appendChild(el('span', 'match-text', html));
    item.dataset.pairIndex = pairIndex;
    item.dataset.side = side;
    makeSelectable(item, () => pick(item));
    return item;
  }

  function setSelected(side, item) {
    const prev = selected[side];
    if (prev) { prev.classList.remove('selected'); prev.setAttribute('aria-pressed', 'false'); }
    selected[side] = item;
    if (item) { item.classList.add('selected'); item.setAttribute('aria-pressed', 'true'); }
  }

  // מחליק את הפריט מהעמודה השנייה לשורה row, והפריט שישב שם עובר למקום שהתפנה.
  function moveRightTo(item, row) {
    const from = rightAt.indexOf(item);
    const other = rightAt[row];
    if (from === row || !other) return;
    const hadFocus = document.activeElement === item;
    const moved = [item, other];
    const before = moved.map(n => n.getBoundingClientRect());
    swapNodes(item, other);
    rightAt[row] = item;
    rightAt[from] = other;
    if (hadFocus) item.focus({ preventScroll: true });
    if (prefersReducedMotion() || !item.animate) return;
    moved.forEach((n, k) => {
      const after = n.getBoundingClientRect();
      const dx = before[k].left - after.left;
      const dy = before[k].top - after.top;
      if (!dx && !dy) return;
      n.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    });
  }

  function markPair(a, b) {
    const color = (matchedCount % MATCH_COLORS) + 1;
    [a, b].forEach(n => {
      n.classList.remove('selected');
      n.classList.add('matched', `pair-${color}`);
      n.setAttribute('aria-pressed', 'false');
      n.setAttribute('aria-disabled', 'true');
      n.tabIndex = -1;
      n.insertBefore(el('span', 'match-badge', String(matchedCount + 1)), n.firstChild);
    });
  }

  function pick(item) {
    if (busy || item.classList.contains('matched')) return;
    const side = item.dataset.side;
    // לחיצה שנייה על אותו פריט מבטלת את הבחירה
    if (selected[side] === item) { setSelected(side, null); return; }
    setSelected(side, item);
    const L = selected.left, R = selected.right;
    if (!L || !R) return;

    if (L.dataset.pairIndex === R.dataset.pairIndex) {
      selected.left = selected.right = null;
      markPair(L, R);
      matchedCount++;
      moveRightTo(R, Number(L.dataset.pairIndex));
      if (matchedCount === pairs.length) {
        grid.classList.add('all-done');
        feedback.className = 'feedback ok';
        feedback.textContent = 'כל הכבוד! 🎉 כל ההתאמות נכונות. כל שורה היא זוג.';
        onSolved(true);
      } else {
        const left = pairs.length - matchedCount;
        feedback.className = 'feedback ok';
        feedback.textContent = left === 1 ? '✓ זוג נכון! נשאר עוד זוג אחד.' : `✓ זוג נכון! נשארו עוד ${left} זוגות.`;
      }
    } else {
      busy = true;
      [L, R].forEach(n => n.classList.add('wrong'));
      feedback.className = 'feedback hint';
      feedback.textContent = t('match_hint', gender());
      setTimeout(() => {
        [L, R].forEach(n => n.classList.remove('wrong'));
        setSelected('left', null);
        setSelected('right', null);
        busy = false;
      }, 550);
    }
  }

  pairs.forEach((p, i) => {
    grid.appendChild(makeItem(p.left, 'left', i));
    const right = makeItem(rightShuffled[i].text, 'right', rightShuffled[i].pairIndex);
    rightAt.push(right);
    grid.appendChild(right);
  });

  wrap.appendChild(grid);
  wrap.appendChild(feedback);
  return wrap;
}

const PRACTICE_RENDERERS = {
  mc: practiceMC,
  numeric: practiceNumeric,
  match: practiceMatch,
};

// סוגי שאלה ייחודיים לקורס נרשמים לכאן מ-content/widgets/index.js — ראו
// ההסבר המקביל ב-blocks.js. סוג שנרשם רק ל-practice ולא ל-exam יתנהג
// בדיוק כמו 'match' היום: יעבוד בשיעור, ויציג אזהרה גלויה אם ינסו לשים
// אותו במבחן.
const EXAM_RENDERERS = {};

export function registerQuestionType(type, { practice, exam } = {}) {
  if (practice) PRACTICE_RENDERERS[type] = practice;
  if (exam) EXAM_RENDERERS[type] = exam;
}

// סוגי השאלות המוכרים, בהפרדה בין שיעור למבחן. 'mc' ו-'numeric' מטופלים
// ישירות ב-renderQuestionExam ולכן הם רשומים כאן במפורש; כל סוג נוסף
// למבחן מגיע מרישום של קורס.
export function getQuestionTypes() {
  return {
    practice: Object.keys(PRACTICE_RENDERERS),
    exam: ['mc', 'numeric', ...Object.keys(EXAM_RENDERERS)],
  };
}

export function renderQuestionPractice(question, onSolved) {
  const renderer = PRACTICE_RENDERERS[question.type];
  if (!renderer) {
    console.warn('סוג שאלה לא מוכר (practice):', question.type);
    return document.createDocumentFragment();
  }
  return renderer(question, onSolved);
}

// ===================== EXAM MODE =====================

export function renderQuestionExam(question, index) {
  const custom = EXAM_RENDERERS[question.type];
  if (custom) return custom(question, index, el);

  const wrap = el('div', 'question-block');
  // question.topic בכוונה לא מוצג כאן ליד השאלה עצמה (במבחנים מסוימים
  // זה כמעט נותן את התשובה) — הוא עדיין קיים כנתון, ומשמש רק בדיווח
  // שאחרי ההגשה (נושאים לחיזוק / לחזרה).
  wrap.appendChild(el('div', 'question-prompt', `${index + 1}. ${question.prompt}`));

  let getAnswer = () => null;
  let reveal = () => {};

  if (question.type === 'mc') {
    const opts = el('div', 'options');
    let selectedBtn = null;
    let selectedOpt = null;
    question.options.forEach((opt) => {
      const btn = el('button', 'btn-option', opt.text);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        opts.querySelectorAll('.btn-option').forEach(b => b.classList.remove('selected-exam'));
        btn.style.borderColor = 'var(--color-primary)';
        opts.querySelectorAll('.btn-option').forEach(b => { if (b !== btn) b.style.borderColor = ''; });
        selectedBtn = btn;
        selectedOpt = opt;
      });
      opts.appendChild(btn);
    });
    wrap.appendChild(opts);
    getAnswer = () => selectedOpt;
    reveal = () => {
      const isCorrect = !!(selectedOpt && selectedOpt.correct);
      opts.querySelectorAll('.btn-option').forEach((b, i) => {
        b.disabled = true;
        if (question.options[i].correct) b.classList.add('correct');
        else if (b === selectedBtn) b.classList.add('wrong');
      });
      return { isCorrect, userAnswerText: selectedOpt ? selectedOpt.text : '(לא נענתה)' };
    };
  } else if (question.type === 'numeric') {
    const row = el('div', 'numeric-row');
    const input = el('input', 'input-field ltr-field');
    input.type = 'number';
    input.step = 'any';
    row.appendChild(input);
    if (question.unitLabel) row.appendChild(el('span', 'unit-label', question.unitLabel));
    wrap.appendChild(row);
    getAnswer = () => input.value;
    reveal = () => {
      const val = parseFloat(input.value);
      const tolerance = question.tolerance || 0;
      const isCorrect = !Number.isNaN(val) && Math.abs(val - question.answer) <= tolerance;
      input.disabled = true;
      input.style.borderColor = isCorrect ? 'var(--success)' : 'var(--danger)';
      return { isCorrect, userAnswerText: input.value || '(לא נענתה)' };
    };
  } else {
    // לא שקט: 'match' (וכל סוג עתידי) נתמך במצב practice בלבד כרגע. שגיאה
    // מוצגת בגלוי במקום ניקוד שגוי שקט, כדי שמי שמוסיפה שאלה מהסוג הזה
    // למבחן תגלה מיד שזה לא נתמך, ולא תגלה חודשים אחר כך שציונים היו שגויים.
    console.warn('סוג שאלה לא נתמך במבחן:', question.type);
    wrap.appendChild(el('div', 'feedback hint', `⚠️ סוג השאלה "${question.type}" ${t('unsupported_exam_type', gender())}`));
    reveal = () => ({ isCorrect: false, userAnswerText: '(סוג שאלה לא נתמך)' });
  }

  return { el: wrap, getAnswer, reveal };
}
