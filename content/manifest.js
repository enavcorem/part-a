// ===== מקור האמת היחיד למבנה הקורס =====
// כל פרק ויחידה מוגדרים כאן פעם אחת. גם מפת המסלול וגם לוגיקת הנעילה
// קוראות מהרשימה הזאת בלבד. להוספת יחידה: אובייקט חדש ל-units + קובץ
// תוכן תחת content/chX/. אין צורך לגעת בשום קובץ אחר.

// ⚠️ מזהה הקורס. ממנו נגזרים מפתחות ה-localStorage של התלמידות
// ('parta_data_v3' ו-'parta_current_key_v3'). שינוי הערך כאן
// אחרי שתלמידות כבר נכנסו = התקדמות שנראית להן כאילו נמחקה.
export const COURSE_ID = 'parta';

export const COURSE = {
  title: 'לומדת חלק א׳ — גרפים ומקורות',
  icon: '📈',
  welcome: {
    f: 'ברוכה הבאה ללומדת חלק א׳! 📈',
    m: 'ברוך הבא ללומדת חלק א׳! 📈',
  },
  finaleText: 'סיימת את כל יחידות הלומדה 📈',
  teacherTitle: '📈 לוח מורה — לומדת חלק א׳ (גרפים ומקורות)',

  // גבעול: את חלק א' מלמדת המורה השנייה, ויכולה להציג במקרן (?class=1).
  classMode: true,

  // כל פרק עומד בפני עצמו (1.12): כל פרק הוא סוג שאלה אחר בחלק א' (גרפים,
  // מקורות, יישומון...), ואין סיבה שהיישומון יחכה לסוף פרק המקורות.
  // בתוך כל פרק היחידות עדיין לפי הסדר. המיני-בגרות נשארת נעולה בקוד.
  openChapters: true,
};

