=== lesson 3
## Base: one cook, many orders
Picture a small dhaba with one cook. An order for rice comes in. The cook puts it on the stove and does not stand and stare at it. He starts the next order, and returns to the rice when the timer rings.
JavaScript is that cook. It runs your code on one thread, one thing at a time. Slow work, such as network calls, files and timers, goes on the stove: the browser or Node handles it. When it is ready, its callback waits in a line until the cook is free.
The event loop is the rule for choosing what the cook does next.
## Base: the call stack
When a function is called, it goes on top of the stack. When it returns, it is removed. JavaScript always works on the top one.
~~~js
function third() { console.log("third"); }
function second() { third(); console.log("second"); }
function first() { second(); console.log("first"); }
first();
~~~
~~~out
third
second
first
~~~
At the deepest moment the stack is: first, second, third. If functions keep calling and never return, the stack becomes full:
~~~js
function forever() { return forever(); }
try { forever(); } catch (e) { console.log(e.name + ": " + e.message); }
~~~
~~~out
RangeError: Maximum call stack size exceeded
~~~
Key fact: nothing else can run while the stack is busy. No click, no timer, no response.
## Step by step: a timer never interrupts
~~~js
const start = Date.now();
setTimeout(() => {
  const late = Date.now() - start;
  console.log("timer ran after 200 ms or more:", late >= 200);
}, 0);

while (Date.now() - start < 200) {}   // keeps the one thread busy
console.log("loop finished");
~~~
~~~out
loop finished
timer ran after 200 ms or more: true
~~~
We asked for 0 ms and got more than 200. The number in `setTimeout` is the earliest possible time, not a promise. The callback waits until the stack is empty.
## Step by step: two waiting lines
There are two kinds of waiting work.
- Tasks (also called macrotasks): `setTimeout`, `setInterval`, network and file callbacks, clicks.
- Microtasks: what comes after a promise (`.then`, `.catch`, `.finally`, the code after `await`) and `queueMicrotask`.
The rule has three steps:
1. Run the current code until the stack is empty.
2. Run all microtasks, including new ones added while doing so.
3. Run one task. Go back to step 2.
Microtasks are like a VIP line. The next normal customer is served only when the VIP line is completely empty.
~~~js
console.log("1 sync");
setTimeout(() => console.log("5 task"), 0);
Promise.resolve()
  .then(() => console.log("3 microtask"))
  .then(() => console.log("4 microtask added by a microtask"));
