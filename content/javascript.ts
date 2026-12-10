import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "var-let-const",
    level: "Basic",
    q: "What is the difference between var, let and const?",
    a: [
      "var is function scoped. It ignores blocks, so a var declared inside an if or a for loop is visible in the whole function. You can also declare the same var twice without an error.",
      "let and const are block scoped. They live only inside the nearest pair of braces, and you cannot declare them twice in the same scope.",
      "const stops you from reassigning the variable, but it does not freeze the value. A const array still accepts push, and a const object still lets you change its properties. Use Object.freeze if you need that.",
      "Default to const, use let when you really need to reassign, and skip var in new code.",
    ],
  },
  {
    id: "hoisting-and-temporal-dead-zone",
    level: "Basic",
    q: "What is hoisting, and what is the temporal dead zone?",
    a: [
      "Before your code runs, the engine registers every declaration in a scope. That is hoisting. Function declarations get hoisted with their body, so you can call them above the line where you wrote them.",
      "A var is hoisted and set to undefined, so reading it early gives you undefined instead of an error. That hides bugs.",
      "let, const and class are hoisted too, but they stay uninitialized until the engine reaches their line. The gap between the start of the scope and that line is the temporal dead zone. Touching the variable there throws a ReferenceError, which is exactly what you want.",
    ],
    code: `console.log(x); // undefined
var x = 5;

console.log(y); // ReferenceError, y is in the TDZ
let y = 5;

greet(); // works, the whole function is hoisted
function greet() { console.log("hi"); }`,
  },
  {
    id: "double-equals-vs-triple-equals",
    level: "Basic",
    q: "What is the difference between == and ===?",
    a: [
      "=== compares value and type with no conversion. If the types differ, the answer is false. That is strict equality.",
      "== converts the operands to a common type first, and the rules surprise people. 0 == \"\" is true, \"1\" == 1 is true, and null == undefined is true.",
      "Use === everywhere. The one common exception is value == null, which matches both null and undefined in a single check. Many teams allow that one and ban the rest with a lint rule.",
    ],
  },
  {
    id: "truthy-and-falsy-values",
    level: "Basic",
    q: "What are truthy and falsy values?",
    a: [
      "JavaScript converts any value to a boolean when you put it in an if, a ternary or a logical operator. Values that turn into false are falsy. Everything else is truthy.",
      "The falsy list is short. false, 0, negative zero, 0n, an empty string, null, undefined and NaN. That is all of them.",
      "Watch out for the values that feel empty but are truthy. An empty array, an empty object and the string \"0\" are all truthy. So if (items) does not tell you whether an array has items. Check items.length instead.",
    ],
  },
  {
    id: "null-vs-undefined",
    level: "Basic",
    q: "What is the difference between null and undefined?",
    a: [
      "undefined means a value was never set. You get it from a declared variable with no value, a missing object property, a missing function argument, or a function with no return.",
      "null means someone set it to nothing on purpose. The language never hands you null by itself, your code or an API does.",
      "typeof undefined is \"undefined\", while typeof null is \"object\", an old bug kept for compatibility. JSON keeps null but drops properties set to undefined. Both are falsy, and value == null catches both.",
    ],
  },
  {
    id: "primitive-vs-reference-types",
    level: "Basic",
    q: "What is the difference between primitive and reference types?",
    a: [
      "The primitives are string, number, bigint, boolean, undefined, null and symbol. They are immutable and copied by value. Assign one to another variable and you get an independent copy.",
      "Objects, arrays and functions are reference types. The variable holds a reference, so assigning it to another variable gives you two names for the same object. Change it through one and the other sees the change.",
      "This explains why === on two objects with the same content returns false. It compares references, not contents. It also explains why a function that mutates an object parameter changes the caller's object.",
    ],
  },
  {
    id: "spread-rest-and-destructuring",
    level: "Basic",
    q: "What are the spread operator, rest parameters and destructuring?",
    a: [
      "Spread uses three dots to expand an array or object into its parts. You use it to copy arrays, merge objects and pass array items as separate arguments.",
      "Rest uses the same three dots to collect things. In a parameter list it gathers the remaining arguments into a real array. In destructuring it gathers whatever you did not pick.",
      "Destructuring pulls values out of arrays by position and out of objects by name. You can rename, set defaults and nest. It shows up all the time in React props and Angular service code.",
    ],
  },
  {
    id: "map-filter-reduce",
    level: "Basic",
    q: "How do map, filter and reduce work?",
    a: [
      "All three walk an array and return something new without changing the original. map returns a new array of the same length with each item transformed. filter returns a new array with only the items where your callback returns true.",
      "reduce folds the array into one value. You give it a callback that takes the running total and the current item, plus a starting value. Always pass that starting value, because without it an empty array throws.",
      "Chain them for readable data pipelines. If you are just running side effects, use forEach or a for...of loop instead of abusing map.",
    ],
  },
  {
    id: "optional-chaining-and-nullish-coalescing",
    level: "Basic",
    q: "What do optional chaining and nullish coalescing do?",
    a: [
      "Optional chaining, written ?., stops and returns undefined when the left side is null or undefined. user?.address?.city never throws, even when address is missing. It also works for calls, like callback?.(), and for brackets, like arr?.[0].",
      "Nullish coalescing, written ??, gives you the right side only when the left side is null or undefined. That differs from ||, which falls back on any falsy value.",
      "The difference matters for real values like 0 and the empty string. count || 10 turns a valid 0 into 10. count ?? 10 keeps the 0. There is also ??= which assigns only when the variable is null or undefined.",
    ],
  },
  {
    id: "scope-and-closures",
    level: "Intermediate",
    q: "What is a closure in JavaScript?",
    a: [
      "A closure is a function plus the variables it captured from the scope where you created it. The inner function keeps access to those variables even after the outer function has returned.",
      "JavaScript uses lexical scope. Where you write a function decides what it can see, not where you call it from. Each call to the outer function creates a fresh set of variables, so each closure gets its own copy.",
      "You use closures all the time. Event handlers, callbacks, debounce helpers, React hooks and private state in factory functions all rely on them. The cost is memory, because captured variables stay alive as long as the closure does.",
    ],
    code: `function makeCounter() {
  let count = 0;              // private, nothing outside can touch it
  return {
    increment: () => ++count,
    current: () => count,
  };
}

const c = makeCounter();
c.increment();
c.increment();
console.log(c.current()); // 2`,
  },
  {
    id: "this-binding-and-arrow-functions",
    level: "Intermediate",
    q: "How does `this` work in JavaScript, and how do arrow functions change it?",
    a: [
      "For a regular function, `this` depends on how you call it, not where you wrote it. Called as obj.method(), `this` is obj. Called with new, it is the new object. Called through call, apply or bind, it is whatever you passed. Called as a plain function, it is undefined in strict mode and the global object otherwise.",
      "Arrow functions have no `this` of their own. They take it from the surrounding scope at the moment you create them, and call, apply or bind cannot change it.",
      "That is why arrows make good callbacks inside class methods. setTimeout(() => this.save()) keeps the class instance. The flip side is that you should not use an arrow as an object method when you need `this` to be the object.",
      "The classic bug is passing a method as a callback, like button.addEventListener(\"click\", this.onClick). The method loses its object. Fix it with an arrow, with bind, or with an arrow function class field.",
    ],
    code: `const user = {
  name: "Ana",
  regular() { return this.name; },
  arrow: () => this?.name,
};

user.regular();          // "Ana"
user.arrow();            // undefined, this comes from the outer scope

const fn = user.regular;
fn();                    // TypeError in strict mode, this is undefined`,
  },
  {
    id: "call-apply-bind",
    level: "Intermediate",
    q: "What is the difference between call, apply and bind?",
    a: [
      "All three let you choose `this` for a regular function. call runs the function right away and takes the arguments one by one. apply also runs it right away but takes the arguments as an array.",
      "bind does not run anything. It returns a new function with `this` and any leading arguments locked in. You call that function later, which makes bind the right tool for callbacks.",
      "A bound function stays bound. Calling bind again or using call on it does not change `this`. Spread syntax has replaced most uses of apply, so fn(...args) does the same job.",
    ],
  },
  {
    id: "prototypes-and-classes",
    level: "Intermediate",
    q: "How do prototypes work, and how do classes relate to them?",
    a: [
      "Every object has a hidden link to another object, its prototype. When you read a property that the object does not have, JavaScript follows that link and keeps going up the chain until it finds the property or reaches null.",
      "Methods live on the prototype, so all instances share one copy. When you call new on a constructor function, the new object gets the function's prototype property as its prototype.",
      "The class keyword is mostly syntax over this same system. Methods still go on the prototype, and extends wires up the prototype chain. Classes do add real rules. You must call them with new, their bodies run in strict mode, and they support private fields with the # prefix.",
      "If you come from C#, remember there is no separate class blueprint at runtime. A class is a function, and inheritance is just objects linked to objects.",
    ],
  },
  {
    id: "event-loop-microtasks-macrotasks",
    level: "Intermediate",
    q: "How does the event loop work, and what are microtasks and macrotasks?",
    a: [
      "JavaScript runs your code on one thread with one call stack. Slow work like timers, network calls and file reads happens outside that thread in the browser or in Node. When it finishes, a callback goes into a queue.",
      "There are two kinds of queues. Macrotasks, also called tasks, include setTimeout, setInterval, I/O and UI events. Microtasks include promise callbacks, await continuations and queueMicrotask.",
      "The loop takes one macrotask, runs it until the stack is empty, then drains the whole microtask queue, including microtasks added along the way. Only then does the browser render and move to the next macrotask.",
      "Two practical results follow. Promise callbacks always run before a setTimeout of zero that was queued at the same time. And a long synchronous loop, or an endless chain of microtasks, freezes the page because nothing else gets a turn.",
    ],
  },
  {
    id: "callbacks-promises-async-await",
    level: "Intermediate",
    q: "How do callbacks, promises and async/await compare?",
    a: [
      "Callbacks were the first approach. You pass a function that runs when the work is done. Nest a few of them and you get deep indentation, and every level needs its own error check.",
      "A promise is an object for a future value. It starts pending and then settles once, either fulfilled or rejected. You chain then calls instead of nesting, and one catch at the end handles errors from any step.",
      "async/await is syntax over promises. An async function always returns a promise, and await pauses that function until a promise settles, without blocking the thread. The code reads top to bottom like C#, and you handle errors with try and catch.",
      "Use async/await for most code. Reach for promise methods like Promise.all when you need to run things in parallel, and keep callbacks for event style APIs that fire many times.",
    ],
  },
  {
    id: "promise-all-allsettled-race-any",
    level: "Intermediate",
    q: "What is the difference between Promise.all, allSettled, race and any?",
    a: [
      "Promise.all waits for every promise and gives you an array of results in the same order. If any one rejects, it rejects right away with that error. Use it when you need all the results and one failure ruins the job.",
      "Promise.allSettled waits for every promise no matter what. You get an array of objects, each with a status of fulfilled or rejected plus the value or reason. Use it for dashboards and bulk jobs where you want partial results.",
      "Promise.race settles as soon as the first promise settles, whether it succeeds or fails. The common use is a timeout, racing a fetch against a timer that rejects.",
      "Promise.any returns the first promise that fulfills and ignores failures. It rejects with an AggregateError only if every promise fails. Use it to call several mirrors and take the fastest good answer.",
    ],
    code: `const [user, orders] = await Promise.all([getUser(), getOrders()]);

const results = await Promise.allSettled(urls.map(u => fetch(u)));
const ok = results.filter(r => r.status === "fulfilled");

const timeout = new Promise((_, reject) =>
  setTimeout(() => reject(new Error("Timed out")), 5000));
const res = await Promise.race([fetch(url), timeout]);

const fastest = await Promise.any([fetch(mirrorA), fetch(mirrorB)]);`,
  },
  {
    id: "error-handling-in-async-code",
    level: "Intermediate",
    q: "How do you handle errors in asynchronous JavaScript?",
    a: [
      "With async/await, wrap the awaited calls in try and catch. A rejected promise becomes a thrown error at the await line. Add finally for cleanup like hiding a spinner.",
      "The common trap is forgetting await. If you call an async function without awaiting or returning it, your try and catch never sees its rejection. You get an unhandled rejection instead, which crashes newer Node processes and shows up as a console error in the browser.",
      "With promise chains, end the chain with catch. A try block around code that only schedules work, like setTimeout, cannot catch errors thrown later inside the callback.",
      "Also know that fetch does not reject on HTTP 404 or 500. It only rejects on network failure, so check response.ok yourself. As a safety net, listen for unhandledrejection in the browser or process.on(\"unhandledRejection\") in Node to log anything you missed.",
    ],
    code: `async function loadUser(id) {
  try {
    const res = await fetch("/api/users/" + id);
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  } catch (err) {
    console.error("Load failed", err);
    throw err; // let the caller decide
  } finally {
    hideSpinner();
  }
}`,
  },
  {
    id: "shallow-vs-deep-copy",
    level: "Intermediate",
    q: "What is the difference between a shallow copy and a deep copy, and how do you make each?",
    a: [
      "A shallow copy creates a new outer object but keeps the same references for anything nested. Spread syntax, Object.assign, Array.from and slice all make shallow copies. Change a nested object in the copy and the original changes too.",
      "A deep copy duplicates every level, so the two objects share nothing. The modern way is structuredClone, built into browsers and Node 17 and later. It handles nested objects, arrays, Dates, Maps, Sets and even circular references.",
      "The old trick of JSON.parse(JSON.stringify(obj)) still shows up, but it loses undefined values, functions and symbols, turns Dates into strings and fails on circular references. structuredClone also cannot copy functions, DOM nodes or class prototypes, so class instances come back as plain objects.",
    ],
  },
  {
    id: "event-bubbling-and-delegation",
    level: "Intermediate",
    q: "What are event bubbling and event delegation?",
    a: [
      "When you click an element, the event first travels down from the window to the target, which is the capture phase. Then it runs on the target and travels back up through every ancestor, which is bubbling. Handlers run during bubbling by default.",
      "stopPropagation stops the event from moving further. preventDefault is different, it cancels the browser's default action, like following a link or submitting a form, and lets the event keep bubbling.",
      "Event delegation uses bubbling on purpose. Instead of a handler on every row in a list, you put one handler on the parent and check event.target to see which child was hit. It uses less memory and works for rows you add later without wiring new handlers.",
    ],
  },
  {
    id: "esm-vs-commonjs",
    level: "Intermediate",
    q: "What is the difference between ES modules and CommonJS?",
    a: [
      "CommonJS is the original Node module system. You load code with require and export with module.exports. require runs synchronously at runtime, so you can call it inside an if or build the path from a variable.",
      "ES modules are the standard in the language. You use import and export, and the imports are static, so tools know the whole dependency graph before any code runs. That enables tree shaking, where the bundler drops exports nobody uses. Browsers load ES modules natively, and they load asynchronously.",
      "ES module imports are live bindings, so you see updates to an exported variable. CommonJS gives you a copy of whatever was exported at the time. ES modules also run in strict mode automatically and support top level await.",
      "In Node, a file is an ES module if it ends in .mjs or if package.json says type module. Angular, React and Vite projects all use ES modules, and import() gives you dynamic loading for lazy routes.",
    ],
  },
  {
    id: "typescript-type-vs-interface",
    level: "Intermediate",
    q: "In TypeScript, when do you use a type alias and when do you use an interface?",
    a: [
      "Both describe the shape of an object, and for plain object shapes they are almost interchangeable. Either one can extend the other.",
      "An interface can be declared twice with the same name and TypeScript merges the two. That is declaration merging, and libraries use it so you can add fields to things like the Window type. An interface can only describe object shapes.",
      "A type alias can name anything. Unions, tuples, primitives, function types, mapped types and conditional types all need type. A type alias cannot be reopened later.",
      "A sensible rule is interface for public object contracts like API models and class shapes, and type for unions and anything computed. Pick one style for plain objects and stay consistent across the codebase.",
    ],
    code: `interface User {
  id: number;
  name: string;
}
interface Admin extends User {
  permissions: string[];
}

type Status = "active" | "suspended";      // needs type
type Point = [number, number];             // needs type
type Handler = (e: Event) => void;          // needs type
type Customer = User & { status: Status }; // intersection`,
  },
  {
    id: "typescript-generics",
    level: "Intermediate",
    q: "What are generics in TypeScript, and how do you constrain them?",
    a: [
      "Generics let you write one function, class or type that works with many types while keeping full type safety. You add a type parameter, usually called T, and TypeScript fills it in from how you call the code.",
      "Without generics you would write the same helper for every type or fall back to any and lose all checking. With them, a function like first returns the exact element type of the array you pass.",
      "Add a constraint with extends when the code needs something from T. keyof lets you link two parameters, so a getter only accepts keys that exist on the object. This works much like generic constraints with where in C#.",
    ],
    code: `function first<T>(items: T[]): T | undefined {
  return items[0];
}
const n = first([1, 2, 3]);  // number | undefined

function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
getProp({ id: 1, name: "Ana" }, "name"); // string
getProp({ id: 1 }, "email");             // compile error

interface ApiResponse<T> {
  data: T;
  errors: string[];
}`,
  },
  {
    id: "typescript-utility-types",
    level: "Intermediate",
    q: "What are TypeScript utility types like Partial, Pick, Omit and Record?",
    a: [
      "Utility types are built in generic types that build a new type from an existing one, so you do not copy and edit interfaces by hand.",
      "Partial makes every property optional, which fits update payloads. Required does the opposite. Readonly blocks assignment to every property.",
      "Pick keeps only the keys you list, and Omit keeps everything except the keys you list. Use them to derive a form model or a create request from your main entity.",
      "Record builds an object type from a set of keys and a value type, perfect for lookup tables. Others worth knowing are ReturnType, Parameters, Awaited, NonNullable, Exclude and Extract.",
    ],
    code: `interface Product {
  id: number;
  name: string;
  price: number;
  createdAt: Date;
}

type ProductUpdate = Partial<Product>;
type ProductSummary = Pick<Product, "id" | "name">;
type NewProduct = Omit<Product, "id" | "createdAt">;
type StockByStore = Record<string, number>;
type Role = "admin" | "user";
type RoleLabels = Record<Role, string>; // must have both keys`,
  },
  {
    id: "settimeout-in-loop-with-var",
    level: "Intermediate",
    q: "What does this loop with setTimeout and var print, and how do you fix it?",
    a: [
      "It prints 3 three times. var is function scoped, so all three callbacks close over the same i. The callbacks run after the loop has finished, and by then i is 3.",
      "The simplest fix is to use let. let creates a fresh binding for every iteration of a for loop, so each callback captures its own value and you get 0, 1, 2.",
      "Before let existed, people wrapped the body in an immediately invoked function and passed i in, which created a new scope per iteration. Interviewers like this question because it tests closures, scope and the event loop in one go.",
    ],
    code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
// 3 3 3

for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
// 0 1 2

for (var i = 0; i < 3; i++) {
  ((j) => setTimeout(() => console.log(j), 0))(i);
}
// 0 1 2`,
  },
  {
    id: "debounce-vs-throttle",
    level: "Advanced",
    q: "What is the difference between debounce and throttle, and how do you write each?",
    a: [
      "Both limit how often a function runs when an event fires rapidly. Debounce waits until the events stop. Every new event resets the timer, and the function runs once after a quiet period. Use it for search boxes, so you call the API after the user stops typing.",
      "Throttle runs the function at most once per interval, no matter how many events arrive. Use it for scroll, resize and mouse move handlers where you want steady updates while the action continues.",
      "Both are closures over a timer or a timestamp. In production you can use lodash, or in Angular the RxJS operators debounceTime and throttleTime.",
    ],
    code: `function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function throttle(fn, interval) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn.apply(this, args);
    }
  };
}

input.addEventListener("input", debounce(search, 300));
window.addEventListener("scroll", throttle(updateHeader, 100));`,
  },
  {
    id: "promise-vs-settimeout-order",
    level: "Advanced",
    q: "In what order does this code with promises, setTimeout and async functions log?",
    a: [
      "It logs 1, 4, 6, 3, 5, 2. First all synchronous code runs. That logs 1, then the body of run up to its first await logs 4, then 6 at the bottom.",
      "Then the microtask queue drains. The promise callback logs 3, and the continuation after await logs 5. Both are microtasks, and they run in the order they were queued.",
      "Only after the microtask queue is empty does the event loop pick the next macrotask, which is the setTimeout callback, so 2 comes last even with a zero delay.",
      "Remember that code before the first await in an async function runs synchronously. Only the part after await is deferred.",
    ],
    code: `console.log(1);

setTimeout(() => console.log(2), 0);

Promise.resolve().then(() => console.log(3));

async function run() {
  console.log(4);
  await null;
  console.log(5);
}
run();

console.log(6);

// 1 4 6 3 5 2`,
  },
  {
    id: "typescript-any-unknown-never",
    level: "Advanced",
    q: "What is the difference between any, unknown and never in TypeScript?",
    a: [
      "any turns off type checking. You can call anything on it and assign it anywhere, and errors only show up at runtime. It also spreads, because whatever you assign from it becomes untyped too.",
      "unknown is the safe version. You can put any value into it, but you cannot use it until you narrow it with typeof, instanceof or a type guard. Use it for JSON from an API, catch clause errors and other values you do not trust yet.",
      "never is the type with no values. A function that always throws or loops forever returns never. It also shows up as the leftover type after you have handled every case of a union.",
      "That last point gives you exhaustive checks. Assign the leftover value to a never variable in the default branch of a switch, and the compiler fails the build when someone adds a new case and forgets to handle it.",
    ],
    code: `function parse(json: string): unknown {
  return JSON.parse(json);
}
const data = parse("{}");
data.name;                         // error, unknown must be narrowed
if (typeof data === "object" && data !== null && "name" in data) {
  console.log(data.name);          // ok
}

type Shape = { kind: "circle"; r: number } | { kind: "square"; size: number };

function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;
    case "square": return s.size ** 2;
    default:
      const check: never = s;      // error if a new kind is added
      return check;
  }
}`,
  },
  {
    id: "typescript-unions-and-type-guards",
    level: "Advanced",
    q: "How do union types and narrowing work in TypeScript, and how do you write a custom type guard?",
    a: [
      "A union says a value is one of several types. Before you use something that only one member has, TypeScript makes you narrow the union, and it follows your checks through the control flow.",
      "The built in narrowing tools are typeof for primitives, instanceof for classes, the in operator for property checks, equality checks and truthiness checks. The cleanest pattern is a discriminated union, where every member has a common literal field like kind or type, and a switch on it narrows perfectly.",
      "When the built in checks are not enough, write a function whose return type is a type predicate, like value is User. When it returns true, TypeScript treats the value as that type in the calling code.",
      "A type guard is only as good as its body. TypeScript trusts your predicate, so a sloppy check gives you a wrong type with no compiler error. Libraries like Zod generate guards from schemas when you validate API data.",
    ],
    code: `type Result =
  | { status: "ok"; data: string[] }
  | { status: "error"; message: string };

function show(r: Result) {
  if (r.status === "ok") {
    console.log(r.data.length);  // narrowed to the ok member
  } else {
    console.error(r.message);
  }
}

interface User { id: number; email: string }

function isUser(value: unknown): value is User {
  return typeof value === "object" && value !== null
    && typeof (value as User).id === "number"
    && typeof (value as User).email === "string";
}`,
  },
  {
    id: "typescript-enums-vs-union-literals",
    level: "Advanced",
    q: "Should you use a TypeScript enum or a union of string literals?",
    a: [
      "A regular enum is one of the few TypeScript features that emits runtime code. It compiles to a JavaScript object. Numeric enums also build a reverse mapping, and they accept any number, so a typo can slip through.",
      "A union of string literals, like \"draft\" | \"published\", exists only at compile time and adds zero bytes to your bundle. The values are plain strings, so they match JSON from your API with no mapping, and autocomplete works just as well.",
      "Many teams now prefer unions. If you also need the list of values at runtime, for a dropdown for example, define a const object or array with as const and derive the union type from it.",
      "Enums still make sense when you mirror a C# enum and want a named namespace of values, but prefer string enums over numeric ones. Also avoid const enum in libraries, because tools that compile one file at a time, like Babel and esbuild, struggle with it.",
    ],
  },
  {
    id: "typescript-strict-mode",
    level: "Advanced",
    q: "What does strict mode do in TypeScript, and why should you turn it on?",
    a: [
      "Setting strict to true in tsconfig.json turns on a family of checks at once. The big ones are strictNullChecks, noImplicitAny, strictFunctionTypes, strictPropertyInitialization, strictBindCallApply, useUnknownInCatchVariables and alwaysStrict.",
      "strictNullChecks gives you the most value. Without it, null and undefined fit into every type, so the compiler never warns you about the most common runtime crash. With it, a value that might be undefined must be checked before use, much like nullable reference types in C#.",
      "noImplicitAny makes the compiler complain when it cannot infer a type and would silently use any. strictPropertyInitialization makes sure class fields get a value in the constructor, which is why Angular code uses the exclamation mark on fields set by the framework.",
      "Turn strict on for every new project. On an old codebase, enable the flags one at a time and fix the errors in batches. Do not confuse this with the JavaScript \"use strict\" directive, which is a runtime mode that alwaysStrict adds to your output.",
    ],
    code: `// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}

function findName(users: { id: number; name: string }[], id: number) {
  const user = users.find(u => u.id === id);
  return user.name;   // error with strict, user may be undefined
  // return user?.name ?? "unknown";
}`,
  },
];

export default questions;
