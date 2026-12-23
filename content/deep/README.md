# Full lessons

One file per plan day, `day-01.md` and so on.

- `=== lesson 1` starts the full lesson for study lesson 1. Also `dsa 1 teach`, `dsa 1 answer`, `sql 1 teach`, `sat 1 guide`, `review 1 guide`.
- `sql.md` holds the lesson for every SQL question (`=== sql 4 teach`) and the PostgreSQL basics (`=== sql 4 pg`).
- `## Title` starts a part.
- `- text` and `1. text` make lists.
- `~~~js` to `~~~` is code. `~~~out` straight after it is the output.
- In `sql.md`, `~~~sql` is run by `npm run content`, which fills in the output. `~~~pg` is PostgreSQL only and is not run.
- `?? Easy | question` starts a practice question. What follows is its answer.
- `@ Name | https://...` is a link.
