import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "var-let-const",
    level: "Basic",
    q: "What is the difference between var, let and const?",
    a: [
      "var is function scoped, while let and const are block scoped. const also stops you from reassigning the variable.",
      "var ignores blocks, so a var declared inside an if or a for loop is visible in the whole function. You can also declare the same var twice without an error.",
      "let and const live only inside the nearest pair of braces, and you cannot declare them twice in the same scope.",
      "const does not freeze the value. A const array still accepts push, and a const object still lets you change its properties. Use Object.freeze if you need that.",
      "Default to const, use let when you really need to reassign, and skip var in new code.",
    ],
    example: "A const variable is like a name tag stuck to one box. You can't move the tag to another box, but you can still change what's inside the box.",
    followUps: [
      {
        q: "Does Object.freeze make an object fully immutable?",
        a: "No, it is shallow. The top level properties can't change, but a nested object inside is still writable. For deep freezing you walk the object and freeze each level, or you use an immutable data approach instead.",
      },
      {
        q: "What happens if you declare a var at the top level of a script?",
        a: "In a classic browser script, a top level var becomes a property of the global window object. let and const at the top level don't. In ES modules nothing becomes global, because each module has its own scope.",
      },
    ],
  },
  {
    id: "hoisting-and-temporal-dead-zone",
    level: "Basic",
    q: "What is hoisting, and what is the temporal dead zone?",
    a: [
      "Hoisting means the engine registers every declaration in a scope before your code runs. The temporal dead zone is the time before a let or const line runs, when touching that variable throws an error.",
      "Function declarations get hoisted with their body, so you can call them above the line where you wrote them.",
      "A var is hoisted and set to undefined, so reading it early gives you undefined instead of an error. That hides bugs.",
      "let, const and class are hoisted too, but they stay uninitialized until the engine reaches their line. The gap between the start of the scope and that line is the temporal dead zone (TDZ). Touching the variable there throws a ReferenceError, which is exactly what you want.",
    ],
    code: `console.log(x); // undefined
var x = 5;

console.log(y); // ReferenceError, y is in the TDZ
let y = 5;

greet(); // works, the whole function is hoisted
function greet() { console.log("hi"); }`,
    followUps: [
      {
        q: "Are function expressions and arrow functions hoisted?",
        a: "Only the variable is hoisted, not the function. With var you get undefined, so calling it early throws a TypeError that says it is not a function. With let or const you hit the temporal dead zone and get a ReferenceError.",
      },
      {
        q: "Can the temporal dead zone catch you inside a function default parameter?",
        a: "Yes. Parameters are created left to right, so a default value can use an earlier parameter but not a later one. Reading a later parameter throws a ReferenceError for the same reason.",
      },
    ],
  },
  {
    id: "double-equals-vs-triple-equals",
    level: "Basic",
    q: "What is the difference between == and ===?",
    a: [
      "=== compares value and type with no conversion, while == converts the types first. Use === by default.",
      "With ===, if the types differ the answer is false. That is strict equality.",
      "== converts the operands to a common type first, and the rules surprise people. 0 == \"\" is true, \"1\" == 1 is true, and null == undefined is true.",
      "Use === everywhere. The one common exception is value == null, which matches both null and undefined in a single check. Many teams allow that one and ban the rest with a lint rule.",
    ],
    example: "Asking == is like a shop that accepts a 10 dollar note or ten 1 dollar coins as the same thing. Asking === is like a vending machine that only takes the exact coin type.",
    followUps: [
      {
        q: "Is NaN equal to itself?",
        a: "No. NaN === NaN is false, and so is NaN == NaN. Use Number.isNaN to check for it. Object.is(NaN, NaN) returns true, which is why React uses Object.is to compare state.",
      },
      {
        q: "How does Object.is differ from ===?",
        a: "Object.is is like === with two fixes. It treats NaN as equal to NaN, and it treats 0 and negative zero as different. Everything else matches ===.",
      },
    ],
  },
  {
    id: "truthy-and-falsy-values",
    level: "Basic",
    q: "What are truthy and falsy values?",
    a: [
      "Falsy values turn into false when JavaScript needs a boolean. Everything else is truthy.",
      "JavaScript converts any value to a boolean when you put it in an if, a ternary or a logical operator.",
      "The falsy list is short. false, 0, negative zero, 0n, an empty string, null, undefined and NaN. That is all of them.",
      "Watch out for the values that feel empty but are truthy. An empty array, an empty object and the string \"0\" are all truthy. So if (items) does not tell you whether an array has items. Check items.length instead.",
    ],
    example: "Say a form shows a discount field and the user enters 0. A check like if (discount) treats that valid 0 as no discount entered, so you need an explicit null check instead.",
    followUps: [
      {
        q: "What does the double exclamation mark do?",
        a: "Writing two exclamation marks in front of a value turns it into its boolean form. The first one flips it to the opposite boolean, and the second flips it back. Boolean(value) does the same and reads more clearly.",
      },
      {
        q: "What do && and || actually return?",
        a: "They return one of the operands, not always a boolean. a || b returns a if a is truthy, otherwise b. a && b returns a if a is falsy, otherwise b. That is why they work for default values and for conditional rendering in React.",
      },
    ],
  },
  {
    id: "null-vs-undefined",
    level: "Basic",
    q: "What is the difference between null and undefined?",
    a: [
      "undefined means a value was never set, while null means someone set it to nothing on purpose.",
      "You get undefined from a declared variable with no value, a missing object property, a missing function argument, or a function with no return.",
      "The language never hands you null by itself, your code or an API does.",
      "typeof undefined is \"undefined\", while typeof null is \"object\", an old bug kept for compatibility. JSON keeps null but drops properties set to undefined. Both are falsy, and value == null catches both.",
    ],
    example: "An empty field on a paper form is undefined, nobody filled it in. A field where someone wrote 'none' is null, they chose to say there is nothing.",
    followUps: [
      {
        q: "How do default parameters treat null and undefined?",
        a: "A default parameter kicks in only for undefined. If the caller passes null, the function gets null and the default is skipped. Destructuring defaults follow the same rule.",
      },
      {
        q: "How does this matter when your Angular or React app talks to a .NET API?",
        a: "System.Text.Json writes C# null as JSON null by default. If you configure it to skip nulls, those properties go missing and the client sees undefined instead. Agree on one style, and use == null or ?? on the client so both cases work.",
      },
    ],
  },
  {
    id: "primitive-vs-reference-types",
    level: "Basic",
    q: "What is the difference between primitive and reference types?",
    a: [
      "Primitives are copied by value, so you get an independent copy. Objects, arrays and functions are reference types, so you copy a pointer to the same object.",
      "The primitives are string, number, bigint, boolean, undefined, null and symbol. They are immutable (they can't be changed in place).",
      "For reference types the variable holds a reference, so assigning it to another variable gives you two names for the same object. Change it through one and the other sees the change.",
      "This explains why === on two objects with the same content returns false. It compares references, not contents. It also explains why a function that mutates an object parameter changes the caller's object.",
    ],
    example: "Copying a primitive is like photocopying a page, so writing on the copy leaves the original clean. Copying an object reference is like sharing a Google Doc link, where everyone edits the same file.",
    followUps: [
      {
        q: "Is JavaScript pass by reference or pass by value?",
        a: "It is always pass by value, but for objects the value is the reference. So a function can change the object's properties and the caller sees it. If the function assigns a whole new object to the parameter, the caller's variable doesn't change.",
      },
      {
        q: "How do you compare two objects by content?",
        a: "There is no built in deep equality operator. You compare the fields you care about, or use a library helper like lodash isEqual. In tests, frameworks give you toEqual, which compares deeply.",
      },
    ],
  },
  {
    id: "spread-rest-and-destructuring",
    level: "Basic",
    q: "What are the spread operator, rest parameters and destructuring?",
    a: [
      "Spread expands an array or object into its parts, rest collects parts into one array or object, and destructuring pulls values out into variables. Spread and rest both use three dots.",
      "You use spread to copy arrays, merge objects and pass array items as separate arguments.",
      "In a parameter list, rest gathers the remaining arguments into a real array. In destructuring it gathers whatever you did not pick.",
      "Destructuring pulls values out of arrays by position and out of objects by name. You can rename, set defaults and nest. It shows up all the time in React props and Angular service code.",
    ],
    example: "Say you have a user object and you want to send it to the API without the password field. Destructure the password out with rest, and send the rest object.",
    followUps: [
      {
        q: "When you merge two objects with spread, which value wins?",
        a: "The one that comes later wins. So spreading defaults first and then user settings lets the user's values override the defaults. Spread is shallow, so nested objects are replaced, not merged.",
      },
      {
        q: "What is the difference between rest parameters and the arguments object?",
        a: "Rest parameters give you a real array with map, filter and the rest. The old arguments object is only array like and doesn't exist in arrow functions. Use rest parameters in modern code.",
      },
    ],
  },
  {
    id: "map-filter-reduce",
    level: "Basic",
    q: "How do map, filter and reduce work?",
    a: [
      "All three walk an array and return something new without changing the original. map transforms each item, filter keeps some items, and reduce folds the array into one value.",
      "map returns a new array of the same length with each item transformed. filter returns a new array with only the items where your callback returns true.",
      "For reduce, you give it a callback that takes the running total and the current item, plus a starting value. Always pass that starting value, because without it an empty array throws.",
      "Chain them for readable data pipelines. If you are just running side effects, use forEach or a for...of loop instead of abusing map.",
    ],
    example: "These map neatly to LINQ in C#. map is Select, filter is Where, and reduce is Aggregate.",
    followUps: [
      {
        q: "What is the cost of chaining several array methods?",
        a: "Each step walks the array and builds a new one, so three steps mean three passes and two temporary arrays. It is still O(n) and fine for normal data sizes. For very large arrays in hot code, one plain loop or a single reduce does the work in one pass.",
      },
      {
        q: "Why can't you break out of forEach?",
        a: "forEach always visits every item, and return only exits the current callback. Use a for...of loop when you need break. If you are searching, find, some or every stop as soon as they have an answer.",
      },
    ],
  },
  {
    id: "optional-chaining-and-nullish-coalescing",
    level: "Basic",
    q: "What do optional chaining and nullish coalescing do?",
    a: [
      "Optional chaining stops and returns undefined when something is null or undefined. Nullish coalescing gives you a fallback only when a value is null or undefined.",
      "Optional chaining is written ?. so user?.address?.city never throws, even when address is missing. It also works for calls, like callback?.(), and for brackets, like arr?.[0].",
      "Nullish coalescing is written ?? and differs from ||, which falls back on any falsy value.",
      "The difference matters for real values like 0 and the empty string. count || 10 turns a valid 0 into 10. count ?? 10 keeps the 0. There is also ??= which assigns only when the variable is null or undefined.",
    ],
    example: "Say a page size comes from user settings and the user picked 0 to mean show all. pageSize || 20 silently changes it to 20, while pageSize ?? 20 respects the choice.",
    followUps: [
      {
        q: "Can overusing optional chaining hide bugs?",
        a: "Yes. If a value should always exist, adding ?. turns a clear crash into a silent undefined that fails somewhere later. Use it only where the value can truly be missing.",
      },
      {
        q: "Can you use optional chaining on the left side of an assignment?",
        a: "No, the compiler rejects it. You can read with ?. but not write through it. Check the object first, or use ??= to create it before you assign.",
      },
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
    example: "A closure is like a backpack. When a function leaves the place it was born, it carries the variables it needs in its backpack and can open it any time later.",
    followUps: [
      {
        q: "How can closures cause memory leaks?",
        a: "A long lived closure, like an event listener or a timer callback, keeps every variable it captured alive. If it captured a big array or a DOM node, that memory can't be freed. Remove listeners and clear timers when you are done.",
      },
      {
        q: "What is a stale closure in React?",
        a: "A callback captures the state value from the render it was made in. If it runs later, say in a setInterval, it still sees that old value. Fix it with the function form of the setter, a correct dependency array, or a ref.",
      },
    ],
  },
  {
    id: "this-binding-and-arrow-functions",
    level: "Intermediate",
    q: "How does `this` work in JavaScript, and how do arrow functions change it?",
    a: [
      "For a regular function, `this` depends on how you call it. Arrow functions have no `this` of their own and take it from the surrounding scope.",
      "Called as obj.method(), `this` is obj. Called with new, it is the new object. Called through call, apply or bind, it is whatever you passed. Called as a plain function, it is undefined in strict mode and the global object otherwise.",
      "An arrow takes `this` from the surrounding scope at the moment you create it, and call, apply or bind cannot change it.",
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
    followUps: [
      {
        q: "What is `this` inside a DOM event handler?",
        a: "With a regular function, `this` is the element the listener is attached to, the same as event.currentTarget. With an arrow function, `this` comes from the outer scope instead. Reading event.currentTarget is clearer either way.",
      },
      {
        q: "What is the cost of an arrow function class field?",
        a: "Each instance gets its own copy of the function, instead of sharing one method on the prototype. For a few components that is fine. For thousands of objects, binding or a shared method uses less memory.",
      },
    ],
  },
  {
    id: "call-apply-bind",
    level: "Intermediate",
    q: "What is the difference between call, apply and bind?",
    a: [
      "All three let you choose `this` for a regular function. call and apply run it right away, while bind returns a new function you call later.",
      "call takes the arguments one by one. apply takes the arguments as an array.",
      "bind returns a new function with `this` and any leading arguments locked in. That makes bind the right tool for callbacks.",
      "A bound function stays bound. Calling bind again or using call on it does not change `this`. Spread syntax has replaced most uses of apply, so fn(...args) does the same job.",
    ],
    example: "Think of bind as saving a phone number to speed dial. call and apply dial the number right now, while bind gives you a button you press later.",
    followUps: [
      {
        q: "What happens if you call bind on an arrow function?",
        a: "The `this` part is ignored, because arrows don't have their own `this`. bind still locks in any leading arguments you pass. So bind on an arrow is only useful for partial application.",
      },
      {
        q: "What is partial application with bind?",
        a: "You pass some arguments to bind after the `this` value, and they get fixed in the new function. For example, binding a multiply function with 2 as the first argument gives you a double function. Pass null for `this` when you don't need it.",
      },
    ],
  },
  {
    id: "prototypes-and-classes",
    level: "Intermediate",
    q: "How do prototypes work, and how do classes relate to them?",
    a: [
      "Every object links to another object called its prototype, and JavaScript looks up missing properties along that chain. Classes are mostly nicer syntax over the same system.",
      "When you read a property that the object does not have, JavaScript follows that link and keeps going up the chain until it finds the property or reaches null.",
      "Methods live on the prototype, so all instances share one copy. When you call new on a constructor function, the new object gets the function's prototype property as its prototype.",
      "With the class keyword, methods still go on the prototype, and extends wires up the prototype chain. Classes do add real rules. You must call them with new, their bodies run in strict mode, and they support private fields with the # prefix.",
      "If you come from C#, remember there is no separate class blueprint at runtime. A class is a function, and inheritance is just objects linked to objects.",
    ],
    example: "Asking an object for a property is like asking your parent for money. If they don't have it, they ask your grandparent, and so on up the family until someone has it or nobody does.",
    followUps: [
      {
        q: "What is the difference between __proto__ and the prototype property?",
        a: "The prototype property exists on functions and classes, and it becomes the prototype of objects created with new. __proto__ is an old accessor on objects that points to their actual prototype. Use Object.getPrototypeOf instead of __proto__ in modern code.",
      },
      {
        q: "How do private fields with the hash prefix differ from TypeScript's private keyword?",
        a: "TypeScript's private is checked only at compile time, and the field is a normal property at runtime. A hash prefixed field is truly private at runtime, so code outside the class can't read it even with a cast. Angular and most TypeScript code still use private, which is fine for most needs.",
      },
    ],
  },
  {
    id: "event-loop-microtasks-macrotasks",
    level: "Intermediate",
    q: "How does the event loop work, and what are microtasks and macrotasks?",
    a: [
      "JavaScript runs your code on one thread, and the event loop picks the next piece of work from its queues. Microtasks, like promise callbacks, always run before the next macrotask, like a setTimeout.",
      "Slow work like timers, network calls and file reads happens outside that thread in the browser or in Node. When it finishes, a callback goes into a queue.",
      "Macrotasks, also called tasks, include setTimeout, setInterval, I/O and UI events. Microtasks include promise callbacks, await continuations and queueMicrotask.",
      "The loop takes one macrotask, runs it until the call stack is empty, then drains the whole microtask queue, including microtasks added along the way. Only then does the browser render and move to the next macrotask.",
      "Two practical results follow. Promise callbacks always run before a setTimeout of zero that was queued at the same time. And a long synchronous loop, or an endless chain of microtasks, freezes the page because nothing else gets a turn.",
    ],
    example: "Picture a single bank teller. Each customer in the main line is a macrotask. Before calling the next customer, the teller finishes every quick follow up note on the desk, which are the microtasks.",
    followUps: [
      {
        q: "How do you keep a long calculation from freezing the page?",
        a: "Move it to a Web Worker so it runs on another thread. Or split it into chunks and yield between them with setTimeout or scheduler.yield where the browser supports it. Splitting lets the browser render and handle clicks between chunks.",
      },
      {
        q: "Where does requestAnimationFrame fit in?",
        a: "requestAnimationFrame runs its callback just before the browser paints the next frame. That makes it the right place for smooth animations. It is not a microtask or a regular task, it has its own step in the rendering part of the loop.",
      },
    ],
  },
  {
    id: "callbacks-promises-async-await",
    level: "Intermediate",
    q: "How do callbacks, promises and async/await compare?",
    a: [
      "All three handle work that finishes later. Callbacks nest, promises chain, and async/await lets you write the same promise code top to bottom.",
      "Callbacks were the first approach. You pass a function that runs when the work is done. Nest a few of them and you get deep indentation, and every level needs its own error check.",
      "A promise is an object for a future value. It starts pending and then settles once, either fulfilled or rejected. You chain then calls instead of nesting, and one catch at the end handles errors from any step.",
      "async/await is syntax over promises. An async function always returns a promise, and await pauses that function until a promise settles, without blocking the thread. The code reads top to bottom like C#, and you handle errors with try and catch.",
      "Use async/await for most code. Reach for promise methods like Promise.all when you need to run things in parallel, and keep callbacks for event style APIs that fire many times.",
    ],
    followUps: [
      {
        q: "What is the mistake with await inside a loop?",
        a: "Awaiting each call inside a for loop runs them one after another, so ten 200 millisecond calls take two seconds. If the calls don't depend on each other, start them all and await Promise.all. Keep the sequential loop only when order matters or you must limit load on the server.",
      },
      {
        q: "How is a JavaScript promise different from a C# Task?",
        a: "Both stand for work that finishes later, and await looks the same. A promise can't be cancelled and has no CancellationToken, so you use AbortController for fetch. Also, JavaScript runs on one thread, so await never moves your code to another thread.",
      },
    ],
  },
  {
    id: "promise-all-allsettled-race-any",
    level: "Intermediate",
    q: "What is the difference between Promise.all, allSettled, race and any?",
    a: [
      "all needs every promise to succeed, allSettled waits for all and reports each result, race takes the first to settle, and any takes the first to succeed.",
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
    followUps: [
      {
        q: "When Promise.all rejects, do the other requests stop?",
        a: "No. Promises can't be cancelled, so the other requests keep running and their results are thrown away. If you want to stop them, share an AbortController and call abort when one fails.",
      },
      {
        q: "How would you run 1,000 requests without sending them all at once?",
        a: "Limit concurrency. Process them in batches with Promise.all, or keep a small pool of workers that each pull the next item when they finish. A small concurrency limiting library does this for you.",
      },
    ],
  },
  {
    id: "error-handling-in-async-code",
    level: "Intermediate",
    q: "How do you handle errors in asynchronous JavaScript?",
    a: [
      "With async/await, wrap the awaited calls in try and catch. With promise chains, end the chain with catch.",
      "A rejected promise becomes a thrown error at the await line. Add finally for cleanup like hiding a spinner.",
      "The common trap is forgetting await. If you call an async function without awaiting or returning it, your try and catch never sees its rejection. You get an unhandled rejection instead, which crashes newer Node processes and shows up as a console error in the browser.",
      "A try block around code that only schedules work, like setTimeout, cannot catch errors thrown later inside the callback.",
      "Also know that fetch does not reject on HTTP 404 or 500. It only rejects on network failure, so check response.ok yourself. As a safety net, listen for unhandledrejection in the browser or the unhandledRejection process event in Node to log anything you missed.",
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
    followUps: [
      {
        q: "Why does the example use return await inside the try block?",
        a: "Without await, the function returns the promise before it settles, so a rejection skips the catch and finally runs too early. With return await, the error lands inside the try. Outside a try block, plain return is fine.",
      },
      {
        q: "How do you show errors from the API to the user in a clean way?",
        a: "Handle them in one place, like an Angular interceptor or a shared fetch wrapper in React. Map status codes to friendly messages and log the details. ASP.NET Core can return a ProblemDetails body, which gives the client a standard title and detail to show.",
      },
    ],
  },
  {
    id: "shallow-vs-deep-copy",
    level: "Intermediate",
    q: "What is the difference between a shallow copy and a deep copy, and how do you make each?",
    a: [
      "A shallow copy duplicates only the outer object, so nested objects are still shared. A deep copy duplicates every level, so the two share nothing.",
      "Spread syntax, Object.assign, Array.from and slice all make shallow copies. Change a nested object in the copy and the original changes too.",
      "The modern way to deep copy is structuredClone, built into browsers and Node 17 and later. It handles nested objects, arrays, Dates, Maps, Sets and even circular references.",
      "The old trick of JSON.parse(JSON.stringify(obj)) still shows up, but it loses undefined values, functions and symbols, turns Dates into strings and fails on circular references. structuredClone also cannot copy functions, DOM nodes or class prototypes, so class instances come back as plain objects.",
    ],
    example: "A shallow copy is like copying the table of contents of a binder. You get a new cover page, but the sections still point to the same papers. A deep copy photocopies every page.",
    followUps: [
      {
        q: "Why do React and NgRx care so much about not mutating state?",
        a: "They detect changes by comparing references, not contents. If you change a nested field in place, the reference stays the same and the UI may not update. You copy only the path you change and keep the rest shared, which is cheaper than a deep copy.",
      },
      {
        q: "Is a deep copy expensive?",
        a: "Yes, it walks every level and allocates new objects, so it costs time and memory in proportion to the size. Avoid deep copying large state on every change. Copy only what you need to change.",
      },
    ],
  },
  {
    id: "event-bubbling-and-delegation",
    level: "Intermediate",
    q: "What are event bubbling and event delegation?",
    a: [
      "Bubbling means an event fires on the target and then travels up through every ancestor. Delegation uses that to handle events for many children with one handler on the parent.",
      "When you click an element, the event first travels down from the window to the target, which is the capture phase. Then it runs on the target and travels back up, which is bubbling. Handlers run during bubbling by default.",
      "stopPropagation stops the event from moving further. preventDefault is different, it cancels the browser's default action, like following a link or submitting a form, and lets the event keep bubbling.",
      "With delegation you put one handler on the parent instead of one on every row, and check event.target to see which child was hit. It uses less memory and works for rows you add later without wiring new handlers.",
    ],
    example: "Delegation is like a reception desk for an office building. Instead of a guard at every door, one desk handles all visitors and checks which office they are heading to.",
    followUps: [
      {
        q: "What is the difference between event.target and event.currentTarget?",
        a: "target is the element that was actually clicked, which might be a span inside a button. currentTarget is the element the handler is attached to. In delegation, use closest on the target to find the row you care about.",
      },
      {
        q: "Do all events bubble?",
        a: "No. focus, blur, mouseenter and mouseleave do not bubble. Use focusin and focusout for delegation of focus events, because they do bubble.",
      },
    ],
  },
  {
    id: "esm-vs-commonjs",
    level: "Intermediate",
    q: "What is the difference between ES modules and CommonJS?",
    a: [
      "CommonJS is Node's original module system with require and module.exports. ES modules are the language standard with import and export.",
      "require runs synchronously at runtime, so you can call it inside an if or build the path from a variable.",
      "ES module imports are static, so tools know the whole dependency graph before any code runs. That enables tree shaking, where the bundler drops exports nobody uses. Browsers load ES modules natively, and they load asynchronously.",
      "ES module imports are live bindings, so you see updates to an exported variable. CommonJS gives you a copy of whatever was exported at the time. ES modules also run in strict mode automatically and support top level await.",
      "In Node, a file is an ES module if it ends in .mjs or if package.json says type module. Angular, React and Vite projects all use ES modules, and import() gives you dynamic loading for lazy routes.",
    ],
    followUps: [
      {
        q: "Can an ES module import a CommonJS package, and the other way round?",
        a: "An ES module can import a CommonJS package, and Node maps module.exports to the default export. Going the other way used to need a dynamic import(). Current Node versions also let require load an ES module, as long as it has no top level await.",
      },
      {
        q: "What is the difference between a named and a default export?",
        a: "A module can have many named exports but only one default export. Named exports must be imported by their exact name, which helps editors and refactoring. Many teams prefer named exports for that reason.",
      },
    ],
  },
  {
    id: "typescript-type-vs-interface",
    level: "Intermediate",
    q: "In TypeScript, when do you use a type alias and when do you use an interface?",
    a: [
      "Both describe the shape of an object, and for plain object shapes they are almost interchangeable. Use interface for object contracts and type for unions and anything computed.",
      "Either one can extend the other.",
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
    followUps: [
      {
        q: "Does a TypeScript interface exist at runtime?",
        a: "No. Interfaces and types are erased when TypeScript compiles to JavaScript. You can't use instanceof with an interface, and you can't use one to validate API data at runtime. For that you need a type guard or a schema library like Zod.",
      },
      {
        q: "How is a TypeScript interface different from a C# interface?",
        a: "TypeScript uses structural typing, so any object with the right shape fits the interface, even if it never says implements. C# uses nominal typing, where a class must declare the interface. TypeScript interfaces also describe data shapes, not just behavior.",
      },
    ],
  },
  {
    id: "typescript-generics",
    level: "Intermediate",
    q: "What are generics in TypeScript, and how do you constrain them?",
    a: [
      "Generics let you write one function, class or type that works with many types while keeping full type safety. You constrain them with extends.",
      "You add a type parameter, usually called T, and TypeScript fills it in from how you call the code.",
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
    followUps: [
      {
        q: "Can you give a generic type parameter a default?",
        a: "Yes. You write the default after an equals sign in the type parameter list, just like a default function argument. It is handy for types like ApiResponse where the data is usually one shape.",
      },
      {
        q: "How are TypeScript generics different from C# generics at runtime?",
        a: "TypeScript erases generics when it compiles, so you can't read T at runtime or do typeof T. C# keeps generic type information at runtime. If you need the type at runtime in TypeScript, pass a value like a class or a schema as a normal argument.",
      },
    ],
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
    followUps: [
      {
        q: "Is Readonly deep?",
        a: "No, Readonly only covers the top level properties. Nested objects can still change. You can write a recursive DeepReadonly type or use readonly arrays and as const where it matters.",
      },
      {
        q: "How would you build Partial yourself?",
        a: "It is a mapped type. You loop over keyof T and add a question mark to each property, keeping the type T[K]. Knowing this helps you write your own types, like one that makes only certain fields optional.",
      },
    ],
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
    followUps: [
      {
        q: "What does the code print if the delay is i times 1000?",
        a: "With var it still prints 3 three times, now one second apart. The delay changes when the callbacks run, not which i they see. With let you get 0, 1, 2 one second apart.",
      },
      {
        q: "Is there another fix without let or an IIFE?",
        a: "Yes. setTimeout accepts extra arguments that it passes to the callback. Passing i as the third argument gives each callback its own copy of the value at that moment.",
      },
    ],
  },
  {
    id: "debounce-vs-throttle",
    level: "Advanced",
    q: "What is the difference between debounce and throttle, and how do you write each?",
    a: [
      "Both limit how often a function runs when an event fires rapidly. Debounce waits until the events stop, while throttle runs at most once per interval.",
      "With debounce, every new event resets the timer, and the function runs once after a quiet period. Use it for search boxes, so you call the API after the user stops typing.",
      "Throttle runs the function no matter how many events arrive, but never more than once per interval. Use it for scroll, resize and mouse move handlers where you want steady updates while the action continues.",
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
    example: "Debounce is like a lift door that waits until people stop walking in before it closes. Throttle is like a bus that leaves every ten minutes no matter how many people are waiting.",
    followUps: [
      {
        q: "What is the difference between leading and trailing edge debounce?",
        a: "Trailing edge runs the function after the quiet period, which is what the example does. Leading edge runs it on the first event and then ignores the rest until things go quiet. Leading edge suits a submit button where you want an instant response but no double clicks.",
      },
      {
        q: "What goes wrong if you create the debounced function inside a React component body?",
        a: "Each render creates a new debounced function with a new timer, so the debounce never works. Create it once with useMemo or useRef, and cancel the timer in an effect cleanup when the component unmounts.",
      },
    ],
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
    followUps: [
      {
        q: "What changes if the async function awaits a setTimeout wrapped in a promise instead of null?",
        a: "Then 5 waits for that timer, which is a macrotask. The timer was queued after the first setTimeout, so it fires after 2 is logged. The output becomes 1, 4, 6, 3, 2, 5.",
      },
      {
        q: "Where does process.nextTick fit in Node?",
        a: "In Node, process.nextTick callbacks usually run before promise microtasks, so in a plain CommonJS script a nextTick logs before a then callback queued at the same time. It is Node only, and the Node docs suggest queueMicrotask for most new code.",
      },
    ],
  },
  {
    id: "typescript-any-unknown-never",
    level: "Advanced",
    q: "What is the difference between any, unknown and never in TypeScript?",
    a: [
      "any turns off type checking, unknown accepts any value but makes you check it before use, and never is the type with no values.",
      "With any you can call anything on the value and assign it anywhere, and errors only show up at runtime. It also spreads, because whatever you assign from it becomes untyped too.",
      "unknown is the safe version. You cannot use it until you narrow it with typeof, instanceof or a type guard. Use it for JSON from an API, catch clause errors and other values you do not trust yet.",
      "A function that always throws or loops forever returns never. never also shows up as the leftover type after you have handled every case of a union.",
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
    example: "unknown is like a parcel from a stranger. You can accept it, but you check what's inside before you use it. any is like opening it and using it without looking.",
    followUps: [
      {
        q: "How do you stop any from creeping into a codebase?",
        a: "Turn on strict mode, which includes noImplicitAny, and add the ESLint rule that bans explicit any. Use unknown at the edges where data comes in, and narrow it once. Then the rest of the code stays typed.",
      },
      {
        q: "What does the satisfies operator do?",
        a: "satisfies checks that a value matches a type without changing the value's inferred type. You keep the precise literal types for autocomplete and still get an error if the shape is wrong. It is handy for config objects and lookup tables.",
      },
    ],
  },
  {
    id: "typescript-unions-and-type-guards",
    level: "Advanced",
    q: "How do union types and narrowing work in TypeScript, and how do you write a custom type guard?",
    a: [
      "A union says a value is one of several types, and narrowing is how you prove which one it is before you use it. A custom type guard is a function that returns a type predicate like value is User.",
      "TypeScript makes you narrow the union before you use something that only one member has, and it follows your checks through the control flow.",
      "The built in narrowing tools are typeof for primitives, instanceof for classes, the in operator for property checks, equality checks and truthiness checks. The cleanest pattern is a discriminated union, where every member has a common literal field like kind or type, and a switch on it narrows perfectly.",
      "When the built in checks are not enough, write the custom guard. When it returns true, TypeScript treats the value as that type in the calling code.",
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
    example: "Say your API returns either an order or an error. Give both a status field, check the status first, and TypeScript then lets you read the order's items only in the success branch.",
    followUps: [
      {
        q: "What is an assertion function?",
        a: "An assertion function has a return type like asserts value is User. Instead of returning a boolean, it throws when the check fails. After you call it, TypeScript treats the value as User for the rest of the scope.",
      },
      {
        q: "Can filter narrow an array of mixed types?",
        a: "Yes. Pass a type guard as the callback and filter returns an array of the narrowed type. Since TypeScript 5.5 the compiler can also infer the predicate from simple callbacks, like removing undefined values.",
      },
    ],
  },
  {
    id: "typescript-enums-vs-union-literals",
    level: "Advanced",
    q: "Should you use a TypeScript enum or a union of string literals?",
    a: [
      "Many teams now prefer a union of string literals, because it adds no runtime code and matches JSON directly. Enums still fit when you mirror a C# enum.",
      "A regular enum is one of the few TypeScript features that emits runtime code. It compiles to a JavaScript object. Numeric enums also build a reverse mapping, and they accept any number, so a typo can slip through.",
      "A union of string literals, like \"draft\" | \"published\", exists only at compile time and adds zero bytes to your bundle. The values are plain strings, so they match JSON from your API with no mapping, and autocomplete works just as well.",
      "If you also need the list of values at runtime, for a dropdown for example, define a const object or array with as const and derive the union type from it.",
      "When you do use enums to mirror a C# enum and want a named namespace of values, prefer string enums over numeric ones. Also avoid const enum in libraries, because tools that compile one file at a time, like Babel and esbuild, struggle with it.",
    ],
    example: "Say your ASP.NET Core API serializes an OrderStatus enum as strings like Pending and Shipped. A TypeScript union of those exact strings matches the JSON with no mapping code.",
    followUps: [
      {
        q: "How do you make a C# enum come through as a string in JSON?",
        a: "Add JsonStringEnumConverter to the System.Text.Json options in ASP.NET Core. By default enums are written as numbers, which are hard to read and break if someone reorders the enum. Strings line up with a TypeScript union.",
      },
      {
        q: "What does the erasableSyntaxOnly option have to do with enums?",
        a: "erasableSyntaxOnly makes TypeScript reject syntax that emits runtime code, and enums are part of that. It matters when you run TypeScript directly in Node by stripping types. Unions and as const objects work fine under it.",
      },
    ],
  },
  {
    id: "typescript-strict-mode",
    level: "Advanced",
    q: "What does strict mode do in TypeScript, and why should you turn it on?",
    a: [
      "Setting strict to true in tsconfig.json turns on a family of extra checks at once, and you should turn it on because it catches null and any mistakes before runtime.",
      "The big checks are strictNullChecks, noImplicitAny, strictFunctionTypes, strictPropertyInitialization, strictBindCallApply, useUnknownInCatchVariables and alwaysStrict.",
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
    followUps: [
      {
        q: "What does noUncheckedIndexedAccess add?",
        a: "It makes array and dictionary lookups return T or undefined, because the index might not exist. That catches out of range bugs that strict alone misses. It adds some checks to your code, so many teams turn it on only for new projects.",
      },
      {
        q: "Is the non null assertion operator a good fix for strict errors?",
        a: "Use it rarely. The exclamation mark tells the compiler to trust you, and if you are wrong you get the same runtime crash strict tried to prevent. Prefer a real check, optional chaining, or a default value with ??.",
      },
    ],
  },
];

export default questions;
