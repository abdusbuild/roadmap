=== lesson 2
## Base: what problem does this solve?
Imagine one form printed for a whole class: "My name is ____." The form is the same, but the blank is filled by whoever holds it.
A function used by many objects needs such a blank. `this` is the blank. It is filled at the moment the function is called.
~~~js
function sayName() {
  return "My name is " + this.name;
}
const a = { name: "Asha", sayName };
const b = { name: "Bela", sayName };
console.log(a.sayName());
console.log(b.sayName());
~~~
~~~out
My name is Asha
My name is Bela
~~~
One function, two results. So never ask "where was this function written?" Ask "how was it called?" (Arrow functions are the exception. We come to them soon.)
## Base: the four ways to call a function
Check them in this order. The first that fits decides `this`.
1. Called with `new`: `this` is the new object being built.
2. Called with `call`, `apply` or `bind`: `this` is what you passed.
3. Called with a dot, `obj.fn()`: `this` is the object before the dot.
4. Called plainly, `fn()`: `this` is `undefined` in strict mode.
ES modules and classes are always strict. In old non-strict scripts, a plain call gives the global object instead, which hides bugs.
~~~js
"use strict";
function who() { return this === undefined ? "undefined" : this.name; }
const user = { name: "Asha", who };

console.log(who());                        // rule 4: plain
console.log(user.who());                   // rule 3: dot
console.log(who.call({ name: "Bela" }));   // rule 2: call
function User(name) { this.name = name; }
console.log(new User("Chirag").name);      // rule 1: new
~~~
~~~out
undefined
Asha
Bela
Chirag
~~~
## Step by step: how this gets lost
The dot must be there at the moment of the call. If you take the method out first, the object is gone.
~~~js
"use strict";
const user = {
  name: "Asha",
  hi() { return "Hi " + this.name; },
};
const f = user.hi;          // only the function is copied
try {
  f();                      // plain call: this is undefined
} catch (e) {
  console.log(e.name + ": " + e.message);
}
~~~
~~~out
TypeError: Cannot read properties of undefined (reading 'name')
~~~
The same thing happens when you pass a method as a callback: `setTimeout(user.hi, 100)`, `button.addEventListener("click", user.hi)`, `arr.map(user.hi)`. You hand over the function, not the object.
Three ways to fix it:
~~~js
"use strict";
const user = {
  name: "Asha",
  hi() { return "Hi " + this.name; },
};
const run = (callback) => console.log(callback());

run(() => user.hi());       // 1. wrap it, so the dot is used
run(user.hi.bind(user));    // 2. bind it, so this is fixed
const { hi } = user;
console.log(hi.call(user)); // 3. pass this yourself, once
~~~
~~~out
Hi Asha
Hi Asha
Hi Asha
~~~
## Step by step: call, apply, bind
- `fn.call(obj, a, b)`: runs now, arguments one by one.
- `fn.apply(obj, [a, b])`: runs now, arguments in an array. Memory trick: A for apply, A for array.
- `fn.bind(obj, a)`: does not run. Gives a new function with `this` (and maybe some arguments) fixed.
~~~js
function bill(tax, tip) {
  return `${this.item}: ${this.price + tax + tip}`;
}
const order = { item: "Thali", price: 200 };
console.log(bill.call(order, 10, 20));
console.log(bill.apply(order, [10, 20]));
const withTax = bill.bind(order, 10);     // this and tax are fixed
console.log(withTax(50));
const again = withTax.bind({ item: "Dosa", price: 1 });
console.log(again(50));                   // a second bind cannot change this
~~~
~~~out
Thali: 230
Thali: 230
Thali: 260
Thali: 260
~~~
## Medium: arrow functions have no this of their own
An arrow function never gets its own `this`. It looks outward for it, like any other variable. So `call`, `bind` and the dot cannot change it.
That makes arrows good for callbacks inside methods, and bad as methods.
~~~js
"use strict";
const team = {
  name: "Backend",
  members: ["Asha", "Bela"],
  good() {
    return this.members.map((m) => `${m} (${this.name})`);  // arrow uses good's this
  },
  bad: () => typeof this,   // arrow looks outside the object
};
console.log(team.good());
console.log(team.bad());
~~~
~~~out
[ 'Asha (Backend)', 'Bela (Backend)' ]
object
~~~
Why is `bad` not the team? The braces of an object are not a scope. The arrow looks at the scope around the object, which is the file itself. This example ran as a Node CommonJS file, where `this` at the top is an object. In an ES module it would be `undefined`. Either way it is not `team`.
Simple rule: use normal methods on objects and classes, and arrows for the callbacks inside them.
## Medium: prototypes, or where methods live
You wrote `[1, 2].map(...)`, but you never put `map` on that array. Where does it come from?
Every object has a hidden link to another object, called its prototype. If a property is not found on the object, JavaScript follows the link and looks there, then the next link, until it reaches `null`.
~~~js
const animal = {
  legs: 4,
  describe() { return `${this.name} has ${this.legs} legs`; },
};
const dog = Object.create(animal);     // dog's prototype is animal
dog.name = "Moti";
console.log(dog.describe());           // found on animal, but this is dog

