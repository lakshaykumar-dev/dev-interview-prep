import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-is-dotnet",
    level: "Basic",
    q: "What is .NET?",
    a: [
      ".NET is a free, open source platform from Microsoft for building apps in C#, F# and Visual Basic that run on Windows, Linux and macOS.",
      "It has three main parts. A runtime that runs your code, a large base class library for files, collections, HTTP and more, and an SDK with the compiler and the dotnet command line tool. You use it for web APIs, desktop apps, mobile apps, cloud services and games.",
      "Today the name .NET means the modern cross platform version, and .NET 10 is the current long term support release. The old Windows only .NET Framework 4.8 still gets security fixes, but you start new projects on .NET 10.",
      "A common follow up asks about release support. Even numbered releases are LTS with three years of support, and odd numbered releases are STS with two years.",
    ],
  },
  {
    id: "managed-vs-unmanaged-code",
    level: "Basic",
    q: "What is the difference between managed and unmanaged code?",
    a: [
      "Managed code runs under the control of the CLR. Unmanaged code runs directly on the operating system with no runtime looking after it.",
      "With managed code, the CLR frees memory, checks types and stops you from reading past the end of an array. Unmanaged code, like a C++ DLL or a Win32 API, makes you allocate and free memory yourself, and one mistake corrupts memory or leaks it.",
      "You call unmanaged code from C# through P/Invoke. In modern .NET, the LibraryImport attribute generates that glue code at compile time.",
      "Interviewers often follow up with unmanaged resources. A file handle or a socket is unmanaged even in a C# app, so you release it with Dispose instead of waiting for the GC.",
    ],
    code: `using System.Runtime.InteropServices;

public static partial class Native
{
    [LibraryImport("user32.dll", StringMarshalling = StringMarshalling.Utf16)]
    public static partial int MessageBoxW(IntPtr hWnd, string text, string caption, uint type);
}

Native.MessageBoxW(IntPtr.Zero, "Hello from C#", "Demo", 0);`,
  },
  {
    id: "csharp-program-structure",
    level: "Basic",
    q: "What is the basic structure of a C# program?",
    a: [
      "A C# program is a set of using directives, a namespace and types like classes, with one entry point where execution starts.",
      "The classic entry point is a static Main method inside a class. Since C# 9 you also write top level statements, where you put code straight in Program.cs and the compiler generates Main for you. Only one file in a project holds top level statements.",
      "New project templates use top level statements, so a console app starts as one line. Implicit usings and file scoped namespaces cut even more ceremony.",
      "A follow up asks how you read command line arguments in top level code. You use the args variable, which the compiler provides for you.",
    ],
    code: `// Classic style
using System;

namespace Hello;

public class Program
{
    public static void Main(string[] args)
    {
        Console.WriteLine("Hello");
    }
}

// Top level statements, the whole Program.cs
Console.WriteLine($"Hello, you passed {args.Length} args");`,
  },
  {
    id: "what-is-the-clr",
    level: "Basic",
    q: "What is the CLR?",
    a: [
      "The CLR (Common Language Runtime) is the engine that runs your .NET code.",
      "Your C# compiles to IL, a middle language. When the app runs, the JIT compiler turns that IL into machine code for your CPU. The CLR also handles memory, garbage collection, type safety and exceptions for you.",
      "Think of it as a manager that sits between your code and the operating system. You write the logic. The CLR does the housekeeping.",
      "A common follow up asks about Native AOT. With AOT, .NET compiles your app to machine code ahead of time, so you skip the JIT at startup.",
    ],
  },
  {
    id: "value-vs-reference-types",
    level: "Basic",
    q: "What is the difference between value types and reference types?",
    a: [
      "A value type holds its data directly. A reference type holds a pointer to data that lives on the heap.",
      "When you copy a value type like int or a struct, you get a full independent copy. When you copy a reference type like a class, both variables point to the same object, so a change through one shows up in the other.",
      "Local value types usually live on the stack, but that is a detail. Say what matters in the interview. Value types copy the data, reference types copy the address.",
    ],
    code: `int a = 5;
int b = a;   // copy of the value
b = 10;      // a is still 5

var p1 = new Person { Name = "Sam" };
var p2 = p1; // copy of the reference
p2.Name = "Ana"; // p1.Name is now "Ana" too`,
  },
  {
    id: "class-vs-struct-vs-record",
    level: "Basic",
    q: "When do you use a class, a struct, or a record?",
    a: [
      "Use a class for most objects, a struct for tiny values, and a record for data you compare by value.",
      "A class is a reference type with identity. Two Customer objects with the same fields are still two different customers. A struct is a value type, so keep it small and immutable, like a Point or a Money amount.",
      "A record gives you value equality, a readable ToString and the with expression for free. Two records with the same data are equal. That makes records great for DTOs and messages.",
    ],
    code: `public record Order(int Id, decimal Total);

var o1 = new Order(1, 50m);
var o2 = new Order(1, 50m);
Console.WriteLine(o1 == o2); // True

var o3 = o1 with { Total = 75m }; // copy with one change`,
  },
  {
    id: "four-pillars-of-oop",
    level: "Basic",
    q: "Explain the four pillars of OOP with simple examples.",
    a: [
      "The four pillars are encapsulation, abstraction, inheritance and polymorphism.",
      "Encapsulation means you hide data behind methods, like a bank account that only changes its balance through Deposit. Abstraction means you show only what the caller needs, like a car with a pedal instead of exposed engine parts.",
      "Inheritance lets a class reuse another class, so a SavingsAccount extends Account. Polymorphism lets you call the same method on different types and get the right behavior for each one.",
      "Interviewers often ask for a real example from your code. Have one ready, like a payment service with Card and Upi classes behind one interface.",
    ],
  },
  {
    id: "interface-vs-abstract-class",
    level: "Basic",
    q: "What is the difference between an interface and an abstract class?",
    a: [
      "An interface defines a contract. An abstract class gives a partial base implementation that subclasses finish.",
      "A class implements many interfaces but inherits only one class. An abstract class holds fields, constructors and shared logic. An interface holds no instance state, though modern C# allows default method bodies.",
      "Pick an interface when unrelated types share a capability, like IComparable or ILogger. Pick an abstract class when related types share real code and state. In practice, most DI code in .NET uses interfaces.",
    ],
  },
  {
    id: "string-vs-stringbuilder",
    level: "Basic",
    q: "Why use StringBuilder instead of string concatenation?",
    a: [
      "Strings are immutable, so every concatenation creates a new string. StringBuilder edits one buffer in place.",
      "If you join strings inside a loop of 10,000 items, you create 10,000 throwaway strings. That wastes memory and keeps the garbage collector busy. StringBuilder grows its buffer and builds the result once.",
      "For two or three pieces, plain concatenation or interpolation is fine and easier to read. Reach for StringBuilder when you build text in a loop.",
    ],
    code: `var sb = new StringBuilder();
foreach (var item in items)
{
    sb.Append(item.Name).Append(',');
}
string csv = sb.ToString();`,
  },
  {
    id: "array-list-dictionary",
    level: "Basic",
    q: "When do you use an array, a List, a Dictionary or a HashSet?",
    a: [
      "Use an array for a fixed size, a List for a growing sequence, a Dictionary for lookups by key and a HashSet for unique items.",
      "A List gives fast access by index and grows as you add. A Dictionary finds a value by key in constant time on average, so it beats searching a List over and over. A HashSet answers \"is this item here\" very fast and drops duplicates.",
      "A common follow up asks why a lookup in a List is slow. The List checks items one by one, so the cost grows with the list size. A Dictionary jumps straight to the right bucket using the hash code.",
    ],
  },
  {
    id: "what-is-linq",
    level: "Basic",
    q: "What is LINQ and what does deferred execution mean?",
    a: [
      "LINQ lets you query collections with methods like Where, Select and OrderBy instead of writing loops.",
      "Most LINQ queries do not run when you write them. They run when you loop over the result or call ToList, Count or First. This is deferred execution.",
      "This matters. If you loop over the same query twice, it runs twice. If the source changes in between, you get different results. Call ToList once when you need a stable snapshot.",
    ],
    code: `var adults = people.Where(p => p.Age >= 18); // nothing runs yet

people.Add(new Person { Age = 30 });

var list = adults.ToList(); // runs now, includes the new person`,
  },
  {
    id: "exceptions-and-using",
    level: "Basic",
    q: "How do you handle exceptions and clean up resources in C#?",
    a: [
      "Catch exceptions you can handle with try and catch, and release resources with using.",
      "Catch specific exceptions, not a bare Exception, unless you log and rethrow. Use throw on its own to rethrow, because throw ex resets the stack trace and hides where the bug started.",
      "The using statement calls Dispose for you, even when an exception happens. Use it for files, database connections and anything that implements IDisposable.",
    ],
    code: `try
{
    using var conn = new SqlConnection(connString);
    conn.Open();
    // work with the connection
}
catch (SqlException ex)
{
    logger.LogError(ex, "Database call failed");
    throw; // keeps the original stack trace
}`,
  },
  {
    id: "types-of-classes",
    level: "Basic",
    q: "What are the different types of classes in C#?",
    a: [
      "C# gives you static, abstract, sealed, partial, nested and record classes, on top of the plain concrete class you use most.",
      "A static class holds only static members and you never create an instance, like Math. An abstract class is an incomplete base that subclasses finish. A sealed class blocks inheritance, which protects your design and lets the JIT skip virtual call overhead.",
      "A partial class splits one class across files, which source generators rely on. A nested class lives inside another class and can reach its private members. A record class gives you value equality and the with expression for data objects.",
      "A follow up asks why you seal classes. Seal by default when you do not design for inheritance, because unsealing later is easy and sealing after others inherit breaks them.",
    ],
    code: `public static class MathHelpers
{
    public static int Double(int x) => x * 2;
}

public abstract class Shape { public abstract double Area(); }

public sealed class Circle(double r) : Shape
{
    public override double Area() => Math.PI * r * r;
}

public partial class Invoice { } // the rest lives in another file

public class Outer
{
    private int secret = 1;
    public class Inner { public int Read(Outer o) => o.secret; }
}

public record Point(int X, int Y);`,
  },
  {
    id: "what-is-a-namespace",
    level: "Basic",
    q: "What is a namespace in C#?",
    a: [
      "A namespace is a named group of related types that keeps names from clashing.",
      "Two libraries both have a class called Logger. Namespaces like MyApp.Logging and Vendor.Logging keep them apart, like two people named Sam with different surnames. You bring a namespace into scope with a using directive.",
      "Use file scoped namespaces to save a level of indentation, and global usings to import common namespaces once for the whole project. A namespace is not an assembly. One DLL holds many namespaces, and one namespace spans many DLLs.",
    ],
    code: `// GlobalUsings.cs
global using System.Text.Json;

// Orders/OrderService.cs
namespace MyShop.Orders;

public class OrderService { }

// Elsewhere
using MyShop.Orders;
using VendorLogger = Vendor.Logging.Logger; // alias to avoid a clash`,
  },
  {
    id: "what-is-encapsulation",
    level: "Basic",
    q: "What is encapsulation?",
    a: [
      "Encapsulation means you keep an object's data private and let other code change it only through members that enforce the rules.",
      "Think of an ATM. You never touch the cash drawer. You ask for money, and the machine checks your balance first. In C#, you make fields private and expose properties or methods that validate input.",
      "This keeps the object valid at all times, and you can change the inside later without breaking callers. A common follow up asks how it differs from abstraction. Encapsulation hides the data, and abstraction hides the complexity.",
    ],
    code: `public class BankAccount
{
    public decimal Balance { get; private set; }

    public void Withdraw(decimal amount)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));
        if (amount > Balance) throw new InvalidOperationException("Insufficient funds");
        Balance -= amount;
    }
}`,
  },
  {
    id: "runtime-vs-sdk",
    level: "Basic",
    q: "What is the difference between the .NET runtime and the .NET SDK?",
    a: [
      "The runtime runs apps. The SDK builds them. A server only needs the runtime, and your dev machine needs the SDK.",
      "The runtime holds the CLR and the base class library. It comes in three flavors. The plain .NET runtime runs console apps, the ASP.NET Core runtime adds the web stack, and the Windows Desktop runtime adds WinForms and WPF.",
      "The SDK holds the compiler, MSBuild, NuGet, project templates and the dotnet command, plus a runtime so you can run what you build. SDK versions look like 10.0.100, and each SDK targets one runtime version and everything older.",
      "The commands below list every SDK and runtime on a machine. A follow up asks what a self contained app needs. It needs neither, because it carries its own runtime.",
    ],
    code: `dotnet --list-sdks
dotnet --list-runtimes

# Microsoft.NETCore.App      10.0.0   console apps
# Microsoft.AspNetCore.App   10.0.0   web apps
# Microsoft.WindowsDesktop.App 10.0.0 WinForms and WPF`,
  },
  {
    id: "dotnet-cli-basics",
    level: "Basic",
    q: "What is the .NET CLI, and how do you create and run a project with it?",
    a: [
      "The .NET CLI is the dotnet command. It creates, builds, runs, tests and publishes your projects from any terminal on any OS.",
      "You start with dotnet new and a template name like console, webapi or classlib. Then dotnet run builds and starts the app, dotnet test runs your tests, and dotnet publish packs the app for a server.",
      "Every IDE calls these same commands under the hood, so a build that works in the terminal works in Visual Studio, Rider and your CI pipeline too. That makes the CLI the tool to learn first.",
      "Since .NET 10 you can even run a single C# file with dotnet run app.cs, with no project file. This is great for quick scripts and trying out an idea.",
    ],
    code: `dotnet new list               # see all templates
dotnet new webapi -n Shop.Api # create a project
cd Shop.Api
dotnet run                    # build and start
dotnet watch                  # restart on every save
dotnet test                   # run tests
dotnet publish -c Release     # ready to deploy`,
  },
  {
    id: "csproj-file",
    level: "Basic",
    q: "What is a .csproj file, and what goes in it?",
    a: [
      "The .csproj file is the MSBuild file that tells the SDK how to build your project. It lists the target framework, the packages you use and the build settings.",
      "Modern project files are short. The Sdk attribute at the top pulls in all the defaults, and every .cs file in the folder is included automatically, so you never list source files by hand.",
      "You will touch a few parts often. TargetFramework picks the .NET version, Nullable and ImplicitUsings switch on language features, PackageReference adds NuGet packages and ProjectReference links another project in your solution.",
      "To share settings across many projects, put them in a Directory.Build.props file at the root. Every project under that folder picks it up.",
    ],
    code: `<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Serilog.AspNetCore" Version="9.0.0" />
    <ProjectReference Include="..\\Shop.Core\\Shop.Core.csproj" />
  </ItemGroup>
</Project>`,
  },
  {
    id: "project-folder-structure",
    level: "Basic",
    q: "What does the folder structure of a typical .NET project look like?",
    a: [
      "A typical solution has a solution file at the root, a src folder for your projects and a tests folder for the test projects.",
      "Inside a web project you find Program.cs where the app starts, appsettings.json for configuration, Properties/launchSettings.json for local run profiles and wwwroot for static files. Controllers, Services and Models are folders you choose, not rules the framework enforces.",
      "The bin and obj folders hold build output and temporary files. Never commit them, and add them to .gitignore. Running dotnet new gitignore gives you a good one.",
      "Newer SDKs create a .slnx solution file, which is plain XML and much easier to read and merge than the old .sln format.",
    ],
    code: `Shop.slnx
Directory.Build.props
src/
  Shop.Api/
    Program.cs
    appsettings.json
    Properties/launchSettings.json
    wwwroot/
  Shop.Core/
tests/
  Shop.Core.Tests/`,
  },
  {
    id: "nuget-packages",
    level: "Basic",
    q: "What is NuGet, and how do you add and manage packages?",
    a: [
      "NuGet is the package manager for .NET. It downloads libraries from nuget.org, or from your company feed, and wires them into your project.",
      "You add a package with dotnet add package or the NuGet window in your IDE. Both write a PackageReference into the .csproj, and dotnet restore downloads it plus everything it depends on.",
      "Keep packages healthy with two checks. List outdated ones before you upgrade, and pay attention to the warnings restore shows when a package has a known security hole.",
      "In a big solution, turn on central package management. You set every version once in Directory.Packages.props, so all projects use the same version of each package.",
      "A nuget.config file next to your solution lists the feeds to use, which is how you add a private feed for internal packages.",
    ],
    code: `dotnet add package Dapper
dotnet add package Dapper --version 2.1.66
dotnet remove package Dapper
dotnet list package --outdated
dotnet list package --vulnerable

<!-- Directory.Packages.props -->
<Project>
  <PropertyGroup>
    <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>
  </PropertyGroup>
  <ItemGroup>
    <PackageVersion Include="Dapper" Version="2.1.66" />
  </ItemGroup>
</Project>`,
  },
  {
    id: "create-class-library",
    level: "Basic",
    q: "How do you create a class library and use it from another project?",
    a: [
      "You create it with dotnet new classlib, then add a project reference from the app that needs it.",
      "A class library builds to a DLL with no entry point. You put shared code there, like domain models, business rules or helpers, so several apps reuse it.",
      "Only public types are visible to other projects. Keep helper types internal, so you can change them later without breaking anyone.",
      "To share the library across solutions or teams, run dotnet pack to make a NuGet package and push it to a feed.",
    ],
    code: `dotnet new classlib -n Shop.Core -o src/Shop.Core
dotnet sln add src/Shop.Core
dotnet add src/Shop.Api reference src/Shop.Core

dotnet pack src/Shop.Core -c Release`,
  },
  {
    id: "how-async-await-works",
    level: "Intermediate",
    q: "How does async and await work in C#?",
    a: [
      "async and await let your code wait for slow work like a database call without blocking a thread.",
      "When you await an unfinished task, the method pauses and returns the thread to the pool. When the work finishes, the method resumes from where it stopped. The compiler builds a state machine behind the scenes to make this happen.",
      "In a web app this means one server handles many more requests, because threads do not sit idle waiting for IO. Never call .Result or .Wait() on a task in request code. That blocks the thread and throws away the benefit.",
    ],
    code: `public async Task<User?> GetUserAsync(int id)
{
    // thread goes back to the pool while the query runs
    return await db.Users.FindAsync(id);
}`,
  },
  {
    id: "task-vs-thread",
    level: "Intermediate",
    q: "What is the difference between a Task and a Thread?",
    a: [
      "A Thread is an actual OS worker. A Task is a promise of a result that may or may not use a thread.",
      "Creating threads by hand is expensive and you manage them yourself. A Task runs on the thread pool, which reuses threads. An IO task, like an HTTP call, uses no thread at all while it waits.",
      "Use Task.Run only for CPU heavy work you want off the current thread. For IO, just await the async API directly. Wrapping IO in Task.Run wastes a thread.",
    ],
  },
  {
    id: "ienumerable-vs-iqueryable",
    level: "Intermediate",
    q: "What is the difference between IEnumerable and IQueryable?",
    a: [
      "IEnumerable runs your query in memory. IQueryable builds an expression that a provider like EF Core translates to SQL.",
      "With IQueryable, a Where clause becomes part of the SQL, so the database filters the rows. If you switch to IEnumerable too early, EF Core pulls the whole table into memory and then filters it in C#.",
      "Keep queries as IQueryable until you add every filter, sort and page. Then call ToListAsync once.",
    ],
    code: `// Good. The filter runs in SQL
var active = await db.Users
    .Where(u => u.IsActive)
    .ToListAsync();

// Bad. Loads every user, then filters in memory
var active2 = db.Users.AsEnumerable()
    .Where(u => u.IsActive)
    .ToList();`,
  },
  {
    id: "aspnet-core-middleware",
    level: "Intermediate",
    q: "What is middleware in ASP.NET Core?",
    a: [
      "Middleware is a chain of components that every request passes through on the way in and every response passes through on the way out.",
      "Each piece does one job, like logging, routing, authentication or error handling. It either handles the request or calls next to pass it along. Picture a line of security checks at an airport.",
      "Order matters a lot. UseAuthentication must come before UseAuthorization, and exception handling goes near the top so it catches errors from everything after it.",
    ],
    code: `app.UseExceptionHandler("/error");
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();

app.Use(async (context, next) =>
{
    var start = Stopwatch.GetTimestamp();
    await next(context);
    logger.LogInformation("Took {Ms} ms",
        Stopwatch.GetElapsedTime(start).TotalMilliseconds);
});`,
  },
  {
    id: "di-service-lifetimes",
    level: "Intermediate",
    q: "Explain Transient, Scoped and Singleton lifetimes in dependency injection.",
    a: [
      "Transient creates a new instance every time, Scoped creates one per request, and Singleton creates one for the whole app.",
      "Use Transient for light stateless helpers. Use Scoped for things tied to one request, like a DbContext. Use Singleton for shared, thread safe things like a cache or an HttpClient factory.",
      "The classic follow up is the captive dependency. If a Singleton takes a Scoped service in its constructor, that Scoped service lives forever and leaks state across requests. ASP.NET Core catches this in development with scope validation.",
    ],
    code: `builder.Services.AddTransient<IEmailFormatter, EmailFormatter>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddSingleton<IClock, SystemClock>();`,
  },
  {
    id: "ef-core-tracking-and-n-plus-one",
    level: "Intermediate",
    q: "What is change tracking in EF Core, and how do you avoid the N+1 problem?",
    a: [
      "Change tracking means EF Core remembers the entities it loads so SaveChanges knows what to update.",
      "Tracking costs memory and time. For read only queries, add AsNoTracking and EF Core skips that work.",
      "N+1 happens when you load a list and then fire one extra query per item to get its related data. Fix it with Include to load related rows in one go, or with Select to project only the fields you need.",
    ],
    code: `var orders = await db.Orders
    .AsNoTracking()
    .Where(o => o.CreatedAt > since)
    .Select(o => new { o.Id, o.Total, Customer = o.Customer.Name })
    .ToListAsync();`,
  },
  {
    id: "minimal-apis-vs-controllers",
    level: "Intermediate",
    q: "Minimal APIs or controllers. Which one do you pick?",
    a: [
      "Both work well in .NET 10. Minimal APIs are lighter, and controllers give you more structure out of the box.",
      "Minimal APIs map a route straight to a function, with less ceremony and slightly better performance. They support validation, filters, OpenAPI and route groups, so they now fit large apps too.",
      "Controllers suit teams that like classes, attributes and the MVC conventions they already know. Say you pick based on team habits and app size, and show you know both.",
    ],
    code: `var orders = app.MapGroup("/orders");

orders.MapGet("/{id:int}", async (int id, IOrderService svc) =>
    await svc.GetAsync(id) is { } order
        ? Results.Ok(order)
        : Results.NotFound());`,
  },
  {
    id: "configuration-and-options-pattern",
    level: "Intermediate",
    q: "How does configuration and the Options pattern work in ASP.NET Core?",
    a: [
      "ASP.NET Core reads settings from appsettings.json, environment variables, user secrets and other sources, and the Options pattern binds them to typed classes.",
      "Later sources override earlier ones. So an environment variable in production beats the value in appsettings.json. This lets you keep one build and change settings per environment.",
      "Inject IOptions for values that never change, IOptionsSnapshot for values that reload per request, and IOptionsMonitor for singletons that need live updates. Never put secrets in appsettings.json. Use user secrets locally and a vault like Azure Key Vault in production.",
    ],
    code: `public class SmtpOptions
{
    public string Host { get; set; } = "";
    public int Port { get; set; }
}

builder.Services.Configure<SmtpOptions>(
    builder.Configuration.GetSection("Smtp"));`,
  },
  {
    id: "authentication-vs-authorization",
    level: "Intermediate",
    q: "What is the difference between authentication and authorization in ASP.NET Core?",
    a: [
      "Authentication checks who you are. Authorization checks what you are allowed to do.",
      "For APIs, you usually authenticate with a JWT bearer token. The middleware validates the signature and expiry and builds a ClaimsPrincipal from the claims inside the token.",
      "For authorization, use policies instead of hard coded role checks. A policy like \"CanApproveOrders\" is easier to change later than a list of roles spread across your controllers.",
    ],
    code: `builder.Services.AddAuthorization(o =>
    o.AddPolicy("CanApproveOrders",
        p => p.RequireClaim("permission", "orders.approve")));

app.MapPost("/orders/{id}/approve", Approve)
   .RequireAuthorization("CanApproveOrders");`,
  },
  {
    id: "polymorphism-types",
    level: "Intermediate",
    q: "What is polymorphism, and what are its types in C#?",
    a: [
      "Polymorphism means one name with many behaviors. C# has compile time polymorphism through overloading and runtime polymorphism through overriding.",
      "With overloading, you write several methods with the same name but different parameters, and the compiler picks one based on the arguments. With overriding, a base class marks a method virtual or abstract, a subclass overrides it, and the runtime picks the version based on the actual object type.",
      "Runtime polymorphism is what makes interfaces useful. You hold a list of IPayment, call Pay on each one, and every type does its own thing.",
      "A follow up asks about new versus override. The new keyword only hides the base method, so a call through a base reference still runs the base version.",
    ],
    code: `// Compile time. Overloading
int Add(int a, int b) => a + b;
double Add(double a, double b) => a + b;

// Runtime. Overriding
Animal pet = new Dog();
Console.WriteLine(pet.Speak()); // Woof

public class Animal { public virtual string Speak() => "..."; }
public class Dog : Animal { public override string Speak() => "Woof"; }`,
  },
  {
    id: "delegates-func-action-events",
    level: "Intermediate",
    q: "What are delegates, Func, Action and events in C#?",
    a: [
      "A delegate is a type safe reference to a method, so you pass behavior around like a value.",
      "Func is a delegate that returns a value, and Action returns nothing. You rarely declare custom delegate types now, because Func and Action cover most cases and a lambda creates one in a single line. LINQ is built on Func.",
      "An event wraps a delegate so outside code only subscribes and unsubscribes, and only the owning class raises it. Think of a doorbell. Anyone wires up a chime, but only the door rings it.",
      "A common follow up is memory leaks. A subscriber that never unsubscribes from a long lived publisher stays in memory as long as the publisher does.",
    ],
    code: `Func<int, int, int> add = (a, b) => a + b;
Action<string> log = msg => Console.WriteLine(msg);
log($"2 + 3 = {add(2, 3)}");

var door = new Door();
door.Opened += (sender, e) => Console.WriteLine("Ding");
door.Open();

public class Door
{
    public event EventHandler? Opened;
    public void Open() => Opened?.Invoke(this, EventArgs.Empty);
}`,
  },
  {
    id: "memory-management-idisposable",
    level: "Intermediate",
    q: "How do you manage memory and resources in .NET?",
    a: [
      "The GC handles managed memory, and you handle everything else with IDisposable and using.",
      "Anything that wraps an unmanaged resource, like a file, a database connection or a socket, implements IDisposable. Wrap it in a using declaration and Dispose runs when the scope ends, even if an exception happens. For async cleanup, use IAsyncDisposable and await using.",
      "Leaks in .NET usually mean something still holds a reference. Watch for event handlers you never remove, static collections that only grow, caches with no size limit and timers you never stop. Use dotnet counters to spot growth and dotnet gcdump to see what holds the objects.",
      "A follow up asks about finalizers. Avoid writing them. Wrap raw handles in a SafeHandle instead, which already has a correct finalizer.",
    ],
    code: `public async Task ExportAsync(string path)
{
    await using var conn = new SqlConnection(connString);
    await conn.OpenAsync();

    using var file = File.Create(path);
    // both get disposed, in reverse order, when the method ends
}`,
  },
  {
    id: "threading-in-dotnet",
    level: "Intermediate",
    q: "How does threading work in .NET?",
    a: [
      "A thread is a path of execution, and .NET gives you the thread pool, Tasks and Parallel so you rarely create threads yourself.",
      "The thread pool keeps a set of worker threads and reuses them, which is far cheaper than new Thread. Task.Run queues CPU work to the pool, and Parallel.ForEach splits a loop across cores.",
      "When threads share data, you need protection. Use lock for simple cases, Interlocked for counters, and ConcurrentDictionary or Channel for shared collections. Since .NET 9, lock on the System.Threading.Lock type, which is faster than locking on a plain object.",
      "The classic follow up is a race condition. Two threads read, change and write the same value, and one update gets lost. A lock or Interlocked makes the update atomic.",
    ],
    code: `public class Counter
{
    private readonly Lock _gate = new();
    private decimal _total;
    private int _hits;

    public void Add(decimal amount)
    {
        lock (_gate) { _total += amount; }
    }

    public void Hit() => Interlocked.Increment(ref _hits);
}

Parallel.ForEach(files, file => Process(file));`,
  },
  {
    id: "entity-framework-core",
    level: "Intermediate",
    q: "What is Entity Framework Core and what are its advantages?",
    a: [
      "EF Core is the ORM from Microsoft. It maps your C# classes to database tables, so you query and save data with LINQ instead of writing SQL by hand.",
      "You define entities and a DbContext. EF Core translates your LINQ to SQL, tracks changes, and saves them in one transaction when you call SaveChanges. Migrations keep your database schema in step with your code.",
      "The advantages are less repetitive code, compile time checked queries, support for SQL Server, PostgreSQL, SQLite and more, and easier testing. The cost is less control over the exact SQL. For hot paths you drop down to raw SQL or Dapper.",
      "Interviewers often ask about EF Core versus Entity Framework 6. EF 6 is the legacy version from the .NET Framework days and only gets fixes. Use EF Core 10 for new work.",
    ],
    code: `public class ShopContext(DbContextOptions<ShopContext> options) : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();
}

var cheap = await db.Products
    .Where(p => p.Price < 10)
    .OrderBy(p => p.Name)
    .ToListAsync();`,
  },
  {
    id: "extension-methods",
    level: "Intermediate",
    q: "What are extension methods in C#?",
    a: [
      "An extension method lets you add a method to an existing type without changing it or inheriting from it.",
      "You write a static method in a static class and mark the first parameter with this. Then you call it as if it were a normal instance method. LINQ works this way. Where and Select are extension methods on IEnumerable.",
      "C# 14 adds extension blocks, which let you add extension properties and static members too, not just methods. It is still static code under the hood, so an extension cannot reach private members of the type.",
      "A follow up asks when not to use them. If you own the class, put the method on the class.",
    ],
    code: `bool blank = "  ".IsBlank();   // true
bool empty = new int[0].IsEmpty; // true

public static class StringExtensions
{
    public static bool IsBlank(this string? s) => string.IsNullOrWhiteSpace(s);
}

// C# 14 extension block
public static class EnumerableExtensions
{
    extension<T>(IEnumerable<T> source)
    {
        public bool IsEmpty => !source.Any();
    }
}`,
  },
  {
    id: "exceptions-in-task-methods",
    level: "Intermediate",
    q: "How do you handle exceptions in a method that returns a Task?",
    a: [
      "Await the task inside a try and catch block. await unwraps the failure and throws the original exception, just like synchronous code.",
      "An async method does not throw when you call it. It stores the exception in the returned Task. If you never await that Task, the error disappears silently. If you block with .Result or .Wait(), you get an AggregateException that wraps the real error.",
      "With Task.WhenAll, await throws only the first exception. To see every failure, keep a reference to the WhenAll task and read its Exception property, which is an AggregateException holding all of them.",
      "Avoid async void except for event handlers. The caller cannot catch its exceptions, and they crash the process.",
    ],
    code: `var all = Task.WhenAll(FetchA(), FetchB(), FetchC());
try
{
    await all;
}
catch
{
    foreach (var ex in all.Exception!.InnerExceptions)
        logger.LogError(ex, "Fetch failed");
}`,
  },
  {
    id: "cross-platform-dotnet",
    level: "Intermediate",
    q: "How does the same .NET app run on Windows, Linux and macOS?",
    a: [
      "Your code compiles to IL, which does not care about the OS. Each OS gets its own runtime that turns that IL into native code, so the same DLL runs everywhere.",
      "The base class library hides most OS differences. File access, networking, threads and crypto all call the right native API for you.",
      "A few things still bite you. Linux file paths are case sensitive and use forward slashes, so build paths with Path.Combine. Windows only APIs like the registry or WinForms fail elsewhere, so guard them with OperatingSystem.IsWindows.",
      "When you publish for one target, you pick a runtime identifier such as linux x64 or win x64. Most teams build on any OS and ship to Linux containers.",
    ],
    code: `var logs = Path.Combine(AppContext.BaseDirectory, "logs", "app.log");

if (OperatingSystem.IsWindows())
{
    // Windows only code, like the event log
}

// publish for Linux from any machine
// dotnet publish -c Release -r linux-x64`,
  },
  {
    id: "manage-sdk-versions-global-json",
    level: "Intermediate",
    q: "How do you manage several .NET SDK versions on one machine, and what is global.json for?",
    a: [
      "SDKs install side by side, and the dotnet command uses the newest one unless a global.json file pins a version.",
      "Put global.json at the root of your repo. Every dotnet command run inside that folder uses the SDK it names, so all developers and the CI server build with the same SDK.",
      "The rollForward setting decides how strict the pin is. latestFeature is a good default. It accepts newer patches and feature bands of the same major version, but never jumps to a new major.",
      "Do not mix this up with the target framework. global.json picks the tool that builds your code, while TargetFramework picks the runtime the app runs on. A newer SDK builds older targets without any trouble.",
    ],
    code: `dotnet --list-sdks
dotnet new globaljson --sdk-version 10.0.100 --roll-forward latestFeature

// global.json
{
  "sdk": {
    "version": "10.0.100",
    "rollForward": "latestFeature"
  }
}`,
  },
  {
    id: "publishing-dotnet-apps",
    level: "Intermediate",
    q: "How do you publish a .NET app, and what is the difference between framework dependent and self contained?",
    a: [
      "dotnet publish compiles your app in Release mode and copies everything it needs to run into one folder that you deploy.",
      "A framework dependent build is small and needs the right .NET runtime on the server. A self contained build carries its own runtime, so it runs on a bare machine, but it is much bigger and you must republish to get runtime security fixes.",
      "Self contained builds need a target runtime identifier. You can also squeeze the output into a single file, trim unused code, or turn on ReadyToRun for faster startup.",
      "For containers you often skip the Dockerfile. The SDK builds a container image straight from dotnet publish.",
    ],
    code: `# framework dependent, needs the runtime on the server
dotnet publish -c Release

# self contained single file for Linux
dotnet publish -c Release -r linux-x64 --self-contained -p:PublishSingleFile=true

# container image, no Dockerfile
dotnet publish -c Release /t:PublishContainer`,
  },
  {
    id: "garbage-collector-generations",
    level: "Advanced",
    q: "How does the .NET garbage collector work?",
    a: [
      "The GC frees memory for objects your code no longer references, and it groups objects into generations to do this cheaply.",
      "New objects start in Gen 0. Most die young, so the GC cleans Gen 0 often and fast. Objects that survive move to Gen 1 and then Gen 2, which the GC collects less often. Objects of 85,000 bytes or more go to the Large Object Heap, which is expensive to clean.",
      "The GC handles memory, not other resources. Files, sockets and connections still need Dispose. A common interview trap is a static event or cache that holds references forever. The GC never frees those objects, so memory keeps growing.",
    ],
  },
  {
    id: "span-and-memory",
    level: "Advanced",
    q: "What are Span<T> and Memory<T>, and why do they matter?",
    a: [
      "Span<T> is a view over a slice of memory that lets you read and slice data without copying or allocating.",
      "Calling Substring creates a new string every time. Slicing a ReadOnlySpan<char> just points at part of the original. In parsers and hot paths this cuts allocations and GC pressure a lot.",
      "Span is a ref struct, so it lives only on the stack. You cannot store it in a field or use it across an await. Use Memory<T> when you need to keep the slice around or pass it into async code.",
    ],
    code: `ReadOnlySpan<char> line = "2026-12-09,ORDER,42";
int first = line.IndexOf(',');
ReadOnlySpan<char> date = line[..first]; // no new string

int last = line.LastIndexOf(',');
int qty = int.Parse(line[(last + 1)..]); // parse without copying`,
  },
  {
    id: "async-deadlocks-and-configureawait",
    level: "Advanced",
    q: "What causes async deadlocks, and when do you use ConfigureAwait(false)?",
    a: [
      "A deadlock happens when you block on async code with .Result or .Wait() in a place that has a synchronization context.",
      "In old ASP.NET or a UI app, the blocked thread holds the context. The awaited task wants to resume on that same context, so both wait on each other forever. ASP.NET Core has no synchronization context, so this exact deadlock does not happen there, but blocking still starves the thread pool.",
      "ConfigureAwait(false) tells the task it does not need to resume on the original context. Use it in library code that UI or legacy apps call. In ASP.NET Core app code you can skip it. The real fix everywhere is the same. Go async all the way and never block.",
    ],
  },
  {
    id: "performance-tuning-dotnet",
    level: "Advanced",
    q: "How do you find and fix a performance problem in a .NET app?",
    a: [
      "Measure first, then fix the biggest cost you find, then measure again.",
      "Use dotnet counters and dotnet trace in production, OpenTelemetry for request timings, and BenchmarkDotNet for small code paths. Guessing wastes time. The slow part is often a database query, not your C#.",
      "Common fixes include caching repeat reads, fixing N+1 queries, avoiding allocations in hot loops with Span or ArrayPool, and reusing HttpClient through IHttpClientFactory. For caching across servers, HybridCache gives you memory plus distributed cache with stampede protection.",
    ],
    code: `[MemoryDiagnoser]
public class ParseBench
{
    private const string Input = "a,b,c,d,e";

    [Benchmark] public int Split() => Input.Split(',').Length;

    [Benchmark] public int Span() => Input.AsSpan().Count(',') + 1;
}`,
  },
  {
    id: "testing-dotnet-apps",
    level: "Advanced",
    q: "How do you test an ASP.NET Core application?",
    a: [
      "You write unit tests for business logic and integration tests that run the real app in memory.",
      "Unit tests use xUnit or NUnit and replace dependencies with fakes or mocks, so each test checks one small piece fast. Integration tests use WebApplicationFactory to boot your whole API and call it with a real HttpClient.",
      "For the database in integration tests, use Testcontainers to start a real SQL Server or PostgreSQL in Docker. The EF Core in memory provider behaves differently from a real database and hides bugs.",
    ],
    code: `public class OrdersApiTests(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Get_unknown_order_returns_404()
    {
        var client = factory.CreateClient();
        var res = await client.GetAsync("/orders/999");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }
}`,
  },
  {
    id: "native-aot-and-trimming",
    level: "Advanced",
    q: "What is Native AOT in .NET, and what are the tradeoffs?",
    a: [
      "Native AOT compiles your app straight to machine code at publish time, so it starts fast and uses less memory with no JIT.",
      "This suits containers, serverless functions and small CLI tools where startup time and image size matter. The output is one self contained file.",
      "The tradeoff is that heavy reflection and dynamic code generation break, because the trimmer removes code it cannot see you using. Use source generators for JSON and minimal APIs, and treat trim warnings as errors. Some libraries, and parts of EF Core, still have limits under AOT.",
    ],
    code: `<PropertyGroup>
  <PublishAot>true</PublishAot>
  <InvariantGlobalization>true</InvariantGlobalization>
</PropertyGroup>`,
  },
  {
    id: "reflection-in-dotnet",
    level: "Advanced",
    q: "What is reflection in .NET, and when do you use it?",
    a: [
      "Reflection lets your code inspect types, methods and attributes at run time, and create objects or call methods it did not know about at compile time.",
      "You get a Type with typeof or GetType, then ask it for properties, methods or custom attributes. Serializers, DI containers, test runners and ORMs all use reflection to work with your classes without hard coding them.",
      "Reflection is slow compared to direct calls, and it breaks under Native AOT and trimming. Modern .NET moves this work to source generators, which write the code at compile time. If you must use reflection, cache the results you reuse.",
      "A follow up asks how to reach a private member. Reflection does it with BindingFlags.NonPublic, and the UnsafeAccessor attribute gives you a fast, AOT friendly way to do the same.",
    ],
    code: `var type = typeof(Customer);
foreach (var prop in type.GetProperties())
{
    Console.WriteLine($"{prop.Name}: {prop.PropertyType.Name}");
}

object instance = Activator.CreateInstance(type)!;
type.GetProperty("Name")!.SetValue(instance, "Ana");`,
  },
  {
    id: "dependency-injection-in-dotnet",
    level: "Advanced",
    q: "What is dependency injection, and how does it work in .NET?",
    a: [
      "Dependency injection means a class receives the objects it needs from outside instead of creating them itself.",
      "In .NET, you register services in the built in container at startup, usually against an interface. When ASP.NET Core creates a controller or endpoint handler, the container reads the constructor, builds every dependency, and passes them in. Your class never calls new on a service.",
      "This makes code easy to test, because you pass a fake in a unit test. It also makes swaps cheap. You change one registration line to switch from a real email sender to a fake one.",
      "Follow ups cover lifetimes and keyed services. Keyed services let you register two implementations of one interface and pick one by key with FromKeyedServices.",
    ],
    code: `builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
builder.Services.AddKeyedSingleton<IStorage, BlobStorage>("blob");

public class SignupService(
    IEmailSender email,
    [FromKeyedServices("blob")] IStorage storage)
{
    public Task RegisterAsync(User user) =>
        email.SendAsync(user.Email, "Welcome");
}`,
  },
  {
    id: "purpose-of-dotnet-standard",
    level: "Advanced",
    q: "What is the purpose of .NET Standard, and do you still need it?",
    a: [
      ".NET Standard is a list of APIs that every .NET implementation promised to support, so one library ran on .NET Framework, .NET Core, Xamarin and Unity.",
      "Back when those platforms were separate, you targeted netstandard2.0 to share one DLL across all of them. It was a contract, not a runtime.",
      "Today it is legacy, and there are no versions after .NET Standard 2.1. For new libraries, target net10.0 or net8.0 directly, since modern .NET is one platform. Keep netstandard2.0 only when the library must still load in .NET Framework apps.",
      "A follow up asks why 2.0 and not 2.1. .NET Framework never supported 2.1, so 2.0 reaches the most apps.",
    ],
  },
  {
    id: "dotnet-framework-vs-core-vs-xamarin",
    level: "Advanced",
    q: "What is the difference between .NET Framework, .NET Core and Xamarin, and what do you use today?",
    a: [
      ".NET Framework is the original Windows only runtime, .NET Core was its cross platform rewrite, and Xamarin was the mobile version. Today they have merged into one platform called .NET, with .NET MAUI for mobile and desktop UI.",
      ".NET Framework 4.8.1 is the last version. It still ships with Windows and gets security fixes, so old Web Forms and WCF apps keep running. .NET Core 3.1 was the last release with Core in the name, and .NET 5 started the unified line.",
      "Xamarin support ended in May 2024. Its replacement is .NET MAUI, which builds Android, iOS, macOS and Windows apps from one codebase.",
      "In an interview, say you start new work on .NET 10 and move Framework apps across piece by piece when the business case is there.",
    ],
  },
  {
    id: "gc-tuning",
    level: "Advanced",
    q: "How do you tune the .NET garbage collector?",
    a: [
      "You tune the GC by picking the right mode and limits for your workload, and by allocating less in the first place.",
      "Workstation GC uses one heap and suits desktop apps. Server GC creates a heap per core and collects in parallel, which gives web servers more throughput at the cost of more memory. ASP.NET Core uses Server GC by default, and background GC lets Gen 2 collections run while your threads keep working.",
      "Since .NET 9, Server GC turns on DATAS by default, which grows and shrinks the number of heaps with load, so container apps use far less memory. In containers you also cap the heap with GCHeapHardLimit or GCHeapHardLimitPercent.",
      "The best tuning is still in your code. Avoid big temporary arrays that land on the LOH, reuse buffers with ArrayPool, and read the GC counters with dotnet counters before you change any setting.",
    ],
    code: `<PropertyGroup>
  <ServerGarbageCollection>true</ServerGarbageCollection>
  <ConcurrentGarbageCollection>true</ConcurrentGarbageCollection>
</PropertyGroup>

<ItemGroup>
  <!-- cap the heap at 70% of the container memory limit -->
  <RuntimeHostConfigurationOption Include="System.GC.HeapHardLimitPercent" Value="70" />
</ItemGroup>`,
  },
  {
    id: "attributes-in-csharp",
    level: "Advanced",
    q: "What are attributes in C#, and how do you create your own?",
    a: [
      "An attribute is a tag you attach to code to add metadata that the compiler, the runtime or a framework reads later.",
      "You see them everywhere. HttpGet tells ASP.NET Core how to route, Required drives validation, and Obsolete makes the compiler warn callers. The attribute does nothing alone. Other code reads it, either through reflection at run time or a source generator at compile time.",
      "You create your own by inheriting from Attribute and limiting where it applies with AttributeUsage. Since C# 11 you also write generic attributes, so you pass a type parameter instead of a typeof argument.",
    ],
    code: `[AttributeUsage(AttributeTargets.Property)]
public sealed class MaskAttribute : Attribute { }

public class User
{
    public string Name { get; set; } = "";
    [Mask] public string Phone { get; set; } = "";
}

var masked = typeof(User).GetProperties()
    .Where(p => p.IsDefined(typeof(MaskAttribute), inherit: false));`,
  },
  {
    id: "how-dotnet-code-compiles",
    level: "Advanced",
    q: "How does C# code compile and run in .NET?",
    a: [
      "The Roslyn compiler turns your C# into IL inside an assembly, and at run time the JIT compiles that IL into machine code. With Native AOT, that last step happens at publish time instead.",
      "An assembly is a DLL that holds IL plus metadata describing every type. When a method runs for the first time, the JIT compiles it and keeps the machine code for the rest of the process.",
      "Modern .NET uses tiered compilation. The JIT first makes quick, plain code so the app starts fast, then recompiles hot methods with full optimization, and Dynamic PGO uses real runtime data to guide that second pass. ReadyToRun ships precompiled code inside the DLL to cut startup while keeping the JIT as a fallback.",
      "A follow up asks you to compare JIT and AOT. JIT gives the best peak speed thanks to PGO. AOT gives the fastest startup and smallest memory but drops dynamic features like runtime code generation.",
    ],
  },
  {
    id: "global-assembly-cache",
    level: "Advanced",
    q: "What is the Global Assembly Cache, and does modern .NET use it?",
    a: [
      "The GAC is a machine wide folder in .NET Framework where shared, strong named assemblies live so many apps load the same copy.",
      "It solved DLL hell by letting several versions of one assembly sit side by side, picked by name, version, culture and public key. You installed into it with gacutil.",
      "Modern .NET has no GAC. Each app carries its own dependencies from NuGet in its output folder, or uses a self contained publish that bundles the runtime too. The shared framework in the dotnet install folder is the closest thing, but you never install your own assemblies there.",
      "If an interviewer asks, say you know it from .NET Framework apps and that it does not exist in .NET 5 and later.",
    ],
  },
  {
    id: "securing-aspnet-core-apps",
    level: "Advanced",
    q: "How do you secure an ASP.NET Core web app?",
    a: [
      "You secure it in layers. Force HTTPS, authenticate every user, authorize every action, validate input and keep secrets out of code.",
      "Use HSTS and HTTPS redirection, and authenticate with OpenID Connect or JWT bearer tokens from a provider like Microsoft Entra ID. Set a fallback authorization policy so no endpoint is open by accident.",
      "Razor and Blazor encode output by default, which blocks most XSS, and antiforgery tokens stop CSRF on form posts. Use EF Core or SQL parameters so you never build SQL from strings. Add rate limiting, a strict CORS policy, and keep secrets in user secrets locally and Azure Key Vault in production.",
      "A follow up asks about the OWASP Top 10. Name a few, like broken access control and injection, and point to the line in your setup that handles each one.",
    ],
    code: `builder.Services.AddAuthentication().AddJwtBearer();
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder()
        .RequireAuthenticatedUser()
        .Build());
builder.Services.AddRateLimiter(o => o.AddFixedWindowLimiter("api", w =>
{
    w.PermitLimit = 100;
    w.Window = TimeSpan.FromMinutes(1);
}));

var app = builder.Build();
app.UseHsts();
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();`,
  },
];

export default questions;