// לשון: התוכן כתוב ברבים ("בחרו", "נמקו"), כמו בבגרות. כך הוא מתאים
// גם לצביה (בנות) וגם לגבעול (בנים).
// כל הנתונים בגרפים ובמקורות מומצאים. על הבחינות ב-testbox כתוב "אין
// להעתיק או לפרסם", ולכן שאלות אמיתיות מופיעות רק כקישור (פרק 3).
export const CHAPTERS = [
  {
    id: 'pa-ch1',
    number: 1,
    title: 'גרפים',
    icon: '📈',
    colorVar: 'chapter-1',
    units: [
      { id: 'pa-ch1-u1', title: 'איך נראית שאלת גרפים', type: 'lesson', icon: '🖥️', estMinutes: 8, modulePath: 'ch1/ch1-u1-anatomy.js' },
      { id: 'pa-ch1-u2', title: 'פענוח גרף, צעד אחר צעד', type: 'lesson', icon: '🔎', estMinutes: 16, modulePath: 'ch1/ch1-u2-decode.js' },
      { id: 'pa-ch1-u3', title: 'גרפים מורכבים', type: 'lesson', icon: '🧩', estMinutes: 18, modulePath: 'ch1/ch1-u3-complex.js' },
      { id: 'pa-ch1-u4', title: 'נכון או לא נכון: נימוק מלא', type: 'lesson', icon: '✍️', estMinutes: 14, modulePath: 'ch1/ch1-u4-full-answer.js' },
      { id: 'pa-ch1-u5', title: 'המוקשים בטענות', type: 'lesson', icon: '⚠️', estMinutes: 16, modulePath: 'ch1/ch1-u5-traps.js' },
      { id: 'pa-ch1-u6', title: 'מדדים מתוך גרף', type: 'lesson', icon: '📏', estMinutes: 12, modulePath: 'ch1/ch1-u6-measures.js' },
      { id: 'pa-ch1-u7', title: 'סימולציה: שאלת גרפים', type: 'lab', icon: '🎯', estMinutes: 15, modulePath: 'ch1/ch1-u7-simulation.js' },
      { id: 'pa-ch1-quiz', title: 'מבחן פרק: גרפים', type: 'quiz', icon: '📝', estMinutes: 10, modulePath: 'ch1/ch1-quiz.js' },
    ],
  },
  {
    id: 'pa-ch2',
    number: 2,
    title: 'מקורות',
    icon: '📰',
    colorVar: 'chapter-2',
    units: [
      { id: 'pa-ch2-u1', title: 'פענוח מקור, צעד אחר צעד', type: 'lesson', icon: '🔎', estMinutes: 12, modulePath: 'ch2/ch2-u1-decode.js' },
      { id: 'pa-ch2-u2', title: 'מקור מול גרף: תומך, סותר, משלים או לא קשור', type: 'lesson', icon: '🔗', estMinutes: 13, modulePath: 'ch2/ch2-u2-relations.js' },
      { id: 'pa-ch2-u3', title: 'הסבר, השלמה והמלצה', type: 'lesson', icon: '💡', estMinutes: 15, modulePath: 'ch2/ch2-u3-explain.js' },
      { id: 'pa-ch2-u4', title: 'סימולציה: שאלת מקורות', type: 'lab', icon: '🎯', estMinutes: 12, modulePath: 'ch2/ch2-u4-simulation.js' },
      { id: 'pa-ch2-quiz', title: 'מבחן פרק: מקורות', type: 'quiz', icon: '📝', estMinutes: 10, modulePath: 'ch2/ch2-quiz.js' },
    ],
  },
  {
    // תרגול על שאלות אמיתיות, כבגרות שלמה ולא שאלה-שאלה.
    // 10.12: המיני-בגרות עברה מכאן לפרק "מבחנים" (אותו id, ולכן אותם נתונים).
    id: 'pa-ch3',
    number: 3,
    title: 'תרגול לקראת המבחן',
    icon: '🏛️',
    colorVar: 'chapter-3',
    unordered: true,
    units: [
      { id: 'pa-ch3-u1', title: 'תרגול בגרות: 2024, שאלות 2 ו-3', type: 'lab', icon: '⏱️', estMinutes: 45, modulePath: 'ch3/ch3-u1-practice.js' },
      { id: 'pa-ch3-u2', title: 'מפת שאלות מהבגרויות', type: 'lesson', icon: '🗺️', estMinutes: 5, modulePath: 'ch3/ch3-u2-map.js' },
    ],
  },
  {
    // שאלה 1 בבגרות, וכל שאלה שמתחילה בדליית נתונים מטקסט. נבנה ב-1.12, ונבנה
    // מחדש ב-10.12 אחרי הבדיקה הפדגוגית: כללי, "מטקסט לטבלה ולגרף". לצביה מ-14.12.
    // היישומון שלנו בודק את עצמו (widgets/sim.js), ובלוח המורה נשמר רק סיכום.
    // 4-5 עובדת עם היישומון האמיתי של מט"ח. יחידת הרשת (pa-ch4-u4) ירדה, וה-id לא ממוחזר.
    id: 'pa-ch4',
    number: 4,
    title: 'מטקסט לטבלה ולגרף',
    icon: '🧮',
    colorVar: 'chapter-4',
    units: [
      { id: 'pa-ch4-u1', title: 'מה שואלים, וסיור ביישומון', type: 'lesson', icon: '🖥️', estMinutes: 4, modulePath: 'ch4/ch4-u1-anatomy.js' },
      { id: 'pa-ch4-u2', title: 'דליית נתונים: מה לוקחים ואיך מסדרים', type: 'lesson', icon: '🔎', estMinutes: 12, modulePath: 'ch4/ch4-u2-extract.js' },
      { id: 'pa-ch4-u3', title: 'איזה גרף לאיזו שאלה', type: 'lab', icon: '🧮', estMinutes: 14, modulePath: 'ch4/ch4-u3-build.js' },
      { id: 'pa-ch4-fix', title: 'תקנו את הגרף', type: 'lab', icon: '🕵️', estMinutes: 7, modulePath: 'ch4/ch4-u4-fix.js' },
      { id: 'pa-ch4-full', title: 'שאלה מלאה, כמו בבגרות', type: 'lab', icon: '🎯', estMinutes: 13, modulePath: 'ch4/ch4-u5-full.js' },
      { id: 'pa-ch4-quiz', title: 'מבחן פרק: מטקסט לטבלה ולגרף', type: 'quiz', icon: '📝', estMinutes: 8, modulePath: 'ch4/ch4-quiz.js' },
    ],
  },
  {
    // מבחנים (10.12): נפרדים מהלמידה, באותה לומדה. כל מבחן נעול בקוד משלו
    // (widgets/exam.js), ולכן אפשר שכולם יהיו פתוחים במסלול. הנתונים נשמרים לפי
    // תלמידה ויחידה, ולכן המיני-בגרות שומרת את ה-id שלה (pa-ch3-u3): מי שהגישה
    // ממשיכה לראות ציון והערות, ודף הבדיקה לא משתנה.
    // מבחן חדש: id יחידה חדש, key חדש (pa-examXX), וקוד שלא היה בשימוש.
    // 26.12: שם לפי סוג השאלות ולא לפי תאריך, כדי שכל מבחן נוסף ייכנס כשורה כאן.
    // המספר זמני: כשיתווספו פרקי הדשבורד והסטטיסטיקה, הפרק הזה נשאר אחרון.
    id: 'pa-exams',
    number: 5,
    title: 'מבחנים',
    icon: '🏛️',
    colorVar: 'chapter-5',
    unordered: true,
    units: [
      { id: 'pa-ch3-u3', title: 'מבחן דמוי בגרות: שאלות גרף ומקורות', type: 'lab', icon: '🏛️', estMinutes: 45, modulePath: 'ch3/ch3-u3-exam.js' },
    ],
  },
];

// ===== עזרי מניפסט =====
// לוגיקה גנרית שלא תלויה בקורס. המנוע מייבא את הפונקציות האלה מהמניפסט,
// ולכן הן חייבות להיות מיוצאות מכאן בכל לומדה. new-course.mjs מוסיף אותן
// אוטומטית — אין צורך לכתוב או לערוך אותן ביד.

export function getFlatUnits() {
  const flat = [];
  CHAPTERS.forEach(ch => {
    ch.units.forEach(u => {
      flat.push({ ...u, chapterId: ch.id, chapterNumber: ch.number, chapterTitle: ch.title, colorVar: ch.colorVar });
    });
  });
  return flat;
}

export function findUnit(unitId) {
  return getFlatUnits().find(u => u.id === unitId) || null;
}

export function findChapter(chapterId) {
  return CHAPTERS.find(ch => ch.id === chapterId) || null;
}

// היחידה שבאה מיד אחרי unitId ברצף הכולל (לא לפי שם, לפי הסדר במניפסט) —
// null אם זו היחידה האחרונה בקורס (המבחן המסכם).
export function getNextUnit(unitId) {
  const flat = getFlatUnits();
  const idx = flat.findIndex(u => u.id === unitId);
  if (idx === -1 || idx === flat.length - 1) return null;
  return flat[idx + 1];
}

// הפרק שבא מיד אחרי chapterId — null אם זה הפרק האחרון.
export function getNextChapter(chapterId) {
  const idx = CHAPTERS.findIndex(ch => ch.id === chapterId);
  if (idx === -1 || idx === CHAPTERS.length - 1) return null;
  return CHAPTERS[idx + 1];
}
