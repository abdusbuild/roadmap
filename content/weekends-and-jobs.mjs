export const phases=[["JavaScript, Node and SQL",1,32],["Testing, Docker, AWS and scaling",33,54],["React, Next.js and Python",55,68],["AI features",69,82],["System design and interviews",83,100]];
export const project={name:"SchoolDesk",about:"One project for all 100 days: a fee, attendance and enquiry system that many schools can use. You already know this customer from your school clients, so you can explain the problem better than other freshers. If you prefer another real problem you know well, use that, but do not change it after week 2."};
export const sat=[
{t:"Set up SchoolDesk",s:["Create a repository with TypeScript in strict mode, ESLint and one start command.","Write a README with five lines: who it is for, the problem, what it does, what it will not do, how to run it.","List the 12 actions users need, such as add student, record payment, see dues."],d:"A stranger can clone it and start it in under 5 minutes.",h:"npm init -y, then npm i express zod and npm i -D typescript tsx @types/node @types/express. Use one src folder with routes, services and repos. Do not create empty folders for later."},
{t:"API skeleton",s:["Build students and classes: routes, services, in-memory repositories.","Add validation, one error format and request logging.","Write a requests file (curl or .http) for each route."],d:"Every route has a tested success case and at least one failure case.",h:"Start with POST and GET for students. Only when both work, copy the shape to classes. Error format: { error: { code, message } }."},
{t:"Real database",s:["Design tables for schools, users, students, fees and payments.","Put school_id in every table that belongs to a school.","Replace the in-memory repositories with PostgreSQL and migrations."],d:"Restarting keeps the data. The services did not change.",h:"UNIQUE (school_id, admission_no). FOREIGN KEY (school_id, student_id) stops a fee from pointing to another school's student. Money in paise as INT."},
{t:"Login and roles",s:["Add signup for a school, login, logout and sessions.","Roles: owner, accountant, teacher.","Take school_id from the session in every query, never from the request."],d:"A teacher gets 403 on payments. School A gets 404 for school B's student.",h:"Write one test helper: loginAs(role, school). Then a loop that calls every route as the wrong school and expects 404."},
{t:"Gate 1: the 90-minute test",s:["Empty folder, timer on, no AI, official docs only.","Build signup, login and a protected CRUD with Express, TypeScript and raw PostgreSQL.","Afterwards, mark every place you got stuck."],d:"It works in 90 minutes. If not, repeat next Saturday before you go on.",h:"Suggested split: 10 min setup and tables, 25 signup and login, 10 auth middleware, 30 CRUD with ownership, 15 testing. If you pass 60 minutes without login working, that is the topic to repeat."},
{t:"Tests and Docker",s:["Integration tests for login, payments and school separation.","Dockerfile and compose with database and migrations.","CI that blocks a red pull request."],d:"One command starts all. One command tests all. The badge is green.",h:"Test the money first: a payment larger than the due amount, two payments at the same time, and a repeated request."},
{t:"Live on AWS",s:["Deploy with HTTPS, a budget alert and restricted ports.","Automatic deploy after CI passes.","Set up database backups and restore one to prove it works."],d:"A public link works on your phone. You restored a backup.",h:"pg_dump -Fc > backup.dump and pg_restore into a new empty database. A backup you have never restored is only a hope."},
{t:"Fast and safe",s:["Load 100,000 students and 1,000,000 payments. Find the three slowest routes.","Add indexes, cursor pagination and one cache.","Send fee receipts through a queue."],d:"A before and after table with real numbers in the README.",h:"Test with npx autocannon. Record p50, p95 and requests per second, on the same machine with the same data."},
{t:"Frontend",s:["Dashboard in Next.js: dues list with search, student page, record payment.","Loading, empty and error states on each screen.","Works on a 360px phone and with the keyboard."],d:"A school clerk could record a payment without help.",h:"Give it to one person who does not code. Say nothing. Write down where they stop. Fix the top three."},
{t:"Python service",s:["Create a small FastAPI service in the same compose file.","One endpoint: import students from a messy CSV and report bad rows.","The Node API calls it with a shared secret and a timeout."],d:"A file with 10 bad rows imports the good ones and lists the bad ones with reasons.",h:"Return { imported, rejected: [{ row, reason }] }. Stop the Python service and check that the Node API returns a clean 503."},
{t:"AI: ask the notices",s:["Schools upload notices. Parents ask questions.","Search with pgvector, answer with sources, or say not found.","Filter by school inside the SQL."],d:"Ten questions work on real notices, and five unanswerable ones say not found.",h:"Get the search right before touching the prompt. Print the top five chunks for each question and read them."},
{t:"AI: prove it works",s:["Write 40 eval cases and run them with one command.","Add a daily limit per school, token logs and streaming.","Run your five injection tests."],d:"README shows measured accuracy, refusal rate, cost per question and known failures.",h:"List the failures honestly. In an interview, a known weakness with a plan is worth more than a perfect claim."},
{t:"Polish and present",s:["README: problem, diagram, decisions, numbers, what I would do next.","Record a 2-minute demo video.","Update resume and portfolio with this project at the top."],d:"Someone understands the project in 60 seconds from the README alone.",h:"Resume line: Built X for Y using Z; result measured as N. Three lines at most per project. Delete anything you could not explain for five minutes."},
{t:"Full interview day",s:["45 min DSA, 60 min machine coding, 35 min system design, 20 min HR.","Use a friend or record yourself.","Score each part from 1 to 5."],d:"You have four scores and one clear weakest area.",h:"Machine coding task: a paginated, searchable student table with add and edit, loading and error states, in React. Design task: a notification service for 500 schools."}];
export const gates=[
"Can you explain closures and the event loop to a friend without notes?",
"Can you build debounce, Promise.all and a typed Result from an empty file?",
"Can you write a validated Express route with central errors in 15 minutes?",
"Can you explain LEFT JOIN traps and stop SQL injection, with code?",
"Did you pass the 90-minute test? If not, the coming week is a repeat of the weak part, not new topics.",
"Does a clean clone of your project start and pass its tests with one command?",
"Can you tell the full story from typing a URL to seeing the page in 3 minutes?",
"Do you have three measured performance numbers from your own project?",
"Can you build autocomplete with all four states in 60 minutes without AI?",
"Can you write a small FastAPI service with PostgreSQL from memory?",
"Can you explain RAG and debug a wrong answer step by step?",
"Can you show your eval numbers and explain every one?",
"Can you design a URL shortener and a booking system out loud in 35 minutes each?",
"Which two areas had the lowest score? They are your plan after day 100."];
export const early=["Rewrite the top of your resume: one line on who you are, then your three strongest projects. One page only.","Add links to your resume: GitHub, portfolio, LinkedIn. Click each one from another device.","Make a sheet of 30 target companies: role, link, contact, date applied, status.","Rewrite your LinkedIn headline: Full-stack developer | TypeScript, Node, PostgreSQL, React. Turn on Open to work for recruiters.","Clean your GitHub: pin your best repositories and fix their READMEs. Make unfinished ones private.","Update Naukri: headline, skills, resume, notice period and location. Recently updated profiles are easier to find.","Write your 60-second introduction. Record it three times.","List 40 people who could refer you: seniors, classmates, old colleagues, clients.","Write your referral message and cold message from the templates in Guide.","Send 3 warm messages today to people who already know you.","Ask one developer you trust to be hard on your resume.","Fix the resume with that feedback. Save it as a PDF with your name in the file name.","Apply to your first 5 jobs. It is fine that you do not feel ready."];
export const apply=[["Apply to 10 suitable jobs posted in the last 48 hours. Change your resume's top lines for the best three.",10],["Send 5 referral messages to people at companies you applied to.",5],["Apply to 10 suitable jobs. Include at least 3 startups directly on their own sites.",10],["Follow up on everything older than 7 days. Send 5 short messages to founders or hiring managers.",5],["Apply to 10 suitable jobs. Then count: applications, replies, interviews this week.",10]];
export const correction="Correct my spoken English. Below is a transcript of me talking, so ignore punctuation and spelling. List only my 3 most important mistakes. For each one give: what I said, the correct sentence, and a one-line rule. Then give me 2 new sentences to fix with the same mistakes, and wait for my answers. Do not rewrite the whole text and do not praise me.";
export const evidence=[
 {
  "m": "Testing yourself and spacing it out",
  "s": "Strong",
  "f": "A large review of 10 study methods gave its top rating only to practice tests and spaced practice.",
  "h": "The daily Recall deck, Saturday re-solving, Sunday mocks",
  "u": "https://scholars.duke.edu/publication/954654"
 },
 {
  "m": "Spacing in science and tech courses",
  "s": "Mixed, promising",
  "f": "A study across nine introductory college courses found promising but uneven results.",
  "h": "Same deck. Expect help, not magic",
  "u": "https://stemeducationjournal.springeropen.com/articles/10.1186/s40594-024-00468-5"
 },
 {
  "m": "Longer gaps for longer memory",
  "s": "Good",
  "f": "In a study of more than 1,350 people, the best gap grew with how long they had to remember. For about 3 months, that suggests gaps of one to three weeks.",
  "h": "Recall gaps of 1, 3, 10 and 30 days",
  "u": "https://digitalcommons.usf.edu/psy_facpub/1766/"
 },
 {
  "m": "Studying solved examples, then solving",
  "s": "Good for beginners",
  "f": "Solved examples help most when a topic is new and you explain each step to yourself. The benefit fades as you improve.",
  "h": "Learn the idea first, then try, then explain the answer line by line",
  "u": "https://en.wikipedia.org/wiki/Worked-example_effect"
 },
 {
  "m": "Reading again and highlighting",
  "s": "Weak",
  "f": "The same review rated both low. They feel useful, and that is the trap.",
  "h": "Close the page and write from memory instead",
  "u": "https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html"
 },
 {
  "m": "4-3-2 speaking with correction",
  "s": "Good, small studies",
  "f": "In a study of 36 students, the shrinking time improved fluency. Some grammar improved only in the group that was also corrected.",
  "h": "English step 3, with the correction request",
  "u": "https://discovery.ucl.ac.uk/10156231/1/OASIS_Summary_Tran_and_Saito_2021.pdf"
 },
 {
  "m": "Shadowing a voice",
  "s": "Fairly good",
  "f": "A review found clearer speech and better rhythm. Results for single sounds were unclear.",
  "h": "English step 2",
  "u": "https://ora.ox.ac.uk/objects/uuid:3104cae1-3a6b-400a-b173-de44384238d2"
 }
];
