// Reads a job posting and works out which graduation dates it accepts.
// No AI call and no network: plain pattern matching, so every answer can
// point at the exact words it came from.
//
//   const result = readPosting(text);
//   checkDate(result, monthKey(2029, 5));  // "fits" | "out" | "unknown"

{
  const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

  // A season covers a range of months. "Spring 2028" should accept a May graduate.
  const SEASONS = { spring: [1, 6], summer: [6, 8], fall: [8, 12], autumn: [8, 12], winter: [12, 12] };

  const NAME =
    "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|" +
    "sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|spring|summer|fall|autumn|winter";

  // Matches "Dec 2027", "June of 2028", "May 15, 2028", "May/December 2028" and "2028".
  const DATE = new RegExp(
    `\\b(?:(${NAME})\\.?(?:\\s*(?:/|or|and)\\s*(${NAME})\\.?)?(?:\\s+\\d{1,2}(?:st|nd|rd|th)?)?,?\\s+(?:of\\s+)?)?(20[2-3]\\d)\\b`,
    "gi"
  );

  // Skips "undergraduate" and "graduate student", which aren't about when you graduate.
  const GRADUATION = new RegExp(
    "(?<!under|post)graduat(?!e (?:student|degree|program|school|level|stud))|class of|" +
    `(?:complet|obtain|receiv|earn|finish)\\w*[^.]{0,40}degree|degree (?:by|in) (?=(?:${NAME})\\b|20\\d\\d)`, "i"
  );
  const RETURNING = /return(?:ing)? to (?:school|college|university|campus|(?:an? |your |their )?(?:degree|academic)? ?program)[^.]*?\b(?:after|following|in)\b/i;

  // One number per month, so dates can be compared with < and >.
  const monthKey = (year, month) => year * 12 + month - 1;

  // Turn a name such as "dec" or "spring" and a year into [first month, last month].
  function toRange(name, year) {
    if (!name) return [monthKey(year, 1), monthKey(year, 12)];
    const lower = name.toLowerCase();
    if (SEASONS[lower]) return SEASONS[lower].map((m) => monthKey(year, m));
    const month = MONTHS.indexOf(lower.slice(0, 3)) + 1;
    return [monthKey(year, month), monthKey(year, month)];
  }

  // Find the first run of dates joined only by words like "and", "or" and "to".
  // Stopping there keeps "graduating in 2028, for our Summer 2027 program" from
  // reading the program date as a graduation date.
  function findDates(text) {
    const matches = [...text.matchAll(DATE)];
    if (!matches.length) return null;
    const run = [matches[0]];
    const gaps = [];
    for (const next of matches.slice(1)) {
      const last = run[run.length - 1];
      const gap = text.slice(last.index + last[0].length, next.index);
      if (!/^\s*(?:,|and|or|and\/or|, or|, and|to|through|until|[-–—/])?\s*$/i.test(gap)) break;
      run.push(next);
      gaps.push(gap);
    }
    const last = run[run.length - 1];
    const ranges = run.flatMap((m) => {
      const year = Number(m[3]);
      return m[2] ? [toRange(m[1], year), toRange(m[2], year)] : [toRange(m[1], year)];
    });
    return { ranges, gaps, before: text.slice(0, run[0].index), after: text.slice(last.index + last[0].length) };
  }

  // Decide what the dates mean from the words around them.
  function toWindows({ ranges, gaps, before, after }, negated) {
    const first = ranges[0];
    const last = ranges[ranges.length - 1];
    if (ranges.length > 1) {
      const isSpan = /\b(?:between|from)\b/i.test(before) || gaps.some((g) => /to|through|until|[-–—]/i.test(g));
      return isSpan ? [[first[0], last[1]]] : ranges;
    }
    if (negated && /\bbefore\b/i.test(before)) return [[first[0], Infinity]];
    if (/\buntil\b|\bafter\b|no earlier than|no sooner than/i.test(before)) return [[first[0], Infinity]];
    if (/^\s*(?:or|and|&)?\s*(?:later|after|beyond|onwards?)\b|^\s*\+/i.test(after)) return [[first[0], Infinity]];
    if (/\bbefore\b|prior to/i.test(before)) return [[-Infinity, first[0] - 1]];
    if (/\bby\b|no later than|\bthrough\b/i.test(before)) return [[-Infinity, first[1]]];
    if (/^\s*or (?:earlier|sooner|before)\b/i.test(after)) return [[-Infinity, first[1]]];
    return ranges;
  }

  function readDegrees(text) {
    const found = [];
    if (/\bbachelor|\bundergrad|\bB\.?S\.?(?:c)?\b|\bB\.?A\.?\b/i.test(text)) found.push("Bachelor's");
    if (/\bmaster[’']?s|\bM\.?S\.?(?:c)?\b|\bpostgrad/i.test(text)) found.push("Master's");
    if (/\bph\.?\s?d\b|\bdoctora/i.test(text)) found.push("PhD");
    return found;
  }

  function readPosting(text) {
    const degrees = readDegrees(text);
    const sentences = text.split(/\n+|[•●]|(?<=[.!?;])\s+(?=[A-Z])/).map((s) => s.trim()).filter(Boolean);

    for (const sentence of sentences) {
      const hit = sentence.match(GRADUATION);
      if (!hit) continue;
      // Prefer dates after the word "graduating"; fall back to "2028 graduates".
      const dates = findDates(sentence.slice(hit.index)) || findDates(sentence);
      // "will not graduate before 2028" means 2028 or later.
      const negated = /\bnot\s+$/i.test(sentence.slice(0, hit.index));
      if (dates) return { windows: toWindows(dates, negated), evidence: sentence, degrees };
    }

    // "Returning to school after summer 2027" means graduating any time later.
    for (const sentence of sentences) {
      const hit = sentence.match(RETURNING);
      const dates = hit && findDates(sentence.slice(hit.index));
      if (dates) return { windows: [[dates.ranges[0][1] + 1, Infinity]], evidence: sentence, degrees };
    }
    return { windows: null, evidence: null, degrees };
  }

  function checkDate(result, key) {
    if (!result.windows) return "unknown";
    return result.windows.some(([from, to]) => key >= from && key <= to) ? "fits" : "out";
  }

  Object.assign(globalThis, { monthKey, readPosting, checkDate });
}
