const $ = (id) => document.getElementById(id);
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const GROUPS = [
  ["fits", "Takes your year"],
  ["mixed", "Depends on the degree or program"],
  ["unknown", "Doesn't give a year"],
  ["out", "Doesn't take your year"],
];
// Different ways postings word the same rule.
const EXAMPLES = {
  "A range": `Software Engineering Intern, Summer 2027

You are working toward a bachelor's or master's degree in computer science.
You expect to graduate between December 2027 and June 2028.
You have built something you're proud of.`,
  "A cutoff": `Data Engineering Intern, Summer 2027

Currently enrolled in a bachelor's program.
Must complete your degree no later than May 2029.
Comfortable with Python and SQL.`,
  "Back to school": `Platform Intern, Summer 2027

Pursuing a bachelor's or master's degree.
Must be returning to school after summer 2027.`,
  "No year": `Backend Intern, Summer 2027

Currently pursuing a degree in computer science.
You enjoy working on a small team and shipping often.`,
};

const SAVED = "can-i-apply-graduation";
const slug = (company) => company.toLowerCase().replace(/ /g, "-");
let selected = "Moloco";

for (const role of ROLES) role.read = readPosting(`${role.date}\n${role.degree}`);

// Spring and fall, 2027 to 2030. Used by the menu and by the grid columns.
const TERMS = [];
for (let year = 2027; year <= 2030; year++) {
  for (const [season, month] of [["spring", 5], ["fall", 12]]) {
    TERMS.push({ key: monthKey(year, month), label: `${season} ${year}`, season, year });
  }
}
for (const term of TERMS) $("grad").add(new Option(term.label, term.key));
$("grad").value = monthKey(2029, 5);
try { if (localStorage.getItem(SAVED)) $("grad").value = localStorage.getItem(SAVED); } catch {}

const myDate = () => Number($("grad").value);
const myLabel = () => $("grad").selectedOptions[0].text;
const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const monthName = (key) => `${MONTH[key % 12]} ${Math.floor(key / 12)}`;

// "Dec 2027 to Aug 2028", "By Jun 2028", "Sep 2027 or later"
function describe(windows) {
  return windows.map(([from, to]) => {
    if (from === -Infinity) return `By ${monthName(to)}`;
    if (to === Infinity) return `${monthName(from)} or later`;
    return from === to ? monthName(from) : `${monthName(from)} to ${monthName(to)}`;
  }).join(", ");
}

function statusLine(read) {
  const status = checkDate(read, myDate());
  const text = {
    fits: `Takes ${myLabel()} graduates.`,
    out: `Doesn't take ${myLabel()} graduates.`,
    mixed: `The posting gives more than one set of dates. Check which applies to you.`,
    unknown: "The posting doesn't give a graduation year.",
  }[status];
  return `<p class="status ${status}">${text}</p>`;
}

// One square per graduation term, filled in if the posting takes it.
function squares(read) {
  return `<span class="squares" aria-hidden="true">${TERMS.map(({ key }) =>
    `<i class="${checkDate(read, key)}${key === myDate() ? " mine" : ""}"></i>`).join("")}</span>`;
}

// The dates in a quote are what matters, so mark them.
const markDates = (html) => html.replace(
  /((?:Spring|Summer|June|May\/December|December|Dec)\s(?:of\s)?)?20\d\d/g, "<mark>$&</mark>");

function drawIntro() {
  const count = (status) => ROLES.filter((r) => checkDate(r.read, myDate()) === status).length;
  const out = count("out");
  $("headline").textContent = out
    ? `${out} of these ${ROLES.length} internships won't take a ${myLabel()} graduate.`
    : `None of these ${ROLES.length} internships rule out a ${myLabel()} graduate.`;
  const limited = ROLES.filter((r) => /graduat/.test(r.date));
  const hidden = limited.filter((r) => r.dovsDate !== "Shows the full dates.");
  $("finding").textContent = `${limited.length} of the original postings give graduation dates. `
    + `On ${hidden.length} of those, the Dovs summary leaves the date out or cuts it off.`;
}

