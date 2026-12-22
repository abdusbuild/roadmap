=== lesson 1
## Base: what is scope?
Scope answers one question: "From this line, which variables can I see?"
Think of your flat. Someone in the bedroom can use things in the bedroom and things in the hall. Someone in the hall cannot see inside the closed bedroom. Code works the same way: inner code can look outward, outer code cannot look inward.
JavaScript has four kinds of scope:
- Global scope: visible everywhere.
- Module scope: visible inside one file, when the file is an ES module.
- Function scope: visible inside one function.
- Block scope: visible inside one pair of `{ }`. Only `let`, `const` and `class` respect it.
~~~js
const city = "Delhi";            // outer

function greet() {
  const name = "Asha";           // function scope
  if (true) {
    const mood = "happy";        // block scope
    console.log(city, name, mood);
  }
  console.log(typeof mood);      // mood does not exist here
}
greet();
console.log(typeof name);        // name does not exist here
~~~
~~~out
Delhi Asha happy
undefined
undefined
~~~
`typeof` on a name that was never declared gives the text "undefined" instead of crashing. That is why it is used here. Writing plain `mood` on that line would throw a ReferenceError.
## Base: var, let and const
`var` is the old way. It ignores blocks and belongs to the whole function. `let` and `const` belong to the block.
`const` means the name cannot point to something else. It does not freeze the thing it points to.
~~~js
if (true) {
  var a = 1;
  let b = 2;
}
console.log(a);          // var escaped the block
console.log(typeof b);   // let did not

const user = { name: "Asha" };
user.name = "Bela";      // allowed: same object, changed inside
console.log(user.name);
try {
  user = {};             // not allowed: pointing the name elsewhere
} catch (e) {
  console.log(e.message);
}
~~~
~~~out
1
undefined
Bela
Assignment to constant variable.
~~~
Hoisting: before a function runs, JavaScript already knows every variable declared in it. A `var` starts as `undefined`. A `let` or `const` exists but cannot be touched until its line runs. That gap is called the temporal dead zone.
~~~js
console.log(x);          // var: known, value not set yet
var x = 5;

try {
  console.log(y);        // let: known, but forbidden until its line
} catch (e) {
  console.log(e.name + ": " + e.message);
}
let y = 5;

sayHi();                 // function declarations are fully ready
function sayHi() { console.log("hi"); }
~~~
~~~out
undefined
ReferenceError: Cannot access 'y' before initialization
hi
~~~
Rule for daily work: use `const` by default, `let` when the value must change, and never `var`. Still learn `var`, because interviewers ask about it.
## Step by step: how JavaScript finds a variable
When code uses a name, JavaScript looks in the current scope. If it is not there, it looks in the scope around it, then the next, up to global. This path is the scope chain. If nothing is found, you get a ReferenceError.
The important word is lexical. The path depends on where the function is written in the file, not on where it is called from.
~~~js
const word = "outer";

function show() {
  console.log(word);     // looks around the place where show is WRITTEN
}

function run() {
  const word = "inner";
  show();                // calling it from here changes nothing
}
run();
~~~
~~~out
outer
~~~
If you guessed "inner", read this part twice. `show` was written at the top level, so its outer scope is the top level, forever.
## Step by step: what is a closure?
Normally, when a function finishes, its local variables are no longer needed and can be removed from memory.
But what if the function returned another function that still uses those variables? Then they must stay alive. A closure is that inner function together with the variables around it.
Picture a person leaving home with a backpack. The home is closed, but whatever is in the backpack travels with them. The returned function carries the variables it needs.
~~~js
function makeGreeter(name) {
  return function () {
    return "Hello " + name;    // uses name from the outer function
  };
}

const greetAsha = makeGreeter("Asha");
const greetBela = makeGreeter("Bela");

console.log(greetAsha());
console.log(greetBela());
~~~
~~~out
Hello Asha
Hello Bela
~~~
Line by line:
1. `makeGreeter("Asha")` runs. A new scope is created where `name` is "Asha".
2. It returns the inner function. That function keeps a link to this scope.
3. `makeGreeter` is finished, but its scope stays, because `greetAsha` still needs it.
4. The second call creates a completely separate scope where `name` is "Bela".
5. Each greeter looks in its own backpack.
## Medium: a closure keeps the variable, not a copy
This is the detail most people get wrong. The link is live. If the variable changes later, the closure sees the new value.
~~~js
let price = 100;
const getPrice = () => price;
price = 250;
console.log(getPrice());

