// Adds a graduation check under "Start your page" on any Dovs job.
// It only reads the job already open on screen and makes no requests.
{
  const SAVED = "can-i-apply-graduation";
  const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthName = (key) => `${MONTH[key % 12]} ${Math.floor(key / 12)}`;

  let graduation = monthKey(2029, 5);
  try { graduation = Number(localStorage.getItem(SAVED)) || graduation; } catch {}

  function describe(windows) {
    return windows.map(([from, to]) => {
      if (from === -Infinity) return `by ${monthName(to)}`;
      if (to === Infinity) return `${monthName(from)} or later`;
      return from === to ? monthName(from) : `${monthName(from)} to ${monthName(to)}`;
    }).join(", ");
  }

  function add(parent, tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }

  function buildMenu(box) {
    const label = add(box, "label", "cia-menu", "I graduate ");
    const select = add(label, "select");
    const thisYear = new Date().getFullYear();
    for (let year = thisYear; year <= thisYear + 5; year++) {
      select.add(new Option(`spring ${year}`, monthKey(year, 5)));
      select.add(new Option(`fall ${year}`, monthKey(year, 12)));
    }
    select.value = graduation;
    select.addEventListener("change", () => {
      graduation = Number(select.value);
      try { localStorage.setItem(SAVED, graduation); } catch {}
      update(true);
    });
  }

  // The full description is on the page even while it's collapsed.
  function readJob() {
    const details = [...document.querySelectorAll("main details")]
      .find((d) => /full job description/i.test(d.querySelector("summary")?.textContent));
    const button = [...document.querySelectorAll("main a")]
      .find((a) => a.textContent.trim() === "Start your page");
    if (!details || !button) return null;
    const lines = [...details.querySelectorAll("p, li, h3")].map((el) => el.textContent.trim());
    return { text: lines.join("\n"), row: button.parentElement };
  }

  function update(force) {
    const old = document.getElementById("can-i-apply");
    const job = readJob();
    if (!job) return old?.remove();
    // Leave it alone if it already matches the job on screen.
    if (!force && old && old.text === job.text && old.previousElementSibling === job.row) return;
    old?.remove();

    const read = readPosting(job.text);
    const status = checkDate(read, graduation);
    const box = document.createElement("div");
    box.id = "can-i-apply";
    box.className = `cia-${status}`;
    box.text = job.text;

    const words = add(box, "div");
    add(words, "strong", "", {
      fits: "Takes your graduation year",
      out: "Doesn't take your graduation year",
      mixed: "Gives more than one set of graduation dates",
      unknown: "No graduation year found in this posting",
    }[status]);
    if (read.windows) {
      for (const line of [read, ...(read.others || [])]) {
        add(words, "div", "", `Graduation accepted: ${describe(line.windows)}. From the posting: “${line.evidence}”`);
      }
    }
    buildMenu(box);
    job.row.after(box);
  }

  // Dovs swaps jobs without reloading the page, so check again when it changes.
  let timer;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(update, 150);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  update();
}
