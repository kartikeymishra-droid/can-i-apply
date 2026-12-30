// Run with: node test.js
require("./eligibility.js");

const SPRING = 5, SUMMER = 8, FALL = 12;
const cases = [
  // Wording from the real postings
  ["expected graduation date between Spring 2027 and Spring 2028", 2028, SPRING, "fits"],
  ["expected graduation date between Spring 2027 and Spring 2028", 2029, SPRING, "out"],
  ["must be graduating and obtaining their degree by June of 2028", 2028, SPRING, "fits"],
  ["must be graduating and obtaining their degree by June of 2028", 2028, FALL, "out"],
  ["expected graduation date between Dec 2027 and Summer 2028", 2027, SPRING, "out"],
  ["expected graduation date between Dec 2027 and Summer 2028", 2028, SUMMER, "fits"],
  ["graduating in December 2027 or May/December 2028", 2028, FALL, "fits"],
  ["graduating in December 2027 or May/December 2028", 2028, SUMMER, "out"],
  ["on track to graduate between December 2027 and June 2028", 2027, FALL, "fits"],
  ["returning to school after summer 2027", 2029, SPRING, "fits"],
  ["returning to school after summer 2027", 2027, SPRING, "out"],
  ["Currently pursuing a degree in Computer Science", 2029, SPRING, "unknown"],
  ["have graduated within the past 12 months", 2029, SPRING, "unknown"],
  // Other common wording
  ["Graduating in 2028 or later", 2030, SPRING, "fits"],
  ["Class of 2028 or 2029", 2029, FALL, "fits"],
  ["Open to 2028 graduates", 2029, SPRING, "out"],
  ["Must graduate no earlier than Fall 2028", 2028, SPRING, "out"],
  ["You will not graduate before December 2028", 2029, SPRING, "fits"],
  ["Graduating in 2028, for our Summer 2027 program", 2027, SUMMER, "out"],
  ["Our Summer 2027 internship is for students graduating in 2029", 2029, SPRING, "fits"],
  ["Join us in Summer 2027.\nYou graduate Dec. 2028 - June 2029", 2029, SPRING, "fits"],
  // Full sentences from the postings, where other dates and degrees get in the way
  ["Currently enrolled in an undergraduate program as a junior or senior, with an expected graduation date between Spring 2027 and Spring 2028", 2027, SPRING, "fits"],
  ["Currently pursuing a bachelor's or master's degree in Computer Science, Computer Engineering or a related field, and returning to school after summer 2027", 2027, SUMMER, "out"],
  ["Must be a current student or have graduated within the past 12 months (undergraduate, postgraduate, or associate programs accepted).\nAnticipated start June 17, 2027 through August 28th, 2027.", 2029, SPRING, "unknown"],
  ["Our undergraduate internship runs in Summer 2027", 2029, SPRING, "unknown"],
  ["Pursuing a degree in computer science and available in Summer 2027", 2029, SPRING, "unknown"],
  ["Open to graduate students for Summer 2027", 2029, SPRING, "unknown"],
  ["You will finish your degree by May 2029", 2029, SPRING, "fits"],
  ["A paid summer 2027 internship for 12 weeks", 2029, SPRING, "unknown"],
  // Wording that broke an earlier version, and close relatives
  ["Expected graduation: December 2027 - June 2029",2029, SPRING, "fits"],
  ["Graduation date: 2028-2029",2029, SPRING, "fits"],
  ["Must be graduating between Fall 2027 and Spring 2028",2029, SPRING, "out"],
  ["Rising juniors and seniors only (Class of 2028 and 2029)",2029, SPRING, "fits"],
  ["Anticipated graduation date of May 2028 or later",2029, SPRING, "fits"],
  ["Anticipated graduation on or after December 2028",2029, SPRING, "fits"],
  ["Graduating after May 2028",2028, SPRING, "out"],
  ["Graduating no later than May 2028",2029, SPRING, "out"],
  ["Expected to graduate in 12/2027 or 05/2028",2029, SPRING, "out"],
  ["Graduating Winter 2027 or Spring 2028",2029, SPRING, "out"],
  ["Graduation year: 2028",2029, SPRING, "out"],
  ["Expected graduation date:\nDecember 2027 to June 2028",2029, SPRING, "out"],
  ["Candidates with a graduation date of Dec '27 - Jun '28",2029, SPRING, "out"],
  ["Bachelor's candidates graduating in 2028; Master's candidates graduating in 2029",2029, SPRING, "mixed"],
  ["Students graduating in 2028 are eligible for our 2027 program",2028, SPRING, "fits"],
  ["Must have at least one semester remaining after the internship (December 2027 graduation or later)",2029, SPRING, "fits"],
  ["Must have graduated by June 2027",2029, SPRING, "out"],
  ["You are a current sophomore, junior or senior",2029, SPRING, "unknown"],
  ["We are proud to have 500 college graduates since 2021.",2029, SPRING, "unknown"],
  ["Recent graduates (2026 or 2027) are encouraged to apply",2029, SPRING, "out"],
  ["Graduating in Spring/Summer 2028",2029, SPRING, "out"],
  ["Expected graduation date in 2028, 2029, or 2030",2029, SPRING, "fits"],
  ["Penultimate year student graduating in the summer of 2028",2029, SPRING, "out"],
  ["Degree completion between December 2027 and August 2028",2029, SPRING, "out"],
  ["Expected to receive your degree in Spring 2028",2029, SPRING, "out"],
  ["Graduation date must fall between 12/2027 and 6/2029",2029, SPRING, "fits"],
  ["Actively pursuing a BS, graduating May 2029 or earlier",2029, SPRING, "fits"],
  ["Graduating within 2 years of Summer 2027",2029, SPRING, "unknown"],
];

let failed = 0;
for (const [text, year, month, want] of cases) {
  const got = checkDate(readPosting(text), monthKey(year, month));
  if (got !== want) { failed++; console.log(`FAIL ${month}/${year} want ${want} got ${got}: ${text}`); }
}
console.log(`${cases.length - failed} of ${cases.length} passed`);
process.exit(failed ? 1 : 0);