function counter() {
  let n = 0;
  return {
    inc: () => ++n,
    reset: () => { n = 0; },
    get: () => n,
  };
}
const a = counter();
const b = counter();
a.inc();
a.inc();
b.inc();
console.log(a.get(), b.get());   // separate counters
a.reset();
console.log(a.get(), b.get());   // inc, reset and get share the same n
~~~
~~~out
250
2 1
0 1
~~~
Two rules to remember:
- Functions created in the same call share the same variables.
- Functions created in different calls have different variables.
Nobody outside can write `a.n = 999` and break the counter. `n` is private. Before classes had `#private` fields, this was the standard way to hide data.
## Medium: the famous loop question
Almost every JavaScript interview has this one.
~~~js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log("var", i), 0);
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log("let", j), 0);
}
~~~
~~~out
var 3
var 3
var 3
let 0
let 1
let 2
~~~
With `var` there is only one `i` for the whole loop. All three arrow functions are linked to that one variable. The timers run after the loop has ended, and by then `i` is 3.
With `let`, the loop creates a fresh `j` for every round. Each arrow function is linked to its own `j`.
If an interviewer says "fix it without let", create a new scope yourself for each round:
~~~js
for (var i = 0; i < 3; i++) {
  ((copy) => {
    setTimeout(() => console.log("fixed", copy), 0);
  })(i);                       // calling a function makes a new scope
}
~~~
~~~out
fixed 0
fixed 1
fixed 2
~~~
## Medium: where you already use closures
Event handlers, React hooks and Express middleware are all closures. This is a middleware factory, a pattern you will write often:
~~~js
// returns a function that remembers which role is allowed
const allow = (role) => (req, res, next) =>
  req.user.role === role ? next() : res.end("403 Not allowed");

const adminOnly = allow("admin");

// fake request objects, to try it without a server
const res = { end: (text) => console.log(text) };
adminOnly({ user: { role: "admin" } }, res, () => console.log("allowed"));
adminOnly({ user: { role: "teacher" } }, res, () => console.log("allowed"));
~~~
~~~out
allowed
403 Not allowed
~~~
Another common use is remembering results, called memoization:
~~~js
function memoize(fn) {
  const cache = new Map();            // kept alive by the closure
  return function (arg) {
    if (cache.has(arg)) return cache.get(arg);
    const value = fn(arg);
    cache.set(arg, value);
    return value;
  };
}
let calls = 0;
const slowSquare = (n) => { calls++; return n * n; };
const fastSquare = memoize(slowSquare);
console.log(fastSquare(9), fastSquare(9), fastSquare(9));
console.log("real calls:", calls);
~~~
~~~out
81 81 81
real calls: 1
~~~
## Medium-hard: building debounce, one step at a time
Problem: a search box calls the server on every key press. You want to wait until the user stops typing for 300 ms.
Step 1. We need to remember the running timer between calls. That is a job for a closure.
Step 2. On each call, cancel the old timer and start a new one.
Step 3. When a timer finally survives, call the real function with the latest arguments.
~~~js
function debounce(fn, ms) {
  let timer;                              // shared by every call
  return function (...args) {             // collects any number of arguments
    clearTimeout(timer);                  // forget the previous plan
    timer = setTimeout(() => {
      fn.apply(this, args);               // keep the caller's this and arguments
    }, ms);
  };
}

