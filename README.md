# Can I apply?

Pick when you graduate and see which internships take your year. Each row shows every graduation term from 2027 to 2030, so you can compare postings at a glance.

**Try it: https://kartikeymishra-droid.github.io/can-i-apply/**

![The internship list with one job open](screenshot.png)

I was looking at internships on [Dovs](https://dovs.ai) and compared 10 of them with the original postings. Five only take certain graduation years, and on four of those the Dovs summary left the date out or cut it off. This is my idea for fixing that.

## On every Dovs job

The demo has 10 jobs. The browser extension in `extension/` does the same check on any job you open on Dovs, right under "Start your page".

![The check on a Moloco internship on Dovs](on-dovs.png)

To install it in Edge or Chrome:

1. Download this repo (Code, then Download ZIP) and unzip it.
2. Go to `edge://extensions` or `chrome://extensions` and turn on Developer mode.
3. Choose "Load unpacked" and pick the `extension` folder.

It only reads the job already open on your screen and doesn't send anything anywhere. If Dovs built this in, it could run once when a job is imported, which would also make a graduation-year filter possible.

## How it works

`eligibility.js` finds the sentence about graduating, pulls out the dates, and uses the words around them ("between", "by", "or later") to work out who can apply. If there's no date, it says so.

```js
const result = readPosting("Graduating in December 2027 or May/December 2028");
checkDate(result, monthKey(2029, 5)); // "out"
```

It's plain pattern matching with no AI model, so it can misread unusual wording. That's why the page always shows the line it used.

## Files

- `eligibility.js` reads a posting
- `roles.js` has the 10 internships
- `app.js` runs the page
- `extension/` is the browser extension (it has its own copy of `eligibility.js`)
- `test.js` has 57 test sentences (`node test.js`)

The internships were checked by hand on December 29, 2026 and don't update on their own. Not affiliated with Dovs.
