=== sat 1 guide
## What you are building, and why these tools
SchoolDesk is an API first: a program that receives requests and answers with data. The screens come later.
- Node.js runs JavaScript outside the browser.
- TypeScript finds mistakes before you run the code.
- Express receives requests and sends answers.
- tsx runs TypeScript directly and restarts when you save.
- ESLint points out suspicious code.
- Git remembers every version.
Do not copy the files below without reading. After each step, close this page and explain the step in one sentence.
## Step 1: check your tools
~~~bash
node -v      # 22 or newer
npm -v
git --version
~~~
If one is missing, install Node LTS from nodejs.org or Git from git-scm.com, then open a new terminal.
## Step 2: create the project
~~~bash
mkdir schooldesk
cd schooldesk
git init -b main
npm init -y
npm install express zod
npm install -D typescript tsx @types/node @types/express eslint @eslint/js typescript-eslint
mkdir src
~~~
`npm install` adds packages the running app needs. `-D` marks tools needed only while developing. They land in two different lists in `package.json`.
Do this outside OneDrive, for example in `C:\dev`. OneDrive tries to sync the thousands of files in `node_modules` and causes strange errors.
## Step 3: package.json scripts
Open `package.json`. Add `"type": "module"` so that `import` works, and replace the scripts part:
~~~json
"type": "module",
"scripts": {
  "dev": "tsx watch src/server.ts",
  "typecheck": "tsc",
  "lint": "eslint .",
  "check": "npm run typecheck && npm run lint"
}
~~~
Now `npm run dev` starts the app, and `npm run check` tells you if the code is healthy. Run `check` before every commit.
## Step 4: tsconfig.json
~~~json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "types": ["node"],
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src"]
}
~~~
- `strict`: all important checks. Never turn it off.
- `noUncheckedIndexedAccess`: `arr[5]` may be undefined, so TypeScript makes you handle that.
- `module: NodeNext`: follow Node's own import rules. This is why imports end in `.js`, even though the file is `.ts`.
- `noEmit`: only check. tsx does the running for now.
## Step 5: the smallest server
Two files, on purpose. `app.ts` describes the app. `server.ts` starts it. In week 6 your tests will use the app without opening a port.
~~~ts
// src/app.ts
import express from "express";

export const app = express();
app.use(express.json());              // read JSON bodies into req.body

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});
~~~
~~~ts
// src/server.ts
import { app } from "./app.js";

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`SchoolDesk on http://localhost:${port}`));
~~~
Run `npm run dev` and open http://localhost:3000/health. You should see `{"ok":true}`. The underscore in `_req` means "I know this exists and I am not using it".
## Step 6: ESLint
~~~js
// eslint.config.js
import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(js.configs.recommended, tseslint.configs.recommended);
~~~
Test that both tools work. Write `const x: number = "a";` in `app.ts` and run `npm run check`. You should get a type error. Remove the line.
## Step 7: .gitignore and the first commit
~~~text
node_modules
dist
.env
~~~
~~~bash
git add .
git status        # look before you commit: no node_modules, no .env
git commit -m "Set up TypeScript, Express and ESLint"
~~~
Then create an empty repository on GitHub and follow the two lines it shows for pushing existing code.
## Step 8: the README
Write it for a stranger. Five short answers:
~~~text
# SchoolDesk
Fees, attendance and enquiries for small private schools.

Who it is for   : the office clerk and owner of a school with 200 to 1,500 students
Problem         : fees are tracked on paper, so nobody knows who has paid this month
What it does    : students, monthly fees, payments, attendance, enquiries
What it won't do: exams, transport, online classes
Run it          : npm install, then npm run dev
~~~
"What it won't do" is the most useful line. It stops you from building forever.
## Step 9: the 12 actions
Write your own list first. Talk to a school you have worked with if you can. Then compare:
1. Sign up a school
2. Log in and log out
3. Add a student
4. Edit a student
5. Search students by name, class or phone
6. Set the monthly fee for a class
7. Create this month's fees
8. Record a payment
9. See who has not paid
10. Mark attendance
11. Add an enquiry from a parent
12. Change an enquiry's status
Mark the three that matter most. For most schools they are 5, 8 and 9. Build those best.
## Common problems
- "Cannot use import statement outside a module": `"type": "module"` is missing.
- "Cannot find module ./app": write `./app.js` in the import.
- "address already in use": another program has port 3000. On Windows run `netstat -ano | findstr :3000`, then `taskkill /PID <number>`. Or start on another port.
- PowerShell refuses to run npm scripts: use Git Bash or Command Prompt.
## Check yourself before you tick
- Why are `app.ts` and `server.ts` separate?
- What is the difference between dependencies and devDependencies?
- What does `strict` give you?
- What must never be committed, and why?
If you can answer all four out loud, you are done.
## Read more, only if you want to
@ Node.js: Running TypeScript | https://nodejs.org/en/learn/typescript/run-natively
