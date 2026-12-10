import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-is-react",
    level: "Basic",
    q: "What is React and why do teams use it?",
    a: [
      "React is a JavaScript library for building user interfaces out of small, reusable components.",
      "You describe what the screen should look like for a given state, and React updates the browser for you. You stop writing code that changes the DOM (the page's element tree) by hand.",
      "Think of it like Razor views that update themselves when data changes. If you know C# classes and methods, a component feels like a method that returns markup.",
    ],
    followUps: [
      {
        q: "What is the virtual DOM?",
        a: "The virtual DOM is a light copy of the UI that React keeps in memory as plain objects. When state changes, React builds a new copy, compares it with the old one, and touches the real DOM only where they differ. Real DOM changes are slow, so this saves work.",
      },
      {
        q: "Do you use React on its own or with a framework?",
        a: "The React team recommends starting with a framework like Next.js or React Router for full apps. They add routing, data loading and server rendering. For a small widget or an internal tool, Vite with plain React is fine.",
      },
    ],
  },
  {
    id: "what-is-jsx",
    level: "Basic",
    q: "What is JSX?",
    a: [
      "JSX is a syntax that lets you write HTML like markup inside JavaScript or TypeScript.",
      "The compiler turns each tag into a plain function call that creates a React element. So JSX is just JavaScript with nicer syntax.",
      "A few rules trip people up. You use className instead of class, you close every tag, and you wrap JavaScript expressions in curly braces.",
    ],
    code: `const name = "Asha";

function Greeting() {
  return <h1 className="title">Hello {name}</h1>;
}`,
    followUps: [
      {
        q: "Can a component return more than one root element?",
        a: "Not directly, because a component returns one value. Wrap the elements in a Fragment, written as empty angle brackets, so you don't add an extra div to the page. Use the long Fragment form when you need a key, like inside a list.",
      },
      {
        q: "Is JSX safe from cross site scripting?",
        a: "Mostly yes. React escapes any value you put in curly braces, so a script inside a user's name shows as text. The risk comes back if you use dangerouslySetInnerHTML or put user input into an href, so sanitize those.",
      },
    ],
  },
  {
    id: "components-and-props",
    level: "Basic",
    q: "What are components and props?",
    a: [
      "A component is a function that returns UI, and props are the inputs you pass into it.",
      "Props work like method parameters in C#. The parent decides the values and the child reads them. The child never changes its own props.",
      "Interviewers often ask if props are read only. Yes they are. If a child needs to change something, the parent passes down a callback function.",
    ],
    code: `type ButtonProps = { label: string; onClick: () => void };

function Button({ label, onClick }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>;
}

<Button label="Save" onClick={() => save()} />;`,
    followUps: [
      {
        q: "What is the children prop?",
        a: "children holds whatever you put between a component's opening and closing tags. It lets you build wrappers like a Card or a Modal that don't care what goes inside. It works like a slot in Angular.",
      },
      {
        q: "What is prop drilling and how do you avoid it?",
        a: "Prop drilling means passing a prop through many layers that don't use it, just to reach a deep child. You avoid it with composition, passing whole components as children, or with Context for app wide values. A state library helps when many unrelated parts need the data.",
      },
    ],
  },
  {
    id: "state-with-usestate",
    level: "Basic",
    q: "What is state and how does useState work?",
    a: [
      "State is data a component remembers between renders, and useState gives you that data plus a function to update it.",
      "When you call the setter, React schedules a new render with the new value. A normal local variable resets on every render, so it can't hold memory.",
      "A common follow up is about stale values. If the new value depends on the old one, pass a function to the setter, like setCount(c => c + 1).",
    ],
    code: `function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(c => c + 1)}>
      Clicked {count} times
    </button>
  );
}`,
    example: "Say you call setCount(count + 1) three times in one click. All three read the same old count, so you get plus one. Calling setCount(c => c + 1) three times gives you plus three.",
    followUps: [
      {
        q: "How do you update an object or array in state?",
        a: "Create a new one instead of changing the old one. Use spread to copy an object with the changed field, and use map or filter to build a new array. If you mutate in place, React sees the same reference and may skip the render.",
      },
      {
        q: "Is the state update synchronous?",
        a: "No. The setter schedules a render, so reading the variable right after the call still gives the old value. React also batches several updates from the same event into one render.",
      },
    ],
  },
  {
    id: "props-vs-state",
    level: "Basic",
    q: "What is the difference between props and state?",
    a: [
      "Props come from the parent and are read only, while state lives inside the component and can change.",
      "Picture a coffee order. The customer hands you the order, that's props. The cup you fill up step by step is state.",
      "Data in React flows one way, from parent to child. When two siblings need the same data, you move that state up to their shared parent. People call this lifting state up.",
    ],
    followUps: [
      {
        q: "Should you copy a prop into state?",
        a: "Usually no. The state keeps the first value and ignores later changes to the prop, which causes stale data bugs. Read the prop directly, or compute what you need during render. Copy it only when it really is just a starting value, and name it like initialColor to make that clear.",
      },
      {
        q: "What is derived state?",
        a: "Derived state is a value you can calculate from props or other state, like a filtered list or a total. Don't store it in its own state, because the two can get out of sync. Calculate it during render instead.",
      },
    ],
  },
  {
    id: "lists-and-keys",
    level: "Basic",
    q: "Why does React need a key when you render a list?",
    a: [
      "A key gives each list item a stable identity so React knows which item changed, moved, or got removed.",
      "Without good keys, React matches items by position. Insert an item at the top and React reuses the wrong elements, which breaks input values and animations.",
      "Use a real id from your data. Avoid the array index when the list can reorder, filter, or grow from the top.",
    ],
    code: `<ul>
  {users.map(user => (
    <li key={user.id}>{user.name}</li>
  ))}
</ul>`,
    example: "Picture a to do list where each row has a text box. If you key by index and delete the first row, the text you typed in row two jumps into row one, because React thinks row one still exists.",
    followUps: [
      {
        q: "Can you use Math.random() or a new id as a key?",
        a: "No. A key that changes on every render makes React throw away and rebuild every item each time. You lose input focus and state, and it is slow. Keys must be stable between renders.",
      },
      {
        q: "Do keys need to be unique across the whole app?",
        a: "No, only among siblings in the same list. Two different lists can use the same ids. You can also change a component's key on purpose to reset its state, like resetting a form when the user picks another record.",
      },
    ],
  },
  {
    id: "handling-events",
    level: "Basic",
    q: "How do you handle events in React?",
    a: [
      "You pass a function to a camelCase prop like onClick or onChange.",
      "Pass the function itself, not the result of calling it. Writing onClick={save()} runs save during render, which is a classic bug.",
      "React wraps browser events in a synthetic event object that behaves the same in every browser. You still call e.preventDefault() to stop a form from reloading the page.",
    ],
    example: "Writing onClick={save} is like giving a waiter your order to cook later. Writing onClick={save()} is like cooking the meal before you even sit down, every time the page renders.",
    followUps: [
      {
        q: "How do you pass an argument to an event handler?",
        a: "Wrap the call in an arrow function, like onClick={() => remove(item.id)}. The arrow runs only when the user clicks. Creating a new arrow on each render is fine in almost all cases.",
      },
      {
        q: "Where does React attach event listeners?",
        a: "Since React 17, React attaches its listeners to the root element of your app, not to each button. Events bubble up to the root, and React then calls your handlers. This lets several React apps live on one page.",
      },
    ],
  },
  {
    id: "conditional-rendering",
    level: "Basic",
    q: "How do you show or hide parts of the UI?",
    a: [
      "You use plain JavaScript, usually a ternary or the && operator, inside your JSX.",
      "Returning null from a component renders nothing. That's handy for things like a hidden dialog.",
      "Watch out for && with numbers. If count is 0, the expression {count && <List />} prints a 0 on the screen. Use count > 0 instead.",
    ],
    code: `function Inbox({ messages }: { messages: string[] }) {
  return (
    <div>
      {messages.length > 0 ? <List items={messages} /> : <p>No mail</p>}
      {isAdmin && <AdminPanel />}
    </div>
  );
}`,
    followUps: [
      {
        q: "How do you handle many conditions without nested ternaries?",
        a: "Move the logic out of JSX. Use early returns at the top of the component, or an if statement that picks a variable to render. For many states, a small object that maps a status to a component also reads well.",
      },
      {
        q: "Does hiding a component with a condition keep its state?",
        a: "No. When a condition removes a component, React unmounts it and throws away its state. If you need to keep the state, hide it with CSS instead or lift the state up to the parent.",
      },
    ],
  },
  {
    id: "controlled-vs-uncontrolled",
    level: "Basic",
    q: "What is the difference between controlled and uncontrolled inputs?",
    a: [
      "A controlled input gets its value from React state, while an uncontrolled input keeps its own value in the DOM.",
      "Controlled inputs let you validate or format on every keystroke because React owns the value. Uncontrolled inputs are simpler, and you read the value when the form submits.",
      "In React 19 you can pass a function to a form's action prop and read the values from FormData. That makes uncontrolled forms common again. For big forms, libraries like React Hook Form save you a lot of code.",
    ],
    code: `function NameForm() {
  const [name, setName] = useState("");

  return (
    <input value={name} onChange={e => setName(e.target.value)} />
  );
}`,
    example: "A controlled input is like a form a clerk fills in for you while you dictate, so they can correct each word. An uncontrolled input is like handing in a paper form, and the clerk reads it only at the end.",
    followUps: [
      {
        q: "Why does React warn that a component is changing an uncontrolled input to be controlled?",
        a: "It means the value prop started as undefined and later got a real value. React then switches modes, which causes bugs. Start the state with an empty string instead of undefined.",
      },
      {
        q: "How do you read an uncontrolled input's value?",
        a: "Attach a ref and read ref.current.value, or give the input a name and read it from FormData when the form submits. Use defaultValue to set the starting value instead of value.",
      },
    ],
  },
  {
    id: "what-is-useeffect",
    level: "Intermediate",
    q: "What does useEffect do and when should you use it?",
    a: [
      "useEffect runs code after React paints the screen, so you can sync your component with something outside React.",
      "Good uses include subscribing to a socket, setting a timer, or talking to a browser API. The dependency array tells React to rerun the effect only when those values change.",
      "Interviewers love this next point. You don't need an effect to compute values from props or state. Just calculate them during render. And for data fetching, prefer a framework loader, a server component, or a library like TanStack Query.",
    ],
    code: `useEffect(() => {
  document.title = "Cart (" + count + ")";
}, [count]);`,
    followUps: [
      {
        q: "What happens with an empty dependency array, and with no array at all?",
        a: "An empty array runs the effect once after the first render, plus the cleanup on unmount. No array runs it after every render. Leaving out a value the effect uses gives you stale data, so let the hooks lint rule fill in the list.",
      },
      {
        q: "What is the difference between useEffect and useLayoutEffect?",
        a: "useLayoutEffect runs after React updates the DOM but before the browser paints. Use it when you must measure an element and change the layout without a visible flicker, like placing a tooltip. It blocks painting, so keep it rare.",
      },
    ],
  },
  {
    id: "useeffect-cleanup",
    level: "Intermediate",
    q: "What is the cleanup function in useEffect?",
    a: [
      "The cleanup function is what you return from an effect, and React runs it before the effect runs again and when the component leaves the screen.",
      "It works like Dispose in C#. You unsubscribe, clear timers, or abort requests so you don't leak memory or update a component that's gone.",
      "In development, Strict Mode mounts, unmounts, and mounts your component again on purpose. If your effect breaks under that, your cleanup is missing or wrong.",
    ],
    code: `useEffect(() => {
  const id = setInterval(() => setTick(t => t + 1), 1000);
  return () => clearInterval(id);
}, []);`,
    example: "Say a chat component subscribes to room 1, then the user switches to room 2. Without cleanup you stay subscribed to both rooms and see messages from the wrong one.",
    followUps: [
      {
        q: "How do you cancel a fetch when the component unmounts?",
        a: "Create an AbortController inside the effect, pass its signal to fetch, and call abort in the cleanup. The request stops, and you don't set state on a component that is gone. Ignore the abort error that fetch throws.",
      },
      {
        q: "Should you turn off Strict Mode to stop effects running twice?",
        a: "No. The double run happens only in development and exists to expose missing cleanup. Fix the cleanup instead. In production the effect runs once.",
      },
    ],
  },
  {
    id: "what-is-useref",
    level: "Intermediate",
    q: "What is useRef used for?",
    a: [
      "useRef gives you a box that keeps a value across renders without causing a new render when it changes.",
      "You use it two ways. You point it at a DOM element to focus an input or measure it. Or you store a value like a timer id that the UI doesn't need to show.",
      "In React 19, function components accept ref as a normal prop. You no longer need forwardRef for most cases.",
    ],
    code: `function Search() {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input ref={inputRef} />
      <button onClick={() => inputRef.current?.focus()}>Focus</button>
    </>
  );
}`,
    example: "A ref is like a sticky note on your desk. You can write on it any time, but nobody else in the office gets told about the change, unlike state which announces it and redraws the screen.",
    followUps: [
      {
        q: "Why shouldn't you read or write a ref during render?",
        a: "Render should be pure, and a ref changes without React knowing. If the UI depends on it, the screen can show old values. Read and write refs in event handlers and effects. If the screen should show the value, use state.",
      },
      {
        q: "When is ref.current null?",
        a: "A DOM ref is null during the first render, because the element doesn't exist yet. React fills it in after it creates the element, and sets it back to null when the element leaves. That is why you use optional chaining like inputRef.current?.focus().",
      },
    ],
  },
  {
    id: "context-api",
    level: "Intermediate",
    q: "What is Context and when should you use it?",
    a: [
      "Context lets you share a value with any component deep in the tree without passing props through every level.",
      "It fits data that many components read and that changes rarely, like the theme, the signed in user, or the language. It works a bit like dependency injection in ASP.NET Core.",
      "Context is not a full state manager. Every component that reads a context renders again when its value changes, so split contexts or reach for a store when updates get frequent.",
    ],
    code: `const ThemeContext = createContext("light");

function App() {
  return (
    <ThemeContext value="dark">
      <Toolbar />
    </ThemeContext>
  );
}

function Toolbar() {
  const theme = use(ThemeContext);
  return <div className={theme}>Tools</div>;
}`,
    example: "Context is like the wifi in a house. Every room can connect to it directly, so you don't run a cable from the router through every room to reach the bedroom.",
    followUps: [
      {
        q: "How do you stop Context from causing too many renders?",
        a: "Split one big context into smaller ones, like separate contexts for the user and the theme. Keep the value object stable so it isn't a new object on every render. For values that change often, a store like Zustand lets each component read only the slice it needs.",
      },
      {
        q: "What happens if a component reads a context with no provider above it?",
        a: "It gets the default value you passed to createContext. Many teams set the default to null and throw an error in a custom hook when the provider is missing. That catches the mistake early.",
      },
    ],
  },
  {
    id: "custom-hooks",
    level: "Intermediate",
    q: "What is a custom hook?",
    a: [
      "A custom hook is a function whose name starts with use and that calls other hooks to share logic between components.",
      "Each component that calls the hook gets its own separate state. You share the logic, not the data.",
      "Think of it as an extension method for component behavior. Common examples are useDebounce, useLocalStorage, and useOnlineStatus.",
    ],
    code: `function useOnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  return online;
}`,
    followUps: [
      {
        q: "What is the difference between a custom hook and a normal helper function?",
        a: "A custom hook calls other hooks, like useState or useEffect, so it must follow the rules of hooks. A plain helper that doesn't use hooks should not start with use. Naming it use when it has no hooks only confuses the lint rule and your teammates.",
      },
      {
        q: "How do you test a custom hook?",
        a: "Use renderHook from React Testing Library. It runs the hook inside a small test component and gives you its result. Wrap updates in act so React finishes rendering before you assert.",
      },
    ],
  },
  {
    id: "memo-usememo-usecallback",
    level: "Intermediate",
    q: "What is the difference between memo, useMemo, and useCallback?",
    a: [
      "memo skips rendering a component when its props stay the same, useMemo caches a computed value, and useCallback caches a function.",
      "They work together. If you pass a new function to a memo child on every render, memo does nothing because the prop looks different each time. useCallback keeps that function the same.",
      "In 2026 the React Compiler adds this caching for you at build time. In a compiled project you rarely write these by hand. Interviewers still ask, so know what each one does and why.",
    ],
    code: `const total = useMemo(
  () => items.reduce((sum, i) => sum + i.price, 0),
  [items]
);

const handleSelect = useCallback((id: string) => {
  setSelected(id);
}, []);`,
    example: "useMemo is like keeping the receipt total on a sticky note. You add up the items again only when the items change, not every time someone looks at the note.",
    followUps: [
      {
        q: "Can using memo or useMemo everywhere hurt?",
        a: "Yes, a little. Each one costs memory and a dependency check on every render, and the code gets harder to read. Use them when the profiler shows a slow render, or let the React Compiler decide.",
      },
      {
        q: "Does memo compare props deeply?",
        a: "No. memo does a shallow compare, so it checks each prop with Object.is. A new object or array with the same content still counts as changed. You can pass your own compare function, but stable references are the better fix.",
      },
    ],
  },
  {
    id: "rules-of-hooks",
    level: "Intermediate",
    q: "What are the rules of hooks?",
    a: [
      "Call hooks only at the top level of a component or custom hook, and never inside loops, conditions, or nested functions.",
      "React tracks hooks by their call order. If a condition skips one hook, every hook after it reads the wrong slot and your state gets mixed up.",
      "The ESLint plugin for React hooks catches these mistakes for you. The new use API is the one exception, you can call it inside a condition.",
    ],
    example: "React tracks hooks like seats in a cinema, by number. If you skip seat 2 one night, everyone after you sits in the wrong seat and gets the wrong ticket.",
    followUps: [
      {
        q: "Can you call a hook inside an event handler?",
        a: "No. Hooks must run during render, at the top level. Call the hook at the top of the component and use the value or function it returns inside the handler.",
      },
      {
        q: "How do you run a hook only under a condition?",
        a: "Call the hook every time and put the condition inside it. For example, return early inside the effect body when a flag is false. Or split the conditional part into its own component and render that component conditionally.",
      },
    ],
  },
  {
    id: "usereducer",
    level: "Intermediate",
    q: "When would you pick useReducer over useState?",
    a: [
      "Pick useReducer when your state has several related fields or many ways to change it.",
      "A reducer is a pure function that takes the current state and an action and returns the new state. All your update logic sits in one place, which makes it easy to read and to unit test.",
      "If you have used Redux or the Mediator pattern in .NET, this feels familiar. You send an action and one function decides what happens.",
    ],
    code: `type Action = { type: "add" } | { type: "reset" };

function reducer(state: number, action: Action) {
  switch (action.type) {
    case "add": return state + 1;
    case "reset": return 0;
  }
}

const [count, dispatch] = useReducer(reducer, 0);`,
    followUps: [
      {
        q: "Why must a reducer be pure?",
        a: "React may call your reducer more than once, and Strict Mode does so on purpose in development. If the reducer changes outside data or calls an API, those side effects run twice. Return new state from inputs only, and do side work in event handlers or effects.",
      },
      {
        q: "How do you share a reducer's state across many components?",
        a: "Put the state and dispatch in Context near the top of the tree. Child components then read state or send actions without prop drilling. For large apps, a store like Redux Toolkit or Zustand does this with less boilerplate.",
      },
    ],
  },
  {
    id: "state-management-libraries",
    level: "Intermediate",
    q: "How do you choose a state management library?",
    a: [
      "First split your state into server data and client UI state, because they need different tools.",
      "Server data like lists from your API belongs in TanStack Query or a framework's server components. They handle caching, loading states, and refetching for you.",
      "For shared client state, Zustand is small and simple. Redux Toolkit fits large teams that want strict patterns and good dev tools. Plenty of apps need nothing more than useState and Context.",
    ],
    example: "Say your dashboard shows a customer list from the API and a sidebar open or closed flag. The customer list goes in TanStack Query with caching, and the sidebar flag is plain useState.",
    followUps: [
      {
        q: "What does TanStack Query give you over fetching in useEffect?",
        a: "It caches responses, removes duplicate requests, refetches stale data and handles retries. It also gives you loading and error flags for free. With useEffect you write all of that by hand and usually get race conditions wrong.",
      },
      {
        q: "When is Redux Toolkit worth it?",
        a: "Pick it for large apps where many teams share complex client state and want one strict pattern. Its dev tools let you replay every action, which helps debug. For small apps it adds more structure than you need.",
      },
    ],
  },
  {
    id: "reconciliation",
    level: "Advanced",
    q: "How does React reconciliation work?",
    a: [
      "Reconciliation is how React compares the new element tree with the previous one and applies only the differences to the real DOM.",
      "React uses two shortcuts to keep this fast. If an element's type changes, like a div becoming a span, React throws away that whole subtree. For lists, keys tell React which items match up.",
      "The engine behind this is called Fiber. It splits rendering into small units of work so React can pause, give the browser time to handle input, and resume later.",
    ],
    example: "Reconciliation is like proofreading a new draft against the old one with track changes. You only retype the words that changed, not the whole document.",
    followUps: [
      {
        q: "Why does changing a component's type reset its state?",
        a: "React assumes different types make different trees. So if you swap a div for a section, or render a different component at the same spot, React unmounts the old subtree and mounts a fresh one. All state inside is lost.",
      },
      {
        q: "What is the difference between the render phase and the commit phase?",
        a: "In the render phase React calls your components and works out what changed. It can pause or throw away this work. In the commit phase it applies the changes to the DOM in one go, and then runs effects.",
      },
    ],
  },
  {
    id: "suspense-and-lazy",
    level: "Advanced",
    q: "What is Suspense and how do you use it?",
    a: [
      "Suspense shows a fallback UI while something inside it is still loading, like code or data.",
      "Pair it with lazy to split your bundle so a heavy page downloads only when the user visits it. With React 19 and frameworks like Next.js, Suspense also waits for data and streams HTML as each part becomes ready.",
      "Place boundaries where a spinner makes sense to the user. One boundary per page section feels much better than one giant spinner for the whole app.",
    ],
    code: `const Reports = lazy(() => import("./Reports"));

function App() {
  return (
    <Suspense fallback={<p>Loading reports...</p>}>
      <Reports />
    </Suspense>
  );
}`,
    followUps: [
      {
        q: "How do you handle an error when a lazy component fails to load?",
        a: "Wrap the Suspense boundary in an error boundary. If the chunk download fails, the error boundary catches it and shows a retry message. Suspense alone only handles the loading state, not errors.",
      },
      {
        q: "What is the difference between useTransition and Suspense?",
        a: "Suspense shows a fallback while something loads. useTransition marks an update as non urgent, so React keeps showing the old screen instead of the fallback until the new one is ready. Together they stop a page from flashing a spinner on every tab switch.",
      },
    ],
  },
  {
    id: "server-components",
    level: "Advanced",
    q: "What are React Server Components?",
    a: [
      "Server Components run only on the server and send finished UI to the browser with zero JavaScript for that component.",
      "They can read the database or call internal APIs directly, and secrets never reach the client. Client Components, marked with the use client directive, handle state, effects, and clicks.",
      "A good mental model for a .NET developer is Razor Pages for the static parts and small interactive islands for the rest. Keep most components on the server and push the use client line as deep into the tree as you can.",
    ],
    code: `// Server Component, runs on the server
async function ProductPage({ id }: { id: string }) {
  const product = await db.products.find(id);
  return <AddToCart product={product} />;
}

// AddToCart.tsx
"use client";
export function AddToCart({ product }: { product: Product }) { /* ... */ }`,
    example: "A product page is mostly text and images that never change after load. That part can be a Server Component, and only the Add to Cart button needs to be a Client Component.",
    followUps: [
      {
        q: "Can a Server Component use useState or onClick?",
        a: "No. Server Components run once on the server and send no JavaScript for themselves, so they can't hold state or handle events. Move that part into a Client Component and render it from the server one.",
      },
      {
        q: "Can a Client Component import a Server Component?",
        a: "Not by import, because anything a Client Component imports becomes client code too. You can pass a Server Component to it as children or another prop instead. The server renders it, and the Client Component just places it.",
      },
    ],
  },
  {
    id: "react-19-actions",
    level: "Advanced",
    q: "What are Actions in React 19?",
    a: [
      "Actions are async functions you pass to a form or a transition, and React tracks their pending state, errors, and results for you.",
      "useActionState gives you the result and a pending flag. useFormStatus lets a child button know the form is submitting. useOptimistic shows the new value right away and rolls back if the request fails.",
      "With Server Functions marked use server, a form can call code on the server directly. It feels like posting to a controller action, minus the fetch code you used to write.",
    ],
    code: `function Signup() {
  const [error, submit, isPending] = useActionState(
    async (_prev: string | null, form: FormData) => {
      return await register(form.get("email") as string);
    },
    null
  );

  return (
    <form action={submit}>
      <input name="email" />
      <button disabled={isPending}>Sign up</button>
      {error && <p>{error}</p>}
    </form>
  );
}`,
    followUps: [
      {
        q: "Do you still need to validate input inside a Server Function?",
        a: "Yes. A Server Function is a public HTTP endpoint, so anyone can call it with any data. Check the user's session, check their permissions and validate the input, just like in an ASP.NET Core controller.",
      },
      {
        q: "How does useOptimistic work?",
        a: "You give it the current state and an update function. While the action runs, the UI shows the optimistic value, like a new comment already in the list. When the action ends, React swaps in the real state, so a failure rolls it back.",
      },
    ],
  },
  {
    id: "react-performance",
    level: "Advanced",
    q: "How do you find and fix performance problems in React?",
    a: [
      "Measure first with the React DevTools Profiler, then fix the slow part you actually find.",
      "Common fixes are keeping state close to where you use it, splitting large components, virtualizing long lists with a library like TanStack Virtual, and lazy loading heavy pages. useTransition marks slow updates as low priority so typing stays smooth.",
      "Turn on the React Compiler to handle most memoization automatically. Then check your bundle size, because shipping too much JavaScript hurts more than a few extra renders.",
    ],
    example: "Say typing in a search box feels slow. The profiler shows the whole page renders on each key, because the search text lives in the top level App. You move that state into the search component, and only it renders now.",
    followUps: [
      {
        q: "What does the React Compiler actually do?",
        a: "It runs at build time and adds memoization to your components and hooks for you. It skips work when inputs haven't changed, much like hand written memo, useMemo and useCallback. It only works if your code follows the rules of React, like pure components.",
      },
      {
        q: "What is useDeferredValue?",
        a: "useDeferredValue gives you a copy of a value that lags behind during busy moments. You use it to render a heavy list from the deferred value while the input stays responsive. It is useful when you don't control the code that sets the state.",
      },
    ],
  },
  {
    id: "testing-react",
    level: "Advanced",
    q: "How do you test React components?",
    a: [
      "Use React Testing Library with Vitest or Jest, and test what the user sees and does instead of internal details.",
      "Find elements by role or label, click them with user event, then assert on the screen. Your tests survive refactors because they don't care about state names or component structure.",
      "Mock network calls with Mock Service Worker so tests stay fast and stable. Add a few end to end tests with Playwright for the critical flows like login and checkout.",
    ],
    code: `test("increments the counter", async () => {
  render(<Counter />);
  await userEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("button")).toHaveTextContent("Clicked 1 times");
});`,
    followUps: [
      {
        q: "What is the difference between getBy, queryBy and findBy?",
        a: "getBy throws if the element is missing, so use it when you expect it. queryBy returns null, which you use to check that something is not there. findBy returns a promise and waits, which you use for things that appear after an async update.",
      },
      {
        q: "Should you use snapshot tests?",
        a: "Use them sparingly. Big snapshots break on every small markup change, and people approve the new snapshot without reading it. Explicit checks on text and roles tell you much more.",
      },
    ],
  },
];

export default questions;