console.log("2 sync");
~~~
~~~out
1 sync
2 sync
3 microtask
4 microtask added by a microtask
5 task
~~~
## Medium: what await really does
`await` splits an async function in two. The part before it runs at once, like normal code. The part after it becomes a microtask, once the awaited thing is ready. The caller continues meanwhile.
~~~js
async function work() {
  console.log("B: runs at once");
  await null;
  console.log("D: rest of the function, as a microtask");
}
console.log("A");
work();
console.log("C: the caller did not wait");
~~~
~~~out
A
B: runs at once
C: the caller did not wait
D: rest of the function, as a microtask
~~~
So these two do the same thing: `await x; next();` and `Promise.resolve(x).then(() => next())`.
Two facts people miss:
- The function passed to `new Promise(...)` runs immediately. Only `.then` is delayed.
- An `async` function without any `await` runs completely synchronously, but still returns a promise.
~~~js
new Promise((resolve) => {
  console.log("inside new Promise: now");
  resolve();
  console.log("after resolve: still now");
}).then(() => console.log("then: later"));
console.log("end of file");
~~~
~~~out
inside new Promise: now
after resolve: still now
end of file
then: later
~~~
## Medium: solving any output question
Do not guess. Draw three columns on paper: Now, Microtasks, Tasks. Walk line by line and put each callback in its column.
~~~js
console.log("A");
setTimeout(() => {
  console.log("B");
  Promise.resolve().then(() => console.log("C"));
}, 0);
setTimeout(() => console.log("D"), 0);
(async () => {
  console.log("E");
  await null;
  console.log("F");
})();
Promise.resolve().then(() => console.log("G"));
console.log("H");
~~~
~~~out
A
E
H
F
G
B
C
D
~~~
The working:
1. Now: A, E, H. While walking, F and G go to microtasks (in that order), and two timers go to tasks.
2. The stack is empty. Run all microtasks: F, G.
3. Run one task, the first timer: B. It adds microtask C.
4. Before the next task, empty the microtasks: C.
5. Run the next task: D.
Many people write B, D, C. The step they forget is number 4.
## Medium-hard: Node's phases
Node's loop goes through phases, each with its own line. The ones you need:
- Timers: callbacks of `setTimeout` and `setInterval` whose time has come.
- Poll: new I/O events, such as "file read" and "request arrived". Node waits here when there is nothing else to do.
- Check: callbacks of `setImmediate`.
- Close: things like a socket's close event.
Between callbacks, Node empties the microtasks. It also has one more line, `process.nextTick`, which is emptied even before promise microtasks.
~~~js
setTimeout(() => console.log("timeout"), 0);
Promise.resolve().then(() => console.log("promise"));
process.nextTick(() => console.log("nextTick"));
console.log("sync");
~~~
~~~out
sync
nextTick
promise
timeout
~~~
That ran as a CommonJS file. In an ES module, the file itself is already running inside a microtask, so the promise callback comes before nextTick:
~~~mjs
setTimeout(() => console.log("timeout"), 0);
Promise.resolve().then(() => console.log("promise"));
process.nextTick(() => console.log("nextTick"));
console.log("sync");
~~~
~~~out
sync
promise
nextTick
timeout
~~~
Knowing this difference will surprise most interviewers.
What about `setTimeout(fn, 0)` against `setImmediate(fn)`? In the main file the order is not fixed: it depends on how fast the process started. Inside an I/O callback, `setImmediate` always comes first, because the check phase is right after poll.
~~~js
require("node:fs").readFile(__filename, () => {
  setTimeout(() => console.log("timeout"), 0);
  setImmediate(() => console.log("immediate"));
});
~~~
~~~out
immediate
timeout
~~~
## Medium-hard: how one thread serves thousands of users
A typical API request works for perhaps 1 ms and waits 50 ms for the database. While one request waits, the thread serves others. That is why Node is good at I/O.
It is bad at heavy calculation. One 2-second loop makes every user wait 2 seconds.
~~~js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function request(id) { await sleep(100); return id; }   // waiting, not working