const hen = Object.create(animal);
hen.name = "Rani";
hen.legs = 2;                          // own property hides the one above
console.log(hen.describe());
console.log(animal.legs);              // the original did not change
console.log(Object.hasOwn(dog, "legs"), Object.hasOwn(hen, "legs"));
~~~
~~~out
Moti has 4 legs
Rani has 2 legs
4
false true
~~~
Reading walks up the chain. Writing puts the property on the object itself. That one sentence explains most prototype questions.
For an array the chain is: your array, then `Array.prototype` (map, filter), then `Object.prototype` (toString), then `null`.
## Medium: classes are the same system with nicer words
~~~js
class Animal {
  constructor(name) { this.name = name; }
  speak() { return `${this.name} makes a sound`; }
}
class Dog extends Animal {
  #tricks = [];                           // truly private
  constructor(name) {
    super(name);                          // must come before using this
  }
  learn(t) { this.#tricks.push(t); return this; }
  speak() { return super.speak() + `, knows: ${this.#tricks.join(", ")}`; }
  static compare(a, b) { return a.name.localeCompare(b.name); }
}
const d = new Dog("Moti").learn("sit").learn("roll");
console.log(d.speak());
console.log(Object.getPrototypeOf(d) === Dog.prototype);
console.log(Object.getPrototypeOf(Dog.prototype) === Animal.prototype);
console.log(typeof Dog, d instanceof Animal);
~~~
~~~out
Moti makes a sound, knows: sit, roll
true
true
function true
~~~
What `new Dog("Moti")` does:
1. Creates a new object linked to `Dog.prototype`.
2. Runs the constructor with `this` as that object.
3. Returns the object, unless the constructor returns another object.
In a child class, `this` does not exist until `super()` has run. Using it earlier throws a ReferenceError.
Do not mix up two names. `Dog.prototype` is the object that instances will link to. `Object.getPrototypeOf(Dog)` is the link of the class itself.
## Medium-hard: this in class callbacks
A class method loses `this` in a callback, like any method. Two usual fixes:
~~~js
class Timer {
  count = 0;
  tickMethod() { this.count++; }        // shared on the prototype, can lose this
  tickArrow = () => { this.count++; };  // one per object, this is fixed
}
const t = new Timer();
const { tickMethod, tickArrow } = t;
tickArrow();
console.log(t.count);
try { tickMethod(); } catch (e) { console.log(e.name); }
console.log(Object.hasOwn(t, "tickArrow"), Object.hasOwn(t, "tickMethod"));
~~~
~~~out
1
TypeError
true false
~~~
The trade: an arrow field is created again for every object, so it costs memory and cannot be shared through the prototype. For a few objects that is fine. For 100,000 it is not.
## Medium-hard: writing bind yourself
Interviewers love this because it needs closures, `this` and prototypes together.
Step 1. `myBind` is called as `fn.myBind(obj)`. By the dot rule, `this` inside it is `fn`.
Step 2. Remember `fn`, the wanted object and the early arguments in a closure.
Step 3. Return a function that joins the early and late arguments and applies them.
~~~js
Function.prototype.myBind = function (obj, ...early) {
  const fn = this;
  return function (...late) {
    // with new, the new object wins over obj, exactly like the real bind
    const isNew = new.target !== undefined;
    return isNew ? new fn(...early, ...late) : fn.apply(obj, [...early, ...late]);
  };
};
function greet(greeting, mark) { return greeting + " " + this.name + mark; }
const hello = greet.myBind({ name: "Asha" }, "Hello");
console.log(hello("!"));

function Point(x, y) { this.x = x; this.y = y; }
const FromZero = Point.myBind(null, 0);
console.log(new FromZero(5));
~~~
~~~out
Hello Asha!
Point { x: 0, y: 5 }
~~~
The simple version without `new.target` is enough for most rounds. Mention the `new` case and you stand out.
Adding to built-in prototypes like this is fine for practice. In real projects do not do it: a future version of JavaScript may add the same name with different behaviour.
## Common mistakes
- Using an arrow function as an object method, then wondering why `this` is wrong.
- Believing `const f = obj.method` keeps the object. It does not.
- Writing `addEventListener("click", this.save.bind(this))` and trying to remove it later with another `bind`. Each `bind` makes a new function, so removal fails. Save it in a variable first.
- Using `for...in` on an object without knowing that it also lists inherited properties. Prefer `Object.keys(obj)`.
~~~js
const save = () => {};
const x = save.bind(null), y = save.bind(null);
console.log(x === y);

const base = { inherited: 1 };
const child = Object.create(base);
child.own = 2;
const names = [];
for (const k in child) names.push(k);
console.log(names, Object.keys(child));
~~~
~~~out
false
[ 'own', 'inherited' ] [ 'own' ]
~~~
## Practice, easy to hard
?? Easy | `const a = { n: 1, get() { return this.n; } }; const b = { n: 2, get: a.get }; console.log(b.get());` What prints?
It prints 2. The object before the dot is `b`. Where the function came from does not matter.
?? Easy | Name the four call styles in order of priority, with an example of each.
`new Fn()`, then `fn.call(obj)` / `apply` / a bound function, then `obj.fn()`, then a plain `fn()`.
?? Medium | Why does this print undefined, and what are two fixes? `const u = { name: "A", later() { setTimeout(function () { console.log(this.name); }, 0); } }; u.later();`
The callback is a normal function that the timer calls, not `u`. So its `this` is not `u`.
~~~js
const u = {
  name: "A",
  fix1() { setTimeout(() => console.log("arrow", this.name), 0); },
  fix2() { setTimeout(function () { console.log("bind", this.name); }.bind(this), 0); },
};
u.fix1();
u.fix2();
~~~
~~~out
arrow A
bind A
~~~
?? Medium | Create a `Shape` class with `area()` that throws, then `Circle` and `Square`. Add up the areas of a mixed list.
~~~js
class Shape {
  area() { throw new Error("area() is not written for " + this.constructor.name); }
}
class Square extends Shape {
  constructor(side) { super(); this.side = side; }
  area() { return this.side ** 2; }
}
class Circle extends Shape {
  constructor(r) { super(); this.r = r; }
  area() { return Math.PI * this.r ** 2; }
}
const total = [new Square(2), new Circle(1)].reduce((sum, s) => sum + s.area(), 0);
console.log(total.toFixed(2));
try { new Shape().area(); } catch (e) { console.log(e.message); }
~~~
~~~out
7.14
area() is not written for Shape
~~~
The loop does not care which shape it has. That is polymorphism, a favourite theory question.
?? Medium-hard | Write your own `myNew(Fn, ...args)` that behaves like `new`.
~~~js
function myNew(Fn, ...args) {
  const obj = Object.create(Fn.prototype);      // 1. linked object
  const result = Fn.apply(obj, args);           // 2. run with this = obj
  const isObject = (typeof result === "object" && result !== null) || typeof result === "function";
  return isObject ? result : obj;               // 3. a returned object wins
}
function User(name) { this.name = name; }
User.prototype.hi = function () { return "Hi " + this.name; };
const u = myNew(User, "Asha");
console.log(u.hi(), u instanceof User);
~~~
~~~out
Hi Asha true
~~~
It cannot build a real `class`, because classes refuse to run without `new`. `Reflect.construct(Fn, args)` can.
?? Hard | Make an array-like chain: `calc(10).add(5).times(2).value` gives 30. Why does chaining work?
~~~js
class Calc {
  constructor(value) { this.value = value; }
  add(n) { this.value += n; return this; }
  times(n) { this.value *= n; return this; }
}
const calc = (n) => new Calc(n);
console.log(calc(10).add(5).times(2).value);
~~~
~~~out
30
~~~
Each method returns `this`, so the next dot has the same object in front of it. For safer code, return a new `Calc` instead of changing the old one.
## Read more, only if you want to
@ MDN: this | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this
@ MDN: Inheritance and the prototype chain | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain
=== dsa 2 teach
## The idea you need: counting with a map
Many text problems are really about counting. Go through the text once and keep a number for each letter.
~~~js
const count = {};
for (const letter of "banana") {
  count[letter] = (count[letter] || 0) + 1;
}
console.log(count);
~~~
~~~out
{ b: 1, a: 3, n: 2 }
~~~
`count[letter] || 0` means: use the old number, or 0 if this letter is new. This one line appears in dozens of problems, so practise until you can write it without thinking.
## When to think of counting
Look for words like "same letters", "how many times", "most frequent", "appears twice", "can be made from".
=== dsa 2 answer
## First, the simple way
Sort both words. Anagrams become the same text.
~~~js
const sorted = (s) => [...s].sort().join("");
const isAnagramSlow = (s, t) => sorted(s) === sorted(t);
console.log(sorted("listen"), sorted("silent"));
console.log(isAnagramSlow("listen", "silent"));
~~~
~~~out
eilnst eilnst
true
~~~
This is a correct answer. Sorting costs O(n log n). Say it, then offer the faster one.
## Then, the better way
Count up for the first word and down for the second. If everything matches, all counts end at zero. We can stop as soon as a letter is missing.
## Dry run
s = "aab", t = "abb". Lengths match, so continue.
- After s: a = 2, b = 1.
- t letter a: a is 2, fine. Now a = 1.
- t letter b: b is 1, fine. Now b = 0.
- t letter b: b is 0, so t needs a letter that s does not have. Return false.
The length check at the start matters. Without it, "aab" and "ab" would pass, because nothing goes below zero.
## Follow-ups they ask
- Capital letters and spaces? Ask first. Then clean the text before counting.
- Hindi text or emoji? `for...of` walks over full characters, while `s[i]` can cut an emoji in half. But `s.length` counts emoji parts, so both words must be cleaned in the same way.
- Only a to z? An array of 26 numbers is a little faster than an object.
=== sql 2 teach
## Why order needs to be asked for
A table has no natural order. The same query can return rows in a different order tomorrow, after an update or with a new index. If order matters, write ORDER BY.
~~~sql
SELECT name, salary
FROM employees
ORDER BY salary DESC
LIMIT 4;
~~~
~~~out
name   salary
-----  ------
Meera  240000
Zoya   180000
Arjun  180000
Nisha  150000
~~~
`ASC` means small to large and is the default. `DESC` means large to small.
## Sorting by more than one column
Arjun and Zoya earn the same. Which comes first? Without a second rule, either may. The second column is used only when the first is equal.
~~~sql
SELECT name, dept_id, salary
FROM employees
WHERE dept_id IS NOT NULL
ORDER BY dept_id, salary DESC;
~~~
~~~out
name   dept_id  salary
-----  -------  ------
Meera  1        240000
Arjun  1        180000
Zoya   1        180000
Kabir  1        95000
Nisha  2        150000
Sara   2        82000
Rohan  2        70000
Tara   3        62000
Dev    3        60000
~~~
The direction belongs to each column separately. `ORDER BY dept_id, salary DESC` sorts departments upward and salaries downward.
## Where do NULLs go?
In PostgreSQL, NULL sorts as if it were larger than everything. So NULLs come last with ASC and first with DESC. You can choose with `NULLS FIRST` or `NULLS LAST`. SQLite and MySQL do the opposite and treat NULL as smallest.
## Common mistakes
- Trusting the order you happened to see once.
- Using LIMIT without ORDER BY. You get some rows, not the top rows.
- Sorting numbers stored as text: '100' comes before '20'.
