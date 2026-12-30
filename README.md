# Can I apply?

Pick when you graduate and see which internships take your year.

**Try it: https://kartikeymishra-droid.github.io/can-i-apply/**

![The internship list with one job open](screenshot.png)

I was looking at internships on [Dovs](https://dovs.ai) and compared 10 of them with the original postings. Five only take certain graduation years, and on four of those the Dovs summary left the date out or cut it off. This is my idea for fixing that.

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
- `test.js` has 22 test sentences (`node test.js`)

The internships were checked by hand on December 29, 2026 and don't update on their own. Not affiliated with Dovs.
