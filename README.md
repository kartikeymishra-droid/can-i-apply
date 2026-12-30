# Can I apply?

A graduation-year check for internship listings. Pick when you graduate and see which roles accept you, with the line from the posting as proof.

**Demo:** https://kartikeymishra-droid.github.io/can-i-apply/

## Why

I compared 10 software internships listed on [Dovs](https://dovs.ai) with the original postings on December 29, 2026.

- 5 of the 10 limit when you can graduate.
- On 4 of those 5, the date was missing or cut off in the listing's summary.
- 3 of the 10 were tagged Master's or PhD but accept bachelor's students.

I picked these 10, so they aren't a random sample.

## How it works

`eligibility.js` reads the text of a posting. It uses pattern matching, with no AI model or network call.

1. Find the sentence about graduating.
2. Pull out the dates, such as "Dec 2027" or "May/December 2028".
3. Use the words around them ("between", "by", "or later") to decide which months count.
4. Compare your graduation date and return `fits`, `out` or `unknown`.

If there's no date, it says so and doesn't guess.

```js
const result = readPosting("Graduating in December 2027 or May/December 2028");
checkDate(result, monthKey(2029, 5)); // "out"
```

## Run it

Open `index.html` in a browser. To run the tests:

```
node test.js
```

## Limits

- The 10 roles use short excerpts copied from the postings. Nothing is pulled live from Dovs.
- It checks graduation dates only, not location, degree or work authorization.
- Unusual wording can still be misread, so it always shows the line it used.

Unofficial prototype. Not affiliated with Dovs or any company listed.
