# AI-USAGE.md

This file logs every time an AI tool contributed to submitted code in this project.
Add an entry before you commit the AI-assisted code. (Using AI only to learn -
explanations, error messages, design talk - does not need an entry.) See the course AI
policy. Reminder: **milestones 1-2 (weeks 3, 6) must be AI-free** - this file should
be empty until the third milestone.

Also drop a marker where the code lives: `// AI-assisted - see AI-USAGE.md #<n>`.

---

## Entry template (copy for each use)

### #N - <short title>
- **Date:** YYYY-MM-DD
- **Member:** <your name>
- **Tool / model:** <e.g. free-tier assistant> (free models only)
- **Files:** `src/...`, `src/...`
- **Prompt (verbatim):**

  ```
  <paste the exact prompt you gave the AI>
  ```

- **What it produced & what I changed:** <1–3 sentences: did you keep it as-is, edit it,
  rewrite parts? why is it correct?>

---

## Log

<!-- Entries go below, newest last. Example: -->

### #1 - Add multiiple cars to comparison
- **Date:** 2026-11-29
- **Member:** Evan Harder
- **Tool / model:** MAI-Code 2 Flash
- **Files:** `src/route/compare.jsx`
- **Prompt (verbatim):**

  ```
  Can we add a button that asks if we wanna add another comparison to the two? So we can have 3 cars and maybe 4? Dont touch other files
  ```

- **What it produced & what I changed:** Gave a really ugly format that didnt squish the first cars properly, After this prompt i then asked to squish the already made cars when adding a new one. Also had to fix the meta data into a grid to have easier comparisons. In the end it gave proper squishing cars that adapt to how many cars are loaded.

- ### #2 - Make remove function for comparison
- **Date:** 2026-11-29
- **Member:** Evan Harder
- **Tool / model:** MAI-Code 2 Flash
- **Files:** `src/route/compare.jsx`
- **Prompt (verbatim):**

  ```
  Can you add a red x beside the car photos that remove them
  ```

- **What it produced & what I changed:** Gave a really ugly x that worked but took away focus from the car photo. Asked it to remove the red circle backgorund and replace the small white x in the middle with red. Overall it gave the code that makes it easy to remove a car from comparsions. You also cant remove the last car in comparisons.

- - ### #3 - Compare Testing
- **Date:** 2026-11-29
- **Member:** Evan Harder
- **Tool / model:** MAI-Code 2 Flash
- **Files:** `src/route/compare.test.jsx`
- **Prompt (verbatim):**

  ```
  Can come up with some ideas to test for compare, and how we might implement them.
  ```

- **What it produced & what I changed:** Came up with some tests that were reviewed, had a copied test from details that used a car that had no data. One test failed so we had to fix that.

- - ### #4 - Comparison Selection
- **Date:** 2026-11-29
- **Member:** Evan Harder
- **Tool / model:** MAI-Code 2 Flash
- **Files:** `src/components/Comparison_Selection.jsx`
- **Prompt (verbatim):**

  ```
  Please make it possible to select the cars we need to compare against. Dont touch other files.
  ```

- **What it produced & what I changed:** Originally made a really long and ugly compare file. Changed to have a component file for the code. Looks clean and selects cars properly so the code was kept. Made detail and comparison files call the component ile when you click comparison.

- - ### #5 - Automated Tests for Details Page
- **Date:** 2026-11-29
- **Member:** Zarrar Khalid
- **Tool / model:** Chat-GPT
- **Files:** `src/routes/Detail.test.jsx`
- **Prompt (verbatim):**

  ```
 Create me automated tests to check name, specs, and label displays as well as that the empty state works.
  ```

- **What it produced & what I changed:** - It produced the initial Vitest test cases for the Detail page, including checking vehicle information, specification labels, and the empty state. I checked over the code and manually changed the mock data, file references, and test expectations to match the project's component names, functions, and data structure.


