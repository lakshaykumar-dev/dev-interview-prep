import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-is-react",
    level: "Basic",
    q: "What is React and why do teams use it?",
    a: [
      "React is a JavaScript library for building user interfaces out of small, reusable components.",
      "You describe what the screen should look like for a given state, and React updates the browser for you. You stop writing code that pokes at the DOM by hand.",
      "Think of it like Razor views that update themselves when data changes. If you know C# classes and methods, a component feels like a method that returns markup.",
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
  },
  {
    id: "what-is-useeffect",
    level: "Intermediate",
    q: "What does useEffect do and when should you use it?",
    a: [
      "useEffect runs code after React paints the screen, so you can sync your component with something outside React.",
      "Good uses include subscribing to a socket, setting a timer, or talking to a browser API. The dependency array tells React to rerun the effect only when those values change.",
      "Interviewers love this follow up. You don't need an effect to compute values from props or state. Just calculate them during render. And for data fetching, prefer a framework loader, a server component, or a library like TanStack Query.",
    ],
    code: `useEffect(() => {
  document.title = "Cart (" + count + ")";
}, [count]);`,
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
  },
];

export default questions;
