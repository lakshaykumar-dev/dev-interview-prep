import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-is-angular",
    level: "Basic",
    q: "What is Angular and how is it different from React?",
    a: [
      "Angular is a full framework from Google for building single page apps with TypeScript.",
      "It ships with routing, forms, an HTTP client, dependency injection and testing tools out of the box. React is a UI library, so you pick those pieces yourself.",
      "As a .NET developer you'll feel at home. Angular uses classes, decorators, services and dependency injection (DI), much like ASP.NET Core.",
    ],
    example: "Angular is like buying a furnished flat, while React is like buying an empty one and choosing each piece of furniture. Both give you a home, but one makes more choices for you.",
    followUps: [
      {
        q: "When would you pick Angular over React for a new project?",
        a: "Pick Angular for large enterprise apps with big teams, where one standard way of doing routing, forms and HTTP saves arguments. Pick React when you want more freedom, a huge library ecosystem, or a framework like Next.js. Team skills often decide it in the end.",
      },
      {
        q: "How does Angular relate to AngularJS?",
        a: "AngularJS is the old 1.x framework written in plain JavaScript, and it reached end of life years ago. Angular is a full rewrite in TypeScript with components instead of controllers and scopes. They share a name but not much else.",
      },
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
    followUps: [
      {
        q: "How do you style a component, and do its styles leak out?",
        a: "You add styles or styleUrl to the @Component decorator. By default Angular uses emulated view encapsulation, so the styles apply only to that component's template. You can turn this off with ViewEncapsulation.None when you really want global styles.",
      },
      {
        q: "What is the difference between a smart and a dumb component?",
        a: "A smart (container) component talks to services and holds state. A dumb (presentational) component only takes inputs and emits outputs. Splitting them makes the dumb ones easy to reuse and test.",
      },
    ],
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
    followUps: [
      {
        q: "What is the difference between property binding and attribute binding?",
        a: "Property binding sets a DOM property, like the value of an input. Attribute binding, written with attr. in front, sets an HTML attribute, which you need for things like aria labels or colspan that have no matching property. Most of the time you want property binding.",
      },
      {
        q: "How does two way binding work under the hood?",
        a: "The [( )] syntax is shorthand for a property binding plus an event binding. Writing [(value)] means bind value in, and listen for a valueChange event out. That is why a model() input works with it, since it creates both for you.",
      },
    ],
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
    followUps: [
      {
        q: "How would you write a custom structural directive?",
        a: "You inject TemplateRef and ViewContainerRef, then create or clear the embedded view based on an input. You use it with the star prefix in the template. With the built in @if and @for blocks, you rarely need one today.",
      },
      {
        q: "What is HostListener and HostBinding, and is there a newer way?",
        a: "HostListener listens to events on the element the directive sits on, and HostBinding sets its properties or classes. The Angular team now recommends the host property inside the @Component or @Directive decorator instead. It keeps everything in one place.",
      },
    ],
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
    followUps: [
      {
        q: "What does the async pipe do and why is it useful?",
        a: "The async pipe subscribes to an Observable or a Promise and shows the latest value. It also unsubscribes when the component is destroyed, so you don't leak memory. With signals you need it less, but it is still common in RxJS heavy code.",
      },
      {
        q: "When would you mark a pipe as impure?",
        a: "Only when the output can change while the input reference stays the same, like a pipe that filters an array you mutate in place. An impure pipe runs on every change detection cycle, which can get slow. A better fix is usually a new array or a computed signal.",
      },
    ],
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
    example: "Think of a CartService as the shared shopping cart in a store. Every page that injects it sees the same items, just like every shop assistant can look at the same cart.",
    followUps: [
      {
        q: "How do you get a new service instance per component instead of one for the whole app?",
        a: "Add the service to the providers array of the component. Angular then creates a fresh instance for that component and its children. It works like a scoped service in ASP.NET Core, tied to that part of the tree.",
      },
      {
        q: "What is an InjectionToken and when do you need one?",
        a: "An InjectionToken lets you inject a value that is not a class, like a config object or an API base URL. You create the token, provide a value for it, and inject it like a service. It is similar to binding options in .NET.",
      },
    ],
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
    example: "Think of ngOnInit as unpacking after you move into a new flat, and ngOnDestroy as switching off the lights and cancelling the newspaper before you leave.",
    followUps: [
      {
        q: "Is there a modern way to clean up without ngOnDestroy?",
        a: "Yes. You can inject DestroyRef and register a callback with onDestroy. For RxJS, the takeUntilDestroyed operator unsubscribes for you when the component goes away. Both work in services and functions too, not only in components.",
      },
      {
        q: "How do signals change the way you use lifecycle hooks?",
        a: "With signal inputs, you often don't need ngOnChanges, because a computed or an effect reacts to the input for you. For work after rendering, Angular gives you afterNextRender and afterEveryRender. You still use ngOnInit for simple setup.",
      },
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
    followUps: [
      {
        q: "How do you migrate an NgModule app to standalone?",
        a: "Run the Angular CLI standalone migration schematic. It converts components, removes modules it no longer needs, and switches the app to bootstrapApplication. Do it in steps and run your tests after each one.",
      },
      {
        q: "Can standalone components and NgModules work together?",
        a: "Yes. A standalone component can import an NgModule, and an NgModule can import a standalone component. That lets you move an old app over one feature at a time.",
      },
    ],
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
    followUps: [
      {
        q: "What else does the @for block give you besides track?",
        a: "It has an @empty block that shows when the list is empty. It also exposes handy variables like $index, $first, $last, $even and $odd. You no longer need a separate @if to show an empty message.",
      },
      {
        q: "What happens if you track by the object itself in @for?",
        a: "Angular then matches items by reference. If you reload the list from the API, every object is new, so Angular destroys and rebuilds every row. Tracking by a stable id avoids that work.",
      },
    ],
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
    example: "A guard works like a security desk at an office. You can walk to the lift only if your badge checks out, otherwise the desk sends you to reception, which is the login page.",
    followUps: [
      {
        q: "What is the difference between canActivate and canMatch?",
        a: "canActivate runs after the router has matched the route and decides if you may enter. canMatch runs during matching, so if it returns false the router tries the next route. canMatch also stops a lazy route's code from downloading for users who can't use it.",
      },
      {
        q: "Are route guards enough to secure your app?",
        a: "No. Guards only improve the user experience in the browser, and anyone can bypass client code. Your ASP.NET Core API must still check the token and the user's permissions on every request.",
      },
      {
        q: "What is a route resolver?",
        a: "A resolver loads data before the router shows the component. The page then opens with its data ready instead of a spinner. The downside is the navigation feels stuck while it waits, so many teams load in the component instead.",
      },
    ],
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
    followUps: [
      {
        q: "How do you write a custom validator for a reactive form?",
        a: "A validator is a function that takes a control and returns null when the value is valid, or an error object when it is not. You add it to the control's validator list like the built in ones. For checks that call the server, like a unique email, you write an async validator.",
      },
      {
        q: "How do you validate across two fields, like password and confirm password?",
        a: "Put the validator on the FormGroup instead of a single control. The function reads both values from the group and returns an error when they differ. You then show the error near the confirm field.",
      },
    ],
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
    example: "A Promise is like ordering one pizza. You get it once and that's it. An Observable is like a news feed. You subscribe, new posts keep arriving, and you can unsubscribe whenever you like.",
    followUps: [
      {
        q: "What is the difference between a cold and a hot Observable?",
        a: "A cold Observable starts fresh work for each subscriber, so two subscriptions to an HttpClient call send two requests. A hot Observable shares one source, like mouse clicks or a Subject. You can make a cold one shared with operators like shareReplay.",
      },
      {
        q: "Do you need to unsubscribe from HttpClient calls?",
        a: "HttpClient completes after one response, so the subscription ends on its own. You still unsubscribe if the user can leave before the reply arrives, because unsubscribing cancels the request. takeUntilDestroyed or the async pipe handles that for you.",
      },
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
    followUps: [
      {
        q: "What is the difference between a Subject and a BehaviorSubject?",
        a: "A Subject sends values only to subscribers that are already listening. A BehaviorSubject holds a current value and gives it to every new subscriber right away. That makes BehaviorSubject a common choice for simple state, though signals now do that job better.",
      },
      {
        q: "How do you handle errors so one failed call doesn't kill the stream?",
        a: "Put catchError inside the inner Observable, right after the API call inside switchMap. Return a fallback value like an empty list there. If you put catchError on the outer stream, the error ends the whole stream and the search box stops working.",
      },
    ],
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
    followUps: [
      {
        q: "What is the difference between input() and the old @Input decorator?",
        a: "input() returns a read only signal, so you can use it in computed and effects and Angular knows exactly when it changes. @Input is a plain property that you watch with ngOnChanges. input.required() also makes the compiler check that a parent passes the value.",
      },
      {
        q: "How does a parent call a method on a child component?",
        a: "Use viewChild() to get a reference to the child, then call its method. Do this sparingly, because it ties the parent to the child's internals. Inputs and outputs keep the two loosely coupled.",
      },
    ],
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
    example: "An interceptor is like the post room in an office. Every letter passes through it, so that is where you stamp the company logo, which here is the auth token, instead of asking each person to do it.",
    followUps: [
      {
        q: "How would you refresh an expired token in an interceptor?",
        a: "Catch a 401 response, call the refresh endpoint, then retry the original request with the new token. Make sure many failing requests share one refresh call instead of starting several. If the refresh fails too, log the user out.",
      },
      {
        q: "In what order do interceptors run?",
        a: "Requests pass through interceptors in the order you list them in withInterceptors. Responses come back through them in reverse order. So put logging or auth first if it must see the request before anything else changes it.",
      },
    ],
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
    example: "Lazy loading is like a restaurant that cooks a dish only when you order it. The kitchen opens faster because it isn't preparing the whole menu up front.",
    followUps: [
      {
        q: "How can you check that lazy loading actually works?",
        a: "Run a production build and look at the output, which lists separate lazy chunk files. Then open the browser's network tab and visit the route. You should see the chunk download only at that moment.",
      },
      {
        q: "Can you write your own preloading strategy?",
        a: "Yes. You implement the PreloadingStrategy interface and decide per route, for example by reading a preload flag from the route's data. That lets you preload the pages users usually visit next and skip the rest.",
      },
    ],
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
    example: "A signal is like a cell in Excel. When you change one cell, every formula that uses it updates on its own, and cells that don't depend on it stay untouched.",
    followUps: [
      {
        q: "What is linkedSignal and when do you use it?",
        a: "linkedSignal is a writable signal that resets based on another signal. Say the user picks a country and you want the selected city to reset to the first city of that country, but the user can still change it. computed can't do that because it is read only.",
      },
      {
        q: "Why should you avoid setting signals inside an effect?",
        a: "It easily causes loops and makes the data flow hard to follow. If a value comes from other signals, use computed or linkedSignal instead. Keep effects for side work like logging, saving to localStorage or calling a third party library.",
      },
    ],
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
    example: "Default change detection is like a teacher checking every student's homework after any noise in the class. OnPush is like checking only the students who raised their hand.",
    followUps: [
      {
        q: "What is markForCheck and when do you call it?",
        a: "markForCheck tells Angular this OnPush component and its parents need checking on the next cycle. You call it when data changes in a way Angular can't see, like a callback from a third party library. With signals you rarely need it, because Angular tracks them for you.",
      },
      {
        q: "What is the ExpressionChangedAfterItHasBeenChecked error?",
        a: "In development Angular checks the view twice, and this error means a value changed between the two checks. It usually comes from changing parent data inside a child's ngAfterViewInit. Fix it by moving the change earlier or by using a signal or computed value.",
      },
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
    followUps: [
      {
        q: "What does toSignal do when the Observable hasn't emitted yet?",
        a: "The signal holds undefined until the first value arrives. You can pass an initialValue option to set something better, like an empty array. If the source emits right away, the requireSync option removes the undefined from the type.",
      },
      {
        q: "Will signals replace RxJS completely?",
        a: "No. RxJS still wins for event streams with timing, like debounce, retry and websockets. Most real apps will use both for a long time.",
      },
    ],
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
    example: "zone.js is like a guard who checks every room after any sound in the building. Zoneless is like each room ringing a bell when something really changes, so the guard goes only there.",
    followUps: [
      {
        q: "How do you turn on zoneless in an older app?",
        a: "Add provideZonelessChangeDetection to your app providers and remove zone.js from the polyfills in angular.json. Then test the app well, especially code that updates plain fields in timers or third party callbacks. Moving those fields to signals fixes most issues.",
      },
      {
        q: "Do third party libraries still work without zone.js?",
        a: "Most do, but a library that changes your component's data from its own callbacks won't trigger a refresh anymore. Write the result into a signal inside the callback, and Angular will update the view.",
      },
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
    followUps: [
      {
        q: "What does the prefetch option do in a @defer block?",
        a: "Prefetch downloads the code earlier than it renders. You can say prefetch on idle while the block shows on interaction. The click then feels instant because the code is already there.",
      },
      {
        q: "What can't you put inside a @defer block?",
        a: "The deferred components must be standalone, and nothing outside the block may reference them, or the compiler bundles them eagerly.",
      },
    ],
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
    example: "Say your orders page freezes when you type in the filter box. You profile it with Angular DevTools, find a formatPrice method called thousands of times in the table, and replace it with a pure pipe. The lag disappears.",
    followUps: [
      {
        q: "How do you shrink the bundle size?",
        a: "Run a production build with bundle budgets set in angular.json, and inspect the result with a tool like source map explorer. Remove heavy libraries you barely use, import only what you need, and lazy load big features. Check that unused Angular Material modules aren't pulled in.",
      },
      {
        q: "How would you render a list of 10,000 rows?",
        a: "Use virtual scrolling from the CDK, so only the rows on screen exist in the DOM. Track each row by id, and keep each row component light with OnPush. Better still, ask the API for pages of data so you never send 10,000 rows at once.",
      },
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
    example: "Server side rendering is like a shop window that is already dressed when the shop opens. Hydration is the staff arriving and making the window interactive without rebuilding it.",
    followUps: [
      {
        q: "How do you avoid calling the same API twice, once on the server and once in the browser?",
        a: "Angular's HttpClient transfer cache stores the server's responses in the page. When the browser hydrates, it reads from that cache instead of calling the API again. It is on by default with provideClientHydration.",
      },
      {
        q: "What is the difference between SSR and prerendering?",
        a: "SSR builds the HTML on each request, which suits pages with user specific or fresh data. Prerendering, also called static site generation, builds the HTML once at build time. Use prerendering for pages that rarely change, like marketing pages.",
      },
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
    followUps: [
      {
        q: "How do you test a component that calls an HTTP service?",
        a: "Either provide a fake version of the service, or use provideHttpClientTesting with HttpTestingController. With the controller, you expect a request to a URL, flush a fake response, and then check the DOM. Verify at the end that no unexpected requests were made.",
      },
      {
        q: "What is a component harness?",
        a: "A harness is a test helper class that wraps a component and gives you methods like click or getValue. Angular Material ships harnesses for its components. Your tests then talk to the harness, so they keep working when the inner DOM changes.",
      },
    ],
  },
];

export default questions;