const search = debounce((text) => console.log("searching:", text), 30);
search("r");
search("re");
search("react");                          // only this one survives
~~~
~~~out
searching: react
~~~
Why `function` outside and an arrow inside? The outer `function` receives `this` from whoever calls it. The arrow does not have its own `this`, so it uses the outer one. Tomorrow's lesson explains this fully.
Follow-up they may ask: "What is throttle?" Debounce waits for silence. Throttle runs at most once in each period, even if calls keep coming. Use throttle for scroll and resize.
~~~js
function throttle(fn, ms) {
  let last = -Infinity;
  return function (...args) {
    const now = Date.now();
    if (now - last >= ms) {
      last = now;
      fn.apply(this, args);
    }
  };
}
const onScroll = throttle(() => console.log("handled"), 1000);
onScroll(); onScroll(); onScroll();       // three calls, one run
~~~
~~~out
handled
~~~
## Medium-hard: closures and memory
A variable cannot be freed while some living function still needs it. Usually that is what you want. It becomes a leak when a long-living function holds something big that nobody needs any more.
~~~js
function attach() {
  const bigData = new Array(1_000_000).fill("x");
  const size = bigData.length;            // take only what you need
  return () => size;                      // links to size, not used: bigData
}
const getSize = attach();
console.log(getSize());
~~~
~~~out
1000000
~~~
Usual causes of leaks: event listeners that are never removed, `setInterval` that is never cleared, and caches that only grow. In React this is why `useEffect` returns a cleanup function.
A second cost: every closure is a new function object. If you create the same method inside a constructor for 10,000 objects, you make 10,000 functions. Put shared methods on the class instead.
## Common mistakes
- Thinking a closure copies the value. It keeps the variable, so later changes are visible.
- Creating the debounced function again on every call or every React render. Each one has its own timer, so nothing is ever cancelled.
- Adding brackets by accident: `setTimeout(save(), 100)` runs `save` now. You want `setTimeout(save, 100)` or `setTimeout(() => save(id), 100)`.
~~~js
// WRONG: a new debounce, and so a new timer, for every key press
function wrong(text) { debounce((t) => console.log("wrong:", t), 20)(text); }
// RIGHT: made once, used many times
const right = debounce((t) => console.log("right:", t), 20);
for (const t of ["a", "ab", "abc"]) { wrong(t); right(t); }

