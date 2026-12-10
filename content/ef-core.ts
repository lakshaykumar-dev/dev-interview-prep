import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "ef-core-vs-dapper-vs-ado-net",
    level: "Basic",
    q: "When do you pick EF Core, Dapper or plain ADO.NET?",
    a: [
      "An ORM maps rows to objects so you stop writing mapping code by hand. EF Core is a full ORM. Dapper is a micro ORM. ADO.NET is the raw layer both of them sit on.",
      "Pick EF Core for most business apps. You get LINQ queries, change tracking, migrations and relationships, and you write very little SQL. The cost is some overhead and less control over the exact SQL it generates.",
      "Pick Dapper when you want to write the SQL yourself and still get fast mapping to objects. It fits reports, read heavy endpoints and teams that know SQL well. Many apps use EF Core for writes and Dapper for a few hot reads.",
      "Use plain ADO.NET only when you need full control, like streaming huge result sets with a DataReader, bulk copy with SqlBulkCopy, or building a library. It gives the best raw speed and the most code to maintain.",
    ],
    code: `// EF Core: LINQ, tracking, migrations
var order = await db.Orders
    .Include(o => o.Lines)
    .FirstAsync(o => o.Id == id);

// Dapper: you write the SQL, it maps the rows
var summaries = await conn.QueryAsync<OrderSummary>(
    "SELECT Id, Total FROM Orders WHERE CustomerId = @customerId",
    new { customerId });

// ADO.NET: full control, the most code
await using var cmd = new SqlCommand(
    "SELECT COUNT(*) FROM Orders WHERE CustomerId = @id", conn);
cmd.Parameters.AddWithValue("@id", customerId);
var count = (int)(await cmd.ExecuteScalarAsync())!;`,
    example: "Think of EF Core as a car with an automatic gearbox, Dapper as a manual, and ADO.NET as building the gearbox yourself. Most trips are fine in the automatic, but a race needs more control.",
    followUps: [
      { q: "Can you use EF Core and Dapper in the same app?", a: "Yes. Use EF Core for writes and most reads, and Dapper for a few heavy reports. Get the connection from the context with Database.GetDbConnection so both share it, and pass the current transaction to Dapper when they must commit together." },
      { q: "Is EF Core still much slower than Dapper?", a: "For simple queries the gap is small in recent versions, especially with AsNoTracking and projections. Most slowness comes from the SQL itself, like missing indexes or N+1 loops, not from the mapper. Measure your own case with BenchmarkDotNet before you switch." },
    ],
  },
  {
    id: "dbcontext-and-its-lifetime",
    level: "Basic",
    q: "What is a DbContext, and how long should it live?",
    a: [
      "A DbContext is one unit of work with the database. It holds the connection settings, the change tracker and a DbSet for each entity you query.",
      "Keep it short lived. In ASP.NET Core, AddDbContext registers it as scoped, so each request gets its own instance and it gets disposed at the end. A context that lives for hours keeps tracking more entities and grows slower and stale.",
      "A DbContext is not thread safe. If you start two queries on the same instance without awaiting the first, EF Core throws an error about a second operation. Run them one after the other, or give each parallel task its own context.",
      "Where there is no request scope, like Blazor Server, background jobs or parallel work, register IDbContextFactory and create a fresh context for each piece of work.",
    ],
    code: `// Web API: one context per request
builder.Services.AddDbContext<ShopContext>(o =>
    o.UseSqlServer(builder.Configuration.GetConnectionString("Shop")));

// Background jobs or Blazor Server: use a factory instead
// builder.Services.AddDbContextFactory<ShopContext>(o => o.UseSqlServer(cs));

public class ReportJob(IDbContextFactory<ShopContext> factory)
{
    public async Task RunAsync(CancellationToken ct)
    {
        await using var db = await factory.CreateDbContextAsync(ct);
        var open = await db.Orders.CountAsync(o => o.IsOpen, ct);
    }
}`,
    example: "Think of a DbContext as a shopping cart. You fill it during one visit, check out with SaveChanges, then leave it behind. Nobody keeps the same cart for a week.",
    followUps: [
      { q: "Why can't you inject a DbContext into a singleton?", a: "The singleton would capture one context and share it across every request and thread. That breaks thread safety, and the tracker keeps growing forever. Inject IDbContextFactory or IServiceScopeFactory and create a short lived context for each operation." },
      { q: "Is creating a new DbContext for every request expensive?", a: "No. Creating a context is cheap, and the database connection comes from the ADO.NET connection pool. EF Core builds the model once per app and caches it. For very high traffic you can add DbContext pooling, but most apps never need it." },
    ],
  },
  {
    id: "code-first-vs-database-first",
    level: "Basic",
    q: "What is the difference between code first and database first?",
    a: [
      "In code first, your C# classes are the source of truth. You change an entity, add a migration, and EF Core updates the database to match.",
      "In database first, the database is the source of truth. A DBA or another team owns the schema, and you run the scaffold command to generate entity classes and a DbContext from it. When the schema changes, you scaffold again.",
      "Pick code first for new apps where your team owns the database. Pick database first when you join an existing database you do not control. Keep your own changes in partial classes, so a fresh scaffold does not wipe them out.",
    ],
    code: `# Database first: generate entities and the context from a live database
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Shop" \\
    Microsoft.EntityFrameworkCore.SqlServer \\
    --output-dir Entities --context ShopContext --force

# Code first: change your classes, then
dotnet ef migrations add AddProductSku
dotnet ef database update`,
    example: "Code first is like drawing a house plan and letting the builder follow it. Database first is buying a house that already stands and drawing the plan from what is there.",
    followUps: [
      { q: "Can you move from database first to code first later?", a: "Yes. Scaffold the existing database once, add an initial migration, and mark it as already applied, for example by emptying its Up method before the first update and then restoring it. From then on you change the classes and add migrations as normal." },
      { q: "Can you change what scaffolding generates?", a: "Yes. Since EF Core 7 you can add T4 templates to your project through the EF Core templates package and change how the entities and the context get generated. Scaffold options also let you pick only some tables or keep the database names exactly as they are." },
    ],
  },
  {
    id: "loading-related-data",
    level: "Basic",
    q: "How do eager, lazy and explicit loading differ in EF Core?",
    a: [
      "Eager loading pulls related data in the same query with Include and ThenInclude. You decide up front what you need, and EF Core joins it in. Since EF Core 5 you can also filter and sort inside an Include.",
      "Explicit loading fetches a navigation later, on demand, through the Entry API. You call Load on a collection or a reference when your code decides it needs it.",
      "Lazy loading fetches a navigation the first time you touch it. You install the Proxies package, call UseLazyLoadingProxies and mark navigations virtual. It feels easy, but every access can fire a hidden query, and a loop over a list turns into the N+1 problem.",
      "Default to eager loading or, better, a Select projection. Turn on lazy loading only when you know the access pattern is small, and never in an API that serializes whole entity graphs.",
    ],
    code: `// Eager, with a filtered include
var customers = await db.Customers
    .Include(c => c.Orders.Where(o => o.Status == OrderStatus.Open))
        .ThenInclude(o => o.Lines)
    .ToListAsync();

// Explicit
var customer = await db.Customers.SingleAsync(c => c.Id == id);
await db.Entry(customer).Collection(c => c.Orders).LoadAsync();
await db.Entry(customer).Reference(c => c.Address).LoadAsync();

// Lazy (package Microsoft.EntityFrameworkCore.Proxies)
builder.Services.AddDbContext<ShopContext>(o => o
    .UseSqlServer(cs)
    .UseLazyLoadingProxies());

public class Customer
{
    public int Id { get; set; }
    public virtual ICollection<Order> Orders { get; set; } = [];
}`,
    example: "Eager loading is packing everything for a trip in one suitcase. Explicit loading is deciding at the hotel that you need your coat and fetching it once. Lazy loading is going home every time you need another sock.",
    followUps: [
      { q: "What is the N+1 problem, and how do you spot it?", a: "You run one query for a list, then one more query per item for its related data, so 100 orders cost 101 queries. You spot it in the SQL logs, where the same query repeats with different IDs, or in the dependency counts in Application Insights. Fix it with Include or a Select projection that pulls everything in one go." },
      { q: "Why is lazy loading risky in an API that returns entities?", a: "The JSON serializer touches every navigation property, and each touch can fire a query, so it may walk the whole graph or loop on cycles. If the context is already disposed, you get an exception instead. Return DTOs built with Select so the shape is fixed." },
    ],
  },
  {
    id: "linq-where-select-selectmany",
    level: "Basic",
    q: "What do Where, Select and SelectMany do in LINQ?",
    a: [
      "Where filters. It keeps the items that match a condition and drops the rest. The shape of each item stays the same.",
      "Select transforms. It turns each item into something else, like a property, a DTO or an anonymous object. You get exactly one output for each input.",
      "SelectMany flattens. Each item gives back a collection, and SelectMany joins all of those collections into one sequence. Use it when you have customers with orders and you want one list of all orders.",
    ],
    code: `var customers = GetCustomers();

var vip = customers.Where(c => c.IsVip);              // filter
var names = customers.Select(c => c.Name);            // transform
var allOrders = customers.SelectMany(c => c.Orders);  // flatten

// SelectMany with a result selector keeps the parent too
var lines = customers.SelectMany(
    c => c.Orders,
    (c, o) => new { c.Name, o.Id, o.Total });`,
    example: "Picture a box of lunch bags. Where keeps only the bags with sandwiches, Select takes the apple out of each bag, and SelectMany tips every bag out onto one table.",
    followUps: [
      { q: "Do these operators run right away?", a: "No, they use deferred execution. They build a pipeline that runs only when you loop over it or call something like ToList or Count. On an IQueryable, EF Core turns the whole chain into one SQL query at that moment." },
      { q: "How does EF Core translate SelectMany?", a: "Over a collection navigation it becomes a join, usually an INNER JOIN from customers to orders. Add DefaultIfEmpty inside it and it becomes a LEFT JOIN, which keeps customers that have no orders." },
    ],
  },
  {
    id: "first-vs-single-vs-firstordefault",
    level: "Basic",
    q: "What is the difference between First, FirstOrDefault, Single and SingleOrDefault?",
    a: [
      "First returns the first match and throws if there is none. FirstOrDefault returns default, which is null for classes, when nothing matches.",
      "Single returns the only match and throws if there is none or more than one. SingleOrDefault returns default for no match but still throws for two or more.",
      "Pick by what you expect. Use Single when more than one row means your data is broken, like a lookup by a unique email. Use First when several rows can match and you only want the top one, and always add OrderBy so the result is predictable.",
      "In EF Core, First becomes TOP(1) and Single becomes TOP(2), because EF Core needs a second row to know it should throw. For a lookup by primary key, FindAsync checks the change tracker first and skips the database if the entity is already loaded.",
    ],
    code: `var newest = await db.Orders
    .OrderByDescending(o => o.CreatedAt)
    .FirstOrDefaultAsync();          // null if the table is empty

var user = await db.Users
    .SingleAsync(u => u.Email == email); // throws if 0 or 2+ rows

var product = await db.Products.FindAsync(42); // tracker first, then SQL

// In memory, .NET 6+ lets you pick the fallback value
var firstEven = numbers.FirstOrDefault(n => n % 2 == 0, -1);`,
    example: "A lookup by passport number should find exactly one person, so Single fits. Picking the latest story from a news feed is a First with an OrderBy.",
    followUps: [
      { q: "Is Single slower than First?", a: "Slightly, because Single asks the database for up to two rows to prove there is only one. On a column with a unique index the difference is tiny. Choose by meaning, and use Single when a duplicate would be a data bug you want to hear about." },
      { q: "What does FirstOrDefault return for a list of ints with no match?", a: "It returns default, which is 0 for int, so you cannot tell a real 0 from no match. Use the overload that takes a fallback value, like the example with minus one, or project to a nullable int so an empty result becomes null." },
    ],
  },
  {
    id: "any-vs-count-and-distinct",
    level: "Basic",
    q: "Why use Any instead of Count() > 0, and how does Distinct decide what is a duplicate?",
    a: [
      "Any stops at the first match. Count walks the whole sequence to get a number you then throw away. In EF Core, Any becomes an EXISTS query and Count becomes a SQL COUNT, and EXISTS lets the database stop early too.",
      "If you hold a List or an array, read its Count or Length property instead. That costs nothing because the collection already knows its size.",
      "Distinct removes duplicates using Equals and GetHashCode. For a class that does not override them, two objects count as equal only if they are the same instance. Records, anonymous types and strings compare by value, so they work as you expect.",
      "To remove duplicates by one key in memory, use DistinctBy from .NET 6. In an EF Core query, Select the columns you need first and then call Distinct, so the database runs SELECT DISTINCT.",
    ],
    code: `// Good: EXISTS, stops at the first row
bool hasOrders = await db.Orders.AnyAsync(o => o.CustomerId == id);

// Wasteful: counts every row
bool hasOrders2 = await db.Orders.CountAsync(o => o.CustomerId == id) > 0;

// Distinct on a projection runs SELECT DISTINCT
var cities = await db.Customers.Select(c => c.City).Distinct().ToListAsync();

// In memory, one item per email
var unique = users.DistinctBy(u => u.Email.ToLowerInvariant()).ToList();`,
    followUps: [
      { q: "How do you make Distinct work for your own class?", a: "Override Equals and GetHashCode together, or implement IEquatable<T>. You can also pass an IEqualityComparer to Distinct. The easiest fix is often to make the type a record, which gives you value equality for free." },
      { q: "Does it matter whether you call Any on a List?", a: "Not much for speed, because Any checks the count directly on collections it recognises. Reading Count or Length is still clearer and skips the call, and the CA1860 analyzer in .NET suggests that change for you." },
    ],
  },
  {
    id: "linq-query-syntax-vs-method-syntax",
    level: "Basic",
    q: "What is the difference between LINQ query syntax and method syntax?",
    a: [
      "Query syntax looks like SQL, with from, where, select and join keywords. Method syntax chains extension methods like Where and Select with lambdas. The compiler turns query syntax into method calls, so both run the same way.",
      "Method syntax covers everything. Operators like Count, Take, Skip, Distinct and First have no query keyword, so you end up mixing styles anyway.",
      "Query syntax reads better for joins, several from clauses and the let keyword, which stores a value you reuse later in the query. Most teams default to method syntax and switch to query syntax only where it reads clearly better.",
    ],
    code: `// Query syntax
var q1 = from o in orders
         join c in customers on o.CustomerId equals c.Id
         let total = o.Lines.Sum(l => l.Price * l.Quantity)
         where total > 100
         orderby total descending
         select new { c.Name, total };

// Same query, method syntax
var q2 = orders
    .Join(customers, o => o.CustomerId, c => c.Id, (o, c) => new { o, c })
    .Select(x => new { x.c.Name, total = x.o.Lines.Sum(l => l.Price * l.Quantity) })
    .Where(x => x.total > 100)
    .OrderByDescending(x => x.total);`,
    followUps: [
      { q: "Is one syntax faster than the other?", a: "No. The compiler rewrites query syntax into the same method calls, so the result and the SQL are identical. Pick whichever reads better for that query." },
      { q: "What does the let keyword turn into?", a: "The compiler adds a Select that creates an anonymous object holding the original item and the new value, and later clauses read from that object. EF Core still translates this to SQL, usually as a computed expression inside the query." },
    ],
  },
  {
    id: "entity-states-and-disconnected-updates",
    level: "Intermediate",
    q: "What entity states does EF Core track, and how do you update an entity you did not load?",
    a: [
      "Every entity the context knows about has a state. Added means it gets inserted, Unchanged means nothing to do, Modified means it gets updated, Deleted means it gets removed, and Detached means the context does not know it at all. SaveChanges reads these states to build the SQL.",
      "In a web API you often get data from the client without loading the entity first. Update marks the whole entity and every property as Modified, so EF Core writes every column, including ones the client never sent.",
      "To update only some columns, Attach a stub with just the key, which makes it Unchanged, then mark the properties you want as modified. EF Core then sends an UPDATE with only those columns. For anything with business rules, load the entity, change it and save. The extra read is cheap and keeps the logic simple.",
    ],
    code: `var entry = db.Entry(product);
Console.WriteLine(entry.State); // Detached, Unchanged, Added, Modified, Deleted

// Disconnected update of one column, no SELECT first
var stub = new Product { Id = dto.Id, Price = dto.Price };
db.Attach(stub);                                         // Unchanged
db.Entry(stub).Property(p => p.Price).IsModified = true; // only Price
await db.SaveChangesAsync();
// UPDATE Products SET Price = @p0 WHERE Id = @p1

// Update() marks every column as modified
db.Update(fullProductFromClient);
await db.SaveChangesAsync();`,
    example: "The change tracker works like a class register. Each student is marked present, new, changed or leaving, and at the end of the day the office acts on every mark in one go.",
    followUps: [
      { q: "How do you delete an entity you never loaded?", a: "Attach a stub with just the key and call Remove, and EF Core sends a DELETE by key with no SELECT first. Or skip the tracker completely with a Where on the key and ExecuteDeleteAsync. Both avoid a wasted read." },
      { q: "How do you apply a PATCH request that changes only a few fields?", a: "Load the entity, copy over only the fields the client sent, and call SaveChanges. EF Core compares against its snapshot and updates only the columns that really changed. This keeps your business rules in play, which a blind Update would skip." },
    ],
  },
  {
    id: "tracking-vs-no-tracking-queries",
    level: "Intermediate",
    q: "When do you turn tracking off, and what does AsNoTrackingWithIdentityResolution add?",
    a: [
      "Turn tracking off for any query whose results you will not save, like API reads, reports and exports. AsNoTracking skips the snapshot and the identity map, so the query uses less memory and runs faster.",
      "Tracked queries do identity resolution. If a row is already in the change tracker, EF Core hands you that same instance and does not overwrite your unsaved changes with database values. A no tracking query creates a new object for every row, so the same customer on ten orders becomes ten customer objects.",
      "AsNoTrackingWithIdentityResolution sits in between. It still skips tracking, but within one query it reuses the same instance for the same key. Use it when you Include a shared parent and want one object graph without the cost of tracking.",
      "For a read heavy service, set NoTracking as the default on the context and opt back in with AsTracking for the few queries that save.",
    ],
    code: `// Default to no tracking for this context
builder.Services.AddDbContext<ShopContext>(o => o
    .UseSqlServer(cs)
    .UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking));

// Opt in where you will save
var order = await db.Orders.AsTracking().SingleAsync(o => o.Id == id);
order.Status = OrderStatus.Shipped;
await db.SaveChangesAsync();

// One Customer instance per key, still not tracked
var orders = await db.Orders
    .Include(o => o.Customer)
    .AsNoTrackingWithIdentityResolution()
    .ToListAsync();`,
    example: "A tracked query is like borrowing a library book with your name on the card. AsNoTracking is reading it in the shop, faster, with nothing to sign or return.",
    followUps: [
      { q: "What happens if you change an entity from a no tracking query and call SaveChanges?", a: "Nothing gets saved, because the context does not know the entity exists. You have to Attach or Update it first, or load it again with tracking. This is a common bug right after a team switches the default to NoTracking." },
      { q: "Does AsNoTracking help when you project with Select?", a: "Not for DTOs, because a projection into a DTO is never tracked anyway. It does matter if the projection returns entity instances, since EF Core tracks those. For full entities it makes the biggest difference." },
    ],
  },
  {
    id: "linq-groupby-and-join",
    level: "Intermediate",
    q: "How do GroupBy and Join work, and how does EF Core translate them?",
    a: [
      "GroupBy splits a sequence into groups that share a key. Each group has a Key and the items in it. Join matches items from two sequences on equal keys, like an inner join in SQL. GroupJoin keeps every outer item with its list of matches, which is how you build a left join.",
      "In EF Core, put an aggregate like Count, Sum or Max in the Select after GroupBy. Then the database runs GROUP BY and returns one row per group. If you ask for the raw groups instead, EF Core has to pull every row back to build them, and older versions refuse to translate it.",
      "You rarely need Join in EF Core. If your model has navigation properties, write o.Customer.Name and EF Core writes the join for you. Keep explicit Join for tables with no relationship in the model.",
    ],
    code: `// One row per customer, computed in SQL
var totals = await db.Orders
    .GroupBy(o => o.CustomerId)
    .Select(g => new
    {
        CustomerId = g.Key,
        Orders = g.Count(),
        Revenue = g.Sum(o => o.Total)
    })
    .ToListAsync();

// Navigation instead of Join
var rows = await db.Orders
    .Select(o => new { o.Id, CustomerName = o.Customer.Name })
    .ToListAsync();

// Left join with no navigation in the model
var left = from c in db.Customers
           join n in db.Notes on c.Id equals n.CustomerId into notes
           from n in notes.DefaultIfEmpty()
           select new { c.Name, Note = n == null ? null : n.Text };`,
    example: "GroupBy is like sorting letters into pigeonholes by street and counting each pile. Join is matching each parcel to its customer by the address on the label.",
    followUps: [
      { q: "How do you keep only groups that pass a condition, like customers with more than five orders?", a: "Add a Where after GroupBy that uses an aggregate, such as the group count being greater than five. EF Core translates it into a HAVING clause, so the database does the filtering." },
      { q: "Is there a simpler way to write a left join in newer versions?", a: "Yes. .NET 10 adds LeftJoin and RightJoin operators to LINQ, and EF Core 10 translates them straight to LEFT JOIN and RIGHT JOIN. You no longer need the GroupJoin, SelectMany and DefaultIfEmpty pattern from the example, though it still works on older versions." },
    ],
  },
  {
    id: "projection-with-select",
    level: "Intermediate",
    q: "Why should you project with Select instead of loading full entities?",
    a: [
      "Select tells EF Core exactly which columns to fetch. A query for a list page that needs three fields then reads three columns, not forty, and the database may answer straight from an index.",
      "Projections need no Include. When you reach into a navigation inside Select, EF Core adds the join itself. They also skip tracking, because a DTO is not an entity, so you get AsNoTracking for free.",
      "Project straight into the DTO your API returns. Libraries like Mapperly or the ProjectTo method from AutoMapper can build the Select for you, but a handwritten one is easy to read and easy to debug.",
    ],
    code: `public record OrderListItem(int Id, string Customer, int Lines, decimal Total);

var page = await db.Orders
    .Where(o => o.CreatedAt >= since)
    .OrderByDescending(o => o.CreatedAt)
    .Select(o => new OrderListItem(
        o.Id,
        o.Customer.Name,                         // join added for you
        o.Lines.Count,
        o.Lines.Sum(l => l.Quantity * l.UnitPrice)))
    .Take(50)
    .ToListAsync();`,
    example: "Buying a whole cookbook when you need one recipe wastes money. Select asks the database for just the page you need.",
    followUps: [
      { q: "Can you update data you loaded through a projection?", a: "No. A DTO from Select is not tracked, so changes to it never reach the database. Load the entity with tracking for writes, or use ExecuteUpdate for a set based change. Keep projections for reads." },
      { q: "What is a covering index, and how does projection help?", a: "A covering index holds every column a query needs, so the database answers from the index alone without reading the table. When you select only three columns, you can design an index that covers them. A query for whole entities almost never fits in an index." },
    ],
  },
  {
    id: "multiple-enumeration-of-ef-queries",
    level: "Intermediate",
    q: "What goes wrong when you enumerate an EF Core query more than once?",
    a: [
      "An EF Core query is just a recipe until you enumerate it. Each time you loop over it or call Any, Count or ToList on it, EF Core sends a new SQL command. Two loops over the same IQueryable or IEnumerable means two round trips, and the rows can change in between.",
      "The bug often hides behind an IEnumerable parameter. A method checks Any, then loops, and you pay for two queries. Materialize once with ToListAsync and pass the list around.",
      "Do not return an open query from a method that owns the context. If the context gets disposed before the caller enumerates, you get an ObjectDisposedException. Return a list or a DTO, and keep IQueryable inside the data layer where you control when it runs.",
      "Building a query in steps is fine. Running a count and a page from the same base query is two queries on purpose, and that is the normal way to page.",
    ],
    code: `// Two round trips by accident
IEnumerable<Order> open = db.Orders.Where(o => o.IsOpen);
if (open.Any())                 // query 1
    foreach (var o in open)     // query 2
        Process(o);

// One round trip
var openList = await db.Orders.Where(o => o.IsOpen).ToListAsync();
if (openList.Count > 0)
    foreach (var o in openList)
        Process(o);

// Two queries on purpose: total and page
var query = db.Orders.Where(o => o.IsOpen);
var total = await query.CountAsync();
var items = await query.OrderBy(o => o.Id).Skip(skip).Take(take).ToListAsync();`,
    example: "An IQueryable is a recipe, not a cake. Each time you ask to eat it, the kitchen bakes a fresh one, so two bites mean two cakes.",
    followUps: [
      { q: "How do you spot multiple enumeration in code review?", a: "Look for an IEnumerable or IQueryable that gets used twice, like Any then foreach, or Count then ToList. The CA1851 analyzer and Rider both flag possible multiple enumeration. SQL logs that show the same query twice in one request confirm it." },
      { q: "How do you stream a large EF Core result instead of loading it all?", a: "Call AsAsyncEnumerable and loop with await foreach. EF Core then reads rows one by one instead of building a list, so memory stays flat. The connection stays open while you loop, so do not run other queries on the same context inside the loop." },
    ],
  },
  {
    id: "query-translation-and-client-evaluation",
    level: "Intermediate",
    q: "Why does EF Core say a LINQ expression could not be translated, and what is client evaluation?",
    a: [
      "EF Core turns your LINQ expression tree, a data structure that describes your query, into SQL. It knows how to translate common operators, string methods, math and date functions. It does not know what your own C# method does, so a Where that calls IsOnSale(p) cannot become SQL and EF Core throws.",
      "Since EF Core 3, client evaluation, which means running part of the query in C#, is allowed only in the final Select. There EF Core fetches the columns and runs your method on each row in memory, which is safe. Anywhere else it throws instead of quietly pulling the whole table into memory, as EF Core 2 used to.",
      "To fix it, rewrite the condition with things EF Core understands, inline the logic into the expression, or use EF.Functions for database specific calls like Like. If you really need C# logic, filter as much as you can in SQL, call ToListAsync, then finish in memory on purpose. Call ToQueryString on a query to see the SQL it builds.",
    ],
    code: `static bool IsOnSale(Product p) => p.Discount > 0 && p.Stock > 0;

// Throws: could not be translated
var bad = await db.Products.Where(p => IsOnSale(p)).ToListAsync();

// Works: same rule, written as an expression
var ok = await db.Products
    .Where(p => p.Discount > 0 && p.Stock > 0)
    .ToListAsync();

// Works: client code only in the final Select
var labels = await db.Products
    .Select(p => new { p.Name, Label = FormatPrice(p.Price) })
    .ToListAsync();

// Database functions
var mugs = db.Products.Where(p => EF.Functions.Like(p.Name, "%mug%"));
Console.WriteLine(mugs.ToQueryString());`,
    example: "EF Core is a translator from C# to SQL. It knows the common phrases, but if you use a word you made up, like IsOnSale, it has no idea what to say.",
    followUps: [
      { q: "Can you teach EF Core to translate your own function?", a: "Yes. Map a C# method to a SQL function with HasDbFunction in OnModelCreating, and EF Core calls that function by name in the SQL. For logic you want inlined, write it as an expression once and reuse it in each Where. The LINQKit library helps you combine reusable expressions." },
      { q: "Why is calling ToList before Where dangerous?", a: "ToList runs the query and pulls every row into memory, so the Where then runs in C# over the whole table. It works on small test data and falls over on production data. Put your filters before ToList so they become SQL." },
    ],
  },
  {
    id: "raw-sql-safely-in-ef-core",
    level: "Intermediate",
    q: "How do you run raw SQL in EF Core without opening a SQL injection hole?",
    a: [
      "Use FromSql, SqlQuery and ExecuteSql with an interpolated string. They take a FormattableString, so each value in braces becomes a real DbParameter, not pasted text. That makes them safe by design.",
      "FromSql returns entities, and you can compose LINQ on top, like Where, OrderBy or Include. EF Core wraps your SQL as a subquery. Database.SqlQuery, added in EF Core 8, maps to any type, even one that is not in your model. ExecuteSql runs commands that return a row count.",
      "The Raw versions take a plain string. They are only safe when you pass values as separate parameters. Never build the string with concatenation or by calling string.Format yourself, because then the user input lands in the SQL text.",
    ],
    code: `var minPrice = 10m;

// Safe: minPrice becomes @p0
var products = await db.Products
    .FromSql($"SELECT * FROM Products WHERE Price > {minPrice}")
    .Where(p => p.IsActive)
    .OrderBy(p => p.Name)
    .ToListAsync();

// EF Core 8+: unmapped result type
public record CustomerTotal(int CustomerId, decimal Total);

var totals = await db.Database
    .SqlQuery<CustomerTotal>(
        $"SELECT CustomerId, SUM(Total) AS Total FROM Orders GROUP BY CustomerId")
    .ToListAsync();

// Commands
await db.Database.ExecuteSqlAsync(
    $"UPDATE Products SET Price = Price * 1.1 WHERE CategoryId = {categoryId}");

// Raw with parameters is fine
db.Products.FromSqlRaw("SELECT * FROM Products WHERE Name = {0}", name);

// Injection: never do this
// db.Products.FromSqlRaw("SELECT * FROM Products WHERE Name = '" + name + "'");`,
    followUps: [
      { q: "Can you call a stored procedure with FromSql?", a: "Yes, when the procedure returns all the columns of the entity. EF Core cannot wrap a stored procedure call in a subquery, so do not compose LINQ on top. Call AsAsyncEnumerable or ToListAsync right after it. Use ExecuteSql for procedures that return no rows." },
      { q: "How do you use SqlQuery to get back a list of plain numbers?", a: "Pass the scalar type, like int, and name the column Value in your SQL, for example SELECT Id AS Value. EF Core needs that name when you compose more LINQ on top. For your own types, the column names must match the property names." },
    ],
  },
  {
    id: "savechanges-and-transactions",
    level: "Intermediate",
    q: "How does SaveChanges use transactions, and when do you need your own?",
    a: [
      "One call to SaveChanges runs in one transaction. Every insert, update and delete it sends either commits together or rolls back together. For most work you need nothing more.",
      "Start your own transaction when one unit of work spans several SaveChanges calls, or mixes SaveChanges with ExecuteSql, ExecuteUpdate or Dapper on the same connection. Call BeginTransactionAsync, do the work, then CommitAsync. If you dispose without committing, it rolls back.",
      "If you turned on EnableRetryOnFailure, a manual transaction must run inside an execution strategy. The strategy retries the whole block on a transient error, so put all the work for that unit inside the lambda.",
    ],
    code: `// One SaveChanges is already atomic
db.Orders.Add(order);
stock.Quantity -= order.Quantity;
await db.SaveChangesAsync();

// Several steps in one transaction, safe with retries
var strategy = db.Database.CreateExecutionStrategy();
await strategy.ExecuteAsync(async () =>
{
    await using var tx = await db.Database.BeginTransactionAsync();

    db.Orders.Add(order);
    await db.SaveChangesAsync();

    await db.Database.ExecuteSqlAsync(
        $"UPDATE Stock SET Qty = Qty - {order.Quantity} WHERE ProductId = {order.ProductId}");

    await tx.CommitAsync();
});`,
    example: "Placing an order and reducing stock must happen together. If the stock update fails, you do not want an order for an item you never reserved.",
    followUps: [
      { q: "Which isolation level does a transaction use, and can you change it?", a: "SQL Server uses Read Committed by default. You can pass an IsolationLevel to BeginTransactionAsync, like Serializable for strict checks or Snapshot so readers do not block writers. Higher levels mean more locking and more deadlock risk, so raise them only where you need them." },
      { q: "How do you share one transaction between EF Core and Dapper?", a: "Start the transaction on the context, then get the connection with GetDbConnection and the transaction with GetDbTransaction. Pass both to Dapper's methods. Everything then commits or rolls back together." },
    ],
  },
  {
    id: "bulk-executeupdate-executedelete",
    level: "Intermediate",
    q: "What are ExecuteUpdate and ExecuteDelete, and what do they skip?",
    a: [
      "Added in EF Core 7, they run a single UPDATE or DELETE straight in the database based on a LINQ filter. You do not load the rows, you do not call SaveChanges, and the work finishes in one round trip even for a million rows.",
      "They bypass the change tracker. Entities you already loaded keep their old values, SaveChanges interceptors and overrides do not run, and cascade deletes only happen if the database itself has them. Concurrency tokens are not checked for you.",
      "Each call runs right away as its own statement. If it must commit together with other changes, wrap them in an explicit transaction. Global query filters still apply, so a soft delete filter limits what you update.",
    ],
    code: `// Raise prices by 10 percent in one statement
var updated = await db.Products
    .Where(p => p.CategoryId == categoryId)
    .ExecuteUpdateAsync(s => s
        .SetProperty(p => p.Price, p => p.Price * 1.1m)
        .SetProperty(p => p.UpdatedAt, DateTime.UtcNow));

// Remove expired sessions
var deleted = await db.Sessions
    .Where(x => x.ExpiresAt < DateTime.UtcNow)
    .ExecuteDeleteAsync();`,
    example: "SaveChanges is like changing the price tag on every mug by hand, one at a time. ExecuteUpdate is sending the warehouse one note that says raise all mug prices by 10 percent.",
    followUps: [
      { q: "How do you keep entities you already loaded in sync after a bulk update?", a: "They do not update on their own. Reload them with the Reload method on their entry, query them again, or better, run the bulk update before you load anything you plan to change. Mixing tracked changes and bulk updates on the same rows in one context is a common bug." },
      { q: "What do ExecuteUpdateAsync and ExecuteDeleteAsync return?", a: "They return the number of affected rows as an int. Use it to check that something actually changed, for example return a 404 when zero rows matched the ID." },
    ],
  },
  {
    id: "fluent-api-owned-types-value-conversions",
    level: "Intermediate",
    q: "How do you configure relationships, owned types and value conversions in EF Core?",
    a: [
      "You configure the model with data annotations on the classes or with the Fluent API in OnModelCreating. Attributes are quick for simple things like Required and MaxLength. The Fluent API covers everything, including delete behavior, composite keys and indexes, and it keeps your entities free of database concerns. Put each entity's setup in its own IEntityTypeConfiguration class.",
      "Owned types model value objects like an Address or Money. They have no key of their own, live inside their owner and by default map to columns in the owner's table. EF Core 8 added complex types with ComplexProperty, which fit value objects even better because they have no hidden key at all.",
      "Value conversions change how a property is stored. Store an enum as a string, a strongly typed ID as an int, or an Email value object as plain text. The catch is that EF Core can only compare the whole stored value, so you cannot query a part of a converted value.",
    ],
    code: `public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> b)
    {
        b.Property(o => o.Total).HasPrecision(18, 2);

        b.HasOne(o => o.Customer)
            .WithMany(c => c.Orders)
            .HasForeignKey(o => o.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        b.OwnsOne(o => o.ShippingAddress, a =>
        {
            a.Property(x => x.City).HasMaxLength(100);
        });

        b.Property(o => o.Status)
            .HasConversion<string>()
            .HasMaxLength(20);

        b.Property(o => o.ContactEmail)
            .HasConversion(e => e.Value, v => new Email(v));
    }
}

protected override void OnModelCreating(ModelBuilder mb)
    => mb.ApplyConfigurationsFromAssembly(typeof(ShopContext).Assembly);`,
    example: "Money is a good value object. An order total has an amount and a currency that always travel together, so you store them as two columns on the Orders table but treat them as one object in C#.",
    followUps: [
      { q: "What is the difference between owned types and complex types?", a: "Owned types are entities under the hood with a hidden key, so EF Core tracks them by identity and two owners cannot share one instance. Complex types, added in EF Core 8, have no key and compare by value, which matches how value objects behave. EF Core 10 extended complex types, for example with JSON column mapping." },
      { q: "When would you use data annotations instead of the Fluent API?", a: "Annotations fit simple rules that also help validation, like Required and MaxLength, which ASP.NET Core checks on input models. Use the Fluent API for relationships, keys, indexes and conversions, or when you want entities free of EF Core attributes. If both configure the same thing, the Fluent API wins." },
    ],
  },
  {
    id: "optimistic-concurrency",
    level: "Advanced",
    q: "How does optimistic concurrency work in EF Core?",
    a: [
      "Optimistic concurrency assumes conflicts are rare and checks for them at save time instead of locking rows. You mark a concurrency token, and EF Core adds it to the WHERE clause of every UPDATE and DELETE. If another user changed the row first, zero rows match and EF Core throws DbUpdateConcurrencyException.",
      "On SQL Server, add a byte array with the Timestamp attribute. The database changes the rowversion on every write. On PostgreSQL with Npgsql, map a uint property with IsRowVersion and it uses the xmin system column.",
      "In a web API, send the version to the client and require it back. Set it as the original value before saving, so EF Core compares against the version the user actually saw, not the one you just loaded.",
      "When the exception fires, you choose. Return a 409 Conflict and let the user reload, keep the database values, or let the client win by refreshing the original values and saving again.",
    ],
    code: `public class Product
{
    public int Id { get; set; }
    public decimal Price { get; set; }
    [Timestamp] public byte[] RowVersion { get; set; } = [];
}

var product = await db.Products.SingleAsync(p => p.Id == dto.Id);
product.Price = dto.Price;
db.Entry(product).Property(p => p.RowVersion).OriginalValue = dto.RowVersion;

try
{
    await db.SaveChangesAsync();
}
catch (DbUpdateConcurrencyException ex)
{
    var entry = ex.Entries.Single();
    var current = await entry.GetDatabaseValuesAsync();
    if (current is null)
        return Results.NotFound();       // someone deleted it

    return Results.Conflict(current.ToObject()); // let the user decide
}`,
    example: "Two support agents open the same customer record. The first saves a new phone number, and when the second saves, EF Core sees the row changed since they opened it and stops the overwrite.",
    followUps: [
      { q: "When would you use pessimistic locking instead?", a: "When conflicts are frequent and costly, like booking the last seat on a flight. You lock the row while you work, for example with raw SQL that uses UPDLOCK on SQL Server or SELECT FOR UPDATE on PostgreSQL. Locks hurt throughput, so keep that transaction short." },
      { q: "Can you use a concurrency token without a rowversion column?", a: "Yes. Mark any property with the ConcurrencyCheck attribute or IsConcurrencyToken, like a version number or a last modified time. You then have to change it yourself on every save, often in a SaveChanges override." },
    ],
  },
  {
    id: "split-queries-and-cartesian-explosion",
    level: "Advanced",
    q: "What is cartesian explosion, and when do you use split queries?",
    a: [
      "When you Include two collections on the same parent, EF Core by default builds one SQL query with joins. A blog with 100 posts and 20 tags comes back as 2,000 rows, each one repeating the blog columns. Add a third collection and the row count multiplies again.",
      "AsSplitQuery sends one SQL query per included collection instead. You get 1 plus 100 plus 20 rows in total, and EF Core stitches the graph together in memory.",
      "Split queries have costs. They make more round trips, and without a transaction at snapshot or serializable isolation the queries can see different data if someone writes in between. When you page with Skip and Take, order by a unique key, or the pages can disagree across the queries.",
      "Use single queries for one collection or small data. Use split queries when you Include several collections that can be large. You can set split as the default on the provider and switch back per query with AsSingleQuery. A Select projection often beats both.",
    ],
    code: `var blogs = await db.Blogs
    .Include(b => b.Posts)
    .Include(b => b.Tags)
    .OrderBy(b => b.Id)
    .AsSplitQuery()
    .ToListAsync();

// Make split the default for this context
builder.Services.AddDbContext<BlogContext>(o => o.UseSqlServer(cs,
    sql => sql.UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery)));

// Opt back into one query where it fits
var blog = await db.Blogs.Include(b => b.Posts).AsSingleQuery().FirstAsync();`,
    followUps: [
      { q: "Can a Select projection cause cartesian explosion too?", a: "Yes, if you project two collections in one Select, because EF Core still joins them. You can call AsSplitQuery on projections as well. Projecting only the counts or sums you need avoids loading the collections at all." },
      { q: "How do you notice this problem in a real app?", a: "Look in the SQL logs for several LEFT JOINs to collections, and compare how many rows come back with how many entities you get. EF Core also logs a warning when a query loads several collections and you have not set a splitting behavior." },
    ],
  },
  {
    id: "global-query-filters",
    level: "Advanced",
    q: "How do global query filters handle soft delete and multi tenant data, and what are the traps?",
    a: [
      "A global query filter is a Where clause EF Core adds to every query for an entity type, including Include and navigation loads. Use it to hide soft deleted rows and to keep each tenant to its own data.",
      "For multi tenant filters, reference a field on the context, not a captured local. EF Core builds the model once and caches it, but it reads context fields as parameters on every query, so each request gets its own tenant.",
      "For soft delete, override SaveChanges or add an interceptor that turns Deleted into Modified and sets the flag. Remember that ExecuteDelete skips that hook and really deletes the rows.",
      "Watch the traps. IgnoreQueryFilters turns off every filter on the query, which is risky when tenant and soft delete filters share one entity. EF Core 10 fixes that with named filters you can switch off one by one. A required navigation to a filtered entity can hide the parent row too. And a unique index still sees deleted rows, so make it a filtered index.",
    ],
    code: `public class ShopContext : DbContext
{
    private readonly Guid _tenantId;

    public ShopContext(DbContextOptions<ShopContext> options, ITenantProvider tenants)
        : base(options) => _tenantId = tenants.TenantId;

    public DbSet<Order> Orders => Set<Order>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<Order>()
            .HasQueryFilter(o => !o.IsDeleted && o.TenantId == _tenantId);
    }

    public override Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        foreach (var e in ChangeTracker.Entries<Order>()
                     .Where(e => e.State == EntityState.Deleted))
        {
            e.State = EntityState.Modified;
            e.Entity.IsDeleted = true;
        }
        return base.SaveChangesAsync(ct);
    }
}

// Admin screen that must see deleted rows
var all = await db.Orders.IgnoreQueryFilters().ToListAsync();`,
    example: "In a multi tenant SaaS app, tenant A must never see tenant B's invoices. A global filter is like a door badge that only opens your own company's floor on every query, even when a developer forgets to check.",
    followUps: [
      { q: "Is a global query filter enough to keep tenants apart?", a: "Treat it as one layer, not the only one. Commands you run with ExecuteSql or Dapper skip it, and IgnoreQueryFilters turns it off. For strong isolation, add row level security in the database or use a database per tenant, and write a test that proves one tenant cannot read another's rows." },
      { q: "How do you restore a soft deleted row?", a: "Query it with IgnoreQueryFilters, set IsDeleted back to false and save. Keep this in admin code only, and log who restored what, because a restore can bring back data a user thought was gone." },
    ],
  },
  {
    id: "compiled-queries-and-dbcontext-pooling",
    level: "Advanced",
    q: "When do compiled queries and DbContext pooling help?",
    a: [
      "Every LINQ query has to be turned into SQL. EF Core caches that work, but it still has to hash the expression tree to find the cache entry. EF.CompileAsyncQuery does the translation once and hands you a delegate, which helps on hot paths that run thousands of times a second.",
      "DbContext pooling keeps used context instances and resets them instead of building new ones for each request. It cuts allocation and setup cost on high traffic APIs. Register it with AddDbContextPool or AddPooledDbContextFactory.",
      "A pooled context must hold no state of its own. The constructor runs once per pooled instance, not once per request, so a tenant ID set there leaks to the next request. Set per request state after you get the instance, for example in a scoped factory that rents from the pool and assigns the tenant.",
      "Measure before and after with BenchmarkDotNet or load tests. These two tricks save microseconds per call. A missing index or an N+1 loop costs far more.",
    ],
    code: `builder.Services.AddDbContextPool<ShopContext>(
    o => o.UseSqlServer(cs), poolSize: 1024);

public static class ProductQueries
{
    public static readonly Func<ShopContext, int, Task<Product?>> ById =
        EF.CompileAsyncQuery((ShopContext db, int id) =>
            db.Products.AsNoTracking().FirstOrDefault(p => p.Id == id));
}

var product = await ProductQueries.ById(db, 42);

// Pooled factory plus per request tenant
builder.Services.AddPooledDbContextFactory<ShopContext>(o => o.UseSqlServer(cs));
builder.Services.AddScoped(sp =>
{
    var db = sp.GetRequiredService<IDbContextFactory<ShopContext>>().CreateDbContext();
    db.TenantId = sp.GetRequiredService<ITenantProvider>().TenantId;
    return db;
});`,
    example: "Pooling works like a car rental desk. Cars come back, get a quick clean and go out again, instead of the company building a new car for every customer.",
    followUps: [
      { q: "What are compiled models, and how do they differ from compiled queries?", a: "A compiled model speeds up startup. You run dotnet ef dbcontext optimize, and EF Core generates the model as code instead of building it with reflection on first use. Compiled queries speed up each run of one query. Compiled models help apps with hundreds of entities or with fast startup needs, like serverless functions." },
      { q: "What gets reset when a pooled context goes back to the pool?", a: "EF Core clears the change tracker and resets its own settings, like the tracking behavior or a timeout you changed. It knows nothing about fields you added yourself, so that state stays unless you reset it." },
    ],
  },
  {
    id: "ef-core-performance-and-logging-sql",
    level: "Advanced",
    q: "How do you see the SQL EF Core generates and tune a slow EF Core query?",
    a: [
      "Start by looking at the SQL. LogTo writes every command to any sink you give it, and ToQueryString shows the SQL for one query without running it. In ASP.NET Core you can also raise the Microsoft.EntityFrameworkCore.Database.Command category to Information in your logging config.",
      "Turn on EnableSensitiveDataLogging only in development, because it prints parameter values. Add TagWith to important queries so you can find them in Query Store or pg_stat_statements later.",
      "Then work through the usual list. Project with Select instead of loading full entities, use AsNoTracking for reads, kill N+1 loops with Include or projections, page with Take, and switch to split queries when Include multiplies rows. For writes, use ExecuteUpdate and ExecuteDelete for bulk changes.",
      "Finally, check the execution plan. EF Core writes the SQL, but the database still needs the right indexes, and a missing one is the most common cause of a slow query.",
    ],
    code: `builder.Services.AddDbContext<ShopContext>(o => o
    .UseSqlServer(cs)
    .LogTo(Console.WriteLine, LogLevel.Information)
    .EnableSensitiveDataLogging(builder.Environment.IsDevelopment())
    .EnableDetailedErrors(builder.Environment.IsDevelopment()));

var query = db.Orders
    .TagWith("Dashboard: big open orders")
    .Where(o => o.IsOpen && o.Total > 1000)
    .Select(o => new { o.Id, o.Total });

Console.WriteLine(query.ToQueryString());

// appsettings.json
// "Logging": { "LogLevel": {
//   "Microsoft.EntityFrameworkCore.Database.Command": "Information" } }`,
    followUps: [
      { q: "How do you find slow queries in production?", a: "Use Application Insights or OpenTelemetry to see each database call with its duration, and Query Store on SQL Server to rank queries by total time. The TagWith text appears in the SQL, so you can trace a slow statement back to its code. EF Core also publishes counters you can watch with dotnet counters." },
      { q: "What is parameter sniffing, and can it hit EF Core queries?", a: "SQL Server builds a plan from the first parameter values it sees and reuses it. EF Core sends parameterized queries, so a plan tuned for a small customer can be slow for a huge one. Common fixes are updating statistics, adjusting indexes, or adding a recompile hint for that one query through a command interceptor." },
    ],
  },
  {
    id: "testing-with-ef-core",
    level: "Advanced",
    q: "How do you test code that uses EF Core, and why avoid the in memory provider?",
    a: [
      "The in memory provider is not a relational database. It ignores foreign keys and unique constraints, has no transactions, does not run raw SQL and evaluates LINQ in C# instead of SQL. Your tests pass, then the same query fails or behaves differently in production. Microsoft itself advises against it for testing.",
      "SQLite in memory mode is a better quick option. It is a real relational engine, it runs fast and needs no setup. Keep the connection open for the whole test, or the database disappears. It still differs from SQL Server and PostgreSQL in types, functions and SQL dialect.",
      "For tests you can trust, run the real database in Docker with Testcontainers. Each test class gets a fresh SQL Server or PostgreSQL container, you apply your migrations, and your queries run exactly as they will in production. Use Respawn or a transaction per test to reset data between tests.",
      "Keep pure business logic out of EF Core where you can and unit test it without any database. Then use Testcontainers for the data access and integration tests.",
    ],
    code: `// SQLite in memory: keep the connection open
var conn = new SqliteConnection("DataSource=:memory:");
conn.Open();
var options = new DbContextOptionsBuilder<ShopContext>().UseSqlite(conn).Options;
await using (var db = new ShopContext(options))
    await db.Database.EnsureCreatedAsync();

// Testcontainers with xUnit
public class OrderRepositoryTests : IAsyncLifetime
{
    private readonly MsSqlContainer _sql = new MsSqlBuilder().Build();

    public Task InitializeAsync() => _sql.StartAsync();
    public Task DisposeAsync() => _sql.DisposeAsync().AsTask();

    [Fact]
    public async Task Saves_an_order()
    {
        var options = new DbContextOptionsBuilder<ShopContext>()
            .UseSqlServer(_sql.GetConnectionString()).Options;

        await using var db = new ShopContext(options);
        await db.Database.MigrateAsync();

        db.Orders.Add(new Order { Total = 10m });
        await db.SaveChangesAsync();

        Assert.Equal(1, await db.Orders.CountAsync());
    }
}`,
    followUps: [
      { q: "How do you run Testcontainers tests in a CI pipeline?", a: "Linux build agents on GitHub Actions and Azure DevOps already have Docker, so Testcontainers works without extra setup. Share one container per test collection to keep runs fast. Windows hosted agents are harder, so run these tests on Linux." },
      { q: "How does Respawn reset the database between tests?", a: "Respawn reads your schema, works out the order of the foreign keys, and deletes the data from every table except the ones you tell it to skip, like the migrations history. That is much faster than dropping and creating the database for every test." },
    ],
  },
];

export default questions;
