import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-is-mvc",
    level: "Basic",
    q: "What is MVC?",
    a: [
      "MVC stands for Model View Controller, a pattern that splits a web app into data, screens and the code that connects them.",
      "The controller receives the request, talks to your services to get or change data, and fills a model. The view takes that model and renders HTML. Think of a restaurant. The waiter is the controller, the kitchen output is the model, and the plated dish is the view.",
      "In ASP.NET Core you add it with AddControllersWithViews and map routes with MapControllerRoute. A common follow up asks why it helps. You can test controllers without a browser, and designers can change views without touching business logic.",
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
  },
  {
    id: "razor-pages-vs-mvc",
    level: "Basic",
    q: "Razor Pages vs MVC. What is the difference and when do you pick each?",
    a: [
      "Razor Pages organizes your app by page, while MVC organizes it by controller, so Razor Pages keeps the markup and the code for one screen side by side.",
      "Each page is a .cshtml file plus a PageModel class with handlers like OnGet and OnPost. In MVC one controller serves many views, and the code and markup for a single screen live in different folders.",
      "Pick Razor Pages for form heavy, page centric sites like admin tools. Pick MVC when you share a lot of logic across actions or you also serve API endpoints from the same controllers. Both use the same Razor syntax, tag helpers, model binding and filters, so you can mix them in one app.",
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
  },
  {
    id: "program-cs-startup",
    level: "Basic",
    q: "What happens in Program.cs when an ASP.NET Core app starts?",
    a: [
      "Program.cs builds the app in two phases. First you register services on the builder, then you build the app and describe the request pipeline.",
      "WebApplication.CreateBuilder loads configuration from appsettings files, environment variables and command line arguments, sets up logging, and configures the Kestrel web server. You add your services to builder.Services. Calling Build locks the service container, and after that you add middleware and map endpoints. app.Run starts listening for requests.",
      "Interviewers like to ask where the Startup class went. Since .NET 6 the minimal hosting model folds Startup into Program.cs. You can still split registration into extension methods like AddOrdering to keep the file short.",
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
  },
  {
    id: "routing",
    level: "Basic",
    q: "How does routing work in ASP.NET Core?",
    a: [
      "Routing matches the incoming URL and HTTP method to an endpoint, which is the code that handles the request.",
      "You define routes in two ways. Conventional routing uses one pattern for many controllers, like {controller}/{action}/{id?}. Attribute routing puts the template right on the action or minimal API with [Route], [HttpGet] or MapGet. APIs almost always use attribute routing.",
      "Add route constraints, like the int constraint on an id, so a route only matches the right shape of value. Route groups with MapGroup let you share a prefix, filters and authorization across many minimal API endpoints. A common follow up asks how to build a URL for a named route, and the answer is LinkGenerator.",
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
  },
  {
    id: "model-binding",
    level: "Basic",
    q: "What is model binding?",
    a: [
      "Model binding takes data from the HTTP request and turns it into the typed parameters of your action or endpoint.",
      "It reads from route values, the query string, headers, form fields and the JSON body. You control the source with attributes like [FromRoute], [FromQuery], [FromHeader], [FromForm] and [FromBody]. With [ApiController] or minimal APIs, ASP.NET Core infers sensible defaults, so complex types come from the body and simple types come from the route or query.",
      "Two things trip people up. You get only one body parameter per action, because the body is a stream you read once. And binding never throws on bad input. It records errors in ModelState, so you still need validation.",
    ],
    code: `app.MapGet("/api/products", ([AsParameters] ProductQuery query) => ...);

public record ProductQuery(
    [FromQuery] string? Search,
    [FromQuery] int Page = 1,
    [FromHeader(Name = "X-Tenant")] string? Tenant = null);

app.MapPost("/api/products/{id:int}/reviews",
    (int id, ReviewDto review, IReviewService reviews) => reviews.AddAsync(id, review));`,
  },
  {
    id: "validation",
    level: "Basic",
    q: "How do you do validation in ASP.NET Core?",
    a: [
      "You put rules on your models with data annotation attributes like [Required], [StringLength] and [Range], and ASP.NET Core checks them during model binding.",
      "In controllers marked with [ApiController], a failed check returns a 400 response with a validation problem details body automatically. In MVC and Razor Pages you check ModelState.IsValid yourself and return the form with errors. Since .NET 10, minimal APIs get the same behavior when you call AddValidation.",
      "For rules across several fields, implement IValidatableObject or use a library like FluentValidation. Always validate on the server even if the browser already did, because anyone can send a request with curl and skip your client side checks.",
    ],
    code: `builder.Services.AddValidation(); // .NET 10, minimal APIs

public record CreateUser(
    [Required, EmailAddress] string Email,
    [Required, StringLength(50, MinimumLength = 2)] string Name,
    [Range(18, 120)] int Age);

app.MapPost("/users", (CreateUser user) => Results.Created($"/users/{user.Email}", user));
// Invalid input never reaches the handler. The caller gets a 400 with field errors.`,
  },
  {
    id: "iapplicationbuilder-role",
    level: "Intermediate",
    q: "What is the role of IApplicationBuilder?",
    a: [
      "IApplicationBuilder is the object you use to assemble the request pipeline, one middleware at a time.",
      "Its main method is Use, which adds a component that receives the next delegate. Helpers build on that. Run adds a terminal component that never calls next, Map branches the pipeline by path, MapWhen branches by any condition, and UseWhen runs extra middleware for some requests then rejoins the main line. When the app starts, the builder chains everything into a single RequestDelegate that Kestrel calls for every request.",
      "In modern apps the WebApplication you get from builder.Build implements IApplicationBuilder, so app.UseX calls go straight to it. A good follow up is IStartupFilter, which lets a library add middleware to the start of the pipeline without touching Program.cs.",
    ],
    code: `app.UseWhen(ctx => ctx.Request.Path.StartsWithSegments("/api"),
    branch => branch.UseMiddleware<ApiKeyMiddleware>());

app.Map("/ping", branch =>
    branch.Run(ctx => ctx.Response.WriteAsync("pong")));`,
  },
  {
    id: "areas",
    level: "Intermediate",
    q: "What are Areas in ASP.NET Core?",
    a: [
      "Areas split a large MVC or Razor Pages app into separate sections, each with its own controllers, views and pages.",
      "You create a folder like Areas/Admin with its own Controllers and Views folders, mark each controller with [Area(\"Admin\")], and add a route pattern that includes the area as a route value. Think of departments in a store. Each has its own shelves, but you walk in through the same door.",
      "Use areas when two sections have controllers with the same name, like Admin/Orders and Shop/Orders. Remember to set the area on your link tag helpers when you link across areas, or the link points to the wrong section. For very large apps, separate projects or Razor class libraries often scale better than areas.",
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
  },
  {
    id: "session-management",
    level: "Intermediate",
    q: "How does session management work in ASP.NET Core?",
    a: [
      "Session stores small bits of per user data on the server and links them to the browser with a cookie that holds only a session id.",
      "You register a cache with AddDistributedMemoryCache or Redis, call AddSession, and add UseSession to the pipeline. Then you read and write strings or bytes through HttpContext.Session. Values are serialized, so store small things like a wizard step, not whole object graphs.",
      "Interviewers usually push on scale. The memory cache lives on one server, so with several instances you need a distributed cache like Redis or sticky sessions. For most modern apps you avoid session and keep state in the database, a signed cookie, or the client, because session ties every request to server memory.",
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
  },
  {
    id: "filters",
    level: "Intermediate",
    q: "What are filters in ASP.NET Core and how are they different from middleware?",
    a: [
      "Filters run code before or after specific stages of an MVC action or minimal API endpoint, and they know which action is running.",
      "MVC has five kinds that run in order. Authorization filters run first, then resource filters, action filters around the action, exception filters for unhandled errors, and result filters around the response. Minimal APIs use endpoint filters through AddEndpointFilter. You apply filters globally, per controller or per action.",
      "Middleware sees every request but only knows the raw HttpContext. Filters see the action arguments, model state and the result object. So put cross cutting HTTP concerns like compression in middleware, and put action aware logic like auditing an argument in a filter.",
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
  },
  {
    id: "blazor-benefits",
    level: "Intermediate",
    q: "What are the benefits of Blazor over traditional web stacks?",
    a: [
      "Blazor lets you build interactive web UI in C# and Razor instead of JavaScript, so one team and one language cover the front end and the back end.",
      "You share models, validation attributes and business logic between client and server with no duplication. A Blazor Web App lets you choose a render mode per page or component. Static server rendering sends plain HTML, Interactive Server runs your C# on the server over a SignalR connection, and Interactive WebAssembly runs it in the browser. Auto mode starts on the server and switches to WebAssembly once it downloads.",
      "Be honest about the tradeoffs in an interview. WebAssembly has a bigger first download, Server mode needs a live connection and server memory per user, and the component ecosystem is smaller than React or Angular. Blazor shines for internal business apps built by .NET teams.",
    ],
    code: `@page "/counter"
@rendermode InteractiveServer

<button class="btn" @onclick="Increment">Clicked @count times</button>

@code {
    private int count;
    private void Increment() => count++;
}`,
  },
  {
    id: "problem-details-error-handling",
    level: "Intermediate",
    q: "How do you handle errors in an API with Problem Details?",
    a: [
      "Problem Details is a standard JSON shape for HTTP errors, defined in RFC 9457, and ASP.NET Core produces it for you once you call AddProblemDetails.",
      "Every error then has the same fields like type, title, status, detail and instance, so clients parse one format. Pair it with UseExceptionHandler to turn unhandled exceptions into a clean 500 response, and UseStatusCodePages to give empty 404 or 401 responses a body. Since .NET 8 you can write IExceptionHandler classes to map your own exceptions to the right status code.",
      "Never send stack traces to clients in production. A common follow up asks how to tie an error to logs, and the answer is to add the trace id to the response with CustomizeProblemDetails.",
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
  },
  {
    id: "signalr-use-cases",
    level: "Advanced",
    q: "What is SignalR and what are its use cases?",
    a: [
      "SignalR is the ASP.NET Core library for real time, two way communication, so the server pushes messages to clients the moment something happens.",
      "You write a Hub class with methods clients call, and the server calls methods on clients through Clients.All, Clients.Group or Clients.User. SignalR picks the best transport automatically. It prefers WebSockets and falls back to Server Sent Events or long polling. Use it for chat, live dashboards, notifications, collaborative editing and progress updates for long jobs.",
      "The hard questions are about scale. Hubs are transient, so never keep state in hub fields. With more than one server you need a backplane like Redis or the Azure SignalR Service so a message reaches clients on every instance. To send from a controller or background job, inject IHubContext.",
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
  },
  {
    id: "web-api-versioning",
    level: "Advanced",
    q: "How do you version a Web API?",
    a: [
      "You give each breaking change a new version number and let clients ask for the version they want, so old clients keep working while new ones move ahead.",
      "The common choices are a URL segment like /api/v2/orders, a query string parameter, or a request header. URL versioning is the easiest to see and cache. Header versioning keeps URLs clean. The Asp.Versioning packages handle all of these for controllers and minimal APIs, and they report supported and deprecated versions in response headers.",
      "Only bump the version for breaking changes like removing or renaming a field. Adding a new optional field is not breaking. Interviewers often ask how you retire an old version, and the answer is to mark it deprecated, watch traffic in your logs, and announce a removal date.",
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
  },
  {
    id: "caching",
    level: "Advanced",
    q: "How does caching work in ASP.NET Core? Compare in memory, distributed, output cache and HybridCache.",
    a: [
      "ASP.NET Core gives you four caching tools, and each one stores a different thing in a different place.",
      "IMemoryCache keeps objects in the memory of one server. It is the fastest, but every instance has its own copy and it empties on restart. IDistributedCache stores bytes in a shared store like Redis or SQL Server, so all instances see the same data but you pay for a network call and serialization. Output caching stores whole HTTP responses on the server and replays them, and you can evict them by tag when data changes.",
      "HybridCache, added in .NET 9, combines both levels. It checks local memory first, then the distributed cache, and only then runs your factory. It also stops a cache stampede, where a hundred requests miss at once and all hit the database, by letting one caller fetch while the rest wait. For new code reach for HybridCache for data and output cache for responses.",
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
  },
  {
    id: "background-services",
    level: "Advanced",
    q: "How do you run background work in ASP.NET Core?",
    a: [
      "You inherit from BackgroundService, put your loop in ExecuteAsync, and register it with AddHostedService so it starts and stops with the app.",
      "Hosted services are singletons, so you cannot inject a scoped service like a DbContext directly. Inject IServiceScopeFactory and create a scope for each unit of work. Use PeriodicTimer for scheduled loops and always honor the stopping token so shutdown stays clean.",
      "By default an unhandled exception in ExecuteAsync stops the whole host, so catch and log errors inside the loop. For work queued from requests, use a Channel as an in process queue. For jobs that must survive a restart or run on a schedule across many servers, use a durable tool like Hangfire, Quartz.NET or a message queue.",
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
  },
];

export default questions;
