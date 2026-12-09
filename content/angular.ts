import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-is-angular",
    level: "Basic",
    q: "What is Angular and how is it different from React?",
    a: [
      "Angular is a full framework from Google for building single page apps with TypeScript.",
      "It ships with routing, forms, an HTTP client, dependency injection and testing tools out of the box. React is a UI library, so you pick those pieces yourself.",
      "As a .NET developer you'll feel at home. Angular uses classes, decorators, services and DI, much like ASP.NET Core.",
    ],
  },
  {
    id: "what-is-a-component",
    level: "Basic",
    q: "What is a component in Angular?",
    a: [
      "A component is a TypeScript class plus an HTML template that controls one piece of the screen.",
      "The @Component decorator tells Angular the selector, the template and the styles. You build your app as a tree of these small pieces, like a header, a product card and a cart.",
      "Keep components focused on display. Move data access and business logic into services.",
    ],
    code: `@Component({
  selector: "app-hello",
  template: \`<h1>Hello {{ name() }}</h1>\`,
})
export class HelloComponent {
  name = signal("Sam");
}`,
  },
  {
    id: "data-binding-types",
    level: "Basic",
    q: "What are the types of data binding in Angular?",
    a: [
      "Angular has four kinds. Interpolation, property binding, event binding and two way binding.",
      "Interpolation with {{ }} shows a value as text. Property binding with [ ] pushes a value into an element. Event binding with ( ) listens for things like clicks. Two way binding with [( )] does both at once, so the field and your class stay in sync.",
      "A common follow up asks for the banana in a box. That's the [( )] syntax used with ngModel or a model input.",
    ],
    code: `<p>{{ user.name }}</p>
<img [src]="user.photoUrl" />
<button (click)="save()">Save</button>
<input [(ngModel)]="user.name" />`,
  },
  {
    id: "what-are-directives",
    level: "Basic",
    q: "What are directives?",
    a: [
      "Directives are classes that add behavior to elements in your template.",
      "Components are directives with a template. Attribute directives change how an element looks or acts, like ngClass. Structural directives add or remove elements, like the old ngIf and ngFor.",
      "You write a custom attribute directive when the same DOM behavior repeats across many components. A highlight on hover is the classic example.",
    ],
    code: `@Directive({ selector: "[appHighlight]" })
export class HighlightDirective {
  private el = inject(ElementRef);
  @HostListener("mouseenter") on() {
    this.el.nativeElement.style.background = "yellow";
  }
}`,
  },
  {
    id: "what-are-pipes",
    level: "Basic",
    q: "What are pipes?",
    a: [
      "A pipe transforms a value for display inside a template.",
      "Angular gives you date, currency, uppercase, json and async pipes out of the box. You chain them with the | symbol, like {{ price | currency }}.",
      "Pipes are pure by default. Angular reruns them only when the input reference changes, which keeps them fast. Avoid impure pipes unless you really need them.",
    ],
    code: `@Pipe({ name: "initials" })
export class InitialsPipe implements PipeTransform {
  transform(name: string): string {
    return name.split(" ").map(p => p[0]).join("");
  }
}`,
  },
  {
    id: "services-and-dependency-injection",
    level: "Basic",
    q: "What is a service and how does dependency injection work in Angular?",
    a: [
      "A service is a class that holds shared logic or data, and Angular hands it to whoever asks for it.",
      "You mark the class with @Injectable and set providedIn to root. That gives you one shared instance for the whole app, just like a singleton in ASP.NET Core.",
      "Today you usually ask for a service with the inject() function instead of the constructor. Both work. inject() is shorter and works in functions like guards.",
    ],
    code: `@Injectable({ providedIn: "root" })
export class CartService {
  items = signal<string[]>([]);
}

export class CartComponent {
  cart = inject(CartService);
}`,
  },
  {
    id: "lifecycle-hooks",
    level: "Basic",
    q: "What are lifecycle hooks? Which ones do you use most?",
    a: [
      "Lifecycle hooks are methods Angular calls at key moments in a component's life.",
      "You use ngOnInit to load data once inputs are ready. You use ngOnDestroy to clean up timers and subscriptions. ngOnChanges runs when an input changes, and ngAfterViewInit runs once the child views exist.",
      "Interviewers often ask why you don't load data in the constructor. The constructor runs before inputs are set, so keep it for injection only.",
    ],
  },
  {
    id: "standalone-components",
    level: "Basic",
    q: "What are standalone components?",
    a: [
      "A standalone component lists its own imports and doesn't need an NgModule.",
      "Standalone is the default in current Angular. You import the pipes, directives and child components you use straight into the component. That makes each file easier to read and easier to lazy load.",
      "You start the app with bootstrapApplication and pass providers there. Old apps still use NgModules, so know both if you join an older codebase.",
    ],
    code: `@Component({
  selector: "app-list",
  imports: [DatePipe, RouterLink],
  template: \`<a routerLink="/home">Home</a>\`,
})
export class ListComponent {}`,
  },
  {
    id: "built-in-control-flow",
    level: "Basic",
    q: "What is the new control flow syntax like @if and @for?",
    a: [
      "It's built in template syntax that replaces ngIf, ngFor and ngSwitch.",
      "You write @if, @else, @for and @switch blocks right in the HTML. No imports needed. It reads more like C# and it runs faster.",
      "The @for block requires a track expression. Track by a unique id so Angular reuses DOM nodes instead of rebuilding the list.",
    ],
    code: `@if (users().length) {
  @for (u of users(); track u.id) {
    <li>{{ u.name }}</li>
  }
} @else {
  <p>No users yet</p>
}`,
  },
  {
    id: "routing-and-guards",
    level: "Intermediate",
    q: "How does routing work and what are route guards?",
    a: [
      "The router maps URLs to components and shows them inside the router outlet.",
      "You define an array of routes with a path and a component, then pass it to provideRouter. Route parameters like id come in through ActivatedRoute or as component inputs.",
      "Guards decide if a user can open or leave a route. Today you write them as plain functions with canActivate or canMatch. Think of them as the [Authorize] attribute on a controller.",
    ],
    code: `export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isLoggedIn() || inject(Router).parseUrl("/login");
};

export const routes: Routes = [
  { path: "admin", component: AdminPage, canActivate: [authGuard] },
];`,
  },
  {
    id: "template-vs-reactive-forms",
    level: "Intermediate",
    q: "What is the difference between template driven and reactive forms?",
    a: [
      "Template driven forms live in the HTML. Reactive forms live in your TypeScript class.",
      "Template driven forms use ngModel and suit small, simple forms. Reactive forms use FormGroup and FormControl, give you typed values, and make validation and testing easier.",
      "Pick reactive forms for anything real. Angular 21 also adds signal forms as an experimental option, so mention them if the interviewer asks what's new.",
    ],
    code: `form = new FormGroup({
  email: new FormControl("", [Validators.required, Validators.email]),
  age: new FormControl(18),
});

save() {
  if (this.form.valid) console.log(this.form.value);
}`,
  },
  {
    id: "observables-vs-promises",
    level: "Intermediate",
    q: "What is the difference between an Observable and a Promise?",
    a: [
      "A Promise gives you one value once. An Observable gives you a stream of values over time.",
      "Observables are lazy, so nothing happens until you subscribe. You can cancel them by unsubscribing, and you can shape them with operators. A Promise starts right away and you can't cancel it.",
      "Angular's HttpClient returns Observables. Think of an Observable like IAsyncEnumerable in C# and a Promise like a single Task.",
    ],
  },
  {
    id: "common-rxjs-operators",
    level: "Intermediate",
    q: "Explain switchMap, mergeMap, concatMap and exhaustMap.",
    a: [
      "All four map each value to a new Observable. They differ in what they do when a new value arrives before the last one finishes.",
      "switchMap cancels the old one, perfect for search boxes. mergeMap runs them all in parallel. concatMap queues them in order. exhaustMap ignores new values until the current one ends, great for a save button someone clicks twice.",
      "Pair search with debounceTime and distinctUntilChanged so you don't hit the API on every key press.",
    ],
    code: `results$ = this.search.valueChanges.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap(term => this.api.find(term))
);`,
  },
  {
    id: "component-communication",
    level: "Intermediate",
    q: "How do components talk to each other?",
    a: [
      "Parents send data down with inputs, and children send events up with outputs.",
      "Modern Angular uses the input(), output() and model() functions. input() gives you a read only signal, output() emits events, and model() gives you two way binding.",
      "For components that aren't parent and child, share a service with a signal or a Subject. That avoids passing data through five layers.",
    ],
    code: `export class RatingComponent {
  max = input(5);
  value = model(0);
  rated = output<number>();

  pick(n: number) {
    this.value.set(n);
    this.rated.emit(n);
  }
}`,
  },
  {
    id: "http-interceptors",
    level: "Intermediate",
    q: "What is an HTTP interceptor?",
    a: [
      "An interceptor sits between your app and the server and touches every HTTP request and response.",
      "You use it to add auth tokens, log calls, show a loading spinner or handle errors in one place. It works like middleware in ASP.NET Core.",
      "Write it as a function and register it with provideHttpClient(withInterceptors([...])). Requests are immutable, so you clone them to change headers.",
    ],
    code: `export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  const authReq = req.clone({
    setHeaders: { Authorization: \`Bearer \${token}\` },
  });
  return next(authReq);
};`,
  },
  {
    id: "lazy-loading-routes",
    level: "Intermediate",
    q: "What is lazy loading and how do you set it up?",
    a: [
      "Lazy loading means the browser downloads a feature's code only when the user visits it.",
      "Your first page loads faster because the bundle is smaller. You use loadComponent for one component or loadChildren for a group of routes.",
      "Add a preloading strategy like PreloadAllModules if you want the rest to download quietly after the first page shows.",
    ],
    code: `export const routes: Routes = [
  {
    path: "reports",
    loadComponent: () =>
      import("./reports/reports.component").then(m => m.ReportsComponent),
  },
];`,
  },
  {
    id: "what-are-signals",
    level: "Intermediate",
    q: "What are signals in Angular?",
    a: [
      "A signal is a value that tells Angular when it changes.",
      "You create one with signal(), read it by calling it, and update it with set or update. computed() builds a value from other signals and recalculates only when they change. effect() runs side work like logging when signals change.",
      "Signals let Angular update only the parts of the page that depend on the changed value. That's faster than checking the whole tree.",
    ],
    code: `count = signal(0);
double = computed(() => this.count() * 2);

add() {
  this.count.update(c => c + 1);
}`,
  },
  {
    id: "change-detection-onpush",
    level: "Intermediate",
    q: "How does change detection work and what does OnPush do?",
    a: [
      "Change detection is how Angular checks your data and updates the DOM to match.",
      "By default Angular checks every component after any event, timer or HTTP call. With ChangeDetectionStrategy.OnPush it checks a component only when an input reference changes, an event fires inside it, or a signal it reads changes.",
      "OnPush pushes you toward immutable data. If you mutate an array in place, the view won't update. Create a new array instead.",
    ],
  },
  {
    id: "signals-vs-rxjs",
    level: "Advanced",
    q: "When do you use signals and when do you use RxJS?",
    a: [
      "Use signals for state. Use RxJS for events and async streams over time.",
      "A selected user or a cart total is state, so a signal fits. Debounced search, websockets and retry logic are streams, so RxJS fits better.",
      "You bridge them with toSignal and toObservable. For loading data, resource() and httpResource() give you value, loading and error signals in one go.",
    ],
    code: `userId = input.required<number>();

user = httpResource<User>(() => \`/api/users/\${this.userId()}\`);

// in the template
// @if (user.isLoading()) { Loading } @else { {{ user.value()?.name }} }`,
  },
  {
    id: "zoneless-change-detection",
    level: "Advanced",
    q: "What is zoneless Angular?",
    a: [
      "Zoneless Angular runs change detection without zone.js, and it's the default for new apps in Angular 21.",
      "zone.js patched every browser API to guess when data might have changed. That added bundle size and extra checks. Without it, Angular updates the view when a signal changes, an event fires in the template, or you call markForCheck.",
      "To move an old app, use OnPush and signals first. Code that changes plain fields inside a setTimeout won't refresh the view anymore.",
    ],
  },
  {
    id: "defer-blocks",
    level: "Advanced",
    q: "What are @defer blocks?",
    a: [
      "A @defer block lazy loads part of a template and its code until a trigger fires.",
      "Triggers include on viewport, on idle, on interaction and on timer. You add @placeholder, @loading and @error blocks to show something meanwhile.",
      "Use it for heavy widgets below the fold, like charts or comment sections. Your first load gets lighter with no routing changes.",
    ],
    code: `@defer (on viewport) {
  <app-sales-chart />
} @placeholder {
  <p>Chart loads when you scroll here</p>
}`,
  },
  {
    id: "angular-performance",
    level: "Advanced",
    q: "How do you make a slow Angular app faster?",
    a: [
      "Cut the work Angular does on each change and cut the code the browser downloads.",
      "Use OnPush or go zoneless, use signals, and always track by id in @for. Avoid calling methods in templates because they run on every check. Use computed or pure pipes instead.",
      "On the loading side, lazy load routes, use @defer, and use NgOptimizedImage for images. Long lists need virtual scrolling from the CDK.",
      "Measure before you fix. Angular DevTools shows which components run change detection and how long they take.",
    ],
  },
  {
    id: "ssr-and-hydration",
    level: "Advanced",
    q: "What is server side rendering and hydration in Angular?",
    a: [
      "Server side rendering builds the HTML on the server so users and search engines see content right away.",
      "Hydration then lets Angular in the browser reuse that HTML instead of throwing it away and drawing it again. Incremental hydration goes further and wakes up parts of the page only when needed, using @defer triggers.",
      "Watch out for code that touches window or localStorage. It doesn't exist on the server, so guard it with afterNextRender or a platform check.",
    ],
  },
  {
    id: "testing-angular",
    level: "Advanced",
    q: "How do you test Angular components and services?",
    a: [
      "You use TestBed to build a small test module and Vitest as the test runner, which is the default since Angular 21.",
      "For services, inject them from TestBed and mock their dependencies. For HTTP, use provideHttpClientTesting to fake server replies. For components, create a fixture, set inputs, and check the rendered DOM.",
      "Test what the user sees, not private details. For full user flows, add end to end tests with Playwright.",
    ],
    code: `it("shows the name", async () => {
  const fixture = TestBed.createComponent(HelloComponent);
  fixture.componentInstance.name.set("Ana");
  await fixture.whenStable();
  expect(fixture.nativeElement.textContent).toContain("Ana");
});`,
  },
];

export default questions;
