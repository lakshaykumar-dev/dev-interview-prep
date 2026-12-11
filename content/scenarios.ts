import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "api-slow-today",
    level: "Basic",
    q: "Your API was fast yesterday and is slow today. Nobody says they changed anything. What do you check first?",
    a: [
      "Start by finding out what is slow and since when. Look at your monitoring, like Application Insights, and check whether every endpoint is slow or only a few, and at what time it started.",
      "Then look for what changed around that time. Check the deployment history, configuration changes, a new database migration, a package update or a change in traffic. Something almost always changed, even when people say nothing did.",
      "Next, follow one slow request through its dependencies. Application Insights shows how long each SQL call and HTTP call took. Most of the time the database or a third party API is the slow part, not your C# code.",
      "If it is the database, look for a missing index, a changed query plan or blocking. If it is a third party, add a timeout and talk to them. Fix the cause, then add an alert so you hear about it before users do next time.",
    ],
    example: "An order API went from 200 ms to 4 seconds. The traces showed one SQL query taking most of the time. A data import the night before had doubled the orders table and a missing index finally started to hurt. One index brought it back to 200 ms.",
    followUps: [
      {
        q: "What if you have no monitoring at all?",
        a: "Check the server CPU and memory, the database for long running queries, and the web server logs for response times. Then add Application Insights or OpenTelemetry as soon as the fire is out, because you will need it again.",
      },
      {
        q: "How do you tell if the problem is the app server or the database?",
        a: "Compare the total request time with the time spent in database calls. If the database calls take most of it, look there. If the database is fast but the request is slow, look at the app, like CPU, thread pool or a slow external call.",
      },
    ],
  },
  {
    id: "works-on-my-machine",
    level: "Basic",
    q: "Your code works on your machine but fails after it is deployed. How do you find the cause?",
    a: [
      "First get the real error. Read the logs from the deployed app, like App Service log stream or Application Insights, instead of guessing. A generic error page hides the useful part.",
      "Then compare the two environments. The usual causes are configuration, like a missing connection string or a wrong app setting, a different environment name, missing permissions to a database or storage, a file path that exists only on your machine, or a different .NET runtime version.",
      "Also check what you deployed. Make sure the build came from the right branch and the right configuration, and that files like appsettings.Production.json were included.",
      "Once you find it, fix the root cause and remove the difference. Keep settings in configuration, use the same container image everywhere if you can, and have the pipeline deploy to a staging slot first.",
    ],
    example: "A PDF export worked locally but threw an error in Azure. The log showed it was reading a font from C drive, which existed on the developer laptop but not on App Service. Shipping the font with the app fixed it.",
    followUps: [
      {
        q: "How do you see detailed errors in production without showing them to users?",
        a: "Never turn on the developer exception page in production. Log the full exception with a correlation id, and show the user a friendly page with that id. Then you search the logs for that id.",
      },
      {
        q: "How do containers help with this problem?",
        a: "A container image packs your app with its runtime and files. The same image runs on your machine, in testing and in production, so far fewer things can differ between them.",
      },
    ],
  },
  {
    id: "null-reference-in-prod",
    level: "Basic",
    q: "Users get a 500 error on one page, and the logs show a NullReferenceException. How do you handle it?",
    a: [
      "Use the stack trace in the log to find the exact method and line. Then work out which value was null and why. A null is usually a symptom, like a record that does not exist, a missing setting or an optional field that is empty for some users.",
      "Reproduce it with the same data, write a failing unit test for it, then fix it. Decide what should really happen. Maybe the page should return 404 when the record is missing, or show an empty state.",
      "To prevent more of these, turn on nullable reference types in the project. The compiler then warns you wherever a value might be null and you did not check it.",
    ],
    code: `// before. crashes when the customer has no address
var city = order.Customer.Address.City;

// after. the missing case is handled on purpose
var city = order.Customer.Address?.City ?? "Not given";

// in the .csproj
<Nullable>enable</Nullable>`,
    example: "A profile page crashed only for some users. They were old accounts created before the address field existed, so Address was null. The fix handled the missing address and a data script filled in the old rows.",
    followUps: [
      {
        q: "Should you just wrap the code in try catch?",
        a: "No. Catching the exception hides the bug and the page may show wrong data. Fix the null case on purpose. Keep one global exception handler that logs errors and returns a clean 500 response.",
      },
      {
        q: "How do you return a clean error response from an ASP.NET Core API?",
        a: "Add the problem details service and the exception handler middleware. Every unhandled error then returns a standard JSON problem response without the stack trace, while the full error goes to your logs.",
      },
    ],
  },
  {
    id: "double-submit",
    level: "Basic",
    q: "A user clicks Place Order twice and two orders get created. How do you fix it?",
    a: [
      "Fix it on both sides. On the frontend, disable the button and show a spinner as soon as the user clicks. That stops most double clicks but not all, because of network retries and impatient refreshes.",
      "The real fix is on the server. Make the endpoint idempotent, which means calling it twice gives the same result as calling it once.",
      "The client sends an idempotency key, a unique id created once for this checkout. The server stores the key with the order and adds a unique index on it. When the same key arrives again, the server returns the existing order instead of creating a new one.",
    ],
    code: `public async Task<IResult> PlaceOrder(PlaceOrderRequest req, AppDb db)
{
    var existing = await db.Orders
        .FirstOrDefaultAsync(o => o.IdempotencyKey == req.IdempotencyKey);
    if (existing is not null) return Results.Ok(existing.Id);

    var order = new Order { IdempotencyKey = req.IdempotencyKey, /* ... */ };
    db.Orders.Add(order);
    await db.SaveChangesAsync();  // unique index on IdempotencyKey catches a race
    return Results.Ok(order.Id);
}`,
    example: "Payment providers like Stripe work exactly this way. You send an idempotency key with each charge, so a retry after a timeout never charges the card twice.",
    followUps: [
      {
        q: "Why is the unique index needed if you already check for the key?",
        a: "Two requests can arrive at the same moment, both see no existing order, and both insert. The unique index makes the database reject the second insert. You catch that error and return the first order.",
      },
      {
        q: "Which HTTP methods are already idempotent?",
        a: "GET, PUT and DELETE are meant to be idempotent. Doing them twice leaves the same final state. POST is not, which is why creating things with POST needs an idempotency key.",
      },
    ],
  },
  {
    id: "cors-error",
    level: "Basic",
    q: "Your Angular app calls your API and the browser shows a CORS error. Postman works fine. What is going on?",
    a: [
      "CORS is a browser rule. A page from one origin, like localhost port 4200, may only read responses from another origin if that server says it is allowed. Postman is not a browser, so it ignores CORS. That is why it works there.",
      "Fix it on the API, not in Angular. Add a CORS policy in ASP.NET Core that allows your frontend origin, and the methods and headers it uses.",
      "Allow only the exact origins you trust. Never allow any origin together with credentials. In local development, the Angular proxy config is another option, since the browser then talks to one origin only.",
    ],
    code: `builder.Services.AddCors(o => o.AddPolicy("web", p => p
    .WithOrigins("https://app.example.com", "http://localhost:4200")
    .AllowAnyHeader()
    .AllowAnyMethod()));

var app = builder.Build();
app.UseCors("web");   // before auth and endpoints`,
    example: "A team shipped to production and every call failed with CORS, though it worked in testing. The policy only listed the test URL. Adding the production origin from configuration fixed it.",
    followUps: [
      {
        q: "What is a preflight request?",
        a: "Before some requests, like ones with JSON bodies or custom headers, the browser first sends an OPTIONS request to ask if the real call is allowed. If your API or a gateway blocks OPTIONS, the real request never happens.",
      },
      {
        q: "Does CORS protect your API from attackers?",
        a: "No. It only controls what browsers let pages read. Anyone can call your API from a script or Postman. You still need authentication and authorization on every endpoint.",
      },
    ],
  },
  {
    id: "logged-out-after-scale-out",
    level: "Intermediate",
    q: "After you add a second server behind the load balancer, users keep getting logged out at random. Why?",
    a: [
      "ASP.NET Core encrypts auth cookies and antiforgery tokens with Data Protection keys. By default each server creates its own keys. A cookie made by server A can't be read by server B, so when the load balancer sends a user to B, they look logged out.",
      "Fix it by sharing the keys. Store them in one place every server can reach, like Azure Blob Storage protected with Key Vault, or Redis, and give the app the same application name on every server.",
      "Also check for other things kept in one server's memory, like in memory session or in memory cache used as shared state. Move those to Redis or the database. Sticky sessions hide the problem but break again when a server restarts.",
    ],
    code: `builder.Services.AddDataProtection()
    .SetApplicationName("orders-web")
    .PersistKeysToAzureBlobStorage(blobUri, credential)
    .ProtectKeysWithAzureKeyVault(keyUri, credential);`,
    example: "A clinic portal worked fine on one App Service instance. When autoscale added a second one on a busy Monday, staff got logged out every few clicks. Sharing the Data Protection keys in blob storage fixed it for good.",
    followUps: [
      {
        q: "Does the same problem happen with JWT bearer tokens?",
        a: "Not in the same way. A JWT is checked with the issuer's public key, which every server can fetch, so any server can validate it. Cookies and antiforgery tokens are the ones that depend on Data Protection.",
      },
      {
        q: "What does it mean for an app to be stateless?",
        a: "Nothing a user needs lives only in one server's memory or disk. Any server can handle any request. That makes scaling out and restarting servers safe.",
      },
    ],
  },
  {
    id: "large-file-upload",
    level: "Intermediate",
    q: "Users upload large files and the upload fails or the server runs out of memory. How do you fix it?",
    a: [
      "First check the limits. Kestrel, IIS and App Service all have a maximum request size, and a big file gets a 413 error. Raise the limit only on the upload endpoint, not for the whole app.",
      "Then stop loading the whole file into memory. Reading it into a byte array or a MemoryStream means a 500 MB file uses 500 MB of RAM for each user. Stream it straight to storage instead.",
      "The best option for very large files is often to skip your server. Your API hands the client a short lived SAS URL, and the browser uploads straight to Azure Blob Storage. Then the client tells your API the upload is done.",
      "Always check the file type and size on the server, and scan uploads before you trust them.",
    ],
    code: `[HttpPost("upload")]
[RequestSizeLimit(200_000_000)]
public async Task<IActionResult> Upload(IFormFile file, BlobContainerClient container)
{
    var blob = container.GetBlobClient(Guid.NewGuid() + Path.GetExtension(file.FileName));
    await using var stream = file.OpenReadStream();
    await blob.UploadAsync(stream);   // streamed, not held in memory
    return Ok(blob.Name);
}`,
    example: "A medical records app let doctors upload scans of up to 300 MB. Moving to direct uploads with SAS URLs cut API memory use from gigabytes to almost nothing, and uploads stopped timing out.",
    followUps: [
      {
        q: "How do you let users resume a failed upload?",
        a: "Upload the file in blocks. Blob Storage supports staging blocks and committing them at the end, so the client only resends the blocks that failed.",
      },
      {
        q: "Why use a random name instead of the user's file name?",
        a: "User file names can clash, contain odd characters or even try path tricks. Store the file under a random id and keep the original name in the database just for display.",
      },
    ],
  },
  {
    id: "httpclient-socket-exhaustion",
    level: "Intermediate",
    q: "Under load, your API starts failing calls to another service with socket errors. The code creates a new HttpClient for every request. What is wrong?",
    a: [
      "Each new HttpClient opens new connections. When you dispose it, the socket stays in a waiting state for a while before the operating system frees it. Under load you run out of sockets, and calls fail even though the other service is fine.",
      "Creating one static HttpClient fixes the sockets but brings another problem. It never notices DNS changes, so it may keep calling an old server address.",
      "The right fix is IHttpClientFactory. It reuses and recycles the underlying connections for you, and you get one place to set the base address, timeouts and retry policies.",
    ],
    code: `// Program.cs
builder.Services.AddHttpClient<PaymentClient>(c =>
{
    c.BaseAddress = new Uri("https://api.payments.example/");
    c.Timeout = TimeSpan.FromSeconds(10);
});

// the typed client just asks for HttpClient
public class PaymentClient(HttpClient http)
{
    public Task<HttpResponseMessage> Charge(ChargeRequest r) =>
        http.PostAsJsonAsync("charges", r);
}`,
    example: "A pricing service worked in testing but fell over every Black Friday. It created a new HttpClient per call. Switching to a typed client from the factory removed the socket errors without any other change.",
    followUps: [
      {
        q: "Should you wrap HttpClient in a using block?",
        a: "Not when it comes from the factory or is shared. Disposing it per call is what causes the socket problem. Let the factory manage its lifetime.",
      },
      {
        q: "How do you add retries to an HttpClient?",
        a: "Add the standard resilience handler from the Microsoft.Extensions.Http.Resilience package. It adds retries with backoff, a timeout and a circuit breaker in one line.",
      },
    ],
  },
  {
    id: "third-party-down",
    level: "Intermediate",
    q: "A third party API you depend on becomes slow or goes down, and it takes your whole app down with it. How do you protect your app?",
    a: [
      "Start with a timeout on every outside call. Without one, requests pile up waiting and use up your threads and connections, so even pages that don't need that API get slow.",
      "Add retries with backoff for short failures, but only for safe calls and only a few times. Retrying a dead service too hard just makes things worse.",
      "Add a circuit breaker. After many failures it stops calling the service for a short time and fails fast, which gives the service room to recover and keeps your app quick.",
      "Then plan the fallback. Show cached data, hide the feature, or accept the request and put it in a queue to process when the service is back. Users should still be able to do everything that doesn't need it.",
    ],
    code: `builder.Services.AddHttpClient<ShippingClient>()
    .AddStandardResilienceHandler();   // timeout, retries, circuit breaker

try
{
    rates = await shipping.GetRates(cart);
}
catch (Exception ex) when (ex is BrokenCircuitException or TimeoutRejectedException)
{
    rates = ShippingRates.FlatRate;   // the checkout keeps working
}`,
    example: "When a shipping rate API went down, a store's checkout page hung for 100 seconds per customer. After adding a 3 second timeout, a circuit breaker and a flat rate fallback, customers could still check out during the next outage.",
    followUps: [
      {
        q: "Which calls are safe to retry?",
        a: "Reads like GET, and writes that are idempotent, for example a call with an idempotency key. Never blindly retry a payment or an email send that may already have gone through.",
      },
      {
        q: "How do you know a dependency is failing before users tell you?",
        a: "Track dependency calls in Application Insights and alert on their failure rate and response time. Health check endpoints for your important dependencies help too.",
      },
    ],
  },
  {
    id: "long-running-request",
    level: "Intermediate",
    q: "A report takes five minutes to build and the request keeps timing out. How do you redesign it?",
    a: [
      "Don't make the user wait on one HTTP request. Load balancers and browsers time out long before five minutes, and one stuck request ties up resources.",
      "Turn it into a background job. The API saves a job record, puts a message on a queue and immediately returns 202 Accepted with a job id.",
      "A worker, like a BackgroundService, Azure Function or Hangfire job, builds the report and stores the file in blob storage. It then marks the job done.",
      "The client checks the job status every few seconds, or gets a push through SignalR, and downloads the file when it is ready. You can also email a link when it finishes.",
    ],
    code: `app.MapPost("/reports", async (ReportRequest r, AppDb db, IReportQueue queue) =>
{
    var job = new ReportJob { Status = "Queued", Request = r };
    db.ReportJobs.Add(job);
    await db.SaveChangesAsync();
    await queue.Enqueue(job.Id);
    return Results.Accepted($"/reports/{job.Id}", new { job.Id });
});

app.MapGet("/reports/{id}", async (Guid id, AppDb db) =>
    await db.ReportJobs.FindAsync(id) is { } job ? Results.Ok(job) : Results.NotFound());`,
    example: "A finance team's yearly export timed out every time. After moving it to a queued job, the page showed 'Building your report' with progress, and the file arrived by email a few minutes later.",
    followUps: [
      {
        q: "Why not just raise the timeout to ten minutes?",
        a: "Proxies and load balancers in front of you have their own limits you may not control. A deploy or restart kills the request halfway. And many users doing it at once will exhaust your server.",
      },
      {
        q: "What happens if the worker crashes in the middle of a job?",
        a: "Use a queue that redelivers messages that were not completed, like Azure Service Bus. Make the job safe to run again, for example by overwriting the same output file, so a retry gives the same result.",
      },
    ],
  },
  {
    id: "lost-update",
    level: "Intermediate",
    q: "Two users edit the same record at the same time, and one user's changes silently disappear. How do you stop that?",
    a: [
      "This is the lost update problem. Both users load version one, the first saves, and the second save overwrites it without knowing anything changed.",
      "Use optimistic concurrency. Add a rowversion column in SQL Server and mark it as a concurrency token in EF Core. EF Core then adds a check on that value to every update.",
      "If someone else saved first, the version no longer matches, no rows are updated, and EF Core throws a DbUpdateConcurrencyException. Catch it and tell the user the record changed, show the latest data and let them decide.",
      "Optimistic concurrency suits most business apps because real clashes are rare. Lock records only when clashes are common and very expensive.",
    ],
    code: `public class Patient
{
    public int Id { get; set; }
    public string Phone { get; set; } = "";
    [Timestamp] public byte[] Version { get; set; } = [];
}

try
{
    await db.SaveChangesAsync();
}
catch (DbUpdateConcurrencyException)
{
    return Results.Conflict("Someone else updated this record. Reload and try again.");
}`,
    example: "Two receptionists updated the same patient, one the phone number and one the address. Without a check, the address change vanished. With a rowversion, the second receptionist got a clear message and reloaded first.",
    followUps: [
      {
        q: "How does the frontend send the version back?",
        a: "Return the version with the record, usually as base64 or as an ETag header. The client sends it back with the update, and the API sets it as the original value before saving.",
      },
      {
        q: "What is pessimistic locking?",
        a: "You lock the record when someone starts editing, so nobody else can change it until they finish. It avoids clashes but blocks other users, and a forgotten lock causes trouble. Use it rarely.",
      },
    ],
  },
  {
    id: "save-then-email",
    level: "Intermediate",
    q: "After you save an order you send a confirmation email. Sometimes the email fails, or the email goes out but the save fails. How do you make it reliable?",
    a: [
      "The database and the email service can't share one transaction, so one of them can always fail after the other worked.",
      "Use the outbox pattern. In the same database transaction as the order, insert a row into an outbox table that says 'send confirmation for order 123'. Either both are saved or neither is.",
      "A background worker reads the outbox, sends the email, and marks the row as done. If sending fails, it retries later. The email is never lost, and it never goes out for an order that was not saved.",
      "The worker may send twice if it crashes right after sending, so make the handler check whether it already sent that message.",
    ],
    code: `using var tx = await db.Database.BeginTransactionAsync();
db.Orders.Add(order);
db.Outbox.Add(new OutboxMessage { Type = "OrderConfirmation", Payload = order.Id.ToString() });
await db.SaveChangesAsync();
await tx.CommitAsync();

// a BackgroundService picks up unsent outbox rows every few seconds`,
    example: "An online pharmacy sometimes emailed 'order confirmed' when the save had actually failed, and customers called support. With an outbox, confirmations only go out for orders that really exist.",
    followUps: [
      {
        q: "Is there a library that does this for you?",
        a: "Yes. MassTransit and NServiceBus both have an outbox built in, and Wolverine has one too. They also handle retries and duplicate checks for messages.",
      },
      {
        q: "Why not send the email first and then save?",
        a: "Then a failed save leaves the customer with an email for an order that does not exist. Whatever order you pick, one side can fail. The outbox removes the gap.",
      },
    ],
  },
  {
    id: "bulk-import",
    level: "Intermediate",
    q: "You need to import a CSV file with one million rows into SQL Server, and the current code takes hours. How do you speed it up?",
    a: [
      "The usual slow version adds rows one by one with EF Core and calls SaveChanges for each, or for all one million at once. That means a million round trips, or huge change tracking memory.",
      "Use SqlBulkCopy. It streams rows to SQL Server in big batches, and a million rows usually load in seconds.",
      "Load into a staging table first, then validate and merge into the real tables with one set based SQL statement. Bad rows go to an error report instead of stopping the whole import.",
      "Read the file as a stream instead of loading it all into memory, and run big imports as a background job, not inside a web request.",
    ],
    code: `using var bulk = new SqlBulkCopy(connectionString)
{
    DestinationTableName = "staging.Products",
    BatchSize = 10_000
};
bulk.ColumnMappings.Add("Sku", "Sku");
bulk.ColumnMappings.Add("Price", "Price");
await bulk.WriteToServerAsync(reader);   // an IDataReader over the CSV stream`,
    example: "A nightly price import took 3 hours with EF Core. Switching to SqlBulkCopy into a staging table and one MERGE brought it down to under a minute.",
    followUps: [
      {
        q: "Can EF Core do bulk inserts?",
        a: "EF Core batches inserts, which helps for a few thousand rows. For millions, use SqlBulkCopy or a library like EFCore.BulkExtensions. For bulk updates and deletes, EF Core has ExecuteUpdate and ExecuteDelete.",
      },
      {
        q: "How do you handle a few bad rows in a big file?",
        a: "Check the data in the staging table, move the bad rows to an errors table with the reason, and import the good ones. Then send the user a report of what failed so they can fix and resend just those rows.",
      },
    ],
  },
  {
    id: "slow-paging",
    level: "Intermediate",
    q: "A list page that shows orders with paging gets slower and slower as users go to later pages. Why, and what do you do?",
    a: [
      "Paging with Skip and Take becomes OFFSET and FETCH in SQL. To show page 5000, the database still reads and throws away all the rows before it. Late pages get slower as the table grows.",
      "Use keyset paging, also called cursor paging, instead. You remember the last row the user saw, and ask for rows after it. With an index on the sort column, every page is equally fast.",
      "Also count less. A total count over millions of rows on every request is expensive, so cache it or show 'more results' instead.",
    ],
    code: `// offset paging. slow on late pages
var page = await db.Orders.OrderBy(o => o.Id)
    .Skip(pageNumber * 50).Take(50).ToListAsync();

// keyset paging. same speed on every page
var page = await db.Orders.Where(o => o.Id > lastSeenId)
    .OrderBy(o => o.Id).Take(50).ToListAsync();`,
    example: "An admin page took 12 seconds on deep pages of a 20 million row audit table. Keyset paging on an indexed date and id made every page load in under 100 ms.",
    followUps: [
      {
        q: "What is the downside of keyset paging?",
        a: "Users can't jump straight to page 400, only next and previous. That is fine for feeds and infinite scroll, and most users never go past a few pages anyway. Search and filters matter more.",
      },
      {
        q: "What if the sort column has duplicate values, like a date?",
        a: "Sort by the date and then the id, and use both in the condition. That gives every row a unique position, so no rows are skipped or shown twice.",
      },
    ],
  },
  {
    id: "rename-column-no-downtime",
    level: "Advanced",
    q: "You need to rename a database column, but the app must stay up during the deploy. How do you do it?",
    a: [
      "During a rolling or slot deploy, the old and new app versions run at the same time against the same database. If you rename the column in one step, the old version breaks the moment the migration runs.",
      "Use expand and contract. First, add the new column and copy the data over, while the app writes to both columns. Deploy that.",
      "Next, deploy a version that reads from the new column. Once no running code uses the old column, drop it in a later release.",
      "Each step works with both the version before it and the version after it, so you can deploy and roll back safely at any point.",
    ],
    example: "A team renamed PatientName to FullName in one migration and every request failed for the four minutes the slot swap took. The next rename used three small releases and nobody noticed it.",
    followUps: [
      {
        q: "Should EF Core migrations run when the app starts?",
        a: "Not in production. Several instances may try to migrate at once, and the app needs rights to change the schema. Generate an idempotent SQL script or a migration bundle and run it as a pipeline step before the deploy.",
      },
      {
        q: "How do you roll back a release that already changed the database?",
        a: "With expand and contract you usually just roll back the code, because the schema still works with the old version. Destructive changes like dropping a column go last, only once you are sure you won't go back.",
      },
    ],
  },
  {
    id: "job-runs-three-times",
    level: "Advanced",
    q: "Your nightly job sends invoices. After you scale out to three instances, customers get three invoices. How do you fix it?",
    a: [
      "The job runs inside the web app as a BackgroundService or timer, so every instance runs its own copy. More instances means more runs.",
      "The cleanest fix is to move scheduled work out of the web app. Run it in one place, like an Azure Function with a timer trigger or a WebJob, which runs once no matter how many web instances you have.",
      "If it must stay in the app, use a tool with a shared lock. Hangfire and Quartz keep their schedules in the database and make sure only one server runs each job.",
      "Also make the job itself safe to repeat. Mark each invoice as sent, and skip invoices already marked. Then even a retry after a crash never sends twice.",
    ],
    example: "A clinic sent every patient three reminder SMS messages the morning after autoscale kicked in. Moving the job to a timer triggered Function and adding a 'reminder sent' flag stopped the duplicates.",
    followUps: [
      {
        q: "How does a distributed lock work?",
        a: "Before running, an instance tries to grab a lock in a shared store, like a database row, a blob lease or Redis. Only one instance gets it and runs the job. The lock has an expiry so a crashed instance doesn't hold it forever.",
      },
      {
        q: "What does idempotent mean for a job?",
        a: "Running it twice gives the same result as running it once. For invoices, that means checking which ones were already sent before sending, so a second run does nothing extra.",
      },
    ],
  },
  {
    id: "high-cpu",
    level: "Advanced",
    q: "Your API in production is at 100% CPU and getting slower. How do you find the cause?",
    a: [
      "First stabilize. Scale out or restart to give users some relief, but grab data before restarting, because the evidence disappears with the process.",
      "Use the dotnet counters tool to see CPU, garbage collection and thread pool numbers live. Very frequent garbage collection points to too many allocations. Steady high CPU points to hot code.",
      "Then collect a trace with the dotnet trace tool, or a memory dump, and open it in Visual Studio or PerfView. It shows which methods use the most CPU. On Azure App Service you can do the same from the Diagnose and solve problems page.",
      "Common culprits are a regex with heavy backtracking, a big loop over data that should be filtered in SQL, JSON serialization of huge objects, or logging too much in a hot path.",
    ],
    code: `dotnet tool install -g dotnet-counters
dotnet tool install -g dotnet-trace

dotnet-counters monitor -n OrdersApi
dotnet-trace collect -n OrdersApi --duration 00:00:30`,
    example: "CPU spiked every afternoon. A 30 second trace showed most time in a Regex used to validate notes. Long notes caused heavy backtracking. A simpler pattern with a timeout fixed it.",
    followUps: [
      {
        q: "How do you test performance before it reaches production?",
        a: "Use BenchmarkDotNet for hot methods, and a load testing tool like k6 or Azure Load Testing for whole endpoints. Run load tests before big releases and compare the results.",
      },
      {
        q: "How do you protect yourself from slow regex in .NET?",
        a: "Pass a timeout to the Regex constructor, so a bad input throws instead of eating CPU. You can also use the NonBacktracking option, or the source generated regex for speed.",
      },
    ],
  },
  {
    id: "thread-pool-starvation",
    level: "Advanced",
    q: "Under load, requests hang and time out, but CPU is low and the database is fine. What could cause that?",
    a: [
      "This pattern usually means thread pool starvation. Threads are blocked waiting, so new requests have no thread to run on, even though nothing is busy.",
      "The usual cause is sync over async. Code calls .Result or .Wait() on a task, or uses blocking IO, so a thread sits idle waiting for the database or an HTTP call to finish.",
      "Check the thread pool queue length and thread count with the dotnet counters tool. If the queue keeps growing and threads keep slowly increasing, that is starvation.",
      "The fix is async all the way. Replace .Result and .Wait() with await, and use the async versions of database, file and HTTP calls.",
    ],
    code: `// blocks a thread while waiting
public IActionResult Get() =>
    Ok(_client.GetStringAsync(url).Result);

// frees the thread while waiting
public async Task<IActionResult> Get() =>
    Ok(await _client.GetStringAsync(url));`,
    example: "An API handled 50 users fine but froze at 300 with CPU at 15%. One logging helper called .Result on every request. Making it async let the same server handle well over 1000 users.",
    followUps: [
      {
        q: "Why is CPU low if the app is overloaded?",
        a: "Blocked threads don't use CPU, they just wait. The bottleneck is the number of available threads, not processing power. That is why adding a bigger server often doesn't help.",
      },
      {
        q: "Is raising the minimum thread count a fix?",
        a: "It can buy time in an emergency, but it only hides the problem. Each thread costs memory, and under more load you starve again. Removing the blocking calls is the real fix.",
      },
    ],
  },
  {
    id: "cache-stampede",
    level: "Advanced",
    q: "Your home page data is cached for ten minutes. Every time the cache expires, the database spikes and the site slows down. Why?",
    a: [
      "This is a cache stampede. When the key expires, hundreds of requests miss the cache at the same moment and all run the same expensive query.",
      "Make only one request rebuild the value while the others wait for it. HybridCache in .NET 9 and later does this for you. It also combines a fast memory cache with a shared cache like Redis.",
      "Add some randomness to expiry times so many keys don't expire together, or refresh hot keys in the background before they expire.",
    ],
    code: `builder.Services.AddHybridCache();

public async Task<HomePage> Get(HybridCache cache) =>
    await cache.GetOrCreateAsync("home-page",
        async ct => await LoadHomePage(ct),   // runs once even with many callers
        new HybridCacheEntryOptions { Expiration = TimeSpan.FromMinutes(10) });`,
    example: "A news site's database CPU jumped to 100% every ten minutes, exactly when the home page cache expired. With one rebuild per key, the spikes disappeared.",
    followUps: [
      {
        q: "How do you clear the cache when the data changes?",
        a: "Remove or update the key right after the save, or use tags to remove a group of related keys. Keep a reasonable expiry as a safety net in case one removal is missed.",
      },
      {
        q: "When should you not cache?",
        a: "Data that must always be exact, like account balances or stock at checkout, and data that is different for every user and rarely read twice. Caching those adds risk with little gain.",
      },
    ],
  },
  {
    id: "tenant-data-leak",
    level: "Advanced",
    q: "In your multi tenant app, a customer reports seeing another company's records. What do you do now, and how do you stop it from happening again?",
    a: [
      "Treat it as a security incident. Find the endpoint and fix or disable it straight away. Use the logs to see what data was exposed and to whom, and tell your manager and security team so the customers can be informed as the contract and the law require.",
      "The usual cause is a query that forgot to filter by tenant id. One missed Where clause is all it takes.",
      "Stop relying on each developer to remember it. Use an EF Core global query filter that adds the tenant filter to every query automatically, with the tenant id read from the signed in user's claims, never from the request body.",
      "Add tests that log in as tenant A and try to read tenant B's data on every endpoint. For extra safety, SQL Server row level security can enforce the same rule inside the database.",
    ],
    code: `public class AppDb(DbContextOptions<AppDb> options, ITenant tenant) : DbContext(options)
{
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Invoice>().HasQueryFilter(i => i.TenantId == tenant.Id);
        b.Entity<Patient>().HasQueryFilter(p => p.TenantId == tenant.Id);
    }
}`,
    example: "A raw SQL report in a clinic system skipped the tenant filter, and one clinic saw another's appointment list. The team fixed the query within the hour, informed both clinics, and moved every table behind a global filter plus row level security.",
    followUps: [
      {
        q: "Are there queries that skip a global query filter?",
        a: "Yes. IgnoreQueryFilters turns it off, and raw SQL doesn't use it. Search the code for both and review them carefully, since that is where leaks hide.",
      },
      {
        q: "Separate databases per tenant or one shared database?",
        a: "A database per tenant gives the strongest isolation and is easier to explain to healthcare or banking clients, but costs more to run. A shared database with a tenant id is cheaper and simpler. Many products use shared by default and separate databases for large clients.",
      },
    ],
  },
  {
    id: "bad-release",
    level: "Intermediate",
    q: "You just deployed, and error rates jump. What do you do in the first fifteen minutes?",
    a: [
      "Roll back first, debug later. If errors started with the deploy, the fastest fix is to return to the last good version. With App Service slots that is one swap back, which takes seconds.",
      "Tell people. Post in the team channel what you see and what you are doing, so support and product know, and nobody else deploys on top.",
      "Once users are safe, find the cause in the logs and traces from the bad version. Fix it with a test that catches it, and redeploy through the normal pipeline.",
      "Afterwards, write a short blameless review. Ask how it got past the tests and the checks, and add the missing guard, like a smoke test after deploy or a canary release.",
    ],
    example: "A release broke login for users with a plus sign in their email. The team swapped the slot back within three minutes, then found the bad validation regex, added a test for it and shipped a fix that afternoon.",
    followUps: [
      {
        q: "When can't you simply roll back?",
        a: "When the release already changed data or the database in a way the old version can't handle. That is why schema changes go in backward compatible steps, and data fixes get their own plan.",
      },
      {
        q: "How do feature flags help here?",
        a: "If the problem is in a new feature behind a flag, you turn the flag off and the rest of the release stays. That is faster and smaller than a full rollback.",
      },
    ],
  },
  {
    id: "angular-slow-load",
    level: "Intermediate",
    q: "Users complain your Angular app takes a long time to open the first time. How do you make it faster?",
    a: [
      "Measure first. Run Lighthouse in Chrome DevTools and look at the bundle size the build reports. Usually the main bundle is too big.",
      "Lazy load feature routes, so the admin area or reports only download when a user opens them. Use deferrable views to load heavy parts of a page, like charts, later.",
      "Remove what you don't need. Replace large libraries with smaller ones or native features, import only the parts you use, and make sure production builds are used.",
      "Then help the browser. Serve files compressed with long cache headers through a CDN, and consider server side rendering for public pages so the first view appears quickly.",
    ],
    code: `// load the reports area only when the user goes there
export const routes: Routes = [
  { path: '', component: DashboardComponent },
  {
    path: 'reports',
    loadChildren: () => import('./reports/routes').then(m => m.REPORT_ROUTES),
  },
];`,
    example: "A dashboard shipped a 4 MB main bundle, mostly charting and date libraries. Lazy loading the reports route and dropping one library cut the first download to under 1 MB.",
    followUps: [
      {
        q: "How do you see what is inside a bundle?",
        a: "Build with the stats json option and open it in a bundle analyzer like esbuild's analyzer or source map explorer. You see which packages take the most space.",
      },
      {
        q: "What is a performance budget?",
        a: "A size limit set in angular.json. The build warns or fails when a bundle grows past it, so the app can't slowly get heavy without anyone noticing.",
      },
    ],
  },
  {
    id: "audit-trail",
    level: "Intermediate",
    q: "In a healthcare app, auditors want to know who changed every patient record, what changed and when. How do you build it?",
    a: [
      "Do it in one central place so nobody can forget. In EF Core, a SaveChanges interceptor sees every added, changed and deleted entity before it is saved.",
      "For each change, write an audit row with the table, the record id, the user id from the claims, the time in UTC, and the old and new values of the changed fields.",
      "Store audit rows in a separate table or database that the app can only insert into, never update or delete. SQL Server temporal tables are another good option. They keep every old version of a row automatically.",
      "Remember that reads may need auditing too in healthcare. Log who viewed sensitive records, not just who changed them.",
    ],
    code: `public class AuditInterceptor(ICurrentUser user) : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData e, InterceptionResult<int> result, CancellationToken ct = default)
    {
        foreach (var entry in e.Context!.ChangeTracker.Entries()
                     .Where(x => x.State is EntityState.Added or EntityState.Modified or EntityState.Deleted))
        {
            e.Context.Add(AuditLog.From(entry, user.Id, DateTime.UtcNow));
        }
        return base.SavingChangesAsync(e, result, ct);
    }
}`,
    example: "A doctor disputed a medication change in a patient's chart. The audit table showed exactly which user changed the dose, the old and new values and the time, which settled it in minutes.",
    followUps: [
      {
        q: "What about changes made with raw SQL or ExecuteUpdate?",
        a: "Those skip the change tracker, so the interceptor never sees them. Use temporal tables or database triggers if those paths exist, or avoid them for audited tables.",
      },
      {
        q: "Should you store full rows or only changed fields?",
        a: "Changed fields keep the audit table small and easy to read. Full snapshots are simpler to query for 'what did it look like then'. Temporal tables give you full snapshots without any code.",
      },
    ],
  },
  {
    id: "memory-keeps-growing",
    level: "Advanced",
    q: "Your app's memory keeps growing for days until it crashes or gets restarted. How do you find the leak?",
    a: [
      "Watch it first with the dotnet counters tool or App Service metrics. If the GC heap keeps growing after garbage collections, objects are being kept alive by something.",
      "Take two memory dumps a while apart with the dotnet gcdump tool, and compare them in Visual Studio. The types whose counts keep growing are your leak, and the tool shows what holds them.",
      "Common causes are a static list or dictionary used as a cache with no limit, event handlers that are never removed, a DbContext registered as a singleton, and timers or subscriptions never disposed.",
      "Fix the owner, not the symptom. Give caches a size limit and an expiry, unsubscribe from events, and check service lifetimes.",
    ],
    code: `// leaks. grows forever
private static readonly Dictionary<string, Report> _cache = new();

// bounded. old entries leave on their own
builder.Services.AddMemoryCache(o => o.SizeLimit = 1000);
cache.Set(key, report, new MemoryCacheEntryOptions { Size = 1, SlidingExpiration = TimeSpan.FromMinutes(30) });`,
    example: "An API restarted every three days with out of memory errors. Comparing two dumps showed millions of strings in a static dictionary caching user lookups. Moving to a bounded memory cache kept memory flat.",
    followUps: [
      {
        q: "Can .NET leak memory if it has a garbage collector?",
        a: "Yes. The GC only frees objects nothing points to. If a long lived object, like a static field or a singleton, keeps a reference, the object stays forever.",
      },
      {
        q: "What problem comes from a singleton holding a scoped service?",
        a: "The scoped service, like a DbContext, lives forever instead of per request. It keeps growing its tracked entities and shares one instance across threads. Turn on scope validation, which is on by default in Development, to catch it.",
      },
    ],
  },
];

export default questions;