(async () => {
  const t = Date.now();
  await Promise.all(Array.from({ length: 500 }, (_, i) => request(i)));
  console.log("500 requests in under 400 ms:", Date.now() - t < 400);
})();
~~~
~~~out
500 requests in under 400 ms: true
~~~
Heavy work has three homes: a worker thread, a separate service, or a queue with a worker process. If you must stay on the main thread, cut the work into pieces and let the loop breathe between them:
~~~js
async function sumInPieces(n, piece) {
  let sum = 0;
  for (let i = 1; i <= n; i++) {
    sum += i;
    if (i % piece === 0) await new Promise((r) => setImmediate(r));  // others may run
  }
  return sum;
}
let ticks = 0;
const timer = setInterval(() => ticks++, 1);
sumInPieces(3_000_000, 10_000).then((sum) => {
  clearInterval(timer);
  console.log(sum, "timer could run:", ticks > 0);
});
~~~
~~~out
4500001500000 timer could run: true
~~~
Using `await null` instead of `setImmediate` would not help. That is a microtask, and microtasks never let tasks in. An endless chain of microtasks blocks the program just like an endless loop. This is called starvation.
Is Node really single threaded? Your JavaScript is. Underneath, a library called libuv has a small pool of threads (4 by default) for file work, DNS lookup and some crypto. Network sockets do not use that pool.
## Common mistakes
- "`setTimeout(fn, 0)` runs immediately." No. It runs after current code and all microtasks.
- "async makes code run in parallel." No. It lets other code run while you wait. Calculation still blocks.
- Using `await` in a loop for calls that do not depend on each other. Each waits for the one before. Use `Promise.all`.
- Forgetting `await`, so an error becomes an unhandled rejection and `try/catch` does not catch it.
~~~js
const fail = async () => { throw new Error("boom"); };
async function wrong() {
  try { return fail(); }            // returns before the failure happens
  catch { return "caught inside"; }
}
async function right() {
  try { return await fail(); }      // waits here, so catch works
  catch { return "caught inside"; }
}
(async () => {
  console.log("right:", await right());
  try { await wrong(); } catch (e) { console.log("wrong: escaped with", e.message); }
})();
~~~
~~~out
right: caught inside
wrong: escaped with boom
~~~
## Practice, easy to hard
?? Easy | Order: `setTimeout(() => console.log(1)); Promise.resolve().then(() => console.log(2)); console.log(3);`
3, 2, 1. Current code, then microtasks, then the task.
?? Easy | Write `sleep(ms)` and use it to print "done" after a pause.
~~~js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
(async () => {
  await sleep(50);
  console.log("done");
})();
~~~
~~~out
done
~~~
?? Medium | What prints? `async function f() { console.log(1); await g(); console.log(2); } async function g() { console.log(3); } f(); console.log(4);`
1, 3, 4, 2. `f` starts at once, `g` runs at once because it is called before the await takes effect, the caller prints 4, and the rest of `f` is a microtask.
?? Medium | Three calls take 100 ms each and do not depend on each other. Show the slow and fast versions.
~~~js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const call = async (x) => { await sleep(100); return x; };
(async () => {
  let t = Date.now();
  for (const x of [1, 2, 3]) await call(x);
  const slow = Date.now() - t;
  t = Date.now();
  const all = await Promise.all([1, 2, 3].map(call));
  const fast = Date.now() - t;
  console.log(all, "slow is about 300:", slow >= 290, "fast is about 100:", fast < 200);
})();
~~~
~~~out
[ 1, 2, 3 ] slow is about 300: true fast is about 100: true
~~~
?? Medium-hard | Run many jobs, but never more than `limit` at the same time. Keep the order of results.
~~~js
async function pool(jobs, limit) {
  const results = new Array(jobs.length);
  let next = 0;
  async function worker() {
    while (next < jobs.length) {
      const i = next++;              // safe: no await between reading and adding
      results[i] = await jobs[i]();
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, jobs.length) }, worker));
  return results;
}
let active = 0, most = 0;
const job = (n) => async () => {
  most = Math.max(most, ++active);
  await new Promise((r) => setTimeout(r, 10));
  active--;
  return n * 10;
};
pool([1, 2, 3, 4, 5].map(job), 2).then((r) => console.log(r, "most at once:", most));
~~~
~~~out
[ 10, 20, 30, 40, 50 ] most at once: 2
~~~
This is asked often, and it is useful in real work: sending 1,000 emails without breaking the provider's limit.
?? Hard | What prints? `Promise.resolve().then(() => { console.log(1); setTimeout(() => console.log(2)); }).then(() => console.log(3)); setTimeout(() => { console.log(4); Promise.resolve().then(() => console.log(5)); });`
~~~js
Promise.resolve().then(() => { console.log(1); setTimeout(() => console.log(2)); }).then(() => console.log(3));
setTimeout(() => { console.log(4); Promise.resolve().then(() => console.log(5)); });
~~~
~~~out
1
3
4
5
2
~~~
Microtask 1 adds a second timer behind the first. Then microtask 3. Then the first timer prints 4, and its microtask 5 runs before the next timer prints 2.
## Read more, only if you want to
@ Node.js: The event loop | https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick
@ MDN: Microtasks in depth | https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide/In_depth
=== dsa 3 teach
## The idea you need: a Set
A Set is a bag that refuses duplicates and answers "is it inside?" at once.
~~~js
const seen = new Set();
seen.add(5);
seen.add(5);                       // ignored
console.log(seen.size, seen.has(5), seen.has(9));
console.log([...new Set([3, 1, 3, 2, 1])]);   // remove duplicates
~~~
~~~out
1 true false
[ 3, 1, 2 ]
~~~
Compare with an array: `arr.includes(x)` looks at each item, so it is O(n). Inside a loop that makes O(n²). `set.has(x)` is O(1) on average, so the loop stays O(n).
One warning: objects are compared by identity. `new Set([{ a: 1 }, { a: 1 }]).size` is 2.
=== dsa 3 answer
## First, the simple ways
- Compare every pair: O(n²) time, no extra memory.
- Sort, then compare neighbours: O(n log n) time.
~~~js
function bysorting(nums) {
  const s = [...nums].sort((a, b) => a - b);     // a copy, so the input is not changed
  return s.some((n, i) => i > 0 && n === s[i - 1]);
}
console.log(bysorting([1, 2, 3, 1]), bysorting([1, 2, 3]));
~~~
~~~out
true false
~~~
## Then, the better way
Walk once and put each number in a Set. If it is already there, you have found a duplicate and can stop.
A shorter version is `new Set(nums).size !== nums.length`. It is correct, but it always reads the whole array. Know both, and say why the loop can stop early.
## Dry run
nums = [4, 7, 4, 9]
- 4: not in the Set. Add it.
- 7: not in the Set. Add it.
- 4: already there. Return true. The 9 is never read.
## Follow-ups they ask
- No extra memory allowed? Use sorting and say that it changes the order.
- Duplicates only within k positions? Keep a Set of the last k numbers and delete the oldest as you move. That is a sliding window, which starts on day 27.
=== sql 3 teach
## NULL means "we do not know"
Farah has no email in our table. That does not mean her email is empty text. It means we do not know it. SQL writes this as NULL.
Now ask: is an unknown value equal to 'x@mail.test'? We cannot say yes or no. So the answer is also unknown. Any normal comparison with NULL gives NULL.
~~~sql
SELECT name FROM customers WHERE email = NULL;
~~~
~~~out
(0 rows)
~~~
Zero rows. WHERE keeps a row only when the test is true, and unknown is not true. Use the special test:
~~~sql
SELECT name, email FROM customers WHERE email IS NOT NULL AND city = 'Delhi';
~~~
~~~out
name   email
-----  ---------------
Aman   aman@mail.test
Gopal  gopal@mail.test
~~~
## The trap that catches everyone
"Show customers whose email is not aman@mail.test."
~~~sql
SELECT name, email FROM customers WHERE email <> 'aman@mail.test';
~~~
~~~out
name   email
-----  ---------------
Bela   bela@mail.test
Diya   diya@mail.test
Gopal  gopal@mail.test
~~~
Chirag and Farah are missing. For them the test is unknown, so they were dropped silently. If you want them, say so:
~~~sql
SELECT name, email FROM customers
WHERE email <> 'aman@mail.test' OR email IS NULL;
~~~
~~~out
name    email
------  ---------------
Bela    bela@mail.test
Chirag  NULL
Diya    diya@mail.test
Farah   NULL
Gopal   gopal@mail.test
~~~
PostgreSQL has a shorter form: `email IS DISTINCT FROM 'aman@mail.test'`.
## AND and OR with unknown
- `true OR unknown` is true. One true is enough.
- `false AND unknown` is false. One false is enough.
- Everything else with unknown stays unknown.
## Showing something instead of NULL
~~~sql
SELECT name, COALESCE(email, 'not given') AS email FROM customers WHERE city = 'Patna';
~~~
~~~out
name   email
-----  --------------
Bela   bela@mail.test
Farah  not given
~~~
COALESCE returns the first value that is not NULL.