function drawList() {
  const years = [...new Set(TERMS.map((t) => t.year))];
  const head = `<div class="terms">
      <span class="years">${years.map((y) => `<b>${y}</b>`).join("")}</span>
      <span class="picks">${TERMS.map((t) =>
        `<button type="button" data-key="${t.key}" aria-pressed="${t.key === myDate()}" aria-label="I graduate ${t.label}">${t.season}</button>`).join("")}</span>
    </div>`;
  const key = `<p class="key"><i class="fits"></i>Accepted<i></i>Not accepted<i class="unknown"></i>No year given</p>`;
  $("list").innerHTML = head + GROUPS.map(([status, title]) => {
    const roles = ROLES.filter((r) => checkDate(r.read, myDate()) === status);
    if (!roles.length) return "";
    return `<h2>${title} (${roles.length})</h2>` + roles.map((r) => `
      <a href="#${slug(r.company)}"${r.company === selected ? ' aria-current="true"' : ""}>
        <span class="job"><strong>${r.company}</strong><span>${r.place}</span></span>
        ${squares(r.read)}
      </a>`).join("");
  }).join("") + key;
}

function drawDetail() {
  const r = ROLES.find((role) => role.company === selected);
  const degrees = r.read.degrees;
  const wrongTag = r.dovsTag && degrees.includes("Bachelor's");
  const section = (title, html) => `<h2>${title}</h2><p>${html}</p>`;

  $("detail").innerHTML = `
    <a id="back" href="#jobs">Back to list</a>
    <h1>${r.role}</h1>
    <p class="sub">${r.company}, ${r.place}</p>
    ${statusLine(r.read)}
    ${r.dovsDate ? section("Dovs summary today", r.dovsDate) : ""}
    ${r.date ? section("Original posting", `“${markDates(r.date)}”`) : ""}
    ${r.read.windows ? section("What the summary could say", `<strong>Graduation: ${describe(r.read.windows)}</strong>`) : ""}
    ${degrees.length ? section("Degrees accepted", degrees.join(", ") + (wrongTag ? `. Dovs tags it ${r.dovsTag}.` : "")) : ""}
    ${r.note ? section("Also", r.note) : ""}
    <p class="links"><a href="${r.post}">Original posting</a><a href="https://dovs.ai/${r.dovs}">Dovs listing</a></p>`;
}

function drawAnswer() {
  const text = $("paste").value.trim();
  if (!text) {
    $("answer").innerHTML = "<p>The answer shows up here, with the line it came from. Your text stays in your browser.</p>";
    return;
  }
  const read = readPosting(text);
  const lines = read.windows ? [read, ...(read.others || [])] : [];
  const section = (title, html) => `<h2>${title}</h2><p>${html}</p>`;
  $("answer").innerHTML = statusLine(read) + (lines.length
    ? section("Graduation dates accepted", lines.map((l) => describe(l.windows)).join("; "))
      + section("The line it came from", lines.map((l) => `<mark>${escapeHtml(l.evidence)}</mark>`).join("<br>"))
    : "<p>Read the posting yourself to be sure. Unusual wording can be missed.</p>")
    + (read.degrees.length ? section("Degrees mentioned", read.degrees.join(", ")) : "");
}

function draw() {
  drawIntro();
  drawList();
  drawDetail();
  drawAnswer();
}

// The address picks the view: #jobs, #check, or one job such as #moloco.
// That makes the browser's Back button work and lets you link to a job.
function showView() {
  const name = location.hash.slice(1);
  const check = name === "check";
  const role = ROLES.find((r) => slug(r.company) === name);
  if (role) selected = role.company;
  $("jobs").hidden = check;
  $("check").hidden = !check;
  document.querySelector(".intro").hidden = check || (Boolean(role) && innerWidth <= 760);
  $("jobs").classList.toggle("open", Boolean(role));
  $("tab-jobs").toggleAttribute("aria-current", !check);
  $("tab-check").toggleAttribute("aria-current", check);
  draw();
  if (check || innerWidth <= 760) scrollTo(0, 0);
}

function setGraduation(key) {
  $("grad").value = key;
  try { localStorage.setItem(SAVED, key); } catch {}
  draw();
}

$("grad").addEventListener("change", () => setGraduation($("grad").value));
$("list").addEventListener("click", (event) => {
  const key = event.target.closest("button")?.dataset.key;
  if (!key) return;
  setGraduation(key);
  document.querySelector(`[data-key="${key}"]`).focus(); // the list was redrawn
});
$("paste").addEventListener("input", drawAnswer);
for (const [name, posting] of Object.entries(EXAMPLES)) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  button.addEventListener("click", () => { $("paste").value = posting; drawAnswer(); });
  $("examples").append(button);
}
addEventListener("hashchange", showView);

showView();
