import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-is-unit-testing",
    level: "Basic",
    q: "What is unit testing in .NET?",
    a: [
      "A unit test is a small piece of code that calls one method or class and checks that it gives the right result.",
      "You write tests in a separate test project with a framework like xUnit, NUnit or MSTest, and run them with dotnet test or your IDE. Each test runs in milliseconds and never touches a real database, file system or network. That speed lets you run hundreds of them on every save.",
      "Interviewers often ask next what makes a good unit test. Say it is fast, isolated, repeatable and checks one behavior.",
    ],
    code: `public class PriceCalculator
{
    public decimal ApplyDiscount(decimal price, int percent) =>
        price - price * percent / 100m;
}

public class PriceCalculatorTests
{
    [Fact]
    public void ApplyDiscount_TenPercent_ReducesPrice()
    {
        var calc = new PriceCalculator();

        var result = calc.ApplyDiscount(200m, 10);

        Assert.Equal(180m, result);
    }

    [Theory]
    [InlineData(100, 0, 100)]
    [InlineData(100, 100, 0)]
    public void ApplyDiscount_EdgeCases(decimal price, int percent, decimal expected) =>
        Assert.Equal(expected, new PriceCalculator().ApplyDiscount(price, percent));
}`,
    example: "Think of it like checking each Lego brick before you build the castle. If the discount brick is cracked, you find out in milliseconds, long before the whole checkout falls over.",
    followUps: [
      { q: "What is the difference between Fact and Theory in xUnit?", a: "A Fact is a single test with no inputs. A Theory runs the same test body once for each data row you supply, for example with InlineData, MemberData or ClassData. Use a Theory when only the inputs and the expected result change between cases." },
      { q: "What code coverage do you aim for?", a: "Coverage tells you which lines ran, not whether your asserts check anything useful. Many teams aim for around 70 to 80 percent on business logic and care less about glue code. Use the number to find untested areas, not as a target to game." },
    ],
  },
  {
    id: "solid-principles",
    level: "Basic",
    q: "Explain the SOLID principles.",
    a: [
      "SOLID is five rules that keep classes small, focused and easy to change without breaking other code.",
      "Single Responsibility means a class has one reason to change. Open Closed means you add behavior with new code instead of editing working code. Liskov Substitution means a subclass works anywhere its base class works. Interface Segregation means many small interfaces beat one giant one. Dependency Inversion means your classes depend on abstractions, and the concrete pieces get plugged in from outside, usually through the DI container.",
      "Do not just recite the list. Interviewers want one real example, like splitting an OrderService that also sends emails into OrderService and an IEmailSender. Also say you apply them with judgment, because an interface for every class is overkill.",
    ],
    code: `// Before: one class, two reasons to change
public class OrderService
{
    public void Place(Order order)
    {
        // save order...
        new SmtpClient("smtp.local").Send(/* ... */);
    }
}

// After: email is a separate job behind an abstraction
public interface IEmailSender
{
    Task SendAsync(string to, string subject, string body);
}

public class OrderService(IOrderStore store, IEmailSender email)
{
    public async Task PlaceAsync(Order order)
    {
        await store.SaveAsync(order);
        await email.SendAsync(order.CustomerEmail, "Order placed", \$"Order {order.Id}");
    }
}`,
    example: "Say a ReadOnlyFileStore inherits from FileStore but throws when you call Save. Any code that takes a FileStore and saves now breaks, which is exactly what Liskov Substitution warns you about.",
    followUps: [
      { q: "Which SOLID principle gets broken most often?", a: "Single Responsibility, because classes grow one small feature at a time. A service that started with order logic ends up sending emails, building PDFs and calling payment APIs. You notice it when a class has a dozen constructor dependencies or every ticket touches it." },
      { q: "How is Dependency Inversion different from dependency injection?", a: "Dependency Inversion is the design rule that high level code depends on abstractions it owns. Dependency injection is the technique that hands in the real implementations, usually through the constructor. You can follow the rule without a container, and you can use a container while still depending on concrete classes." },
    ],
  },
  {
    id: "dry-kiss-yagni",
    level: "Basic",
    q: "What do DRY, KISS and YAGNI mean?",
    a: [
      "They are three short reminders to write less and simpler code. DRY is Don't Repeat Yourself, KISS is Keep It Simple, and YAGNI is You Aren't Gonna Need It.",
      "DRY means one piece of knowledge, like a tax rule, lives in one place, so a change happens once. KISS means you pick the plain solution a teammate understands at a glance. YAGNI means you skip features and abstractions for some imagined future and build them when a real need shows up.",
      "Be ready to say when DRY goes wrong. Two pieces of code that look alike today but change for different reasons should stay separate. Merging them couples things that have nothing to do with each other.",
    ],
    code: `// YAGNI: no IDiscountStrategyFactoryProvider for one rule
public static class Discounts
{
    // DRY: the rule lives in one place
    public const decimal MemberRate = 0.05m;

    // KISS: a plain method beats a clever pipeline
    public static decimal ForMember(decimal total) => total * (1 - MemberRate);
}`,
    example: "Say the shipping rule and the tax rule both round to two decimals today. If you merge them into one helper, the day finance changes tax rounding you break shipping too.",
    followUps: [
      { q: "Do these principles ever pull against each other?", a: "Yes. DRY pushes you to extract shared code, while KISS and YAGNI push you to keep it plain and wait. A common middle ground is the rule of three, so you live with one copy and extract on the third repetition. By then you know what really varies." },
      { q: "How do you spot YAGNI problems in code review?", a: "Look for interfaces with one implementation and no test need, settings nobody ever changes, generic parameters used with one type, and unused extension points. Ask which real requirement each one serves today. If nobody can name one, delete it." },
    ],
  },
  {
    id: "unit-integration-e2e-tests",
    level: "Basic",
    q: "What is the difference between unit, integration and end to end tests?",
    a: [
      "Unit tests check one class alone, integration tests check several real parts working together, and end to end tests drive the whole app like a user.",
      "Unit tests are fast and pinpoint the bug, but they miss wiring problems. Integration tests run real pieces such as your API with a real database, so they catch mapping and configuration bugs. End to end tests click through the UI with a tool like Playwright, which gives the most confidence but runs slowly and breaks more often.",
      "Interviewers usually want the test pyramid. Write many unit tests, a fair number of integration tests and only a few end to end tests for your most important user journeys, like sign in and checkout.",
    ],
    code: `// End to end with Playwright for .NET
[Fact]
public async Task User_can_sign_in()
{
    using var pw = await Playwright.CreateAsync();
    await using var browser = await pw.Chromium.LaunchAsync();
    var page = await browser.NewPageAsync();

    await page.GotoAsync("https://localhost:5001/login");
    await page.FillAsync("#email", "test@example.com");
    await page.FillAsync("#password", "Test123!");
    await page.ClickAsync("button[type=submit]");

    await Assertions.Expect(page.GetByText("Welcome")).ToBeVisibleAsync();
}`,
    example: "In an online shop, a unit test checks the discount math, an integration test checks that an order really lands in SQL Server through your API, and an end to end test signs in, adds a mug to the cart and pays.",
    followUps: [
      { q: "How do you write integration tests for an ASP.NET Core API?", a: "Use WebApplicationFactory from the Microsoft.AspNetCore.Mvc.Testing package. It boots your real app in memory and gives you an HttpClient to call the endpoints. Point it at a real database, for example in a Testcontainers container, and swap services like email for fakes in ConfigureTestServices." },
      { q: "How do you deal with flaky end to end tests?", a: "Wait for elements and states instead of fixed sleeps, which Playwright does for you with auto waiting. Give each test its own data so tests do not fight over the same records. If a test stays flaky, fix it or delete it, because ignored red builds teach the team to ignore real failures." },
    ],
  },
  {
    id: "arrange-act-assert-and-naming",
    level: "Basic",
    q: "How do you name tests and structure them with Arrange Act Assert?",
    a: [
      "You split every test into three blocks, set up the data, call the code, then check the result, and you name the test after the behavior it proves.",
      "Arrange builds the objects and inputs. Act calls exactly one method. Assert checks the outcome. A blank line between each block makes the test read like a short story, so a failing test tells you what broke without opening the code.",
      "A popular naming style is Method_Scenario_ExpectedResult, like Withdraw_AmountAboveBalance_Throws. Keep one behavior per test. If you need the word and in the name, split it into two tests.",
    ],
    code: `[Fact]
public void Withdraw_AmountAboveBalance_ThrowsInvalidOperation()
{
    // Arrange
    var account = new BankAccount(balance: 50m);

    // Act
    var act = () => account.Withdraw(80m);

    // Assert
    Assert.Throws<InvalidOperationException>(act);
    Assert.Equal(50m, account.Balance);
}`,
    followUps: [
      { q: "Is it fine to have several asserts in one test?", a: "Yes, if they all check the same behavior, like the example that checks both the exception and the unchanged balance. The problem is asserting several unrelated behaviors, because the first failure hides the rest. A library like Shouldly gives clearer failure messages when you have many asserts." },
      { q: "How do you share setup code between tests?", a: "In xUnit the constructor runs before every test, so put common Arrange code there and implement IDisposable for cleanup. For costly shared setup, like a database container, use a class fixture or a collection fixture. Keep data that matters to one test inside that test, so the reader sees it." },
    ],
  },
  {
    id: "staying-up-to-date-with-dotnet",
    level: "Basic",
    q: "How do you stay up to date with .NET?",
    a: [
      "Give a short, honest answer with two or three real sources and one example of something new you actually tried.",
      "Good sources are the official .NET blog, the release notes on GitHub, the ASP.NET Community Standup and .NET Conf every November when a new version ships. .NET releases yearly, with LTS versions supported for three years and STS versions for two, so knowing the schedule shows you plan upgrades.",
      "The example matters most. Say something like, I moved a service to .NET 10 and replaced a hand written cache with HybridCache. That proves you learn by doing, not only by reading headlines.",
    ],
    followUps: [
      { q: "Which recent .NET feature did you like most?", a: "Pick one you really used and say which problem it solved, not just its name. For example, HybridCache combines in memory and distributed caching and stops many requests from rebuilding the same cache entry at once. Expect a second question about how it works, so never name something you only read about." },
      { q: "How do you decide when to upgrade a project to a new .NET version?", a: "Plan around support dates. LTS versions get three years and STS versions get two, so you move before support ends. Upgrade in a branch, run the full test suite, read the list of breaking changes, and use the .NET Upgrade Assistant for older projects." },
    ],
  },
  {
    id: "mocking-dependencies",
    level: "Intermediate",
    q: "How do you mock dependencies in unit tests?",
    a: [
      "You give the class under test a fake version of each dependency through its constructor, then tell the fake what to return and check how it was called.",
      "This only works if your class depends on interfaces instead of creating its own objects with new. Libraries like NSubstitute and Moq build the fake at run time, so you never hand write a dummy class. Mock things you don't own or that are slow, such as email, payment gateways and the clock, and use real objects for simple value types.",
      "A common follow up is how to test code that uses DateTime.Now. Inject TimeProvider, which is built into .NET, and use FakeTimeProvider in tests so time is under your control.",
    ],
    code: `public class OrderServiceTests
{
    private readonly IOrderStore _store = Substitute.For<IOrderStore>();
    private readonly IEmailSender _email = Substitute.For<IEmailSender>();

    [Fact]
    public async Task PlaceAsync_SavesOrder_ThenSendsEmail()
    {
        var sut = new OrderService(_store, _email);
        var order = new Order { Id = 7, CustomerEmail = "a@b.com" };

        await sut.PlaceAsync(order);

        await _store.Received(1).SaveAsync(order);
        await _email.Received(1).SendAsync("a@b.com", Arg.Any<string>(), Arg.Any<string>());
    }
}

// Same idea with Moq
var store = new Mock<IOrderStore>();
store.Setup(s => s.GetAsync(7)).ReturnsAsync(new Order { Id = 7 });
store.Verify(s => s.SaveAsync(It.IsAny<Order>()), Times.Never);`,
    example: "Testing checkout without charging a real card is like a fire drill. A fake payment gateway says approved on cue, so the test is fast and nobody loses money.",
    followUps: [
      { q: "What is the difference between a mock, a stub and a fake?", a: "A stub returns canned answers so the code under test can run. A mock also records calls, so you can check that something happened, like an email being sent. A fake is a simple working implementation, such as an in memory store. People call all of them mocks, but knowing the difference shows care." },
      { q: "Can you mock too much?", a: "Yes. If a test mocks every collaborator and verifies every call, it locks in the implementation and breaks on every refactor. Verify the outcomes that matter, like the saved order and the sent email, and use real objects for simple logic." },
    ],
  },
  {
    id: "ci-cd-for-dotnet",
    level: "Intermediate",
    q: "What is CI/CD and how does it apply to .NET?",
    a: [
      "CI means every push gets built and tested automatically, and CD means a passing build gets deployed automatically or with one click.",
      "For a .NET app, a pipeline in GitHub Actions or Azure DevOps runs dotnet restore, dotnet build, dotnet test and dotnet publish. It then builds a container image or a zip and deploys it to staging, and after checks or an approval, to production. The same build artifact goes to every environment, so what you tested is what ships.",
      "Interviewers like to hear the extras. Fail the build on test failures and vulnerable packages, run database migrations as a separate step, and keep secrets in the pipeline's secret store instead of in YAML.",
    ],
    code: `# .github/workflows/ci.yml
name: ci
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: 10.0.x
      - run: dotnet restore
      - run: dotnet build --no-restore -c Release
      - run: dotnet test --no-build -c Release
      - run: dotnet list package --vulnerable
      - run: dotnet publish src/Api -c Release -o out`,
    example: "Think of a factory line. Every push goes through the same build, test and package stations, and the box that ships is the one that passed quality control, not a copy someone rebuilt by hand.",
    followUps: [
      { q: "What is the difference between continuous delivery and continuous deployment?", a: "With continuous delivery every passing build is ready to release, but a person presses the button for production. With continuous deployment it goes to production by itself once the checks pass. Many teams use delivery with an approval gate on the production stage." },
      { q: "How do you deploy without downtime?", a: "Use deployment slots on Azure App Service, rolling updates in Kubernetes, or blue green deployment, where you switch traffic to the new version once it passes health checks. Database changes must stay backward compatible for a while, so old and new code can run side by side during the switch." },
    ],
  },
  {
    id: "secure-csharp-code",
    level: "Intermediate",
    q: "How do you keep C# code secure?",
    a: [
      "You treat every input as hostile, keep secrets out of code, and lean on the framework's built in protections instead of writing your own.",
      "Use parameterized queries or EF Core so SQL injection can't happen. Validate input at the API boundary, encode output, and let Razor escape HTML for you. Store secrets in user secrets locally and Azure Key Vault or a similar vault in production, never in appsettings.json or Git.",
      "Also force HTTPS, use ASP.NET Core Identity or an OpenID Connect provider instead of custom password code, and apply authorization on every endpoint. Keep NuGet packages patched and check them for known vulnerabilities in CI. Interviewers love to ask about logging, so say you never log passwords, tokens or full card numbers.",
    ],
    code: `// Bad: string concatenation opens SQL injection
var sql = "SELECT * FROM Users WHERE Email = '" + email + "'";

// Good: EF Core parameterizes interpolated values for you
var user = await db.Users
    .FromSql(\$"SELECT * FROM Users WHERE Email = {email}")
    .SingleOrDefaultAsync();

// Secrets come from configuration, backed by Key Vault in production
builder.Configuration.AddAzureKeyVault(
    new Uri(builder.Configuration["KeyVaultUri"]!),
    new DefaultAzureCredential());`,
    example: "Say a search box takes a customer email. If you paste that text into SQL, someone can type a quote followed by a DROP TABLE. With a parameter, the database treats whatever they type as plain data.",
    followUps: [
      { q: "How do you protect a web app against XSS and CSRF?", a: "XSS is script injected into your pages. Razor, Angular and React escape output by default, so avoid raw HTML helpers and add a Content Security Policy. CSRF tricks a signed in browser into sending a request. ASP.NET Core antiforgery tokens protect forms, and APIs that take a bearer token in a header instead of a cookie are not exposed to it." },
      { q: "How does your app read Key Vault without storing a secret anywhere?", a: "Use a managed identity. Azure gives your App Service or container app an identity, and DefaultAzureCredential picks it up at run time, so no password sits in config at all. On your machine the same code uses your Visual Studio or Azure CLI login." },
    ],
  },
  {
    id: "repository-pattern-with-ef-core",
    level: "Intermediate",
    q: "What is the Repository pattern, and do you need it with EF Core?",
    a: [
      "A repository is a class that hides data access behind collection style methods like GetById and Add, and with EF Core you often don't need your own.",
      "DbContext already acts as a unit of work and each DbSet already acts as a repository. Wrapping them in a generic IRepository<T> usually just repeats EF Core with fewer features, and you lose Include, projections and async LINQ unless you rebuild them.",
      "A specific repository still earns its place when it names real domain queries, like GetOverdueInvoicesAsync, or when you want to keep EF Core out of your domain layer in clean architecture. The honest interview answer is it depends, then explain both sides.",
    ],
    code: `// Usually skip this: a thin copy of DbSet
public interface IRepository<T>
{
    Task<T?> GetByIdAsync(int id);
    void Add(T entity);
}

// Worth having: names a real business query
public class InvoiceRepository(AppDbContext db)
{
    public Task<List<Invoice>> GetOverdueAsync(DateOnly today) =>
        db.Invoices
          .Where(i => !i.Paid && i.DueDate < today)
          .OrderBy(i => i.DueDate)
          .ToListAsync();
}`,
    followUps: [
      { q: "How do you test code that uses DbContext directly, with no repository?", a: "Test the data access against a real database with Testcontainers, or SQLite for quick checks, instead of mocking DbSet. Mocking IQueryable is painful and proves nothing about the SQL. Keep business rules in domain classes that you can test with no database at all." },
      { q: "Does a repository help if you switch databases later?", a: "Rarely. Moving from SQL Server to PostgreSQL with EF Core is mostly a provider change, and a repository does not hide differences in raw SQL or behavior. Do not add a layer for a migration that may never happen." },
    ],
  },
  {
    id: "ef-core-migrations",
    level: "Intermediate",
    q: "How do database migrations work in Entity Framework Core?",
    a: [
      "A migration is a C# file that records one change to your model, and EF Core turns it into SQL that updates the database schema.",
      "You change your entity classes, run dotnet ef migrations add with a name, and EF Core compares the model with its last snapshot to generate Up and Down methods. You commit the migration to Git with your code, so every developer and environment gets the same schema history.",
      "For production, avoid calling Migrate at app startup, because several instances racing to migrate causes trouble. Generate an idempotent SQL script or a migration bundle and run it as its own pipeline step. Always review the generated code, since a renamed column can show up as a drop and an add, which loses data.",
    ],
    code: `# create a migration after changing the model
dotnet ef migrations add AddCustomerPhone

# apply locally
dotnet ef database update

# for production: a reviewable script or a standalone bundle
dotnet ef migrations script --idempotent -o migrate.sql
dotnet ef migrations bundle -o efbundle

// Fix a rename that EF guessed as drop + add
migrationBuilder.RenameColumn(
    name: "Phone", table: "Customers", newName: "PhoneNumber");`,
    example: "Migrations are like Git commits for your schema. Each one records a small change, and any database can replay the history to reach the same shape.",
    followUps: [
      { q: "How do you roll back a migration?", a: "Run database update with the name of the earlier migration, and EF Core runs the Down methods back to that point. To delete a migration you have not applied yet, use migrations remove. In production, a rollback usually means a new forward migration, because Down can drop columns and lose data." },
      { q: "What happens when two developers add migrations at the same time?", a: "Both migrations start from the same model snapshot, so you get a merge conflict in the snapshot file. Merge one branch first, then remove the other migration and add it again so it builds on the latest snapshot. Small, frequent migrations keep this rare." },
    ],
  },
  {
    id: "logging-best-practices",
    level: "Intermediate",
    q: "What are good logging practices in .NET?",
    a: [
      "Log with structured messages through ILogger, at the right level, with enough context to trace a request and nothing sensitive.",
      "Use message templates with named placeholders instead of string interpolation, so tools like Seq, Application Insights or Elastic can search by OrderId. Pick levels on purpose. Information for business events, Warning for something odd but handled, Error for failures that need a look.",
      "In hot paths, use the LoggerMessage source generator to avoid allocations. Add OpenTelemetry so every log carries a trace ID across services. And never log passwords, tokens or personal data, because logs get copied to many places.",
    ],
    code: `public partial class OrderService(ILogger<OrderService> logger)
{
    public void Ship(int orderId, string carrier)
    {
        // Good: structured, searchable by OrderId
        logger.LogInformation("Order {OrderId} shipped with {Carrier}", orderId, carrier);

        // Bad: one flat string, nothing to filter on
        // logger.LogInformation(\$"Order {orderId} shipped with {carrier}");

        LogShipped(orderId);
    }

    // Source generated, no boxing or allocations when the level is off
    [LoggerMessage(Level = LogLevel.Debug, Message = "Ship finished for {OrderId}")]
    private partial void LogShipped(int orderId);
}`,
    example: "Structured logs are like a spreadsheet instead of a diary. You filter every row where OrderId is 42, instead of reading pages of text and hoping to spot it.",
    followUps: [
      { q: "How do you follow one request through logs from several services?", a: "Use OpenTelemetry tracing. ASP.NET Core and HttpClient pass the trace context along on every call using the W3C trace context standard, and ILogger attaches the trace ID to each log. In Application Insights or Grafana you open one trace and see every log from every service for that request." },
      { q: "How do ILogger and Serilog fit together?", a: "ILogger is the logging abstraction built into .NET, and your code should depend on it. Serilog is a library that plugs in behind ILogger and adds sinks, enrichers and rich structured output. You keep writing to ILogger and change where logs go in configuration." },
    ],
  },
  {
    id: "common-performance-issues",
    level: "Advanced",
    q: "What are common .NET performance issues and how do you fix them?",
    a: [
      "Most slow .NET apps suffer from the same handful of mistakes, and each one has a known fix.",
      "Blocking on async code with .Result or .Wait() starves the thread pool, so go async all the way. Creating a new HttpClient per call exhausts sockets, so use IHttpClientFactory. Loading whole tables with ToList() before filtering pulls too much data, so filter and project in the query and use AsNoTracking for reads.",
      "Other classics follow the same pattern. Use StringBuilder instead of string concatenation in loops. Do not use exceptions for normal control flow, because they are expensive. Large objects allocated over and over land on the large object heap, so rent big buffers from ArrayPool instead.",
      "Interviewers expect you to add that you confirm each fix with a measurement, not a hunch.",
    ],
    code: `// Slow: blocks a thread and loads every column of every row
var names = db.Customers.ToList()
    .Where(c => c.Country == "IN")
    .Select(c => c.Name)
    .ToList();
var json = http.GetStringAsync(url).Result;

// Fast: filter and project in SQL, no tracking, real async
var names2 = await db.Customers
    .AsNoTracking()
    .Where(c => c.Country == "IN")
    .Select(c => c.Name)
    .ToListAsync();
var json2 = await httpClientFactory.CreateClient().GetStringAsync(url);

// Reuse big buffers instead of allocating each time
var buffer = ArrayPool<byte>.Shared.Rent(81_920);
try { /* use buffer */ }
finally { ArrayPool<byte>.Shared.Return(buffer); }`,
    followUps: [
      { q: "Why not just keep one static HttpClient for the whole app?", a: "A single static client reuses connections, which fixes socket exhaustion, but it never notices DNS changes. IHttpClientFactory pools handlers and recycles them, every two minutes by default, which fixes both problems. A static HttpClient with SocketsHttpHandler and a PooledConnectionLifetime also works." },
      { q: "What is the large object heap, and why does it matter?", a: "Objects of 85,000 bytes or more go on the large object heap. The GC collects it only during full generation 2 collections and does not compact it by default, so frequent big allocations cause long pauses and fragmentation. Pool or reuse big buffers to avoid it." },
    ],
  },
  {
    id: "debugging-and-profiling-tools",
    level: "Advanced",
    q: "What tools do you use to debug and profile .NET apps?",
    a: [
      "You use the IDE debugger for logic bugs on your machine, and the dotnet diagnostic tools plus a profiler for problems in production.",
      "In Visual Studio or Rider you use breakpoints, conditional breakpoints, the Watch window and the Diagnostic Tools panel for live CPU and memory. Visual Studio's Performance Profiler and JetBrains dotTrace and dotMemory show which methods burn time and which objects stay alive.",
      "On a server where you can't attach an IDE, the global tools do the job. dotnet counters shows live CPU, GC and thread pool numbers, dotnet trace records CPU samples you open in PerfView or Visual Studio, and dotnet dump captures memory for leak hunting. Interviewers like to hear a real story, such as finding a leak by comparing two heap dumps.",
    ],
    code: `# install the diagnostic global tools once
dotnet tool install --global dotnet-counters
dotnet tool install --global dotnet-trace
dotnet tool install --global dotnet-dump

# live metrics for a running process
dotnet-counters monitor -p 12345 --counters System.Runtime

# record 30 seconds of CPU samples
dotnet-trace collect -p 12345 --duration 00:00:00:30

# capture and inspect memory
dotnet-dump collect -p 12345
dotnet-dump analyze dump.dmp
> dumpheap -stat
> gcroot <address>`,
    example: "Say memory climbs from 300 MB to 2 GB over a day. You take one dump in the morning and one in the evening, compare the heap stats, and find a million cached report objects that nothing ever removes.",
    followUps: [
      { q: "How do you debug a bug that only happens in production?", a: "Start with logs, traces and metrics to narrow down the request and the time. If you need more, capture a dump or a trace with the dotnet diagnostic tools, or use the Application Insights Snapshot Debugger on Azure. Try to reproduce it locally with the same data and configuration before you change code." },
      { q: "How can a garbage collected app like a .NET API leak memory?", a: "The GC only frees objects that nothing references. A leak happens when something long lived keeps references you no longer need, like a static list, a cache with no expiry, or an event handler you never detached. The gcroot command in dotnet dump shows what keeps an object alive." },
    ],
  },
  {
    id: "clean-architecture",
    level: "Advanced",
    q: "What is clean architecture in a .NET solution?",
    a: [
      "Clean architecture puts your business rules in the middle and makes every outer layer, like the database and the web API, depend inward on them.",
      "A typical solution has four projects. Domain holds entities and rules with no outside packages. Application holds use cases and the interfaces it needs, like IEmailSender. Infrastructure implements those interfaces with EF Core, SMTP or Azure. Api wires it all together with dependency injection.",
      "The payoff is that you test business logic without a database and swap infrastructure without touching rules. The cost is more projects and mapping code, so a small CRUD app often does better with vertical slices or a single project. Saying that tradeoff out loud is what interviewers look for.",
    ],
    code: `// Domain: no references to EF Core or ASP.NET
public class Order
{
    public int Id { get; private set; }
    public decimal Total { get; private set; }
    public void AddLine(decimal price, int qty) => Total += price * qty;
}

// Application: owns the interface it needs
public interface IOrderStore { Task SaveAsync(Order order); }

public class PlaceOrder(IOrderStore store)
{
    public Task HandleAsync(Order order) => store.SaveAsync(order);
}

// Infrastructure: implements it with EF Core
public class EfOrderStore(AppDbContext db) : IOrderStore
{
    public async Task SaveAsync(Order order)
    {
        db.Orders.Add(order);
        await db.SaveChangesAsync();
    }
}

// Api: Program.cs wires it up
builder.Services.AddScoped<IOrderStore, EfOrderStore>();
builder.Services.AddScoped<PlaceOrder>();`,
    example: "Think of an onion. The business rules sit in the core, and the database, the web layer and email are outer layers you can peel off and replace without touching the core.",
    followUps: [
      { q: "What is vertical slice architecture, and how does it differ?", a: "Vertical slices group code by feature instead of by layer. Everything for Place Order, the endpoint, the handler and the query, lives in one folder. Changes stay inside one feature, and you add abstractions inside a slice only when it needs them." },
      { q: "Where do DTOs and validation live in clean architecture?", a: "Request and response DTOs and input validation usually live in the Application layer, next to the use cases. The Api layer maps HTTP requests onto them. Domain entities still guard their own rules, like an order total that can never go negative." },
    ],
  },
  {
    id: "strategy-and-factory-patterns",
    level: "Advanced",
    q: "Which design patterns do you use often, like Strategy and Factory?",
    a: [
      "Strategy and Factory are the two you reach for most, Strategy to swap an algorithm at run time and Factory to decide which object to create.",
      "With Strategy, each variation, like a shipping cost rule per carrier, gets its own class behind one interface. You add a new carrier by adding a class instead of growing a giant switch. A Factory picks the right strategy from some input, and in modern .NET, keyed services in the DI container often do that job for you.",
      "Other patterns you already use daily are Decorator for adding caching or retries around a service, Options for settings, and Mediator style handlers. Name a pattern only where it fits a real problem, because forcing patterns in makes code harder to read.",
    ],
    code: `public interface IShippingCost
{
    decimal Calculate(decimal weightKg);
}

public class FedExCost : IShippingCost { public decimal Calculate(decimal kg) => 5 + kg * 1.2m; }
public class DhlCost   : IShippingCost { public decimal Calculate(decimal kg) => 7 + kg * 0.9m; }

// Keyed services act as the factory
builder.Services.AddKeyedScoped<IShippingCost, FedExCost>("fedex");
builder.Services.AddKeyedScoped<IShippingCost, DhlCost>("dhl");

app.MapGet("/shipping/{carrier}", (string carrier, decimal kg, IServiceProvider sp) =>
{
    var strategy = sp.GetKeyedService<IShippingCost>(carrier);
    return strategy is null ? Results.NotFound() : Results.Ok(strategy.Calculate(kg));
});`,
    example: "Think of a payment page that offers card, UPI and PayPal. Each option is a strategy with the same Pay method, and the factory picks the right one from the option the user clicked.",
    followUps: [
      { q: "How would you pick a strategy without keyed services?", a: "Register every implementation of the interface and inject an IEnumerable of it. Give each strategy a property like Carrier, then find the match with a simple LINQ lookup or a dictionary built once. This works on any .NET version and keeps the choice in one place." },
      { q: "What happens if the key matches no strategy?", a: "GetKeyedService returns null, so you return a 404 or a validation error, as the example does. GetRequiredKeyedService throws instead, which suits cases where a missing strategy means a configuration bug. Decide which one fits and test that path." },
    ],
  },
];

export default questions;
