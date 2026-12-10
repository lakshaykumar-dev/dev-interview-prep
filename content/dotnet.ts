import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-is-dotnet",
    level: "Basic",
    q: "What is .NET?",
    a: [
      ".NET is a free, open source platform from Microsoft. You use it to build apps in C#, F# and Visual Basic that run on Windows, Linux and macOS.",
      "It has three main parts. A runtime that runs your code. A large base class library for files, collections, HTTP and more. And an SDK with the compiler and the dotnet command line tool. You use it for web APIs, desktop apps, mobile apps, cloud services and games.",
      "Today the name .NET means the modern cross platform version, and .NET 10 is the current long term support release. The old Windows only .NET Framework 4.8 still gets security fixes, but you start new projects on .NET 10.",
      "A common follow up asks about release support. Even numbered releases are LTS, long term support, with three years of support. Odd numbered releases are STS, standard term support, with two years.",
    ],
    example: "Think of .NET like a kitchen. C# is the recipe language, the base class library is the pantry of ready ingredients, and the runtime is the cook who follows your recipe.",
    followUps: [
      { q: "Would you pick an LTS or an STS release for a new production app?", a: "Most teams pick LTS for production because it gets three years of fixes and fewer forced upgrades. STS makes sense when you want new features early and you upgrade every year anyway. Either way, plan the next upgrade before support ends." },
      { q: "Is C# the same thing as .NET?", a: "No. C# is a language, and .NET is the platform that compiles and runs it. F# and Visual Basic also run on .NET, and each C# version ships alongside a .NET version, like C# 14 with .NET 10." },
    ],
  },
  {
    id: "managed-vs-unmanaged-code",
    level: "Basic",
    q: "What is the difference between managed and unmanaged code?",
    a: [
      "Managed code runs under the control of the CLR, the .NET runtime. Unmanaged code runs directly on the operating system with no runtime looking after it.",
      "With managed code, the CLR frees memory, checks types and stops you from reading past the end of an array. Unmanaged code, like a C++ DLL or a Win32 API, makes you allocate and free memory yourself. One mistake corrupts memory or leaks it.",
      "You call unmanaged code from C# through P/Invoke, short for platform invoke. In modern .NET, the LibraryImport attribute generates that glue code at compile time.",
      "Interviewers often follow up with unmanaged resources. A file handle or a socket is unmanaged even in a C# app, so you release it with Dispose instead of waiting for the GC.",
    ],
    code: `using System.Runtime.InteropServices;

public static partial class Native
{
    [LibraryImport("user32.dll", StringMarshalling = StringMarshalling.Utf16)]
    public static partial int MessageBoxW(IntPtr hWnd, string text, string caption, uint type);
}

Native.MessageBoxW(IntPtr.Zero, "Hello from C#", "Demo", 0);`,
    example: "Managed code is like renting a furnished flat where the landlord handles repairs. Unmanaged code is owning a house. You get full control, but every leak is yours to fix.",
    followUps: [
      { q: "Why does LibraryImport beat the older DllImport?", a: "DllImport builds its marshalling code at run time, which costs startup time and does not work well with Native AOT. LibraryImport uses a source generator to write that code at compile time, so you can read it, debug it and trim it. It is the recommended choice for new interop code." },
      { q: "What is unsafe code in C#, and is it unmanaged?", a: "Unsafe code lets you use raw pointers inside a method marked unsafe, with the project setting that allows it. It still runs under the CLR, so it is managed code, but the runtime no longer checks your pointer math. Use it only for proven hot paths, and try Span first." },
    ],
  },
  {
    id: "csharp-program-structure",
    level: "Basic",
    q: "What is the basic structure of a C# program?",
    a: [
      "A C# program is a set of using directives, a namespace and types like classes. It has one entry point where execution starts.",
      "The classic entry point is a static Main method inside a class. Since C# 9 you can also write top level statements. You put code straight in Program.cs, and the compiler generates Main for you. Only one file in a project can hold top level statements.",
      "New project templates use top level statements, so a console app starts as one line. Implicit usings and file scoped namespaces cut even more boilerplate.",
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
    followUps: [
      { q: "Can top level statements use async and return an exit code?", a: "Yes. If you use await, the compiler makes the generated Main async. If you return an int, that becomes the process exit code. You get both without writing a Main method." },
      { q: "What are implicit usings?", a: "They are global using directives the SDK adds for you based on the project type, like System, System.Linq and System.Threading.Tasks. You turn them on with ImplicitUsings in the project file. They save you from repeating the same using lines in every file." },
    ],
  },
  {
    id: "what-is-the-clr",
    level: "Basic",
    q: "What is the CLR?",
    a: [
      "The CLR, or Common Language Runtime, is the engine that runs your .NET code.",
      "Your C# compiles to IL, an intermediate language. When the app runs, the JIT, the just in time compiler, turns that IL into machine code for your CPU. The CLR also handles memory, garbage collection, type safety and exceptions for you.",
      "Think of it as a manager that sits between your code and the operating system. You write the logic, and the CLR does the housekeeping.",
      "A common follow up asks about Native AOT. With AOT, .NET compiles your app to machine code ahead of time, so you skip the JIT at startup.",
    ],
    followUps: [
      { q: "Why compile to IL first instead of straight to machine code?", a: "IL lets one DLL run on any CPU and OS that has a .NET runtime. The JIT can also optimize for the exact machine and for how the app actually behaves at run time. The cost is a little extra startup time." },
      { q: "Is the CLR in modern .NET the same as in .NET Framework?", a: "The ideas are the same, but modern .NET uses CoreCLR, a cross platform rewrite with many performance improvements. .NET Framework uses the older Windows only CLR. Code written for one does not always run on the other without changes." },
    ],
  },
  {
    id: "value-vs-reference-types",
    level: "Basic",
    q: "What is the difference between value types and reference types?",
    a: [
      "A value type holds its data directly. A reference type holds a pointer to data that lives on the heap.",
      "When you copy a value type like int or a struct, you get a full independent copy. When you copy a reference type like a class, both variables point to the same object. A change through one shows up in the other.",
      "Local value types usually live on the stack, but that is a detail. Say what matters in the interview. Value types copy the data, and reference types copy the address.",
    ],
    code: `int a = 5;
int b = a;   // copy of the value
b = 10;      // a is still 5

var p1 = new Person { Name = "Sam" };
var p2 = p1; // copy of the reference
p2.Name = "Ana"; // p1.Name is now "Ana" too`,
    example: "A value type is like handing someone a photocopy of a document. A reference type is like handing them the address of a shared Google Doc, so you both see every edit.",
    followUps: [
      { q: "What is boxing, and why does it cost you?", a: "Boxing wraps a value type in an object on the heap, for example when you store an int in an object variable. Each box is a new allocation, and unboxing needs a type check. Generics like List of int avoid boxing, which is one reason they replaced the old ArrayList." },
      { q: "Is string a value type or a reference type?", a: "String is a reference type, but it acts like a value in two ways. It is immutable, and its equality operator compares the text, not the address. So copying a string variable is safe, because nobody can change the shared object." },
    ],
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
    followUps: [
      { q: "What is a record struct?", a: "It is a struct with record features, so you get value equality, ToString and the with expression on a value type. Use it for small immutable values where you want to skip a heap allocation. A plain record is a record class, which is a reference type." },
      { q: "Can you use records as EF Core entities?", a: "You can, but it is usually a poor fit. EF Core tracks entities by identity and changes their properties, while records are built around value equality and immutability. Use classes for entities and records for DTOs and messages." },
    ],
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
    followUps: [
      { q: "Why do people say favor composition over inheritance?", a: "Inheritance ties a child class tightly to its parent, so a change in the base can break every subclass. Composition builds behavior by holding other objects, usually behind interfaces, which you swap easily. Use inheritance only for a true is a relationship." },
      { q: "Does C# support multiple inheritance?", a: "Not for classes. A class inherits from one base class but implements as many interfaces as you like. This avoids the diamond problem, where two parents define the same method and the compiler cannot pick one." },
    ],
  },
  {
    id: "interface-vs-abstract-class",
    level: "Basic",
    q: "What is the difference between an interface and an abstract class?",
    a: [
      "An interface defines a contract. An abstract class gives a partial base implementation that subclasses finish.",
      "A class implements many interfaces but inherits from only one class. An abstract class holds fields, constructors and shared logic. An interface holds no instance state, though modern C# allows default method bodies.",
      "Pick an interface when unrelated types share a capability, like IComparable or ILogger. Pick an abstract class when related types share real code and state. In practice, most dependency injection code in .NET uses interfaces.",
    ],
    example: "An interface is like a job description that says you must be able to drive. An abstract class is like a training program that already teaches the basics, and each trainee finishes the rest.",
    followUps: [
      { q: "What are default interface methods for?", a: "They let you add a new method to a published interface without breaking every class that implements it. The default body runs unless a class provides its own. Use them sparingly, because the interface still cannot hold instance fields." },
      { q: "Can you use both together?", a: "Yes, and it is common. You define an interface for callers and dependency injection, then add an abstract base class that implements it with shared code. Implementers pick the base class for convenience, while callers depend only on the interface." },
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
    followUps: [
      { q: "Is string.Join or string.Concat a better choice than StringBuilder sometimes?", a: "Yes. When you already have a collection, string.Join builds the result in one pass and is shorter to write. StringBuilder wins when you build text piece by piece with conditions and formatting in the loop." },
      { q: "Does string interpolation create extra strings?", a: "Modern C# compiles interpolation to an interpolated string handler, which builds the result in one buffer without boxing values. So one interpolated line is cheap. Interpolating inside a loop to grow one string still creates a new string each time." },
    ],
  },
  {
    id: "array-list-dictionary",
    level: "Basic",
    q: "When do you use an array, a List, a Dictionary or a HashSet?",
    a: [
      "Use an array for a fixed size, a List for a growing sequence, a Dictionary for lookups by key and a HashSet for unique items.",
      "A List gives fast access by index and grows as you add. A Dictionary finds a value by key in constant time on average, so it beats searching a List over and over. A HashSet answers 'is this item here' very fast and drops duplicates.",
      "A common follow up asks why a lookup in a List is slow. The List checks items one by one, so the cost grows with the list size. A Dictionary jumps straight to the right bucket using the hash code.",
    ],
    example: "Say you check 50,000 incoming orders against a list of blocked customer ids. With a List each check scans every id, but with a HashSet each check is one quick hop.",
    followUps: [
      { q: "What happens if you use a mutable object as a Dictionary key and then change it?", a: "Its hash code changes, so the dictionary looks in the wrong bucket and cannot find the entry anymore. Use immutable keys like strings, ints or records. If you override Equals, override GetHashCode to match." },
      { q: "Which collection keeps items sorted?", a: "SortedDictionary and SortedSet keep items in key order, with O(log n) time for add and lookup. SortedList uses less memory but is slow to insert into. If you only need order once, keep a normal collection and sort at the end." },
    ],
  },
  {
    id: "what-is-linq",
    level: "Basic",
    q: "What is LINQ and what does deferred execution mean?",
    a: [
      "LINQ lets you query collections with methods like Where, Select and OrderBy instead of writing loops.",
      "Most LINQ queries do not run when you write them. They run when you loop over the result or call ToList, Count or First. This is called deferred execution.",
      "This matters for two reasons. If you loop over the same query twice, it runs twice. If the source changes in between, you get different results. Call ToList once when you need a stable snapshot.",
    ],
    code: `var adults = people.Where(p => p.Age >= 18); // nothing runs yet

people.Add(new Person { Age = 30 });

var list = adults.ToList(); // runs now, includes the new person`,
    example: "A LINQ query is like a saved search in your email. Saving it does nothing, and every time you open it, it runs again against whatever mail is there now.",
    followUps: [
      { q: "Which LINQ methods run right away?", a: "Methods that return a single value or a new collection run immediately. Examples are ToList, ToArray, ToDictionary, Count, Sum, First, Any and Max. Methods that return an IEnumerable, like Where and Select, are deferred." },
      { q: "When do you avoid LINQ?", a: "In very hot loops, LINQ adds delegate calls and sometimes allocations, so a plain for loop is faster. Modern .NET has made LINQ much faster, so measure before you rewrite. For normal business code, readability wins." },
    ],
  },
  {
    id: "exceptions-and-using",
    level: "Basic",
    q: "How do you handle exceptions and clean up resources in C#?",
    a: [
      "Catch exceptions you can handle with try and catch, and release resources with using.",
      "Catch specific exceptions, not a bare Exception, unless you log and rethrow. Use throw on its own to rethrow. Writing throw ex resets the stack trace and hides where the bug started.",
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
    followUps: [
      { q: "What is an exception filter?", a: "It is a when clause on a catch block, like catching an HttpRequestException only when the status code is 503. If the condition is false, the exception keeps going up without being caught. The stack is not unwound, so logs and debuggers see the original state." },
      { q: "When does finally not run?", a: "Finally runs on normal exit, on return and on exceptions. It does not run if the process dies, for example from Environment.FailFast, a StackOverflowException or someone killing the process. So never rely on finally for data that must survive a crash." },
    ],
  },
  {
    id: "types-of-classes",
    level: "Basic",
    q: "What are the different types of classes in C#?",
    a: [
      "C# gives you static, abstract, sealed, partial, nested and record classes, on top of the plain concrete class you use most.",
      "A static class holds only static members, and you never create an instance of it, like Math. An abstract class is an incomplete base that subclasses finish. A sealed class blocks inheritance. That protects your design and lets the JIT skip virtual call overhead.",
      "A partial class splits one class across files, which source generators rely on. A nested class lives inside another class and can reach its private members. A record class gives you value equality and the with expression for data objects.",
      "A follow up asks why you seal classes. Seal by default when you do not design for inheritance. Unsealing later is easy, but sealing after others inherit breaks them.",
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
    followUps: [
      { q: "When is a static class a bad idea?", a: "Static classes cannot implement interfaces or be injected, so code that calls them is hard to test. They are fine for pure helpers like math or string functions. For anything with state or outside calls, like a clock or a file reader, use a normal class behind an interface." },
      { q: "Can partial classes span projects?", a: "No. All parts of a partial class must be in the same project and the same namespace. The compiler merges them into one type at build time." },
    ],
  },
  {
    id: "what-is-a-namespace",
    level: "Basic",
    q: "What is a namespace in C#?",
    a: [
      "A namespace is a named group of related types that keeps names from clashing.",
      "Say two libraries both have a class called Logger. Namespaces like MyApp.Logging and Vendor.Logging keep them apart, like two people named Sam with different surnames. You bring a namespace into scope with a using directive.",
      "Use file scoped namespaces to save a level of indentation. Use global usings to import common namespaces once for the whole project. A namespace is not an assembly. One DLL holds many namespaces, and one namespace can span many DLLs.",
    ],
    code: `// GlobalUsings.cs
global using System.Text.Json;

// Orders/OrderService.cs
namespace MyShop.Orders;

public class OrderService { }

// Elsewhere
using MyShop.Orders;
using VendorLogger = Vendor.Logging.Logger; // alias to avoid a clash`,
    followUps: [
      { q: "How do you pick namespace names in a project?", a: "Match the folder structure, like Company.Product.Feature, so people find a type by its namespace. The SDK uses the root namespace plus folders by default when you add a file. Keep them stable, because renaming a public namespace breaks callers." },
      { q: "What happens if two imported namespaces contain a type with the same name?", a: "The compiler reports an ambiguous reference when you use that name. You fix it with a using alias, like the one in the code, or by writing the full name with its namespace." },
    ],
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
    followUps: [
      { q: "Does a public property with a public setter break encapsulation?", a: "It can. If anyone can set Balance to any number, your class can no longer protect its rules. Use a private setter or init, and expose methods like Withdraw that check the rules first." },
      { q: "How do you expose a list without letting callers change it?", a: "Keep the List private and expose it as IReadOnlyList or IReadOnlyCollection. Add methods like AddItem that enforce your rules. Callers can read and loop over items, but they cannot add or remove them directly." },
    ],
  },
  {
    id: "runtime-vs-sdk",
    level: "Basic",
    q: "What is the difference between the .NET runtime and the .NET SDK?",
    a: [
      "The runtime runs apps, and the SDK builds them. A server only needs the runtime, and your dev machine needs the SDK.",
      "The runtime holds the CLR and the base class library. It comes in three flavors. The plain .NET runtime runs console apps. The ASP.NET Core runtime adds the web stack. The Windows Desktop runtime adds WinForms and WPF.",
      "The SDK holds the compiler, MSBuild, NuGet, project templates and the dotnet command, plus a runtime so you can run what you build. SDK versions look like 10.0.100. Each SDK targets its own runtime version and everything older.",
      "The commands below list every SDK and runtime on a machine. A follow up asks what a self contained app needs. It needs neither, because it carries its own runtime.",
    ],
    code: `dotnet --list-sdks
dotnet --list-runtimes

# Microsoft.NETCore.App      10.0.0   console apps
# Microsoft.AspNetCore.App   10.0.0   web apps
# Microsoft.WindowsDesktop.App 10.0.0 WinForms and WPF`,
    example: "The SDK is the full workshop with saws and drills. The runtime is just the floor and walls the finished furniture stands on. A customer's house only needs the floor.",
    followUps: [
      { q: "Which Docker base image do you use to build and which to run?", a: "Build in the SDK image, then copy the published output into the smaller ASP.NET Core runtime image for the final stage. This multi stage setup keeps compilers and source out of production and makes the image much smaller. For self contained apps you can go smaller still with the runtime deps image." },
      { q: "What happens if the server has an older runtime than your app targets?", a: "A framework dependent app fails to start and tells you the required framework is missing. Apps roll forward to newer patch versions by default, but not to an older version. Install the right runtime or publish self contained." },
    ],
  },
  {
    id: "dotnet-cli-basics",
    level: "Basic",
    q: "What is the .NET CLI, and how do you create and run a project with it?",
    a: [
      "The .NET CLI is the dotnet command. It creates, builds, runs, tests and publishes your projects from any terminal on any OS.",
      "You start with dotnet new and a template name like console, webapi or classlib. Then dotnet run builds and starts the app, dotnet test runs your tests, and dotnet publish packages the app for a server.",
      "Every IDE calls these same commands under the hood. A build that works in the terminal works in Visual Studio, Rider and your CI pipeline too. That makes the CLI the tool to learn first.",
      "Since .NET 10 you can even run a single C# file with dotnet run app.cs, with no project file. This is great for quick scripts and trying out an idea.",
    ],
    code: `dotnet new list               # see all templates
dotnet new webapi -n Shop.Api # create a project
cd Shop.Api
dotnet run                    # build and start
dotnet watch                  # restart on every save
dotnet test                   # run tests
dotnet publish -c Release     # ready to deploy`,
    followUps: [
      { q: "What does dotnet build do that dotnet run does not, and the other way round?", a: "dotnet build restores packages and compiles the project into the bin folder, and stops there. dotnet run does a build first if needed, then starts the app using the launch profile. In CI you usually build and test, then publish, and never run." },
      { q: "How would you add a project to a solution from the CLI?", a: "Use dotnet sln add with the project path. To link projects, use dotnet add with reference. These edit the solution and project files for you, so you never hand edit them for routine changes." },
    ],
  },
  {
    id: "csproj-file",
    level: "Basic",
    q: "What is a .csproj file, and what goes in it?",
    a: [
      "The .csproj file is the MSBuild file that tells the SDK how to build your project. It lists the target framework, the packages you use and the build settings.",
      "Modern project files are short. The Sdk attribute at the top pulls in all the defaults. Every .cs file in the folder is included automatically, so you never list source files by hand.",
      "You will touch a few parts often. TargetFramework picks the .NET version. Nullable and ImplicitUsings switch on language features. PackageReference adds NuGet packages, and ProjectReference links another project in your solution.",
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
    followUps: [
      { q: "How do you target more than one framework from one project?", a: "Replace TargetFramework with TargetFrameworks and list several targets in it, like net8.0 and net10.0. The SDK builds the project once per target. Library authors do this to support older apps while using new APIs where they exist." },
      { q: "What does turning on Nullable change?", a: "It turns on nullable reference types, so the compiler warns when you might use a null reference. You mark a type with a question mark when null is allowed. It catches many null reference bugs at build time, and teams often treat those warnings as errors." },
    ],
  },
  {
    id: "project-folder-structure",
    level: "Basic",
    q: "What does the folder structure of a typical .NET project look like?",
    a: [
      "A typical solution has a solution file at the root, a src folder for your projects and a tests folder for the test projects.",
      "Inside a web project you find Program.cs where the app starts, appsettings.json for configuration, Properties/launchSettings.json for local run profiles and wwwroot for static files. Controllers, Services and Models are folders you choose, not rules the framework enforces.",
      "The bin and obj folders hold build output and temporary files. Never commit them, and add them to .gitignore. Running dotnet new gitignore gives you a good one.",
      "Newer SDKs create a .slnx solution file. It is plain XML and much easier to read and merge than the old .sln format.",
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
    followUps: [
      { q: "Is launchSettings.json used in production?", a: "No. It only sets profiles for local runs, like the URL, the environment name and environment variables. In production you set those through the host, like environment variables or your container settings." },
      { q: "How would you split a larger app into projects?", a: "A common layout is an API project, a core or domain project with business logic, and an infrastructure project for data access. Tests mirror those projects. Many teams now prefer fewer projects organized by feature, because too many projects slow builds and add ceremony." },
    ],
  },
  {
    id: "nuget-packages",
    level: "Basic",
    q: "What is NuGet, and how do you add and manage packages?",
    a: [
      "NuGet is the package manager for .NET. It downloads libraries from nuget.org or from your company feed and wires them into your project.",
      "You add a package with dotnet add package or the NuGet window in your IDE. Both write a PackageReference into the .csproj. Then dotnet restore downloads it plus everything it depends on.",
      "Keep packages healthy with two checks. List outdated ones before you upgrade, and pay attention to the warnings restore shows when a package has a known security hole.",
      "In a big solution, turn on central package management. You set every version once in Directory.Packages.props, so all projects use the same version of each package.",
      "A nuget.config file next to your solution lists the feeds to use. That is how you add a private feed for internal packages.",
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
    followUps: [
      { q: "What is a transitive dependency, and why does it matter?", a: "It is a package you did not add yourself but that one of your packages depends on. It ships with your app, so its bugs and security holes are yours too. Restore audits transitive packages as well, and you can pin a safer version by adding it directly." },
      { q: "How do you make builds use exactly the same package versions every time?", a: "Turn on lock files with RestorePackagesWithLockFile, which writes packages.lock.json. Commit it, and use locked mode in CI so restore fails if anything drifts. Central package management also keeps versions in one place." },
    ],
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
    followUps: [
      { q: "How do you let a test project see internal types?", a: "Add an InternalsVisibleTo entry for the test assembly, either as an attribute or as an item in the library project file. The test project can then use internal types while other projects still cannot. Use it for tests, not as a way around your own design." },
      { q: "What is the difference between a project reference and a package reference?", a: "A project reference builds the other project from source as part of your solution, so changes show up right away. A package reference pulls a compiled, versioned package from a feed. Use project references inside one solution, and packages to share across teams." },
    ],
  },
  {
    id: "how-async-await-works",
    level: "Intermediate",
    q: "How does async and await work in C#?",
    a: [
      "async and await let your code wait for slow work, like a database call, without blocking a thread.",
      "When you await a task that has not finished, the method pauses and returns its thread to the pool. When the work finishes, the method resumes where it stopped. The compiler builds a state machine behind the scenes to make this happen.",
      "In a web app this means one server handles many more requests, because threads do not sit idle waiting for IO. Never call .Result or .Wait() on a task in request code. That blocks the thread and throws away the benefit.",
    ],
    code: `public async Task<User?> GetUserAsync(int id)
{
    // thread goes back to the pool while the query runs
    return await db.Users.FindAsync(id);
}`,
    example: "Think of a waiter who takes your order, gives it to the kitchen, and serves other tables while your food cooks. A blocking waiter would stand at the kitchen door until your dish is ready.",
    followUps: [
      { q: "How do you cancel an async operation?", a: "Pass a CancellationToken down through every async call, and let the APIs you call observe it. In ASP.NET Core you get one per request that fires when the client disconnects. When cancelled, the operation throws OperationCanceledException, which you usually let bubble up." },
      { q: "What is ValueTask, and when should you use it?", a: "ValueTask avoids allocating a Task when the result is often ready right away, like a cache hit. It has rules. You must await it only once and never block on it. Use it in hot library paths, and plain Task everywhere else." },
    ],
  },
  {
    id: "task-vs-thread",
    level: "Intermediate",
    q: "What is the difference between a Task and a Thread?",
    a: [
      "A Thread is a real operating system worker. A Task is a promise of a future result, and it may or may not use a thread.",
      "Creating threads by hand is expensive, and you manage them yourself. A Task runs on the thread pool, which reuses threads. An IO task, like an HTTP call, uses no thread at all while it waits.",
      "Use Task.Run only for CPU heavy work you want off the current thread. For IO, just await the async API directly. Wrapping IO in Task.Run wastes a thread.",
    ],
    example: "A thread is a worker you hire full time. A task is a job ticket. Someone from the shared pool picks it up, and if the job is just waiting for a delivery, nobody stands around holding it.",
    followUps: [
      { q: "When would you still create a Thread yourself?", a: "Rarely. You might use one for a long running loop that must never compete with the pool, or when you need a specific setting like apartment state for COM. Task.Factory.StartNew with LongRunning gives you a dedicated thread while keeping the Task API." },
      { q: "What is thread pool starvation?", a: "It happens when pool threads are all blocked, often by .Result or .Wait() on async code. New work queues up, and the pool adds threads only slowly, so response times climb. You spot it with dotnet counters showing a growing queue length, and you fix it by removing the blocking calls." },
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
    example: "IQueryable is like phoning a warehouse and asking them to send only red shirts in size M. IEnumerable too early is like asking them to ship the whole warehouse so you can pick the shirts yourself.",
    followUps: [
      { q: "What happens if your Where clause calls a C# method EF Core cannot translate?", a: "Modern EF Core throws an exception that says the query could not be translated. Older versions quietly ran it in memory, which caused huge hidden loads. You fix it by rewriting the condition in translatable terms, or by filtering in SQL first and finishing in memory on purpose." },
      { q: "How do you see the SQL EF Core generates?", a: "Call ToQueryString on the query, or turn on EF Core logging for database commands. Checking the SQL is the fastest way to catch missing filters and N+1 patterns." },
    ],
  },
  {
    id: "aspnet-core-middleware",
    level: "Intermediate",
    q: "What is middleware in ASP.NET Core?",
    a: [
      "Middleware is a chain of components. Every request passes through it on the way in, and every response passes through it on the way out.",
      "Each piece does one job, like logging, routing, authentication or error handling. It either handles the request itself or calls next to pass it along. Picture a line of security checks at an airport.",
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
    followUps: [
      { q: "How do you write middleware as a class?", a: "Create a class with a constructor that takes a RequestDelegate for next, and an InvokeAsync method that takes HttpContext. Register it with UseMiddleware. Inject scoped services as InvokeAsync parameters, not in the constructor, because the middleware itself lives for the whole app." },
      { q: "Can middleware change the response after calling next?", a: "Only before the response starts. Once headers are sent to the client, you cannot change them, and setting one throws. Use Response.OnStarting to add headers at the last moment safely." },
    ],
  },
  {
    id: "di-service-lifetimes",
    level: "Intermediate",
    q: "Explain Transient, Scoped and Singleton lifetimes in dependency injection.",
    a: [
      "Transient creates a new instance every time you ask. Scoped creates one per request. Singleton creates one for the whole app.",
      "Use Transient for light, stateless helpers. Use Scoped for things tied to one request, like a DbContext. Use Singleton for shared, thread safe things like a cache or an HttpClient factory.",
      "The classic follow up is the captive dependency. If a Singleton takes a Scoped service in its constructor, that Scoped service lives forever and leaks state across requests. ASP.NET Core catches this in development with scope validation.",
    ],
    code: `builder.Services.AddTransient<IEmailFormatter, EmailFormatter>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddSingleton<IClock, SystemClock>();`,
    example: "Transient is a paper cup you throw away after each drink. Scoped is the plate you keep for one meal. Singleton is the restaurant's one coffee machine that everyone shares all day.",
    followUps: [
      { q: "Why is DbContext registered as Scoped and not Singleton?", a: "DbContext is not thread safe and its change tracker grows with every entity it loads. As a Singleton it would be shared by parallel requests and corrupt its state. Scoped gives each request its own short lived context." },
      { q: "What happens to a Transient service that implements IDisposable?", a: "The container tracks it and disposes it when its scope ends, or at app shutdown if you resolved it from the root. Resolving many disposable Transients from the root provider therefore holds them in memory until shutdown. Resolve them inside a scope instead." },
    ],
  },
  {
    id: "ef-core-tracking-and-n-plus-one",
    level: "Intermediate",
    q: "What is change tracking in EF Core, and how do you avoid the N+1 problem?",
    a: [
      "Change tracking means EF Core remembers the entities it loads, so SaveChanges knows what to update.",
      "Tracking costs memory and time. For read only queries, add AsNoTracking, and EF Core skips that work.",
      "N+1 happens when you load a list and then fire one extra query per item to get its related data. Fix it with Include to load related rows in one go, or with Select to project only the fields you need.",
    ],
    code: `var orders = await db.Orders
    .AsNoTracking()
    .Where(o => o.CreatedAt > since)
    .Select(o => new { o.Id, o.Total, Customer = o.Customer.Name })
    .ToListAsync();`,
    example: "Say a page lists 100 orders and shows each customer's name. With lazy loading you run 1 query for the orders and 100 more for the customers. A Select with the customer name runs 1 query.",
    followUps: [
      { q: "What is a cartesian explosion, and how does AsSplitQuery help?", a: "When you Include two or more collections, the single SQL join repeats parent rows for every combination of children, so the result can grow huge. AsSplitQuery loads each collection in its own query instead. The tradeoff is more round trips and no single snapshot across them." },
      { q: "How do you update a row without loading it first?", a: "Use ExecuteUpdateAsync or ExecuteDeleteAsync, which run one SQL statement straight against the database. They skip change tracking, so loaded entities and SaveChanges do not see the change. They are great for bulk updates." },
    ],
  },
  {
    id: "minimal-apis-vs-controllers",
    level: "Intermediate",
    q: "Minimal APIs or controllers. Which one do you pick?",
    a: [
      "Both work well in .NET 10. Minimal APIs are lighter, and controllers give you more structure out of the box.",
      "Minimal APIs map a route straight to a function, with less boilerplate and slightly better performance. They support validation, filters, OpenAPI and route groups, so they now fit large apps too.",
      "Controllers suit teams that like classes, attributes and the MVC conventions they already know. Say you pick based on team habits and app size, and show you know both.",
    ],
    code: `var orders = app.MapGroup("/orders");

orders.MapGet("/{id:int}", async (int id, IOrderService svc) =>
    await svc.GetAsync(id) is { } order
        ? Results.Ok(order)
        : Results.NotFound());`,
    followUps: [
      { q: "How do you keep a large minimal API app organized?", a: "Group endpoints by feature in static classes with an extension method like MapOrderEndpoints, and call each from Program.cs. Use MapGroup for shared prefixes, auth and filters. Keep handlers thin and push logic into services." },
      { q: "Do minimal APIs work with Native AOT?", a: "Yes. Minimal APIs use a request delegate generator that builds the binding code at compile time, so they work with AOT. MVC controllers do not support Native AOT, which is one reason to choose minimal APIs for small, fast starting services." },
    ],
  },
  {
    id: "configuration-and-options-pattern",
    level: "Intermediate",
    q: "How does configuration and the Options pattern work in ASP.NET Core?",
    a: [
      "ASP.NET Core reads settings from appsettings.json, environment variables, user secrets and other sources. The Options pattern binds them to typed classes.",
      "Later sources override earlier ones. So an environment variable in production beats the value in appsettings.json. This lets you keep one build and change settings per environment.",
      "Inject IOptions for values that never change. Inject IOptionsSnapshot for values that reload per request, and IOptionsMonitor for singletons that need live updates. Never put secrets in appsettings.json. Use user secrets locally and a vault like Azure Key Vault in production.",
    ],
    code: `public class SmtpOptions
{
    public string Host { get; set; } = "";
    public int Port { get; set; }
}

builder.Services.Configure<SmtpOptions>(
    builder.Configuration.GetSection("Smtp"));`,
    example: "Think of layered paint. appsettings.json is the base coat, appsettings.Production.json goes on top, and an environment variable is the final coat. You see whatever layer is on top.",
    followUps: [
      { q: "How do you fail fast when a required setting is missing?", a: "Register options with AddOptions, bind the section, then call ValidateDataAnnotations and ValidateOnStart. The app then refuses to start if a value breaks the rules. That beats finding out on the first request in production." },
      { q: "How do you set a nested setting through an environment variable?", a: "Join the section names with a double underscore, like Smtp double underscore Host. ASP.NET Core maps that to the Host key inside the Smtp section. This works on every OS and in containers." },
    ],
  },
  {
    id: "authentication-vs-authorization",
    level: "Intermediate",
    q: "What is the difference between authentication and authorization in ASP.NET Core?",
    a: [
      "Authentication checks who you are. Authorization checks what you are allowed to do.",
      "For APIs, you usually authenticate with a JWT bearer token. The middleware checks the token's signature and expiry, then builds a ClaimsPrincipal from the claims inside the token. A claim is one fact about the user, like their id or a permission.",
      "For authorization, use policies instead of hard coded role checks. A policy like 'CanApproveOrders' is easier to change later than a list of roles spread across your controllers.",
    ],
    code: `builder.Services.AddAuthorization(o =>
    o.AddPolicy("CanApproveOrders",
        p => p.RequireClaim("permission", "orders.approve")));

app.MapPost("/orders/{id}/approve", Approve)
   .RequireAuthorization("CanApproveOrders");`,
    example: "At an airport, showing your passport is authentication. Your boarding pass deciding whether you get into the business lounge is authorization.",
    followUps: [
      { q: "What status codes do you return for each failure?", a: "Return 401 Unauthorized when the user is not authenticated, like a missing or expired token. Return 403 Forbidden when you know who they are but they lack permission. ASP.NET Core does this for you through challenge and forbid." },
      { q: "How do you check a rule that depends on the resource, like only the order owner can edit it?", a: "Use resource based authorization. Write an authorization handler that receives the order, then call IAuthorizationService.AuthorizeAsync with the user, the order and the policy inside your handler. An attribute cannot do this because it runs before you load the order." },
    ],
  },
  {
    id: "polymorphism-types",
    level: "Intermediate",
    q: "What is polymorphism, and what are its types in C#?",
    a: [
      "Polymorphism means one name with many behaviors. C# has compile time polymorphism through overloading and runtime polymorphism through overriding.",
      "With overloading, you write several methods with the same name but different parameters, and the compiler picks one based on the arguments. With overriding, a base class marks a method virtual or abstract, and a subclass overrides it. The runtime then picks the version based on the actual object type.",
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
    followUps: [
      { q: "Can you overload a method by return type alone?", a: "No. The compiler picks an overload from the parameters at the call site, and the caller may ignore the return value. Two methods that differ only in return type do not compile." },
      { q: "What does sealed do on an override?", a: "A sealed override stops further subclasses from overriding that method again. The class itself can still be inherited. You use it when your version must be final, like a security check." },
    ],
  },
  {
    id: "delegates-func-action-events",
    level: "Intermediate",
    q: "What are delegates, Func, Action and events in C#?",
    a: [
      "A delegate is a type safe reference to a method, so you pass behavior around like a value.",
      "Func is a delegate that returns a value, and Action returns nothing. You rarely declare custom delegate types now, because Func and Action cover most cases, and a lambda creates one in a single line. LINQ is built on Func.",
      "An event wraps a delegate so outside code can only subscribe and unsubscribe, and only the owning class raises it. Think of a doorbell. Anyone can wire up a chime, but only the door rings it.",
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
    followUps: [
      { q: "What is a closure, and what trap does it set?", a: "A lambda that uses a local variable captures that variable, not a copy of its value. If the variable changes before the lambda runs, the lambda sees the new value. Capturing also keeps the variable alive and can allocate, which matters in hot paths." },
      { q: "What is a multicast delegate?", a: "A delegate can hold several methods, and calling it runs them in order. Events rely on this to notify every subscriber. If it returns a value, you only get the last method's result, and an exception in one stops the rest." },
    ],
  },
  {
    id: "memory-management-idisposable",
    level: "Intermediate",
    q: "How do you manage memory and resources in .NET?",
    a: [
      "The GC handles managed memory, and you handle everything else with IDisposable and using.",
      "Anything that wraps an unmanaged resource, like a file, a database connection or a socket, implements IDisposable. Wrap it in a using declaration, and Dispose runs when the scope ends, even if an exception happens. For async cleanup, use IAsyncDisposable and await using.",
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
    example: "Say your API leaks memory slowly over a week. A gcdump shows a static dictionary of user sessions that grows forever because nobody removes old entries.",
    followUps: [
      { q: "Why should you not create a new HttpClient for every request?", a: "Each HttpClient owns its own connection pool, and disposing it leaves sockets waiting to close, so under load you run out of sockets. Use IHttpClientFactory or one long lived client with a pooled handler. The factory also rotates handlers so DNS changes get picked up." },
      { q: "What does calling GC.Collect do, and should you call it?", a: "It forces a full garbage collection right away. You almost never should, because the GC tunes itself and a forced full collection pauses your app. The only fair use is in tests or tools where you measure memory." },
    ],
  },
  {
    id: "threading-in-dotnet",
    level: "Intermediate",
    q: "How does threading work in .NET?",
    a: [
      "A thread is a path of execution. .NET gives you the thread pool, Tasks and Parallel, so you rarely create threads yourself.",
      "The thread pool keeps a set of worker threads and reuses them, which is far cheaper than new Thread. Task.Run queues CPU work to the pool, and Parallel.ForEach splits a loop across cores.",
      "When threads share data, you need protection. Use lock for simple cases, Interlocked for counters, and ConcurrentDictionary or Channel for shared collections. Since .NET 9, lock on the System.Threading.Lock type, which is faster than locking on a plain object.",
      "The classic follow up is a race condition. Two threads read, change and write the same value, and one update gets lost. A lock or Interlocked makes the update atomic, meaning it happens as one step.",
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
    followUps: [
      { q: "Can you await inside a lock block?", a: "No. The compiler does not allow await inside lock, because the code after await may resume on a different thread that does not own the lock. Use SemaphoreSlim with WaitAsync when you need an async friendly lock." },
      { q: "What is a deadlock between two locks, and how do you avoid it?", a: "Thread A holds lock 1 and waits for lock 2, while thread B holds lock 2 and waits for lock 1, so both wait forever. Always take locks in the same order everywhere, keep lock blocks short, and never call unknown code while holding a lock." },
      { q: "When do you use Parallel.ForEachAsync?", a: "Use it when you have many IO calls, like downloading a list of files, and want to run a fixed number at once. You set MaxDegreeOfParallelism to cap concurrency. Parallel.ForEach is for CPU work, and Parallel.ForEachAsync is for async work." },
    ],
  },
  {
    id: "entity-framework-core",
    level: "Intermediate",
    q: "What is Entity Framework Core and what are its advantages?",
    a: [
      "EF Core is the ORM from Microsoft. An ORM maps your C# classes to database tables, so you query and save data with LINQ instead of writing SQL by hand.",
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
    example: "Think of a DbContext as a shopping cart. You add, change and remove items as you go, and nothing is paid for until you call SaveChanges at the checkout.",
    followUps: [
      { q: "How do you apply migrations in production?", a: "Generate an idempotent SQL script or a migration bundle in your build pipeline, review it, and run it as a deployment step. Avoid calling Migrate at app startup when you run several instances, because they race each other. Keep migrations in source control with the code." },
      { q: "How does EF Core handle two users editing the same row?", a: "By default the last save wins. Add a concurrency token, like a rowversion column on SQL Server, and EF Core checks it in the update. If someone else changed the row first, SaveChanges throws DbUpdateConcurrencyException, and you decide whether to retry, merge or show an error." },
    ],
  },
  {
    id: "extension-methods",
    level: "Intermediate",
    q: "What are extension methods in C#?",
    a: [
      "An extension method lets you add a method to an existing type without changing it or inheriting from it.",
      "You write a static method in a static class and mark the first parameter with this. Then you call it as if it were a normal instance method. LINQ works this way. Where and Select are extension methods on IEnumerable.",
      "C# 14 adds extension blocks. They let you add extension properties and static members too, not just methods. It is still static code under the hood, so an extension cannot reach private members of the type.",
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
    followUps: [
      { q: "What wins if a type has an instance method with the same signature as your extension method?", a: "The instance method always wins. The compiler only looks for extension methods when no instance member fits. So a library adding a method with the same name can quietly change which code runs." },
      { q: "Can you call an extension method on a null reference?", a: "Yes, because it is really a static method call that receives null as its first argument. That is why IsBlank in the code works on null strings. Handle null inside the method, or throw an ArgumentNullException yourself." },
    ],
  },
  {
    id: "exceptions-in-task-methods",
    level: "Intermediate",
    q: "How do you handle exceptions in a method that returns a Task?",
    a: [
      "Await the task inside a try and catch block. await unwraps the failure and throws the original exception, just like synchronous code.",
      "An async method does not throw when you call it. It stores the exception in the returned Task. If you never await that Task, the error disappears silently. If you block with .Result or .Wait(), you get an AggregateException that wraps the real error.",
      "With Task.WhenAll, await throws only the first exception. To see every failure, keep a reference to the WhenAll task and read its Exception property. That is an AggregateException holding all of them.",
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
    followUps: [
      { q: "What is a fire and forget task, and how do you do it safely?", a: "It is a task you start and never await, so any exception is lost and the work may be cut off at shutdown. In a web app, hand the work to a background service through a queue like a Channel instead. If you must fire and forget, wrap the work in its own try and catch that logs." },
      { q: "How do you handle a timeout on an async call?", a: "Pass a CancellationToken from a CancellationTokenSource with a timeout, or use WaitAsync with a TimeSpan on the task. A timed out call throws, often an OperationCanceledException or TimeoutException, which you catch and handle. For HTTP calls, resilience handlers like Polly add timeouts and retries for you." },
    ],
  },
  {
    id: "cross-platform-dotnet",
    level: "Intermediate",
    q: "How does the same .NET app run on Windows, Linux and macOS?",
    a: [
      "Your code compiles to IL, which does not care about the OS. Each OS gets its own runtime that turns that IL into native code, so the same DLL runs everywhere.",
      "The base class library hides most OS differences. File access, networking, threads and crypto all call the right native API for you.",
      "A few things still bite you. Linux file paths are case sensitive and use forward slashes, so build paths with Path.Combine. Windows only APIs, like the registry or WinForms, fail elsewhere, so guard them with OperatingSystem.IsWindows.",
      "When you publish for one target, you pick a runtime identifier, such as linux x64 or win x64. Most teams build on any OS and ship to Linux containers.",
    ],
    code: `var logs = Path.Combine(AppContext.BaseDirectory, "logs", "app.log");

if (OperatingSystem.IsWindows())
{
    // Windows only code, like the event log
}

// publish for Linux from any machine
// dotnet publish -c Release -r linux-x64`,
    example: "Say your app loads Config.json but the file on disk is config.json. It works on your Windows laptop and fails in the Linux container, because Linux treats those as two different names.",
    followUps: [
      { q: "How does the compiler help you avoid calling Windows only APIs by mistake?", a: "The platform compatibility analyzer warns when you call an API marked as Windows only from code that may run elsewhere. Guarding the call with OperatingSystem.IsWindows clears the warning. You can also target a framework like net10.0 windows to make the whole project Windows only." },
      { q: "What about line endings and time zones across OSes?", a: "Use Environment.NewLine when you write text for the local OS, and pick one fixed ending for files you share. Time zone ids used to differ between Windows and Linux, but modern .NET converts between the two styles for you. Store times in UTC to avoid most of the trouble." },
    ],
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
    followUps: [
      { q: "What happens if the pinned SDK is not installed?", a: "The dotnet command fails with a message naming the SDK it wants, unless rollForward lets it pick an installed one. In CI you install the right SDK first, for example with the setup dotnet action reading global.json. That keeps local and CI builds in step." },
      { q: "How do you uninstall old SDKs safely?", a: "Check which versions your repos pin, then remove the rest with the OS package manager or the .NET uninstall tool on Windows and macOS. Keep the newest SDK of each major version you still target. Old runtimes that apps depend on should stay until those apps move." },
    ],
  },
  {
    id: "publishing-dotnet-apps",
    level: "Intermediate",
    q: "How do you publish a .NET app, and what is the difference between framework dependent and self contained?",
    a: [
      "dotnet publish compiles your app in Release mode and copies everything it needs to run into one folder that you deploy.",
      "A framework dependent build is small, and it needs the right .NET runtime on the server. A self contained build carries its own runtime, so it runs on a bare machine. But it is much bigger, and you must republish to get runtime security fixes.",
      "Self contained builds need a target runtime identifier, which names the OS and CPU. You can also squeeze the output into a single file, trim unused code, or turn on ReadyToRun for faster startup.",
      "For containers you often skip the Dockerfile. The SDK builds a container image straight from dotnet publish.",
    ],
    code: `# framework dependent, needs the runtime on the server
dotnet publish -c Release

# self contained single file for Linux
dotnet publish -c Release -r linux-x64 --self-contained -p:PublishSingleFile=true

# container image, no Dockerfile
dotnet publish -c Release /t:PublishContainer`,
    followUps: [
      { q: "Why does a self contained app need more work to stay secure?", a: "It bundles a copy of the runtime, so a runtime security patch on the server does not reach it. You must rebuild and redeploy each app when Microsoft ships a patch. Framework dependent apps pick up patched runtimes once the server is updated." },
      { q: "What does trimming do, and what can go wrong?", a: "Trimming removes code your app never uses, which shrinks a self contained output a lot. It finds unused code by static analysis, so anything reached only through reflection may get removed and fail at run time. Fix every trim warning before you ship." },
    ],
  },
  {
    id: "garbage-collector-generations",
    level: "Advanced",
    q: "How does the .NET garbage collector work?",
    a: [
      "The GC frees memory for objects your code no longer references. It groups objects into generations to do this cheaply.",
      "New objects start in Gen 0. Most die young, so the GC cleans Gen 0 often and fast. Objects that survive move to Gen 1 and then Gen 2, which the GC collects less often. Objects of 85,000 bytes or more go to the Large Object Heap, which is expensive to clean.",
      "The GC handles memory, not other resources. Files, sockets and connections still need Dispose. A common interview trap is a static event or cache that holds references forever. The GC never frees those objects, so memory keeps growing.",
    ],
    example: "Think of an office desk. Today's notes pile up and get binned often. Papers you keep for weeks go into a drawer you clear out rarely. Huge blueprints go in a separate cabinet because moving them is a pain.",
    followUps: [
      { q: "How does the GC decide an object is no longer needed?", a: "It starts from roots, like local variables, static fields and CPU registers, and marks every object it can reach from them. Anything not marked is garbage. So a single forgotten reference from a static field keeps a whole object graph alive." },
      { q: "What does compaction mean?", a: "After freeing objects, the GC slides the survivors together to remove gaps, and updates every reference to them. That keeps new allocations fast because the heap stays contiguous. The Large Object Heap is not compacted by default, which is why it can fragment." },
    ],
  },
  {
    id: "span-and-memory",
    level: "Advanced",
    q: "What are Span<T> and Memory<T>, and why do they matter?",
    a: [
      "Span<T> is a view over a slice of memory. It lets you read and slice data without copying or allocating.",
      "Calling Substring creates a new string every time. Slicing a ReadOnlySpan<char> just points at part of the original. In parsers and hot paths this cuts allocations and GC pressure a lot.",
      "Span is a ref struct, so it lives only on the stack. You cannot store it in a field or keep it across an await. Use Memory<T> when you need to keep the slice around or pass it into async code.",
    ],
    code: `ReadOnlySpan<char> line = "2026-12-09,ORDER,42";
int first = line.IndexOf(',');
ReadOnlySpan<char> date = line[..first]; // no new string

int last = line.LastIndexOf(',');
int qty = int.Parse(line[(last + 1)..]); // parse without copying`,
    followUps: [
      { q: "How does stackalloc work with Span?", a: "stackalloc reserves a small buffer on the stack, and you assign it to a Span, so there is no heap allocation at all. Keep it small, a few hundred bytes, because a big stackalloc overflows the stack. For larger buffers rent an array from ArrayPool." },
      { q: "Where does the framework already use Span for you?", a: "Much of the base library takes spans, like int.Parse, the UTF8 encoders, the JSON reader and many string methods. Kestrel and System.Text.Json use them internally, which is a big part of why modern ASP.NET Core is fast. You often benefit without writing any Span code yourself." },
    ],
  },
  {
    id: "async-deadlocks-and-configureawait",
    level: "Advanced",
    q: "What causes async deadlocks, and when do you use ConfigureAwait(false)?",
    a: [
      "A deadlock happens when you block on async code with .Result or .Wait() in a place that has a synchronization context.",
      "A synchronization context decides which thread a method resumes on after await. In old ASP.NET or a UI app, the blocked thread holds the context. The awaited task wants to resume on that same context, so both wait on each other forever. ASP.NET Core has no synchronization context, so this exact deadlock does not happen there, but blocking still starves the thread pool.",
      "ConfigureAwait(false) tells the task it does not need to resume on the original context. Use it in library code that UI or legacy apps call. In ASP.NET Core app code you can skip it. The real fix everywhere is the same. Go async all the way and never block.",
    ],
    example: "Think of two people at a narrow door, each saying after you. The UI thread waits for the task, and the task waits for the UI thread to be free, so nobody moves.",
    followUps: [
      { q: "You must call an async method from a sync method you cannot change. What do you do?", a: "First try hard to make the caller async. If you truly cannot, run the async work with Task.Run and block on that, so it resumes on a pool thread instead of the captured context. It still wastes a thread, so treat it as a temporary bridge." },
      { q: "After ConfigureAwait(false) in a WPF app, can you update the UI?", a: "No. The code after it runs on a pool thread, and touching UI controls there throws. Only use ConfigureAwait(false) in code that does not touch the UI, and let the UI layer await without it." },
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
    example: "Say an orders page takes 3 seconds. A trace shows 2.8 seconds in one SQL query missing an index, so tweaking your C# loops would have saved almost nothing.",
    followUps: [
      { q: "Why must you never benchmark in Debug mode?", a: "Debug builds turn off JIT optimizations, so the numbers say nothing about production. BenchmarkDotNet refuses to run on non optimized builds for this reason. It also warms up the code and runs many iterations to get stable results." },
      { q: "How do you find what allocates the most memory?", a: "Add MemoryDiagnoser to your benchmarks for small paths. For a running app, collect a trace with allocation events using dotnet trace, or use the allocation profilers in Visual Studio or Rider. Look for large or frequent allocations in hot paths first." },
    ],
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
    followUps: [
      { q: "How do you swap a service for a fake in an integration test?", a: "Use WithWebHostBuilder on the factory and call ConfigureTestServices to replace the registration, for example a fake email sender. The rest of the app stays real. This lets you test the full HTTP pipeline without sending real emails or calling paid APIs." },
      { q: "How do you test code that depends on the current time?", a: "Inject TimeProvider instead of calling DateTime.UtcNow directly. In tests, use FakeTimeProvider and move time forward on demand. This makes expiry and scheduling logic easy to test without waiting." },
    ],
  },
  {
    id: "native-aot-and-trimming",
    level: "Advanced",
    q: "What is Native AOT in .NET, and what are the tradeoffs?",
    a: [
      "Native AOT compiles your app straight to machine code at publish time. It starts fast and uses less memory because there is no JIT.",
      "This suits containers, serverless functions and small CLI tools, where startup time and image size matter. The output is one self contained file.",
      "The tradeoff is that heavy reflection and dynamic code generation break, because the trimmer removes code it cannot see you using. Use source generators for JSON and minimal APIs, and treat trim warnings as errors. Some libraries, and parts of EF Core, still have limits under AOT.",
    ],
    code: `<PropertyGroup>
  <PublishAot>true</PublishAot>
  <InvariantGlobalization>true</InvariantGlobalization>
</PropertyGroup>`,
    example: "Say you run an Azure Function that sleeps most of the day. With AOT it wakes up and answers the first request in milliseconds instead of waiting for the JIT.",
    followUps: [
      { q: "How do you make System.Text.Json work under Native AOT?", a: "Create a partial class that inherits JsonSerializerContext and list your types with JsonSerializable attributes. The source generator writes the serialization code at compile time. You then pass that context to the serializer or register it in your HTTP JSON options." },
      { q: "Can you build a Native AOT app for Linux on a Windows machine?", a: "No. Native AOT does not cross compile across operating systems, so you build Linux binaries on Linux. In practice you publish inside a Linux container or a Linux CI agent." },
    ],
  },
  {
    id: "reflection-in-dotnet",
    level: "Advanced",
    q: "What is reflection in .NET, and when do you use it?",
    a: [
      "Reflection lets your code inspect types, methods and attributes at run time. It can also create objects and call methods it did not know about at compile time.",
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
    followUps: [
      { q: "What is a source generator?", a: "It is a compiler plugin that reads your code during the build and adds new C# files to the compilation. The generated code is normal C#, so it is fast, debuggable and safe for AOT. System.Text.Json, logging and Regex all ship source generators." },
      { q: "How would you make repeated reflection calls faster?", a: "Cache the PropertyInfo or MethodInfo once instead of looking it up every call. For hot paths, turn them into compiled delegates, for example with CreateDelegate or expression trees. Better still, replace the reflection with a source generator." },
    ],
  },
  {
    id: "dependency-injection-in-dotnet",
    level: "Advanced",
    q: "What is dependency injection, and how does it work in .NET?",
    a: [
      "Dependency injection means a class receives the objects it needs from outside instead of creating them itself.",
      "In .NET, you register services in the built in container at startup, usually against an interface. When ASP.NET Core creates a controller or endpoint handler, the container reads the constructor, builds every dependency and passes them in. Your class never calls new on a service.",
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
    example: "Think of a restaurant chef who does not grow vegetables. Suppliers deliver them each morning. The chef just cooks, and you can switch suppliers without retraining the chef.",
    followUps: [
      { q: "What is the service locator anti pattern?", a: "It is when a class asks IServiceProvider for services inside its methods instead of declaring them in the constructor. That hides dependencies, so you cannot see what a class needs or easily test it. Use it only in plumbing code like factories and middleware." },
      { q: "What happens if you register the same interface twice?", a: "The last registration wins when you inject a single instance. If you inject IEnumerable of that interface, you get all of them in registration order. TryAdd methods skip the registration if one already exists, which library authors use for defaults." },
      { q: "When would you use a third party container like Autofac?", a: "When you need features the built in container lacks, like property injection, decorators by convention or assembly scanning. Many teams get by with the built in one plus a small library like Scrutor for scanning and decorators. Keep it simple unless you hit a real need." },
    ],
  },
  {
    id: "purpose-of-dotnet-standard",
    level: "Advanced",
    q: "What is the purpose of .NET Standard, and do you still need it?",
    a: [
      ".NET Standard is a list of APIs that every .NET implementation promised to support. It let one library run on .NET Framework, .NET Core, Xamarin and Unity.",
      "Back when those platforms were separate, you targeted netstandard2.0 to share one DLL across all of them. It was a contract, not a runtime.",
      "Today it is legacy, and there are no versions after .NET Standard 2.1. For new libraries, target net10.0 or net8.0 directly, since modern .NET is one platform. Keep netstandard2.0 only when the library must still load in .NET Framework apps.",
      "A follow up asks why 2.0 and not 2.1. .NET Framework never supported 2.1, so 2.0 reaches the most apps.",
    ],
    example: "Think of .NET Standard as a universal power adapter spec. Every plug maker agreed to it, so one charger worked in every country. Now there is just one country, so you no longer need the adapter.",
    followUps: [
      { q: "How would you write a library that serves both old .NET Framework apps and new .NET apps?", a: "Multi target it, for example netstandard2.0 and net10.0. The old apps load the netstandard build, and new apps get the net10.0 build with faster, newer APIs. Use conditional compilation for the few places the code differs." },
      { q: "What is a portable class library?", a: "It was the older way to share code across platforms, before .NET Standard. You picked a set of platforms and got only the APIs they all shared, using profile numbers. .NET Standard replaced it, and you will only meet it in very old code." },
    ],
  },
  {
    id: "dotnet-framework-vs-core-vs-xamarin",
    level: "Advanced",
    q: "What is the difference between .NET Framework, .NET Core and Xamarin, and what do you use today?",
    a: [
      ".NET Framework is the original Windows only runtime. .NET Core was its cross platform rewrite, and Xamarin was the mobile version. Today they have merged into one platform called .NET, with .NET MAUI for mobile and desktop UI.",
      ".NET Framework 4.8.1 is the last version. It still ships with Windows and gets security fixes, so old Web Forms and WCF apps keep running. .NET Core 3.1 was the last release with Core in the name, and .NET 5 started the unified line.",
      "Xamarin support ended in May 2024. Its replacement is .NET MAUI, which builds Android, iOS, macOS and Windows apps from one codebase.",
      "In an interview, say you start new work on .NET 10 and move Framework apps across piece by piece when the business case is there.",
    ],
    followUps: [
      { q: "How would you migrate a .NET Framework app to .NET 10?", a: "Start with the .NET Upgrade Assistant to analyze and convert project files, and move shared libraries first. For a big web app, use the strangler fig approach, with a new ASP.NET Core app that proxies to the old one using YARP while you move routes across. Replace WCF services with gRPC or REST, or use CoreWCF where you must keep the contract." },
      { q: "Why was there no .NET 4?", a: "Microsoft skipped 4 so the unified release would not be confused with .NET Framework 4.x. It also dropped Core from the name to show it was the one main line going forward. That is why the series goes from .NET Core 3.1 to .NET 5." },
    ],
  },
  {
    id: "gc-tuning",
    level: "Advanced",
    q: "How do you tune the .NET garbage collector?",
    a: [
      "You tune the GC by picking the right mode and limits for your workload, and by allocating less in the first place.",
      "Workstation GC uses one heap and suits desktop apps. Server GC creates a heap per core and collects in parallel. That gives web servers more throughput at the cost of more memory. ASP.NET Core uses Server GC by default, and background GC lets Gen 2 collections run while your threads keep working.",
      "Since .NET 9, Server GC turns on DATAS by default. DATAS grows and shrinks the number of heaps with load, so container apps use far less memory. In containers you also cap the heap with GCHeapHardLimit or GCHeapHardLimitPercent.",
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
    followUps: [
      { q: "Which GC counters do you look at first?", a: "Look at the GC heap size, the percent of time spent in GC, and the Gen 0, Gen 1 and Gen 2 collection counts. A high time in GC or steady Gen 2 growth points to too many allocations or a leak. dotnet counters shows them live with no restart." },
      { q: "What is ArrayPool, and how do you use it?", a: "ArrayPool lends you arrays from a shared pool, so you avoid allocating a new buffer each time. You call Rent, use the array, then Return it, usually in a finally block. Remember the rented array can be bigger than you asked for, so track the real length yourself." },
    ],
  },
  {
    id: "attributes-in-csharp",
    level: "Advanced",
    q: "What are attributes in C#, and how do you create your own?",
    a: [
      "An attribute is a tag you attach to code. It adds metadata that the compiler, the runtime or a framework reads later.",
      "You see them everywhere. HttpGet tells ASP.NET Core how to route, Required drives validation, and Obsolete makes the compiler warn callers. The attribute does nothing on its own. Other code reads it, either through reflection at run time or a source generator at compile time.",
      "You create your own by inheriting from Attribute and limiting where it applies with AttributeUsage. Since C# 11 you can also write generic attributes, so you pass a type parameter instead of a typeof argument.",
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
    followUps: [
      { q: "What values can you pass to an attribute constructor?", a: "Only compile time constants. That means numbers, strings, bools, enums, typeof expressions and arrays of those. You cannot pass an object you create with new, because the values are stored in the assembly metadata." },
      { q: "Can an attribute run code on its own, like logging every method call?", a: "No. An attribute is just data, and something else must read it and act. ASP.NET Core filters are attributes that the framework calls, and tools like interceptors or source generators can add behavior at build time. Plain C# has no built in way to wrap every method." },
    ],
  },
  {
    id: "how-dotnet-code-compiles",
    level: "Advanced",
    q: "How does C# code compile and run in .NET?",
    a: [
      "The Roslyn compiler turns your C# into IL inside an assembly. At run time the JIT compiles that IL into machine code. With Native AOT, that last step happens at publish time instead.",
      "An assembly is a DLL that holds IL plus metadata describing every type. When a method runs for the first time, the JIT compiles it and keeps the machine code for the rest of the process.",
      "Modern .NET uses tiered compilation. The JIT first makes quick, plain code so the app starts fast, then recompiles hot methods with full optimization. Dynamic PGO, profile guided optimization, uses real run time data to guide that second pass. ReadyToRun ships precompiled code inside the DLL to cut startup while keeping the JIT as a fallback.",
      "A follow up asks you to compare JIT and AOT. JIT gives the best peak speed thanks to PGO. AOT gives the fastest startup and smallest memory, but drops dynamic features like run time code generation.",
    ],
    example: "Tiered compilation is like a translator at a meeting. They give a rough translation of every line right away, then polish the phrases people repeat most often.",
    followUps: [
      { q: "How can you look at the IL your code produces?", a: "Open the DLL in a decompiler like ILSpy or the decompiler built into Rider or Visual Studio. Sites like SharpLab show C#, IL and JIT output side by side. This is a good way to see what features like async or records really generate." },
      { q: "What does Roslyn give you besides compiling?", a: "Roslyn exposes the compiler as an API, so tools can read and change your code. Analyzers, code fixes, refactorings and source generators all run on it. Your IDE uses it for IntelliSense and live warnings." },
    ],
  },
  {
    id: "global-assembly-cache",
    level: "Advanced",
    q: "What is the Global Assembly Cache, and does modern .NET use it?",
    a: [
      "The GAC is a machine wide folder in .NET Framework. Shared, strong named assemblies live there so many apps load the same copy.",
      "It solved DLL hell, where one app's install overwrote a DLL another app needed. The GAC let several versions of one assembly sit side by side, picked by name, version, culture and public key. You installed into it with gacutil.",
      "Modern .NET has no GAC. Each app carries its own dependencies from NuGet in its output folder, or uses a self contained publish that bundles the runtime too. The shared framework in the dotnet install folder is the closest thing, but you never install your own assemblies there.",
      "If an interviewer asks, say you know it from .NET Framework apps and that it does not exist in .NET 5 and later.",
    ],
    followUps: [
      { q: "What is a strong name, and does it still matter?", a: "A strong name signs an assembly with a key, giving it a unique identity of name, version, culture and public key token. .NET Framework needed it for the GAC and for binding. Modern .NET ignores strong name checks at load time, so it matters only for compatibility with Framework apps." },
      { q: "How do apps in modern .NET avoid version clashes without a GAC?", a: "Each app ships its own copy of every dependency in its own folder, so two apps never share a DLL. Inside one app, NuGet resolves a single version of each package at build time. AssemblyLoadContext lets plugin hosts load different versions side by side when they really need to." },
    ],
  },
  {
    id: "securing-aspnet-core-apps",
    level: "Advanced",
    q: "How do you secure an ASP.NET Core web app?",
    a: [
      "You secure it in layers. Force HTTPS, authenticate every user, authorize every action, validate input and keep secrets out of code.",
      "Use HSTS and HTTPS redirection. Authenticate with OpenID Connect or JWT bearer tokens from a provider like Microsoft Entra ID. Set a fallback authorization policy so no endpoint is left open by accident.",
      "Razor and Blazor encode output by default, which blocks most XSS. Antiforgery tokens stop CSRF on form posts. Use EF Core or SQL parameters so you never build SQL from strings. Add rate limiting and a strict CORS policy, and keep secrets in user secrets locally and Azure Key Vault in production.",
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
    followUps: [
      { q: "How do you add security headers like a content security policy?", a: "Add a small middleware or a package such as NetEscapades security headers that sets them on every response. A content security policy tells the browser which scripts and styles may load, which limits the damage of any XSS. Start in report only mode so you find what breaks before you enforce it." },
      { q: "Where should a single page app keep its access token?", a: "Storing it in local storage exposes it to any XSS. A safer pattern is the backend for frontend, where your server keeps the tokens and the browser gets only a secure, HttpOnly, SameSite cookie. If you must keep tokens in the browser, keep them in memory and short lived." },
      { q: "How do you stop one user from reading another user's data by changing an id in the URL?", a: "This is broken access control, number one on the OWASP list. Always check that the record belongs to the current user, by filtering queries on the user id or using resource based authorization. Never trust ids from the client as proof of ownership." },
    ],
  },
];

export default questions;
