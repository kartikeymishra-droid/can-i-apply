const $ = (id) => document.getElementById(id);
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const GROUPS = [
  ["fits", "Takes your year"],
  ["mixed", "Depends on the degree or program"],
  ["unknown", "Doesn't give a year"],
  ["out", "Doesn't take your year"],
];
const EXAMPLE = `Software Engineering Intern, Summer 2027

What we're looking for:
You are working toward a bachelor's or master's degree in computer science.
You expect to graduate between December 2027 and June 2028.
You have built something you're proud of.`;

const SAVED = "can-i-apply-graduation";
const slug = (company) => company.toLowerCase().replace(/ /g, "-");
let selected = "Moloco";

for (const role of ROLES) role.read = readPosting(`${role.date}\n${role.degree}`);

// Fill the graduation menu: spring and fall, 2027 to 2030.
for (let year = 2027; year <= 2030; year++) {
  for (const [season, month] of [["spring", 5], ["fall", 12]]) {
    $("grad").add(new Option(`${season} ${year}`, monthKey(year, month)));
  }
}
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

function drawList() {
  $("list").innerHTML = GROUPS.map(([status, title]) => {
    const roles = ROLES.filter((r) => checkDate(r.read, myDate()) === status);
    if (!roles.length) return "";
    return `<h2>${title} (${roles.length})</h2>` + roles.map((r) => `
      <a href="#${slug(r.company)}"${r.company === selected ? ' aria-current="true"' : ""}>
        <strong>${r.company}</strong>
        <span>${r.role}, ${r.place}</span>
      </a>`).join("");
  }).join("");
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
    ${r.read.windows ? section("Graduation dates accepted", describe(r.read.windows)) : ""}
    ${r.date ? section("In the original posting", `“${r.date}”`) : ""}
    ${r.dovsDate ? section("In the Dovs summary", r.dovsDate) : ""}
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
  $("answer").innerHTML = statusLine(read) + (read.windows
    ? `<p>Graduation dates accepted: ${[read, ...(read.others || [])].map((r) => describe(r.windows)).join("; ")}</p><p>Based on this line:<br>${[read, ...(read.others || [])].map((r) => `<mark>${escapeHtml(r.evidence)}</mark>`).join("<br>")}</p>`
    : "<p>Read the posting yourself to be sure. Unusual wording can be missed.</p>")
    + (read.degrees.length ? `<p>Degrees mentioned: ${read.degrees.join(", ")}</p>` : "");
}

function draw() {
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
  document.querySelector(".intro").hidden = check;
  $("jobs").classList.toggle("open", Boolean(role));
  $("tab-jobs").toggleAttribute("aria-current", !check);
  $("tab-check").toggleAttribute("aria-current", check);
  draw();
  if (check || innerWidth <= 760) scrollTo(0, 0);
}

$("grad").addEventListener("change", () => {
  try { localStorage.setItem(SAVED, $("grad").value); } catch {}
  draw();
});
$("paste").addEventListener("input", drawAnswer);
$("example").addEventListener("click", () => {
  $("paste").value = EXAMPLE;
  drawAnswer();
});
addEventListener("hashchange", showView);

showView();
