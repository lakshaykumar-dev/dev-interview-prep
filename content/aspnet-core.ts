import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-is-mvc",
    level: "Basic",
    q: "What is MVC?",
    a: [
      "MVC stands for Model View Controller. It is a pattern that splits a web app into three parts. The data, the screens, and the code that connects them.",
      "The controller receives the request. It asks your services to get or change data, and it fills a model, which is just an object holding that data. The view takes the model and renders HTML. Think of a restaurant. The waiter is the controller, the food from the kitchen is the model, and the plated dish is the view.",
      "In ASP.NET Core you turn it on with AddControllersWithViews and map routes with MapControllerRoute. Interviewers often ask why the split helps. You test controllers without a browser, and designers change views without touching business logic.",
    ],
    code: `builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}");

public class ProductsController(IProductService products) : Controller
{
    public async Task<IActionResult> Details(int id)
    {
        var model = await products.GetAsync(id);   // the model
        if (model is null) return NotFound();
        return View(model);                         // Views/Products/Details.cshtml
    }
}`,
    followUps: [
      { q: "Where should business logic live in an MVC app?", a: "Keep it in services that the controller calls, not in the controller or the view. The controller stays thin and only handles the request and response. This way you reuse the same logic from an API endpoint or a background job, and you test it without any web code." },
      { q: "What is a view model, and why not pass your database entity straight to the view?", a: "A view model is a class shaped for one screen, holding only the fields that screen shows. Passing an entity leaks fields you never meant to show and couples your views to your database design. With view models you change the table without breaking the page." },
    ],
  },
  {
    id: "razor-pages-vs-mvc",
    level: "Basic",
    q: "Razor Pages vs MVC. What is the difference and when do you pick each?",
    a: [
      "Razor Pages organizes your app by page, and MVC organizes it by controller. With Razor Pages the markup and the code for one screen sit side by side.",
      "Each Razor Page is a .cshtml file plus a PageModel class. The PageModel has handler methods like OnGet and OnPost. In MVC one controller serves many views, and the code and markup for one screen live in different folders.",
      "Pick Razor Pages for form heavy, page centric sites like admin tools. Pick MVC when many actions share logic or when the same controllers also serve API endpoints. Both use the same Razor syntax, tag helpers, model binding and filters, so you can mix them in one app.",
    ],
    code: `// Pages/Contact.cshtml.cs
public class ContactModel(IEmailSender email) : PageModel
{
    [BindProperty]
    public ContactForm Form { get; set; } = new();

    public void OnGet() { }

    public async Task<IActionResult> OnPostAsync()
    {
        if (!ModelState.IsValid) return Page();
        await email.SendAsync(Form);
        return RedirectToPage("Thanks");
    }
}`,
    example: "Picture a settings screen with a form. In Razor Pages you open one folder and see Settings.cshtml next to its code file. In MVC you jump between a SettingsController in one folder and its view in another.",
    followUps: [
      { q: "Can one app use both Razor Pages and MVC controllers?", a: "Yes. You register both with AddRazorPages and AddControllersWithViews, then call MapRazorPages and MapControllers. Many apps use Razor Pages for their screens and controllers for a JSON API in the same project." },
      { q: "What does BindProperty do on a PageModel?", a: "It tells model binding to fill that property from the request when a POST arrives. By default it binds only on POST, so a GET cannot overwrite it by accident. You set SupportsGet to true when you want it filled on GET too, like for a search box." },
    ],
  },
  {
    id: "program-cs-startup",
    level: "Basic",
    q: "What happens in Program.cs when an ASP.NET Core app starts?",
    a: [
      "Program.cs builds the app in two phases. First you register services on the builder. Then you build the app and set up the request pipeline.",
      "WebApplication.CreateBuilder loads configuration from appsettings files, environment variables and command line arguments. It also sets up logging and the Kestrel web server. You add your services to builder.Services. Calling Build locks the service container. After that you add middleware and map endpoints, and app.Run starts listening for requests.",
      "Interviewers like to ask where the Startup class went. Since .NET 6 the minimal hosting model folds Startup into Program.cs. You can still move registrations into extension methods like AddOrdering to keep the file short.",
    ],
    code: `var builder = WebApplication.CreateBuilder(args);

// Phase 1. Register services
builder.Services.AddControllers();
builder.Services.AddScoped<IOrderService, OrderService>();

var app = builder.Build();

// Phase 2. Build the pipeline and map endpoints
app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();`,
    followUps: [
      { q: "What happens if you try to register a service after builder.Build?", a: "It throws an InvalidOperationException, because the service collection is read only once the provider is built. All registrations must happen before Build. That is why the two phases exist." },
      { q: "How do you run code once at startup, like applying migrations or warming a cache?", a: "After Build, create a scope with app.Services.CreateScope, resolve what you need and run it before app.Run. For longer work that should not block startup, use a hosted service instead. Be careful running migrations from many app instances at once, and prefer running them in your deployment pipeline." },
    ],
  },
  {
    id: "routing",
    level: "Basic",
    q: "How does routing work in ASP.NET Core?",
    a: [
      "Routing matches the incoming URL and HTTP method to an endpoint. An endpoint is the code that handles the request.",
      "You define routes in two ways. Conventional routing uses one pattern for many controllers, like {controller}/{action}/{id?}. Attribute routing puts the template right on the action with [Route] or [HttpGet], or on a minimal API with MapGet. APIs almost always use attribute routing.",
      "Add route constraints, like the int constraint on an id, so a route only matches values of the right shape. Route groups with MapGroup let many minimal API endpoints share a prefix, filters and authorization. A common follow up asks how to build a URL for a named route. The answer is LinkGenerator.",
    ],
    code: `var orders = app.MapGroup("/api/orders").RequireAuthorization();

orders.MapGet("/", (IOrderService s) => s.GetAllAsync());
orders.MapGet("/{id:int}", async (int id, IOrderService s) =>
    await s.GetAsync(id) is { } order ? Results.Ok(order) : Results.NotFound())
    .WithName("GetOrder");

[ApiController]
[Route("api/customers")]
public class CustomersController : ControllerBase
{
    [HttpGet("{id:guid}")]
    public IActionResult Get(Guid id) => Ok();
}`,
    followUps: [
      { q: "What happens when two routes match the same URL?", a: "Routing picks the most specific one, so a literal segment beats a parameter, and a constrained parameter beats an unconstrained one. If two routes are equally specific, you get an AmbiguousMatchException at run time. You fix it with a constraint, a different template or the Order property." },
      { q: "Should you use route constraints for validation?", a: "No. Constraints only decide which endpoint matches, and a value that fails one returns a 404, not a 400 with a helpful message. Use them to tell routes apart, like int versus guid, and do real input validation in your model or handler." },
    ],
  },
  {
    id: "model-binding",
    level: "Basic",
    q: "What is model binding?",
    a: [
      "Model binding reads data from the HTTP request and turns it into the typed parameters of your action or endpoint.",
      "It reads from route values, the query string, headers, form fields and the JSON body. You pick the source with attributes like [FromRoute], [FromQuery], [FromHeader], [FromForm] and [FromBody]. With [ApiController] or minimal APIs, ASP.NET Core picks sensible defaults. Complex types come from the body, and simple types come from the route or query.",
      "Two things trip people up. You get only one body parameter per action, because the body is a stream you read once. And binding never throws on bad input. It records errors in ModelState, so you still need validation.",
    ],
    code: `app.MapGet("/api/products", ([AsParameters] ProductQuery query) => ...);

public record ProductQuery(
    [FromQuery] string? Search,
    [FromQuery] int Page = 1,
    [FromHeader(Name = "X-Tenant")] string? Tenant = null);

app.MapPost("/api/products/{id:int}/reviews",
    (int id, ReviewDto review, IReviewService reviews) => reviews.AddAsync(id, review));`,
    example: "Say a request hits /api/products/7/reviews with a JSON body. Model binding pulls 7 from the URL into the id parameter and turns the JSON into a ReviewDto object, so your handler never parses text by hand.",
    followUps: [
      { q: "What is overposting, and how do you prevent it?", a: "Overposting is when a client sends extra fields, like IsAdmin set to true, and binding copies them onto your entity. You prevent it by binding to a DTO that holds only the fields the client may change, then mapping that DTO to your entity yourself." },
      { q: "What does AsParameters do in a minimal API?", a: "It lets you group many parameters into one class or record. Binding fills each property from its own source, like the query or a header, as if you had listed them as separate parameters. It keeps long handler signatures readable." },
    ],
  },
  {
    id: "validation",
    level: "Basic",
    q: "How do you do validation in ASP.NET Core?",
    a: [
      "You put rules on your models with data annotation attributes like [Required], [StringLength] and [Range]. ASP.NET Core checks them during model binding.",
      "In controllers marked with [ApiController], a failed check automatically returns a 400 response with a validation problem details body. In MVC and Razor Pages you check ModelState.IsValid yourself and show the form again with errors. Since .NET 10, minimal APIs get the same automatic check when you call AddValidation.",
      "For rules that span several fields, implement IValidatableObject or use a library like FluentValidation. Always validate on the server even if the browser already did. Anyone can send a request with curl and skip your client side checks.",
    ],
    code: `builder.Services.AddValidation(); // .NET 10, minimal APIs

public record CreateUser(
    [Required, EmailAddress] string Email,
    [Required, StringLength(50, MinimumLength = 2)] string Name,
    [Range(18, 120)] int Age);

app.MapPost("/users", (CreateUser user) => Results.Created($"/users/{user.Email}", user));
// Invalid input never reaches the handler. The caller gets a 400 with field errors.`,
    followUps: [
      { q: "How would you validate that an end date comes after a start date?", a: "A single field attribute cannot see both values, so implement IValidatableObject on the model and compare them in Validate. Or write a FluentValidation rule for the model. Either way the error lands in the same validation response as the other field errors." },
      { q: "Where do business rule checks belong, like checking that an email is not already taken?", a: "Keep input shape checks in validation, and put rules that need the database in your service layer. Return a clear 409 Conflict or a problem details response when the rule fails. Mixing database calls into attributes makes them slow and hard to test." },
    ],
  },
  {
    id: "iapplicationbuilder-role",
    level: "Intermediate",
    q: "What is the role of IApplicationBuilder?",
    a: [
      "IApplicationBuilder is the object you use to build the request pipeline, one middleware at a time.",
      "Its main method is Use. Use adds a component that receives the next delegate, which is the step after it. Helpers build on Use. Run adds a final component that never calls next. Map branches the pipeline by path, and MapWhen branches by any condition. UseWhen runs extra middleware for some requests and then rejoins the main line. When the app starts, the builder chains everything into one RequestDelegate that Kestrel calls for every request.",
      "In modern apps, the WebApplication you get from builder.Build implements IApplicationBuilder, so app.UseX calls go straight to it. A good follow up is IStartupFilter. It lets a library add middleware to the start of the pipeline without touching Program.cs.",
    ],
    code: `app.UseWhen(ctx => ctx.Request.Path.StartsWithSegments("/api"),
    branch => branch.UseMiddleware<ApiKeyMiddleware>());

app.Map("/ping", branch =>
    branch.Run(ctx => ctx.Response.WriteAsync("pong")));`,
    example: "Think of a water pipe built from sections. Each Use call screws on one more section, Map adds a side branch for some water, and Run is the tap at the end.",
    followUps: [
      { q: "What is the difference between Map and UseWhen?", a: "Map sends matching requests down a branch that never returns to the main pipeline. UseWhen runs the branch and then continues with the rest of the main pipeline. Use Map for a separate mini app, and UseWhen to add a step for some requests." },
      { q: "What happens if a middleware forgets to call next?", a: "The pipeline stops there, and nothing after it runs. That is fine for a terminal step like a health check, but a bug anywhere else. The request then never reaches your endpoints, and the client gets whatever that middleware wrote, often an empty 200." },
    ],
  },
  {
    id: "areas",
    level: "Intermediate",
    q: "What are Areas in ASP.NET Core?",
    a: [
      "Areas split a large MVC or Razor Pages app into separate sections. Each section has its own controllers, views and pages.",
      "You create a folder like Areas/Admin with its own Controllers and Views folders. You mark each controller with [Area(\"Admin\")] and add a route pattern that includes the area as a route value. Think of departments in a store. Each has its own shelves, but everyone walks in through the same door.",
      "Use areas when two sections have controllers with the same name, like Admin/Orders and Shop/Orders. Set the area on your link tag helpers when you link across areas, or the link points to the wrong section. For very large apps, separate projects or Razor class libraries often scale better than areas.",
    ],
    code: `[Area("Admin")]
[Authorize(Roles = "Admin")]
public class OrdersController : Controller
{
    public IActionResult Index() => View(); // Areas/Admin/Views/Orders/Index.cshtml
}

app.MapControllerRoute("areas", "{area:exists}/{controller=Home}/{action=Index}/{id?}");
app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}");

// <a asp-area="Admin" asp-controller="Orders" asp-action="Index">Admin orders</a>`,
    followUps: [
      { q: "Why does the areas route come before the default route?", a: "Routes with more specific patterns should come first so they match before the general one. The area route only matches when an area exists, so putting it first lets area URLs resolve correctly. The default route then catches everything else." },
      { q: "How do you secure a whole area, like Admin?", a: "Put an Authorize attribute with a role or policy on every controller in the area, often through a shared base controller. You can also add an authorization convention for the area folder in Razor Pages. That way a new controller cannot slip in unprotected." },
    ],
  },
  {
    id: "session-management",
    level: "Intermediate",
    q: "How does session management work in ASP.NET Core?",
    a: [
      "Session stores small bits of per user data on the server. A cookie in the browser holds only a session id that links the user to that data.",
      "You register a cache with AddDistributedMemoryCache or Redis, call AddSession, and add UseSession to the pipeline. Then you read and write strings or bytes through HttpContext.Session. Values get serialized, so store small things like a wizard step, not whole object graphs.",
      "Interviewers usually push on scale. The memory cache lives on one server, so with several instances you need a distributed cache like Redis, or sticky sessions. Most modern apps avoid session and keep state in the database, a signed cookie or the client, because session ties every request to server memory.",
    ],
    code: `builder.Services.AddDistributedMemoryCache(); // use AddStackExchangeRedisCache in production
builder.Services.AddSession(o =>
{
    o.IdleTimeout = TimeSpan.FromMinutes(20);
    o.Cookie.HttpOnly = true;
    o.Cookie.IsEssential = true;
});

app.UseSession();

app.MapPost("/wizard/step", (HttpContext ctx, int step) =>
{
    ctx.Session.SetInt32("WizardStep", step);
    return Results.Ok(ctx.Session.GetInt32("WizardStep"));
});`,
    example: "Session works like a coat check. You hand over your coat and get a numbered ticket. The ticket is the cookie, and the coat stays in the back room on the server.",
    followUps: [
      { q: "What are sticky sessions, and why avoid them?", a: "Sticky sessions tell the load balancer to send a user to the same server every time, so in memory session keeps working. The problem is that a server restart or scale down loses those users' data, and load spreads unevenly. A shared store like Redis avoids both issues." },
      { q: "Is session a good place to keep a logged in user's identity?", a: "No. ASP.NET Core keeps identity in the authentication cookie or a token, separate from session. Session expires on its own timer and is not built for security decisions. Keep only convenience data there, never things like roles or permissions." },
    ],
  },
  {
    id: "filters",
    level: "Intermediate",
    q: "What are filters in ASP.NET Core and how are they different from middleware?",
    a: [
      "Filters run code before or after specific stages of an MVC action or a minimal API endpoint, and they know which action is running.",
      "MVC has five kinds, and they run in order. Authorization filters run first, then resource filters, then action filters around the action itself. Exception filters handle unhandled errors, and result filters wrap the response. Minimal APIs use endpoint filters, added with AddEndpointFilter. You apply filters globally, per controller or per action.",
      "Middleware sees every request but only knows the raw HttpContext. Filters see the action arguments, the model state and the result object. So put general HTTP concerns like compression in middleware, and put action aware logic, like auditing an argument, in a filter.",
    ],
    code: `public class AuditFilter(ILogger<AuditFilter> log) : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext ctx, ActionExecutionDelegate next)
    {
        log.LogInformation("Calling {Action} with {@Args}",
            ctx.ActionDescriptor.DisplayName, ctx.ActionArguments);
        await next();
    }
}

builder.Services.AddControllers(o => o.Filters.Add<AuditFilter>());

app.MapPost("/orders", (Order o) => Results.Ok(o))
   .AddEndpointFilter(async (ctx, next) =>
   {
       var order = ctx.GetArgument<Order>(0);
       return order.Total <= 0 ? Results.BadRequest("Empty order") : await next(ctx);
   });`,
    example: "Say you must log who changed which order. A filter sees the order id argument and the user, so it writes a clean audit line. Middleware sees only a URL and raw body bytes.",
    followUps: [
      { q: "How do you get services into a filter that needs dependency injection?", a: "Register it with a type, like Filters.Add of AuditFilter, or use the ServiceFilter or TypeFilter attributes. The framework then builds the filter through DI and fills its constructor. A plain attribute filter cannot take constructor services because you create it in the attribute." },
      { q: "Can an action filter stop the action from running?", a: "Yes. Set context.Result to a result, like a BadRequest, and do not call next. The action is skipped and that result goes back to the client. This is how filters short circuit invalid requests." },
    ],
  },
  {
    id: "blazor-benefits",
    level: "Intermediate",
    q: "What are the benefits of Blazor over traditional web stacks?",
    a: [
      "Blazor lets you build interactive web UI in C# and Razor instead of JavaScript. One team and one language cover both the front end and the back end.",
      "You share models, validation attributes and business logic between client and server with no copies. A Blazor Web App lets you choose a render mode per page or component. Static server rendering sends plain HTML. Interactive Server runs your C# on the server over a SignalR connection. Interactive WebAssembly runs it in the browser. Auto mode starts on the server and switches to WebAssembly once the download finishes.",
      "Be honest about the tradeoffs in an interview. WebAssembly has a bigger first download. Server mode needs a live connection and server memory for every user. The component ecosystem is smaller than React or Angular. Blazor shines for internal business apps built by .NET teams.",
    ],
    code: `@page "/counter"
@rendermode InteractiveServer

<button class="btn" @onclick="Increment">Clicked @count times</button>

@code {
    private int count;
    private void Increment() => count++;
}`,
    example: "Say your order form has a rule that quantity must be between 1 and 100. With Blazor you write that Range attribute once on a shared class, and both the browser form and the API use it.",
    followUps: [
      { q: "What happens to an Interactive Server page when the network drops?", a: "The SignalR circuit breaks, and Blazor shows a reconnect message while it tries to reconnect. If the server already dropped the circuit, the user loses in memory UI state and must reload. This is why Server mode suits stable networks like an office." },
      { q: "When would you pick WebAssembly over Server mode?", a: "Pick WebAssembly when you want offline support, less server load, or to keep working on flaky networks. Pick Server when you want a fast first load and code that stays on the server. Auto mode tries to give you both, at the cost of more moving parts." },
    ],
  },
  {
    id: "problem-details-error-handling",
    level: "Intermediate",
    q: "How do you handle errors in an API with Problem Details?",
    a: [
      "Problem Details is a standard JSON shape for HTTP errors, defined in RFC 9457. ASP.NET Core produces it for you once you call AddProblemDetails.",
      "Every error then has the same fields, like type, title, status, detail and instance, so clients parse one format. Pair it with UseExceptionHandler to turn unhandled exceptions into a clean 500 response. Add UseStatusCodePages to give empty 404 or 401 responses a body. Since .NET 8 you can write IExceptionHandler classes that map your own exceptions to the right status code.",
      "Never send stack traces to clients in production. A common follow up asks how to tie an error to your logs. You add the trace id to the response with CustomizeProblemDetails.",
    ],
    code: `builder.Services.AddProblemDetails(o =>
    o.CustomizeProblemDetails = ctx =>
        ctx.ProblemDetails.Extensions["traceId"] = ctx.HttpContext.TraceIdentifier);
builder.Services.AddExceptionHandler<NotFoundExceptionHandler>();

app.UseExceptionHandler();
app.UseStatusCodePages();

public class NotFoundExceptionHandler(IProblemDetailsService problems) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        if (ex is not NotFoundException) return false;
        ctx.Response.StatusCode = StatusCodes.Status404NotFound;
        return await problems.TryWriteAsync(new() { HttpContext = ctx, Exception = ex });
    }
}`,
    example: "Think of a standard form for reporting a car accident. Every insurer reads the same boxes in the same place. Problem Details does that for API errors, so your Angular or React client handles every error with one piece of code.",
    followUps: [
      { q: "What happens when you register several IExceptionHandler classes?", a: "They run in the order you registered them. The first one that returns true handles the exception, and the rest are skipped. If none returns true, the default exception handler writes a generic 500 problem response." },
      { q: "Should you throw exceptions for expected cases like a missing order?", a: "Many teams prefer returning a result, like NotFound, for expected cases, because exceptions are slower and hide control flow. Exception handlers are a safety net for the truly unexpected. If you do throw domain exceptions, map them in one place like an IExceptionHandler." },
    ],
  },
  {
    id: "signalr-use-cases",
    level: "Advanced",
    q: "What is SignalR and what are its use cases?",
    a: [
      "SignalR is the ASP.NET Core library for real time, two way communication. The server pushes messages to clients the moment something happens.",
      "You write a Hub class with methods that clients call. The server calls methods on clients through Clients.All, Clients.Group or Clients.User. SignalR picks the best transport, which is how the messages travel. It prefers WebSockets and falls back to Server Sent Events or long polling. Use it for chat, live dashboards, notifications, collaborative editing and progress updates for long jobs.",
      "The hard questions are about scale. Hubs are transient, meaning a new one is created for every call, so never keep state in hub fields. With more than one server you need a backplane like Redis or the Azure SignalR Service, so a message reaches clients on every instance. To send from a controller or a background job, inject IHubContext.",
    ],
    code: `public class ChatHub : Hub
{
    public Task JoinRoom(string room) =>
        Groups.AddToGroupAsync(Context.ConnectionId, room);

    public Task Send(string room, string message) =>
        Clients.Group(room).SendAsync("Received", Context.UserIdentifier, message);
}

builder.Services.AddSignalR();
app.MapHub<ChatHub>("/hubs/chat");

// From anywhere else
public class OrderNotifier(IHubContext<ChatHub> hub)
{
    public Task Shipped(string userId) =>
        hub.Clients.User(userId).SendAsync("OrderShipped");
}`,
    example: "Think of a food delivery app. Instead of the customer refreshing every few seconds to ask where the driver is, the server pushes each new location the moment it arrives.",
    followUps: [
      { q: "How does Clients.User know which connections belong to a user?", a: "SignalR reads the user id from the authenticated user, by default the name identifier claim. One user can have several connections, like two browser tabs, and Clients.User reaches all of them. You can change the rule with a custom IUserIdProvider." },
      { q: "How do you authenticate a SignalR connection that uses JWT?", a: "Browsers cannot set custom headers on a WebSocket request, so the client sends the token in the query string as access_token. On the server you read it in the JwtBearer OnMessageReceived event, only for your hub path. Keep tokens short lived because query strings can end up in logs." },
      { q: "What happens to messages sent while a client is disconnected?", a: "They are lost. SignalR does not store or replay messages. If clients must not miss updates, save them in a database and have the client fetch what it missed when it reconnects." },
    ],
  },
  {
    id: "web-api-versioning",
    level: "Advanced",
    q: "How do you version a Web API?",
    a: [
      "You give each breaking change a new version number and let clients ask for the version they want. Old clients keep working while new ones move ahead.",
      "The common choices are a URL segment like /api/v2/orders, a query string parameter, or a request header. URL versioning is the easiest to see and cache. Header versioning keeps URLs clean. The Asp.Versioning packages handle all of these for controllers and minimal APIs, and they report supported and deprecated versions in response headers.",
      "Only bump the version for breaking changes, like removing or renaming a field. Adding a new optional field is not breaking. Interviewers often ask how you retire an old version. You mark it deprecated, watch its traffic in your logs, and announce a removal date.",
    ],
    code: `builder.Services.AddApiVersioning(o =>
{
    o.DefaultApiVersion = new ApiVersion(1);
    o.AssumeDefaultVersionWhenUnspecified = true;
    o.ReportApiVersions = true;
    o.ApiVersionReader = ApiVersionReader.Combine(
        new UrlSegmentApiVersionReader(),
        new HeaderApiVersionReader("X-Api-Version"));
}).AddMvc();

[ApiController]
[ApiVersion(1, Deprecated = true)]
[ApiVersion(2)]
[Route("api/v{version:apiVersion}/orders")]
public class OrdersController : ControllerBase
{
    [HttpGet, MapToApiVersion(1)]
    public IActionResult GetV1() => Ok(new { total = 10 });

    [HttpGet, MapToApiVersion(2)]
    public IActionResult GetV2() => Ok(new { total = 10, currency = "USD" });
}`,
    followUps: [
      { q: "How do you avoid copying a whole controller for each version?", a: "Keep shared logic in services, and only split the actions that differ with MapToApiVersion. Map the response through version specific DTOs. Most of the code then stays in one place, and each version is a thin layer on top." },
      { q: "How does versioning show up in your OpenAPI docs?", a: "You produce one OpenAPI document per version, and the Asp.Versioning API explorer package groups endpoints by version for you. Clients then pick the document for the version they call. Deprecated versions get marked so readers see they are on the way out." },
    ],
  },
  {
    id: "caching",
    level: "Advanced",
    q: "How does caching work in ASP.NET Core? Compare in memory, distributed, output cache and HybridCache.",
    a: [
      "ASP.NET Core gives you four caching tools. Each one stores a different thing in a different place.",
      "IMemoryCache keeps objects in the memory of one server. It is the fastest, but every instance has its own copy and it empties on restart. IDistributedCache stores bytes in a shared store like Redis or SQL Server. All instances see the same data, but you pay for a network call and serialization. Output caching stores whole HTTP responses on the server and replays them, and you can remove them by tag when data changes.",
      "HybridCache, added in .NET 9, combines both levels. It checks local memory first, then the distributed cache, and only then runs your factory method. It also stops a cache stampede, where a hundred requests miss at once and all hit the database. It lets one caller fetch while the rest wait. For new code, reach for HybridCache for data and output cache for responses.",
    ],
    code: `builder.Services.AddStackExchangeRedisCache(o => o.Configuration = "localhost:6379");
builder.Services.AddHybridCache();
builder.Services.AddOutputCache();

app.UseOutputCache();

app.MapGet("/products/{id:int}", async (int id, HybridCache cache, IProductRepo repo, CancellationToken ct) =>
    await cache.GetOrCreateAsync($"product:{id}",
        async token => await repo.GetAsync(id, token),
        tags: ["products"], cancellationToken: ct));

app.MapGet("/catalog", (IProductRepo repo) => repo.GetAllAsync())
   .CacheOutput(p => p.Expire(TimeSpan.FromMinutes(5)).Tag("catalog"));

// When data changes
await outputStore.EvictByTagAsync("catalog", ct);
await hybridCache.RemoveByTagAsync("products", ct);`,
    example: "Think of a kitchen. Memory cache is the spice rack by the stove, distributed cache is the shared pantry down the hall, and the database is the grocery store across town. HybridCache checks the rack, then the pantry, and only then drives to the store.",
    followUps: [
      { q: "How do you keep cached data from going stale?", a: "Set an expiration that matches how fresh the data must be, and remove entries when the data changes, by key or by tag. For data that changes often, keep the expiry short. There is no perfect answer, so say what staleness the business accepts." },
      { q: "What should you never cache?", a: "Never cache responses that hold user specific or sensitive data under a shared key, or one user sees another's data. Output caching skips authenticated requests by default for this reason. Also avoid caching huge objects in memory, because they push other entries out and raise GC pressure." },
      { q: "What is the difference between output caching and response caching?", a: "Response caching sets HTTP cache headers so browsers and proxies keep the response, and the client controls it. Output caching stores the response on your server, and you control it and can evict it by tag. For APIs you usually want output caching." },
    ],
  },
  {
    id: "background-services",
    level: "Advanced",
    q: "How do you run background work in ASP.NET Core?",
    a: [
      "You inherit from BackgroundService, put your loop in ExecuteAsync, and register it with AddHostedService. It then starts and stops with the app.",
      "Hosted services are singletons, so you cannot inject a scoped service like a DbContext directly. Inject IServiceScopeFactory and create a new scope for each unit of work. Use PeriodicTimer for scheduled loops, and always honor the stopping token so shutdown stays clean.",
      "By default, an unhandled exception in ExecuteAsync stops the whole host, so catch and log errors inside the loop. For work queued from requests, use a Channel as an in process queue. For jobs that must survive a restart or run on a schedule across many servers, use a durable tool like Hangfire, Quartz.NET or a message queue.",
    ],
    code: `public class CleanupWorker(IServiceScopeFactory scopes, ILogger<CleanupWorker> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(10));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                using var scope = scopes.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                await db.Sessions.Where(s => s.ExpiresAt < DateTime.UtcNow)
                                 .ExecuteDeleteAsync(stoppingToken);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                log.LogError(ex, "Cleanup failed");
            }
        }
    }
}

builder.Services.AddHostedService<CleanupWorker>();`,
    followUps: [
      { q: "What happens to a running background job when you deploy a new version?", a: "The host signals the stopping token and waits for the shutdown timeout, then stops anyway. Any work in memory is lost. That is why jobs that must finish belong in a durable queue that another instance picks up after the restart." },
      { q: "Your app runs on three servers. How do you make sure a nightly job runs only once?", a: "A plain BackgroundService runs on every instance, so it would run three times. Use a scheduler with a shared store, like Hangfire or Quartz.NET with a database, which takes a lock so only one instance runs the job. Or move the job out of the web app into a single scheduled worker, like an Azure Function with a timer trigger." },
    ],
  },
];

export default questions;
