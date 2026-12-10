import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-are-design-patterns",
    level: "Basic",
    q: "What are design patterns, and what are the three GoF groups?",
    a: [
      "A design pattern is a named, proven answer to a problem that keeps coming back in object oriented code. It is not a library you install. It is a shape for your classes that other developers recognise the moment they hear the name.",
      "The Gang of Four book from 1994 lists 23 patterns in three groups. Creational patterns control how objects get created, like Singleton, Factory Method, Abstract Factory, Builder and Prototype. Structural patterns control how objects fit together, like Adapter, Decorator, Facade, Proxy and Composite. Behavioral patterns control how objects talk and share work, like Strategy, Observer, Command, State, Template Method, Chain of Responsibility and Mediator.",
      "In modern .NET you use many of them without writing them by hand. The DI container is a factory, middleware is a chain of responsibility, events are observers and LINQ is full of iterators. Knowing the names helps you read the framework and explain your own design in one word.",
    ],
    example: "Patterns work like chess openings. Saying Sicilian Defence tells another player a whole sequence of moves, and saying Decorator tells a teammate how your classes wrap each other.",
    followUps: [
      { q: "Which patterns do you use most in your own code?", a: "Give two or three with real examples, not a list of all 23. Strategy for swapping rules, Decorator for caching or retries around a service, and Adapter around a vendor SDK are common honest answers. Say what problem each one solved in your project." },
      { q: "Do design patterns still matter with modern C# features?", a: "Yes, but many of them shrink. Lambdas and delegates replace small Strategy and Command classes, records turn Prototype into a with expression, and the DI container handles Singleton and many factories. The ideas stay, the ceremony goes." },
    ],
  },
  {
    id: "singleton-pattern-thread-safe",
    level: "Basic",
    q: "How do you write a thread safe Singleton in C#, and why does DI usually replace it?",
    a: [
      "A Singleton guarantees one instance of a class for the whole process and gives you one global way to reach it. The classic version has a private constructor and a static property that returns the shared instance.",
      "Use Lazy<T> to make it thread safe. Its default mode runs the factory exactly once, even when many threads ask at the same moment, and it waits to create the object until the first call. You get no locks to get wrong and no double checked locking puzzles.",
      "In ASP.NET Core you rarely write this pattern. Register the class with AddSingleton and the container keeps one instance for you. Your classes then receive it through the constructor, so you can swap it for a fake in tests, which a static Instance property never lets you do.",
    ],
    code: `public sealed class IdGenerator
{
    private static readonly Lazy<IdGenerator> _instance = new(() => new IdGenerator());
    public static IdGenerator Instance => _instance.Value;

    private long _next;
    private IdGenerator() { }

    public long Next() => Interlocked.Increment(ref _next);
}

// Usually better: a normal class, and the container owns the single instance
public interface IIdSource { long Next(); }

public sealed class IdSource : IIdSource
{
    private long _next;
    public long Next() => Interlocked.Increment(ref _next);
}

builder.Services.AddSingleton<IIdSource, IdSource>();

public sealed class OrderService(IIdSource ids)
{
    public long NewOrderNumber() => ids.Next();
}`,
    followUps: [
      { q: "What goes wrong if a singleton depends on a scoped service?", a: "The singleton grabs the first scoped instance and keeps it forever, which is called a captive dependency. With a DbContext that means one context shared by every request, and a DbContext is not thread safe. ASP.NET Core catches this at startup in development through scope validation. Inject IServiceScopeFactory and create a scope when you need the scoped service." },
      { q: "Is a static class the same as a singleton?", a: "No. A static class cannot implement an interface, cannot be passed as a parameter and cannot be swapped in tests. A singleton is a real object, so it can do all three. Use a static class only for pure helpers with no state, like math functions." },
    ],
  },
  {
    id: "factory-method-pattern",
    level: "Basic",
    q: "What is the Factory Method pattern?",
    a: [
      "Factory Method lets a base class run an algorithm while subclasses decide which concrete object it works with. The base class calls an abstract Create method, and each subclass overrides it to return its own product.",
      "The caller depends only on the base type and the product interface. You add a new format by adding one subclass, and the shared steps never change.",
      "People often use the word factory for any method that hides a new call, like a static Create method or a switch on a type name. That is a simple factory. The real Factory Method relies on inheritance and an overridden method.",
    ],
    code: `public interface IReportWriter
{
    void WriteRow(string[] cells);
    byte[] ToBytes();
}

public abstract class ReportExporter
{
    protected abstract IReportWriter CreateWriter();

    public byte[] Export(IEnumerable<string[]> rows)
    {
        var writer = CreateWriter();
        foreach (var row in rows) writer.WriteRow(row);
        return writer.ToBytes();
    }
}

public sealed class CsvExporter : ReportExporter
{
    protected override IReportWriter CreateWriter() => new CsvWriter();
}

public sealed class ExcelExporter : ReportExporter
{
    protected override IReportWriter CreateWriter() => new ExcelWriter();
}`,
    followUps: [
      { q: "Would you use Factory Method or just inject the writer through DI?", a: "In most modern .NET code, inject it. Register a keyed service or a Func that creates the writer, and the exporter needs no subclasses at all. Factory Method still fits when a base class must own the steps and subclasses differ only in what they create, like in a framework or a library." },
      { q: "How do you test a class that uses Factory Method?", a: "Write a small test subclass that overrides the create method and returns a fake product. Then call the public method and check what the fake received. If test subclasses get painful, take that as a sign to switch to constructor injection." },
    ],
  },
  {
    id: "builder-pattern",
    level: "Basic",
    q: "What is the Builder pattern, and where does .NET use it?",
    a: [
      "Builder splits the construction of a complex object into small, readable steps and creates the final object only when you call Build. It fits objects with many optional parts or rules that you can only check once everything is set.",
      "You see it all over .NET. WebApplication.CreateBuilder gives you a WebApplicationBuilder, StringBuilder builds a string piece by piece, and EF Core configures entities through ModelBuilder.",
      "For a plain data object with a few properties, an object initializer with required members does the job. Reach for a builder when construction has steps, defaults or validation that an initializer cannot express.",
    ],
    code: `public record Email(string[] To, string Subject, string Body);

public sealed class EmailBuilder
{
    private readonly List<string> _to = [];
    private string _subject = "";
    private string _body = "";

    public EmailBuilder To(string address) { _to.Add(address); return this; }
    public EmailBuilder Subject(string subject) { _subject = subject; return this; }
    public EmailBuilder Body(string body) { _body = body; return this; }

    public Email Build()
    {
        if (_to.Count == 0)
            throw new InvalidOperationException("At least one recipient is required.");
        return new Email([.. _to], _subject, _body);
    }
}

var email = new EmailBuilder()
    .To("sam@shop.com")
    .Subject("Your order shipped")
    .Body("It arrives on Friday.")
    .Build();`,
    example: "Ordering a custom sandwich is a builder. You pick the bread, then fillings, then sauce, and the shop only hands it over when you say done, and refuses if you forgot the bread.",
    followUps: [
      { q: "When is a builder better than an object initializer with required members?", a: "An initializer sets properties in one go, and the compiler forces the required ones. A builder can add items one at a time, apply defaults, and check rules that span several fields before it creates the object. It also lets the final object stay fully immutable." },
      { q: "Where would you use a builder in tests?", a: "Test data builders are a great fit. An OrderBuilder starts with valid defaults, and each test changes only what matters, like the status. Tests stay short and do not break when you add a new required field, because only the builder changes." },
    ],
  },
  {
    id: "adapter-pattern",
    level: "Basic",
    q: "What is the Adapter pattern?",
    a: [
      "Adapter wraps a class with the wrong interface so it fits the interface your code expects.",
      "You use it most with third party SDKs and legacy code. Your application talks to IPaymentGateway, and a small adapter class translates each call into whatever the vendor SDK wants, like cents instead of decimals or error codes instead of booleans.",
      "This also protects you from the vendor. When you switch providers, you write a new adapter and the rest of the code never notices.",
    ],
    code: `public interface IPaymentGateway
{
    Task<bool> ChargeAsync(decimal amount, string cardToken);
}

// Vendor SDK with a different shape
public class LegacyPayClient
{
    public int Pay(long cents, string token) => 0; // 0 means success
}

public sealed class LegacyPayAdapter(LegacyPayClient client) : IPaymentGateway
{
    public Task<bool> ChargeAsync(decimal amount, string cardToken)
    {
        var code = client.Pay((long)(amount * 100), cardToken);
        return Task.FromResult(code == 0);
    }
}`,
    example: "Think of a travel plug. The wall socket and your laptop charger stay the same, and the adapter sits between them.",
    followUps: [
      { q: "How is Adapter different from Facade?", a: "An Adapter converts one interface into another that callers already expect, usually one class behind one interface. A Facade creates a new, simpler interface over several classes. Adapter is about fitting, Facade is about simplifying." },
      { q: "How do you test an adapter?", a: "Unit test the translation logic, like decimals to cents and error codes to booleans, with the vendor client wrapped or faked. Then run a few integration tests against the vendor sandbox to confirm the real SDK behaves as you assumed. The rest of your app tests against the interface with a fake." },
    ],
  },
  {
    id: "facade-pattern",
    level: "Basic",
    q: "What is the Facade pattern?",
    a: [
      "A Facade gives you one simple entry point in front of a group of classes that work together. The caller makes one call, and the facade coordinates inventory, payment, shipping and email behind it.",
      "It cuts coupling. Your controller depends on one CheckoutService instead of five services, and it does not need to know the order of the steps or how to undo them when payment fails.",
      "A facade should only coordinate. Once it starts holding business rules of its own, it turns into a God class. HttpClient and the EF Core DbContext are good facades from the framework itself.",
    ],
    code: `public sealed class CheckoutService(
    IInventory inventory,
    IPaymentGateway payments,
    IShipping shipping,
    IEmailSender email)
{
    public async Task<bool> PlaceOrderAsync(Cart cart, string cardToken)
    {
        await inventory.ReserveAsync(cart.Items);

        if (!await payments.ChargeAsync(cart.Total, cardToken))
        {
            await inventory.ReleaseAsync(cart.Items);
            return false;
        }

        var tracking = await shipping.BookAsync(cart);
        await email.SendConfirmationAsync(cart.CustomerEmail, tracking);
        return true;
    }
}`,
    example: "A hotel concierge is a facade. You ask for dinner and a taxi, and the concierge calls the restaurant and the cab company so you never deal with them.",
    followUps: [
      { q: "How do you handle a failure halfway through a facade's steps?", a: "Undo what already happened, like the example that releases the inventory when payment fails. Across services you cannot use one database transaction, so this becomes a saga with an undo step for each action. Publish events through an outbox so a crash does not lose a step." },
      { q: "Does a facade make testing easier or harder?", a: "Easier for callers, because they fake one facade instead of five services. The facade itself needs tests that fake each dependency and check the order of calls and the undo path. Keep it thin so those tests stay small." },
    ],
  },
  {
    id: "null-object-pattern",
    level: "Basic",
    q: "What is the Null Object pattern?",
    a: [
      "A Null Object is a real implementation of an interface that does nothing, or returns a safe default. You hand it out instead of null, so callers never need a null check.",
      "The framework already ships several. NullLogger<T>.Instance swallows log calls, Array.Empty<T>() and Enumerable.Empty<T>() replace null collections, and Stream.Null discards everything you write to it.",
      "Use it when doing nothing is a correct behavior, like no discount or no logging. Do not use it to hide a missing value that should be an error, because then bugs pass silently.",
    ],
    code: `public interface IDiscount
{
    decimal Apply(decimal price);
}

public sealed class PercentDiscount(decimal percent) : IDiscount
{
    public decimal Apply(decimal price) => price * (1 - percent / 100);
}

public sealed class NoDiscount : IDiscount
{
    public static readonly NoDiscount Instance = new();
    public decimal Apply(decimal price) => price;
}

IDiscount discount = coupon is null ? NoDiscount.Instance : new PercentDiscount(coupon.Percent);
var total = discount.Apply(subtotal); // no null check anywhere`,
    example: "A muted microphone in a video call works like a null object. The app still treats it like any microphone, it just sends silence, so nothing else has to check whether you have one.",
    followUps: [
      { q: "How does Null Object relate to nullable reference types in C#?", a: "Nullable reference types make the compiler warn you where a value can be null. Null Object removes the null in the first place by giving a safe stand in. Use both, mark truly optional values as nullable, and use a null object where doing nothing is the right behavior." },
      { q: "How would you register a null object in DI?", a: "Register it as the default implementation, for example AddSingleton with NoDiscount, and replace it with the real one when the feature is turned on. NullLogger works the same way in tests, where you pass it instead of building a logging setup." },
    ],
  },
  {
    id: "observer-pattern-events-iobservable",
    level: "Intermediate",
    q: "How do you implement the Observer pattern in C#? Compare events and IObservable<T>.",
    a: [
      "Observer lets one object notify many others when something happens, without knowing who they are. The subject raises a notification and every subscriber reacts.",
      "C# builds this into the language with events. You declare an event, subscribers attach handlers with +=, and the publisher invokes it. Always detach handlers with -= when the subscriber dies sooner than the publisher, or the publisher keeps the subscriber alive and you leak memory.",
      "IObservable<T> and IObserver<T> model a stream of values with OnNext, OnError and OnCompleted. Pair them with Reactive Extensions when you need to filter, throttle or combine streams. For simple notifications inside one class, an event is enough. For notifications across services, use a message broker instead.",
    ],
    code: `public sealed class OrderPlacedEventArgs(Guid orderId) : EventArgs
{
    public Guid OrderId { get; } = orderId;
}

public sealed class OrderService
{
    public event EventHandler<OrderPlacedEventArgs>? OrderPlaced;

    public void Place(Guid orderId)
    {
        // save the order, then notify
        OrderPlaced?.Invoke(this, new OrderPlacedEventArgs(orderId));
    }
}

var orders = new OrderService();
EventHandler<OrderPlacedEventArgs> sendEmail = (_, e) => Console.WriteLine($"Email for {e.OrderId}");

orders.OrderPlaced += sendEmail;
orders.Place(Guid.NewGuid());
orders.OrderPlaced -= sendEmail; // detach to avoid leaks`,
    example: "A YouTube channel is a subject. Subscribers get notified of each new video, and the creator never needs to know who they are.",
    followUps: [
      { q: "What happens if one event handler throws?", a: "An event calls its handlers one by one on the same thread, so an exception stops the rest from running and bubbles up to the publisher. If handlers must not affect each other, loop over GetInvocationList and wrap each call in a try catch. For important side effects, use a queue or an outbox instead of in process events." },
      { q: "How does the Observer pattern show up in Angular and React?", a: "Angular uses RxJS observables everywhere, like HttpClient results and form valueChanges, and newer code uses signals for state. React has no built in observable, so you lift state up, use context, or subscribe inside a useEffect and unsubscribe in its cleanup. In both, forgetting to unsubscribe leaks memory just like a C# event." },
    ],
  },
  {
    id: "abstract-factory-pattern",
    level: "Intermediate",
    q: "What is the Abstract Factory pattern, and how is it different from Factory Method?",
    a: [
      "Abstract Factory creates a family of related objects that must match each other. One factory interface has several create methods, and each concrete factory returns a set of products built to work together.",
      "A classic example is cloud storage. The Azure factory returns a Blob Storage client and a Service Bus queue, and the AWS factory returns an S3 client and an SQS queue. You never mix an Azure queue with an S3 bucket by mistake.",
      "Factory Method creates one product through inheritance and an overridden method. Abstract Factory creates several related products through composition, because you inject the factory object. In practice you register the right factory in DI once, based on configuration.",
    ],
    code: `public interface ICloudFactory
{
    IBlobStore CreateBlobStore();
    IMessageQueue CreateQueue();
}

public sealed class AzureFactory : ICloudFactory
{
    public IBlobStore CreateBlobStore() => new AzureBlobStore();
    public IMessageQueue CreateQueue() => new ServiceBusQueue();
}

public sealed class AwsFactory : ICloudFactory
{
    public IBlobStore CreateBlobStore() => new S3BlobStore();
    public IMessageQueue CreateQueue() => new SqsQueue();
}

if (builder.Configuration["Cloud"] == "Aws")
    builder.Services.AddSingleton<ICloudFactory, AwsFactory>();
else
    builder.Services.AddSingleton<ICloudFactory, AzureFactory>();`,
    followUps: [
      { q: "What is the downside of Abstract Factory?", a: "Adding a new product type means changing the factory interface and every concrete factory. With two clouds that is fine, with ten it hurts. It is also a layer you do not need if you only ever run on one provider." },
      { q: "How would you test code that depends on ICloudFactory?", a: "Inject a fake factory that returns in memory versions of the blob store and the queue, so tests run with no cloud account. Then add a few integration tests per real factory, for example with Azurite for Azure Storage or LocalStack for AWS." },
    ],
  },
  {
    id: "prototype-pattern-records",
    level: "Intermediate",
    q: "What is the Prototype pattern, and how do records help with it?",
    a: [
      "Prototype creates a new object by copying an existing one, then changing a few values. You use it when building from scratch is costly or when you want a known good template to start from.",
      "Records give you this for free. The with expression copies every property and lets you override the ones you name. You get a new instance and the original never changes.",
      "Watch out, because the copy is shallow. A list or a mutable class inside the record is shared between the original and the copy. Copy those members yourself, or use immutable collections so sharing is safe.",
    ],
    code: `public record Address(string City, string Zip);
public record Customer(string Name, Address Address, List<string> Tags);

var template = new Customer("Default", new Address("Pune", "411001"), ["new"]);

// Shallow copy: Tags points to the same list
var sam = template with { Name = "Sam" };

// Copy the mutable member yourself
var priya = template with { Name = "Priya", Tags = [.. template.Tags] };
priya.Tags.Add("vip"); // template.Tags is untouched`,
    example: "It is like copying last month's invoice and changing the date and the amount. Everything else, like the address and the tax settings, carries over.",
    followUps: [
      { q: "How do you make a deep copy in C#?", a: "There is no built in deep clone. You copy nested members by hand, as the example does with Tags, or write a copy constructor. Serializing and deserializing with System.Text.Json works for simple data but is slow and drops anything it cannot serialize. Immutable types avoid the problem, because shared parts can never change." },
      { q: "Should you implement ICloneable?", a: "Usually not. ICloneable has one Clone method that returns object, and it does not say whether the copy is shallow or deep. Microsoft's design guidelines advise against it in public APIs. A record with a with expression or a typed Copy method is clearer." },
    ],
  },
  {
    id: "decorator-pattern-scrutor",
    level: "Intermediate",
    q: "What is the Decorator pattern, and how do you register decorators in ASP.NET Core DI?",
    a: [
      "A decorator implements the same interface as the class it wraps and adds behavior before or after calling it. Caching, logging, retries and metrics fit this well, because the real service stays focused on its own job.",
      "You can stack decorators. A cached service can wrap a logged service that wraps the real one, and the caller still sees one IProductService.",
      "The built in container has no decorate method, so most teams use Scrutor. You register the real service, then call Decorate, and Scrutor swaps the registration so every consumer gets the wrapper with the original injected inside. Without Scrutor you register a factory lambda that builds the chain by hand.",
    ],
    code: `public interface IProductService
{
    Task<Product?> GetAsync(int id);
}

public sealed class ProductService(AppDbContext db) : IProductService
{
    public Task<Product?> GetAsync(int id) => db.Products.FindAsync(id).AsTask();
}

public sealed class CachedProductService(IProductService inner, IMemoryCache cache) : IProductService
{
    public Task<Product?> GetAsync(int id) =>
        cache.GetOrCreateAsync($"product:{id}", entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5);
            return inner.GetAsync(id);
        });
}

builder.Services.AddMemoryCache();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.Decorate<IProductService, CachedProductService>(); // Scrutor`,
    example: "Think of a coffee order with an extra shot and oat milk. Each extra wraps the coffee and adds to the price, and the barista still hands you one coffee.",
    followUps: [
      { q: "Does the order of decorators matter?", a: "Yes. If caching wraps logging, cache hits never get logged. If logging wraps caching, every call gets logged, hit or miss. Decide what each layer should see and register them in that order." },
      { q: "How does a decorator compare with middleware or a MediatR pipeline behavior?", a: "All three wrap a call with extra behavior. Middleware wraps HTTP requests, a pipeline behavior wraps every MediatR handler, and a decorator wraps one specific interface. Use a decorator when the extra behavior belongs to one service, like caching product lookups." },
    ],
  },
  {
    id: "proxy-pattern",
    level: "Intermediate",
    q: "What is the Proxy pattern, and how is it different from Decorator?",
    a: [
      "A proxy stands in for another object and controls access to it. It can check permissions, create the real object only when needed, or forward the call to another process or machine.",
      "You meet proxies daily in .NET. EF Core lazy loading proxies load navigation properties on first access, gRPC and WCF clients are remote proxies, and DispatchProxy lets you generate one at run time.",
      "Structurally a proxy and a decorator look the same, since both wrap an object behind the same interface. The difference is intent. A decorator adds behavior and you often stack several. A proxy decides whether and when the real call happens.",
    ],
    code: `public interface IReportService
{
    Task<byte[]> GenerateAsync(int reportId);
}

// Protection proxy
public sealed class SecuredReportService(
    IReportService inner,
    IHttpContextAccessor http) : IReportService
{
    public Task<byte[]> GenerateAsync(int reportId)
    {
        var user = http.HttpContext?.User;
        if (user?.IsInRole("Finance") != true)
            throw new UnauthorizedAccessException("Finance role required.");

        return inner.GenerateAsync(reportId);
    }
}`,
    example: "A bank card is a proxy for your account. The card machine talks to the card, and the bank checks your PIN and balance before any money moves.",
    followUps: [
      { q: "What is a virtual proxy?", a: "A virtual proxy waits to create a costly object until the first time someone uses it. Lazy<T> is the simplest version in .NET. EF Core lazy loading is another, because the navigation stays unloaded until you touch it." },
      { q: "How does DispatchProxy work?", a: "You subclass DispatchProxy and override Invoke, which receives the method and the arguments of every call. DispatchProxy.Create builds a type at run time that implements your interface and sends every call to Invoke. It is handy for logging or timing every method, but it relies on reflection, so it runs slower than a handwritten wrapper." },
    ],
  },
  {
    id: "composite-pattern",
    level: "Intermediate",
    q: "What is the Composite pattern?",
    a: [
      "Composite lets you treat a single object and a group of objects the same way. Both implement one interface, and a group simply holds children of that same interface.",
      "It fits any tree. A product bundle holds items and other bundles, a menu holds items and submenus, and a folder holds files and folders. The caller asks for the price or the size and never checks whether it holds a leaf or a group.",
      "Recursion does the work. A group asks each child for its value and combines the results. Keep the shared interface small, because operations that only make sense on groups, like Add, do not belong on a leaf.",
    ],
    code: `public interface IPriced
{
    decimal Price { get; }
}

public sealed record Item(string Name, decimal Price) : IPriced;

public sealed class Bundle(decimal discountPercent) : IPriced
{
    private readonly List<IPriced> _children = [];

    public Bundle Add(IPriced child) { _children.Add(child); return this; }

    public decimal Price => _children.Sum(c => c.Price) * (1 - discountPercent / 100);
}

var gaming = new Bundle(10)
    .Add(new Item("Console", 400m))
    .Add(new Bundle(5).Add(new Item("Pad", 60m)).Add(new Item("Game", 70m)));

Console.WriteLine(gaming.Price);`,
    followUps: [
      { q: "How do you stop a group from containing itself and looping forever?", a: "Check in Add that the child is not the group itself or one of its parents. Or track visited nodes while you walk the tree. For trees stored in a database, a recursive query with a depth limit does the same job." },
      { q: "How would you store a composite tree with EF Core?", a: "Use a self referencing entity with a ParentId and a Children collection. For small trees, load all rows in one query and build the structure in memory, because Include cannot follow a tree to any depth. For deep trees on SQL Server, a recursive CTE or the hierarchyid type works well." },
    ],
  },
  {
    id: "command-pattern",
    level: "Intermediate",
    q: "What is the Command pattern?",
    a: [
      "Command turns a request into an object. The object holds everything needed to run the action later, so you can queue it, log it, retry it or undo it.",
      "The classic use is undo in an editor. Each command knows how to execute and how to reverse itself, and the editor keeps a stack of the commands it ran.",
      "In web apps you see the same idea in a different form. A MediatR request, a message on a queue and a Hangfire job are all commands. They carry the data for one action and a separate handler runs it.",
    ],
    code: `public interface IEditorCommand
{
    void Execute();
    void Undo();
}

public sealed class InsertText(StringBuilder doc, string text) : IEditorCommand
{
    public void Execute() => doc.Append(text);
    public void Undo() => doc.Remove(doc.Length - text.Length, text.Length);
}

public sealed class Editor
{
    private readonly Stack<IEditorCommand> _history = new();
    public StringBuilder Doc { get; } = new();

    public void Run(IEditorCommand command)
    {
        command.Execute();
        _history.Push(command);
    }

    public void Undo()
    {
        if (_history.TryPop(out var last)) last.Undo();
    }
}`,
    example: "A restaurant order ticket is a command. The waiter writes it down, the kitchen picks it up later, and if the guest changes their mind someone can cancel the ticket.",
    followUps: [
      { q: "How do you make commands safe to retry?", a: "Make the handler idempotent, so running the same command twice has the same effect as running it once. Give each command a unique ID and store the IDs you already processed, or use natural keys and upserts. Queues like Azure Service Bus deliver at least once, so you need this anyway." },
      { q: "How do you undo a command that already called an external system?", a: "You cannot roll back a sent email or a captured payment. You run a compensating command instead, like a refund for a charge. Plan these pairs up front for any command that reaches outside your system." },
    ],
  },
  {
    id: "template-method-pattern",
    level: "Intermediate",
    q: "What is the Template Method pattern?",
    a: [
      "Template Method puts the fixed steps of an algorithm in a base class method and leaves some steps for subclasses to fill in. The base class owns the order, and subclasses own the details.",
      "BackgroundService is a good example from the framework. It handles start, stop and cancellation, and you only override ExecuteAsync. Abstract steps force a subclass to supply them, and virtual steps give a default the subclass may replace.",
      "The downside is inheritance. Each variation needs a new subclass, and you cannot change steps at run time. When the steps vary on their own, inject them as strategies instead.",
    ],
    code: `public abstract class ImportJob<TRow>
{
    // The template: order is fixed here
    public async Task RunAsync(Stream input, CancellationToken ct)
    {
        var rows = await ParseAsync(input, ct);
        var valid = rows.Where(Validate).ToList();
        await SaveAsync(valid, ct);
    }

    protected abstract Task<IReadOnlyList<TRow>> ParseAsync(Stream input, CancellationToken ct);
    protected virtual bool Validate(TRow row) => true;
    protected abstract Task SaveAsync(IReadOnlyList<TRow> rows, CancellationToken ct);
}

public sealed class CustomerImport(AppDbContext db) : ImportJob<Customer>
{
    protected override Task<IReadOnlyList<Customer>> ParseAsync(Stream input, CancellationToken ct)
        => CsvParser.ReadAsync<Customer>(input, ct);

    protected override bool Validate(Customer c) => !string.IsNullOrWhiteSpace(c.Email);

    protected override Task SaveAsync(IReadOnlyList<Customer> rows, CancellationToken ct)
    {
        db.Customers.AddRange(rows);
        return db.SaveChangesAsync(ct);
    }
}`,
    example: "A hiring process is a template. Every role goes through screening, interview and offer in that order, but the interview step looks different for a developer and a designer.",
    followUps: [
      { q: "How would you rewrite the import job with composition instead?", a: "Turn parse, validate and save into their own interfaces, like IParser and IValidator, and inject them into one ImportJob class. The job still fixes the order, but you mix and match steps without subclasses, and you test each step alone. That is the Strategy pattern doing the job of Template Method." },
      { q: "What is a hook method?", a: "A hook is a virtual method with an empty or default body that subclasses may override, like Validate returning true in the example. It gives subclasses an optional extension point without forcing them to write anything." },
    ],
  },
  {
    id: "chain-of-responsibility-middleware",
    level: "Intermediate",
    q: "What is the Chain of Responsibility pattern, and how does ASP.NET Core middleware use it?",
    a: [
      "Chain of Responsibility passes a request along a line of handlers. Each handler either deals with it and stops, or does some work and passes it to the next one.",
      "The ASP.NET Core pipeline works exactly like this. Every middleware receives the HttpContext and a next delegate. It can run code before next, call next, run code after it, or skip next to end the request early. That early exit is how authentication and static files short circuit a request.",
      "HttpClient uses the same idea for outgoing calls with DelegatingHandler. Order matters in both chains, so you register handlers in the order you want them to run.",
    ],
    code: `app.Use(async (context, next) =>
{
    if (!context.Request.Headers.ContainsKey("X-Api-Key"))
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return; // short circuit, later middleware never runs
    }

    var started = Stopwatch.GetTimestamp();
    await next(context);
    var ms = Stopwatch.GetElapsedTime(started).TotalMilliseconds;
    app.Logger.LogInformation("{Path} took {Ms} ms", context.Request.Path, ms);
});`,
    example: "Airport security is a chain. Check in, passport control and the gate each check one thing, and any of them can stop you before you reach the plane.",
    followUps: [
      { q: "Can you give an example where middleware order breaks things?", a: "Each middleware only sees requests that earlier ones let through. UseAuthentication must run before UseAuthorization, or authorization sees an anonymous user and rejects everyone. Exception handling goes first, so it catches errors from everything after it." },
      { q: "How do you write a DelegatingHandler for HttpClient?", a: "Subclass DelegatingHandler and override SendAsync. Do your work, like adding an auth header or logging, then call the base SendAsync to pass the request on. Register it with AddHttpMessageHandler on a typed or named client." },
    ],
  },
  {
    id: "anti-patterns-god-class-service-locator",
    level: "Intermediate",
    q: "What are the God class and service locator anti patterns?",
    a: [
      "A God class knows and does too much. You spot it by thousands of lines, a dozen injected services and a name like Manager or Helper. Every change touches it, merges conflict on it, and nobody can test it in isolation. Split it by responsibility into small classes that each have one reason to change.",
      "Service locator means a class pulls its dependencies out of a container at run time, usually through IServiceProvider, instead of declaring them in the constructor. The class compiles fine, but you cannot see what it needs, tests must build a whole container, and a missing registration only fails when that line runs.",
      "Constructor injection fixes this. Dependencies show up in the signature, and a long constructor becomes a visible warning that the class does too much. Resolving from IServiceProvider is still fine inside factories and startup code at the composition root.",
    ],
    code: `// Service locator: needs are hidden
public sealed class InvoiceService(IServiceProvider sp)
{
    public Task SendAsync(Invoice invoice)
    {
        var email = sp.GetRequiredService<IEmailSender>();
        return email.SendAsync(invoice.CustomerEmail, "Your invoice");
    }
}

// Constructor injection: needs are explicit and easy to fake in tests
public sealed class InvoiceService2(IEmailSender email)
{
    public Task SendAsync(Invoice invoice) =>
        email.SendAsync(invoice.CustomerEmail, "Your invoice");
}`,
    example: "A God class is like one employee who handles sales, payroll and IT support. Everything works until they go on holiday, and then nobody knows how anything runs.",
    followUps: [
      { q: "How do you safely break up a God class?", a: "First add tests around its current behavior, so you know when you break something. Then move one responsibility at a time into a new class, inject it, and keep the old public methods calling the new class until every caller moves. Small steps with green tests beat a big rewrite." },
      { q: "How many constructor parameters is too many?", a: "There is no hard rule, but more than four or five deserves a look. Check whether the class has more than one job, or whether a few parameters always travel together and belong in one object. Moving them into a service locator only hides the problem." },
    ],
  },
  {
    id: "state-pattern",
    level: "Advanced",
    q: "What is the State pattern, and how is it different from Strategy?",
    a: [
      "State lets an object change its behavior when its internal state changes. Each state becomes a class, and the object delegates calls to its current state. This replaces long switch statements on a status field that grow with every new rule.",
      "An order is the classic case. Pending can be paid or cancelled, Paid can be shipped, and Shipped cannot be cancelled. Each state class returns the next state or throws, so illegal transitions cannot happen.",
      "Strategy and State share the same structure but differ in who changes what. With Strategy the client picks one algorithm and it stays put. With State the states themselves decide the next state as the object moves through its life. For small state machines, a switch expression over an enum is often clearer, and the Stateless library helps with large ones.",
    ],
    code: `public interface IOrderState
{
    IOrderState Pay();
    IOrderState Ship();
    IOrderState Cancel();
}

public sealed class Pending : IOrderState
{
    public IOrderState Pay() => new Paid();
    public IOrderState Ship() => throw new InvalidOperationException("Pay first.");
    public IOrderState Cancel() => new Cancelled();
}

public sealed class Paid : IOrderState
{
    public IOrderState Pay() => throw new InvalidOperationException("Already paid.");
    public IOrderState Ship() => new Shipped();
    public IOrderState Cancel() => new Cancelled();
}

public sealed class Shipped : IOrderState
{
    public IOrderState Pay() => throw new InvalidOperationException("Already paid.");
    public IOrderState Ship() => throw new InvalidOperationException("Already shipped.");
    public IOrderState Cancel() => throw new InvalidOperationException("Too late to cancel.");
}

public sealed class Cancelled : IOrderState
{
    public IOrderState Pay() => throw new InvalidOperationException("Order cancelled.");
    public IOrderState Ship() => throw new InvalidOperationException("Order cancelled.");
    public IOrderState Cancel() => this;
}

public sealed class Order
{
    public IOrderState State { get; private set; } = new Pending();
    public void Pay() => State = State.Pay();
    public void Ship() => State = State.Ship();
    public void Cancel() => State = State.Cancel();
}`,
    followUps: [
      { q: "How would you save an order's state in the database?", a: "Store a status column, usually an enum saved as a string, and rebuild the state object from it when you load the order. The state classes hold behavior, not data, so they need no tables. An EF Core value conversion maps the enum for you." },
      { q: "What does the Stateless library give you?", a: "Stateless lets you declare states, triggers and allowed transitions in one fluent configuration instead of a class per state. You can add guards and entry and exit actions, and export the machine as a diagram. It suits workflows with many states, where a class per state gets heavy." },
    ],
  },
  {
    id: "mediator-pattern-mediatr",
    level: "Advanced",
    q: "What is the Mediator pattern, and what does MediatR give you?",
    a: [
      "Mediator stops objects from calling each other directly. They send messages to a mediator, and the mediator routes each message to whoever handles it. Senders and handlers then know nothing about each other.",
      "MediatR applies this inside one process. A controller or endpoint sends a request object, and MediatR finds the one handler for it. Pipeline behaviors wrap every handler, so validation, logging and transactions live in one place instead of in every handler.",
      "Know the costs. You add indirection, because go to definition on Send no longer lands on the handler. MediatR moved to a commercial license in 2025, with a free tier for small companies, so check the terms before you add it. Small apps often do fine calling a handler class directly, or with a free alternative such as Wolverine or a source generated mediator.",
    ],
    code: `public record GetOrder(Guid Id) : IRequest<OrderDto?>;
public record OrderDto(Guid Id, decimal Total);

public sealed class GetOrderHandler(AppDbContext db) : IRequestHandler<GetOrder, OrderDto?>
{
    public Task<OrderDto?> Handle(GetOrder request, CancellationToken ct) =>
        db.Orders
            .Where(o => o.Id == request.Id)
            .Select(o => new OrderDto(o.Id, o.Total))
            .FirstOrDefaultAsync(ct);
}

builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssemblyContaining<Program>());

app.MapGet("/orders/{id:guid}", async (Guid id, ISender sender) =>
    await sender.Send(new GetOrder(id)) is { } order
        ? Results.Ok(order)
        : Results.NotFound());`,
    example: "An air traffic control tower is a mediator. Pilots talk to the tower, not to each other, and the tower decides who lands next.",
    followUps: [
      { q: "What is a pipeline behavior, and what would you put in one?", a: "A pipeline behavior runs code before and after every handler, like middleware for MediatR requests. Common uses are validation with FluentValidation, logging with timing, and opening a transaction for commands. You write it once and every handler gets it." },
      { q: "What is the difference between Send and Publish in MediatR?", a: "Send goes to exactly one handler and can return a result, which fits commands and queries. Publish sends a notification to zero or more handlers and returns nothing. Publish runs in process, so if a handler fails or the app crashes, nothing retries it." },
    ],
  },
  {
    id: "cqrs-pattern",
    level: "Advanced",
    q: "What is CQRS, and when is it worth it?",
    a: [
      "CQRS stands for Command Query Responsibility Segregation. Commands change state and return little or nothing. Queries return data and never change anything. You give each side its own model instead of forcing one model to do both jobs.",
      "The simple version uses one database. Commands load the rich domain model, enforce the rules and save in one transaction. Queries skip the domain model, use AsNoTracking or Dapper, and project straight into the DTO the screen needs. This alone removes a lot of awkward mapping.",
      "The heavy version uses separate read and write stores, often kept in sync by events, so you can scale and shape reads independently. That brings eventual consistency, so a user may not see their own change for a moment. Start with the simple split and move to separate stores only when read load or query shape really demands it.",
    ],
    code: `// Command side: domain rules, one transaction
public record PlaceOrder(Guid CustomerId, List<OrderLine> Lines);

public sealed class PlaceOrderHandler(AppDbContext db)
{
    public async Task<Guid> HandleAsync(PlaceOrder cmd, CancellationToken ct)
    {
        var order = Order.Create(cmd.CustomerId, cmd.Lines);
        db.Orders.Add(order);
        await db.SaveChangesAsync(ct);
        return order.Id;
    }
}

// Query side: no domain model, read only projection
public record OrderSummary(Guid Id, decimal Total, string Status);

public sealed class OrderQueries(AppDbContext db)
{
    public Task<List<OrderSummary>> ForCustomerAsync(Guid customerId, CancellationToken ct) =>
        db.Orders.AsNoTracking()
            .Where(o => o.CustomerId == customerId)
            .Select(o => new OrderSummary(o.Id, o.Total, o.Status.ToString()))
            .ToListAsync(ct);
}`,
    example: "Think of a shop where the stock room handles deliveries and sales, while the shop window shows what is available. The window is a read copy that can lag a little behind the stock room.",
    followUps: [
      { q: "Is CQRS the same as event sourcing?", a: "No. CQRS splits reads from writes. Event sourcing stores every change as an event and rebuilds state by replaying the events. They often appear together because events are a handy way to update read models, but each works without the other." },
      { q: "How do you handle eventual consistency in the UI?", a: "After a command, show the result from the command response, or update the screen optimistically, instead of reading the lagging read model straight away. You can also return a version number and poll until the read side catches up. Tell product owners which screens can be a few seconds behind." },
    ],
  },
  {
    id: "specification-pattern",
    level: "Advanced",
    q: "What is the Specification pattern?",
    a: [
      "A specification wraps one business rule about an entity in its own class, like overdue invoice or active premium customer. You name the rule once and reuse it everywhere instead of copying the same Where clause into five queries.",
      "In C# you build it on Expression<Func<T, bool>>, not on a plain Func. EF Core can translate an expression into SQL, so the filter runs in the database. The same specification can also check a single object in memory by compiling the expression.",
      "Combining specifications with And or Or needs expression tree rewriting, which is where a library like Ardalis.Specification helps. If a rule appears in only one query, skip the pattern and write the Where clause.",
    ],
    code: `public abstract class Specification<T>
{
    public abstract Expression<Func<T, bool>> ToExpression();

    public bool IsSatisfiedBy(T entity) => ToExpression().Compile()(entity);
}

public sealed class OverdueInvoices(DateOnly today) : Specification<Invoice>
{
    public override Expression<Func<Invoice, bool>> ToExpression() =>
        i => !i.IsPaid && i.DueDate < today;
}

var today = DateOnly.FromDateTime(DateTime.UtcNow);
var overdue = await db.Invoices
    .Where(new OverdueInvoices(today).ToExpression()) // translated to SQL
    .ToListAsync(ct);`,
    example: "A specification is like a saved filter in your email app. You define unread mail from your manager once and apply it wherever you need it.",
    followUps: [
      { q: "How does Specification work with a repository?", a: "A repository can take a specification as its query argument instead of growing one method per query. Ardalis.Specification works this way, and its specs can also carry Include, ordering and paging. The repository stays small, and each query rule gets a name you can reuse." },
      { q: "How do you test a specification?", a: "Test it in memory with IsSatisfiedBy against a few objects, one that matches and one that does not. Then add an integration test that runs it through EF Core, because an expression that works in memory can still fail to translate into SQL." },
    ],
  },
  {
    id: "unit-of-work-pattern",
    level: "Advanced",
    q: "What is the Unit of Work pattern, and how does EF Core give it to you?",
    a: [
      "Unit of Work tracks every change you make during one business operation and commits them together, or not at all. A bank transfer is the classic case. The debit, the credit and the ledger entry must all succeed or all roll back.",
      "EF Core's DbContext is a unit of work. The change tracker records each insert, update and delete, and one call to SaveChangesAsync writes them in a single database transaction. Keep the DbContext scoped per request so each request gets its own unit of work.",
      "When one operation needs several SaveChanges calls, or raw SQL next to EF Core, open an explicit transaction with BeginTransactionAsync. If you enable retries on failure, wrap that transaction in the execution strategy so a retry replays the whole unit, not half of it.",
    ],
    code: `public sealed class TransferFunds(BankDbContext db)
{
    public async Task RunAsync(Guid from, Guid to, decimal amount, CancellationToken ct)
    {
        var source = await db.Accounts.SingleAsync(a => a.Id == from, ct);
        var target = await db.Accounts.SingleAsync(a => a.Id == to, ct);

        source.Withdraw(amount);
        target.Deposit(amount);
        db.Ledger.Add(new LedgerEntry(from, to, amount));

        await db.SaveChangesAsync(ct); // one transaction for all three changes
    }
}

// Several saves in one unit, safe with retries
var strategy = db.Database.CreateExecutionStrategy();
await strategy.ExecuteAsync(async () =>
{
    await using var tx = await db.Database.BeginTransactionAsync(ct);
    await db.SaveChangesAsync(ct);
    await db.Database.ExecuteSqlRawAsync("EXEC dbo.RebuildBalances", ct);
    await tx.CommitAsync(ct);
});`,
    followUps: [
      { q: "What happens if SaveChangesAsync fails partway through?", a: "The transaction rolls back, so none of the changes reach the database. The change tracker still holds the pending changes, so you can fix the problem and retry, or throw the context away. In a web request you usually let the error bubble up, and the scoped context gets disposed." },
      { q: "How do you keep a database change and a queue message consistent?", a: "Use the outbox pattern. Save the message to an outbox table in the same transaction as your business data, then a background worker sends it to the queue and marks it done. Libraries like MassTransit and Wolverine ship an outbox you can switch on." },
    ],
  },
  {
    id: "choosing-a-pattern-over-engineering",
    level: "Advanced",
    q: "How do you pick a design pattern, and when is a pattern over engineering?",
    a: [
      "Start from the problem, never from the pattern. Write the simplest code that works, and when a real pain shows up, like a switch that grows every sprint or a class you cannot test, look for the pattern that removes that exact pain.",
      "Some signals help. Many branches on a type or key suggest Strategy. Cross cutting work like caching or retries suggests Decorator or a pipeline behavior. A status field with transition rules suggests State. A vendor SDK you might replace suggests Adapter.",
      "A pattern is over engineering when it solves a problem you do not have yet. An interface with one implementation and no test need, a factory that creates one type, or a generic repository over EF Core all add files and indirection with no payoff. Follow the rule of three, so you extract the abstraction on the third repetition, not the first.",
      "In an interview, show the trade off. Name the pattern, say what it costs in extra classes and indirection, and say what would make you remove it again.",
    ],
    example: "Say your payment code has an if for card, then PayPal, then UPI, and next sprint adds wallets. That growing chain of branches is the pain that tells you Strategy is worth it now.",
    followUps: [
      { q: "Tell me about a time you removed a pattern.", a: "Interviewers love this one. Describe a real case, like a generic repository or a factory with one product that only added files, how you showed it had no payoff, and what the code looked like after. It shows judgment, not just pattern knowledge." },
      { q: "How do you convince a teammate that a pattern is overkill?", a: "Talk about the cost in their code, not theory. Show the extra files and jumps a reader must follow, and ask which real requirement needs that flexibility today. Offer to add it when the need shows up, since that refactor is usually small." },
    ],
  },
];

export default questions;