function debounce(fn, ms) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
}
~~~
~~~out
wrong: a
wrong: ab
wrong: abc
right: abc
~~~
## Practice, easy to hard
?? Easy | What does this print? `let x = 1; const f = () => x; x = 2; console.log(f());`
It prints 2. The arrow function is linked to the variable `x`, and `x` was changed before the call.
?? Easy | Write `makeAdder(a)` so that `makeAdder(5)(3)` gives 8.
~~~js
const makeAdder = (a) => (b) => a + b;
console.log(makeAdder(5)(3));
~~~
~~~out
8
~~~
`a` lives in the closure of the returned function.
?? Medium | Write a bank account with `deposit`, `withdraw` and `balance`. The balance must be impossible to change directly, and a withdrawal may not go below zero.
~~~js
function createAccount(start = 0) {
  let balance = start;
  return {
    deposit(amount) {
      if (!(amount > 0)) throw new Error("Amount must be positive");
      balance += amount;
      return balance;
    },
    withdraw(amount) {
      if (!(amount > 0)) throw new Error("Amount must be positive");
      if (amount > balance) throw new Error("Not enough balance");
      balance -= amount;
      return balance;
    },
    balance: () => balance,
  };
}
const acc = createAccount(100);
acc.deposit(50);
acc.balance = 9999;                  // replaces the method, not the real balance
console.log(acc.withdraw(30));
try { acc.withdraw(500); } catch (e) { console.log(e.message); }
~~~
~~~out
120
Not enough balance
~~~
`!(amount > 0)` also refuses NaN and text such as "abc", which `amount <= 0` would let through.
?? Medium | What does this print, and why? `const fns = []; for (var i = 0; i < 3; i++) fns.push(() => i); console.log(fns.map(f => f()));`
It prints `[3, 3, 3]`. All three functions share the single `var i`, which is 3 when they are called. With `let` you get `[0, 1, 2]`.
?? Medium-hard | Write `limit(fn, n)`: the returned function works n times, then always returns the last result.
~~~js
function limit(fn, n) {
  let count = 0, last;
  return function (...args) {
    if (count < n) {
      count++;
      last = fn.apply(this, args);
    }
    return last;
  };
}
const add = limit((a, b) => a + b, 2);
console.log(add(1, 1), add(2, 2), add(50, 50));
~~~
~~~out
2 4 4
~~~
`once` from today's build task is simply `limit(fn, 1)`.
?? Hard | Write `curry(fn)` so that `curry(add)(1)(2)(3)`, `curry(add)(1, 2)(3)` and `curry(add)(1, 2, 3)` all work for a 3-argument function.
~~~js
function curry(fn) {
  return function collect(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...more) => collect.apply(this, [...args, ...more]);
  };
}
const add = curry((a, b, c) => a + b + c);
console.log(add(1)(2)(3), add(1, 2)(3), add(1, 2, 3));
~~~
~~~out
6 6 6
~~~
`fn.length` is the number of parameters the function declares. Each call returns a closure that remembers the arguments collected so far.
## Read more, only if you want to
@ MDN: Closures | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures
=== dsa 1 teach
## The idea you need: hash maps
Imagine a cloakroom. You hand over a bag and get token 27. Later you show the token and get the bag at once. Nobody searches every shelf.
A hash map works like that. You store a value under a key, and get it back by the key without looking at every item. In JavaScript use `Map` when you store pairs, and `Set` when you only need "have I seen this?".
~~~js
const ages = new Map();
ages.set("Asha", 21);
ages.set("Bela", 24);
console.log(ages.get("Asha"));   // value
console.log(ages.get("Zoya"));   // missing key
console.log(ages.has("Bela"), ages.size);
~~~
~~~out
21
undefined
true 2
~~~
On average `get`, `set` and `has` take about the same time for 10 items or 10 million. We call that O(1).
## What does O(n) mean?
Big-O describes how the work grows when the input grows. Ignore small details and look at the shape.
- O(1): same work always. Reading `arr[5]`.
- O(log n): halve the problem each step. Binary search.
- O(n): look at each item once. One loop.
- O(n log n): good sorting.
- O(n²): a loop inside a loop. 10,000 items become 100 million steps.
Interviewers ask for time and space. Space means the extra memory you use.
## When to think of a hash map
If the slow solution keeps searching the array for something, a Map or Set can usually remember it instead. You trade memory for speed.
=== dsa 1 answer
## First, the simple way
Say this in an interview before the good solution. It shows you understand the problem.
~~~js
function twoSumSlow(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) return [i, j];
    }
  }
  return [];
}
console.log(twoSumSlow([2, 7, 11, 15], 9));
~~~
~~~out
[ 0, 1 ]
~~~
It checks every pair, so it is O(n²). What is slow? The inner loop is only searching for one number: `target - nums[i]`. Searching is what a Map is good at.
## Then, the better way
Walk once. For each number, ask the Map: "Did I already pass my partner?" If yes, you are done. If not, store this number and its position, and move on.
## Dry run
Input: nums = [3, 2, 4], target = 6.
- i = 0, number 3, needs 3. Map is empty, so no. Store 3 at position 0.
- i = 1, number 2, needs 4. Not in the Map. Store 2 at position 1.
- i = 2, number 4, needs 2. The Map has 2 at position 1. Return [1, 2].
Look at the first step. 3 needs 3, but we check before storing, so the number cannot be paired with itself.
## Follow-ups they ask
- What if the array is sorted? Use two pointers and no extra memory. That is day 21.
- What if there are many pairs? Collect them instead of returning at the first.
- Why not an object instead of a Map? It works, but object keys become text, and a Map gives you `size` and safe keys.
=== sql 1 teach
## What is a database table?
A table is like a sheet with fixed columns. Each row is one record. Each column has a type, so a date column cannot hold "hello".
SQL is the language for asking questions. You describe what you want, and the database decides how to find it.
## The shape of a query
~~~sql
SELECT name, city
FROM customers;
~~~
~~~out
name    city
------  ------
Aman    Delhi
Bela    Patna
Chirag  Delhi
Diya    Mumbai
Eshan   Jaipur
Farah   Patna
Gopal   Delhi
~~~
Read it as: "From the customers table, give me the name and city columns." `SELECT *` gives all columns. In real code, name the columns you need.
## Filtering rows with WHERE
WHERE tests every row. A row is kept only if the test is true.
~~~sql
SELECT name, salary
FROM employees
WHERE salary > 100000 AND dept_id = 1;
~~~
~~~out
name   salary
-----  ------
Meera  240000
Arjun  180000
Zoya   180000
~~~
- Compare with `=`, `<>` (not equal), `<`, `>`, `<=`, `>=`. One equals sign, not three.
- Combine with `AND`, `OR`, `NOT`. AND binds tighter than OR, so use brackets when you mix them.
- `IN ('Delhi', 'Patna')` is a short form of several ORs.
~~~sql
SELECT name, city
FROM customers
WHERE city IN ('Mumbai', 'Patna');
~~~
~~~out
name   city
-----  ------
Bela   Patna
Diya   Mumbai
Farah  Patna
~~~
## Common mistakes
- Double quotes around text. `'Delhi'` is text. `"Delhi"` means a column called Delhi.
- Different capital letters. In PostgreSQL `'delhi'` is not equal to `'Delhi'`.
- Forgetting brackets: `a = 1 OR b = 2 AND c = 3` means `a = 1 OR (b = 2 AND c = 3)`.
