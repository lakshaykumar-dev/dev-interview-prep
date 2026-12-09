import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "client-server-model",
    level: "Basic",
    q: "What is the client server model?",
    a: [
      "A client asks for something and a server answers. Your browser, mobile app, or Angular frontend is the client. Your ASP.NET Core API is the server.",
      "Think of a restaurant. You order from the menu, the kitchen cooks, and the waiter brings the food back. You never walk into the kitchen yourself. The client never touches the database directly either.",
      "A common follow up is why you keep servers stateless. If a server keeps no user data in memory between requests, any server can handle any request. That makes scaling much easier later.",
    ],
  },
  {
    id: "vertical-vs-horizontal-scaling",
    level: "Basic",
    q: "What is the difference between vertical and horizontal scaling?",
    a: [
      "Vertical scaling means you buy a bigger machine. Horizontal scaling means you add more machines.",
      "Vertical scaling is simple because your code does not change. But every machine has a ceiling, and one big box is still one point of failure. Horizontal scaling has no real ceiling, but your app must be stateless and you need a load balancer in front.",
      "In an interview, say you start vertical because it is cheap and fast. Then you move to horizontal once you hit limits or need high availability. Move session state into Redis or a database first, or horizontal scaling breaks your logins.",
    ],
  },
  {
    id: "what-is-a-load-balancer",
    level: "Basic",
    q: "What is a load balancer and how does it pick a server?",
    a: [
      "A load balancer sits in front of your servers and spreads incoming requests across them.",
      "It also runs health checks. If one server stops responding, the load balancer stops sending traffic to it. So you get both more capacity and fewer outages.",
      "Common algorithms are round robin, least connections, and hashing on the client IP. Round robin is the default for stateless APIs. In Azure you use Application Gateway or Azure Front Door, and in plain .NET you use YARP as a reverse proxy.",
    ],
    code: `// appsettings.json for YARP
"ReverseProxy": {
  "Clusters": {
    "api": {
      "LoadBalancingPolicy": "RoundRobin",
      "HealthCheck": { "Active": { "Enabled": true, "Path": "/health" } },
      "Destinations": {
        "a": { "Address": "http://api1:8080" },
        "b": { "Address": "http://api2:8080" }
      }
    }
  }
}`,
  },
  {
    id: "what-is-caching",
    level: "Basic",
    q: "What is caching and why do you use it?",
    a: [
      "A cache keeps a copy of data in a fast place so you skip the slow work next time.",
      "Reading from memory takes microseconds. A database query takes milliseconds. If a thousand users ask for the same product page, you query once and serve the other 999 from cache.",
      "In .NET you have IMemoryCache for one server, IDistributedCache with Redis for many servers, and HybridCache which combines both and stops many requests from hitting the database at once. Always ask yourself how stale the data is allowed to be.",
    ],
    code: `builder.Services.AddHybridCache();

app.MapGet("/products/{id}", async (int id, HybridCache cache, AppDb db) =>
    await cache.GetOrCreateAsync(
        $"product:{id}",
        async ct => await db.Products.FindAsync([id], ct),
        new HybridCacheEntryOptions { Expiration = TimeSpan.FromMinutes(5) }));`,
  },
  {
    id: "what-is-a-cdn",
    level: "Basic",
    q: "What is a CDN?",
    a: [
      "A CDN is a network of servers around the world that stores copies of your static files close to your users.",
      "A user in Delhi downloads your JavaScript bundle from a server in Mumbai instead of from Virginia. That cuts load time a lot and takes traffic off your own servers.",
      "You put images, CSS, JavaScript, and videos on a CDN. You can also cache some API responses there. Add a version or hash to file names so a new deploy gets fresh files instead of old cached ones.",
    ],
  },
  {
    id: "sql-vs-nosql",
    level: "Basic",
    q: "When do you pick SQL and when do you pick NoSQL?",
    a: [
      "Pick SQL when your data has clear relationships and you need transactions. Pick NoSQL when you need a flexible shape or massive scale on simple lookups.",
      "SQL Server and PostgreSQL give you joins, constraints, and ACID transactions. That fits orders, payments, and anything with money. NoSQL stores like Cosmos DB, MongoDB, or DynamoDB scale out easily and store documents or key value pairs without a fixed schema.",
      "Most real systems use both. Keep orders in PostgreSQL, sessions in Redis, and chat messages in a wide column store like Cassandra. Also mention that PostgreSQL handles JSON with jsonb, so you often do not need a separate document database.",
    ],
  },
  {
    id: "monolith-vs-microservices",
    level: "Basic",
    q: "What is the difference between a monolith and microservices?",
    a: [
      "A monolith is one app you deploy as a single unit. Microservices split the app into small services that you deploy and scale on their own.",
      "A monolith is easy to build, test, and debug. Microservices let separate teams ship on their own schedule and scale only the busy parts. But you pay with network calls, distributed data, and a lot more ops work.",
      "Interviewers like this answer. Start with a modular monolith with clean boundaries. Split out a service only when a team or a scaling need forces you to. Splitting too early is a classic mistake.",
    ],
  },
  {
    id: "what-is-an-api-gateway",
    level: "Basic",
    q: "What is an API gateway?",
    a: [
      "An API gateway is a single front door for all your backend services.",
      "Clients call one address. The gateway routes each request to the right service and handles shared work like authentication, rate limiting, SSL, and logging. Your services stay simpler because they skip that repeated code.",
      "In .NET you build one with YARP. In Azure you use Azure API Management. Watch out for one thing. The gateway is now critical, so you run several copies of it behind a load balancer.",
    ],
  },
  {
    id: "approach-a-design-interview",
    level: "Basic",
    q: "How do you approach a system design interview?",
    a: [
      "You follow a clear order. Clarify requirements, estimate scale, draw a high level design, then go deep on the hard parts.",
      "First ask what the system must do and how many users it has. Do quick math for requests per second and storage. Then draw clients, load balancer, services, database, and cache. Only after that pick one or two areas to dig into, like the database schema or how you handle failures.",
      "Talk out loud the whole time. Name the tradeoffs you make. Interviewers care more about your reasoning than a perfect diagram.",
    ],
    code: `Quick estimate example
100M daily users, 10 requests each   = 1B requests per day
1B / 86,400 seconds                  = about 12K requests per second
Peak traffic (x3)                    = about 36K requests per second
1KB per stored item, 10M new per day = 10GB per day, about 3.6TB per year`,
  },
  {
    id: "cache-strategies-and-invalidation",
    level: "Intermediate",
    q: "What caching strategies do you know and how do you keep the cache fresh?",
    a: [
      "The most common strategy is cache aside. Your code checks the cache first, reads from the database on a miss, and then fills the cache.",
      "Write through updates the cache and database together on every write. Write behind writes to the cache first and saves to the database later, which is fast but risks data loss. For freshness you combine a TTL with removing the key whenever the data changes.",
      "Expect a follow up on cache stampede. That happens when a hot key expires and thousands of requests hit the database at once. HybridCache in .NET fixes it by letting only one request rebuild the value while the others wait.",
    ],
    code: `public async Task UpdatePriceAsync(int id, decimal price)
{
    var product = await db.Products.FindAsync(id);
    product!.Price = price;
    await db.SaveChangesAsync();
    await cache.RemoveAsync("product:" + id); // next read refills it
}`,
  },
  {
    id: "database-replication",
    level: "Intermediate",
    q: "What is database replication?",
    a: [
      "Replication keeps copies of your database on more than one server.",
      "Usually one primary takes all writes and several replicas copy its changes and serve reads. That spreads read traffic and gives you a standby if the primary dies. SQL Server does this with Always On availability groups, and PostgreSQL uses streaming replication.",
      "The classic follow up is replication lag. A user saves a profile, the next read hits a replica that has not caught up, and the old data shows. You fix it by reading your own writes from the primary for a short time.",
    ],
  },
  {
    id: "database-sharding",
    level: "Intermediate",
    q: "What is sharding and how do you choose a shard key?",
    a: [
      "Sharding splits one big table across several databases, and each database holds only part of the rows.",
      "Replication copies all the data. Sharding divides it. You shard when one server cannot hold the data or handle the writes anymore. A shard key, like CustomerId, decides which database a row lives on.",
      "A good shard key spreads load evenly and keeps related data together. A bad one, like a created date, sends all new writes to one shard and makes it a hot spot. Also mention that queries across shards get slow and joins across shards get hard.",
    ],
    code: `int GetShard(Guid customerId, int shardCount)
{
    // stable hash so the same customer always lands on the same shard
    var bytes = customerId.ToByteArray();
    var hash = BitConverter.ToUInt32(bytes, 0);
    return (int)(hash % (uint)shardCount);
}`,
  },
  {
    id: "cap-theorem",
    level: "Intermediate",
    q: "Explain the CAP theorem.",
    a: [
      "CAP says that when the network splits, a distributed system must choose between consistency and availability.",
      "Consistency means every read sees the latest write. Availability means every request gets an answer. Partition tolerance means the system keeps running when servers lose contact. Network splits always happen in real life, so you really pick C or A during a split.",
      "A bank balance picks consistency and refuses the request rather than show a wrong number. A social media like counter picks availability and fixes itself later. Bonus points if you mention PACELC, which adds that even without a split you trade latency against consistency.",
    ],
  },
  {
    id: "strong-vs-eventual-consistency",
    level: "Intermediate",
    q: "What is the difference between strong and eventual consistency?",
    a: [
      "Strong consistency means every read returns the latest write. Eventual consistency means reads catch up after a short delay.",
      "Strong consistency is easy to reason about but slower, because servers must agree before they answer. Eventual consistency is fast and highly available, but users briefly see old data.",
      "Pick per feature, not per system. Payments and inventory counts need strong consistency. Feeds, view counts, and search indexes work fine with eventual consistency. Cosmos DB even lets you pick from five levels per request.",
    ],
  },
  {
    id: "message-queues",
    level: "Intermediate",
    q: "What is a message queue and when do you use one?",
    a: [
      "A message queue lets one service drop a message and another service pick it up later.",
      "The sender does not wait for the receiver. That means slow work like sending email or generating a PDF happens in the background, and your API responds fast. If the receiver crashes, messages wait safely in the queue until it comes back.",
      "Know the common options. Azure Service Bus, RabbitMQ, and Amazon SQS. Most give you at least once delivery, so your consumer must handle duplicates. Messages that keep failing go to a dead letter queue for you to inspect.",
    ],
    code: `// Producer
await sender.SendMessageAsync(new ServiceBusMessage(
    BinaryData.FromObjectAsJson(new OrderPlaced(orderId))));

// Consumer
processor.ProcessMessageAsync += async args =>
{
    var evt = args.Message.Body.ToObjectFromJson<OrderPlaced>();
    await emailService.SendReceiptAsync(evt!.OrderId);
    await args.CompleteMessageAsync(args.Message);
};`,
  },
  {
    id: "event-driven-architecture",
    level: "Intermediate",
    q: "What is event driven architecture?",
    a: [
      "In an event driven system, services announce what happened and other services react to it.",
      "The order service publishes OrderPlaced. The email service, the inventory service, and the analytics service each listen and do their own job. The order service does not know or care who listens. Adding a new listener needs no change to the publisher.",
      "The downside is harder debugging, because the flow lives in many places. You need correlation IDs and tracing to follow one order through the system. Also know the difference between a queue, where one consumer gets each message, and a topic, where every subscriber gets a copy.",
    ],
  },
  {
    id: "rate-limiting",
    level: "Intermediate",
    q: "What is rate limiting and how do you add it in ASP.NET Core?",
    a: [
      "Rate limiting caps how many requests a client can make in a time window.",
      "It protects your API from abuse, runaway scripts, and one noisy customer hurting everyone else. When a client goes over the limit, you return HTTP 429 Too Many Requests.",
      "ASP.NET Core has built in middleware with fixed window, sliding window, token bucket, and concurrency limiters. On one server that works fine. With many servers you need a shared counter in Redis or you enforce limits at the gateway.",
    ],
    code: `builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    o.AddFixedWindowLimiter("api", opt =>
    {
        opt.PermitLimit = 100;
        opt.Window = TimeSpan.FromMinutes(1);
    });
});

app.UseRateLimiter();
app.MapGet("/orders", GetOrders).RequireRateLimiting("api");`,
  },
  {
    id: "idempotency",
    level: "Intermediate",
    q: "What is idempotency and why does it matter?",
    a: [
      "An idempotent operation gives the same result no matter how many times you run it.",
      "Networks fail. A client sends a payment, times out, and retries. Without idempotency the customer pays twice. GET, PUT, and DELETE are idempotent by design. POST is not, so you have to make it safe yourself.",
      "The usual fix is an idempotency key. The client sends a unique key in a header. The server stores the key with the result, and if the same key comes again, it returns the saved result instead of running the work again.",
    ],
    code: `app.MapPost("/payments", async (
    [FromHeader(Name = "Idempotency-Key")] string key,
    PaymentRequest req, AppDb db) =>
{
    var existing = await db.Payments.FirstOrDefaultAsync(p => p.IdempotencyKey == key);
    if (existing is not null) return Results.Ok(existing);

    var payment = new Payment { IdempotencyKey = key, Amount = req.Amount };
    db.Payments.Add(payment);
    await db.SaveChangesAsync(); // unique index on IdempotencyKey blocks races
    return Results.Ok(payment);
});`,
  },
  {
    id: "observability",
    level: "Advanced",
    q: "What is observability and how do you set it up in .NET?",
    a: [
      "Observability means you can tell what your system is doing from the outside, using logs, metrics, and traces.",
      "Logs tell you what happened. Metrics tell you how much and how often, like requests per second or error rate. Traces follow one request across every service it touches, so you see exactly where the time went.",
      "In .NET you use OpenTelemetry and export to tools like Azure Monitor, Grafana, or Jaeger. .NET Aspire gives you a local dashboard with all three out of the box. In interviews, also mention alerts on symptoms users feel, like high latency, rather than on CPU alone.",
    ],
    code: `builder.Services.AddOpenTelemetry()
    .WithTracing(t => t
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddOtlpExporter())
    .WithMetrics(m => m
        .AddAspNetCoreInstrumentation()
        .AddRuntimeInstrumentation()
        .AddOtlpExporter());`,
  },
  {
    id: "design-url-shortener",
    level: "Advanced",
    q: "How do you design a URL shortener?",
    a: [
      "You store a mapping from a short code to a long URL and redirect users when they open the short link.",
      "Reads far outnumber writes, maybe 100 to 1. So you put a cache like Redis in front of the database and serve most redirects from memory. For the code, take a unique number from a counter or ID generator and encode it in base62. Seven base62 characters give you over 3 trillion codes.",
      "Use a 302 redirect if you want click analytics, because a 301 gets cached by browsers and you lose the counts. Common follow ups are custom aliases, link expiry, and stopping people from guessing codes, which you solve by adding randomness to the ID.",
    ],
    code: `const string Chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

string ToBase62(long id)
{
    var sb = new StringBuilder();
    do { sb.Insert(0, Chars[(int)(id % 62)]); id /= 62; } while (id > 0);
    return sb.ToString();
}`,
  },
  {
    id: "design-chat-system",
    level: "Advanced",
    q: "How do you design a chat system like WhatsApp?",
    a: [
      "You keep a persistent connection open to each online user and push messages through it in real time.",
      "Use WebSockets, which SignalR handles for you in .NET. Each user connects to one of many chat servers. When Alice messages Bob, her server saves the message and then finds which server holds Bob's connection. A Redis backplane or Azure SignalR Service passes the message to the right server.",
      "Store messages in a database built for heavy writes, partitioned by conversation ID. If Bob is offline, save the message and send a push notification. Expect follow ups on read receipts, message ordering with per conversation sequence numbers, and group chats.",
    ],
    code: `public class ChatHub : Hub
{
    public async Task SendMessage(string toUserId, string text)
    {
        var msg = await store.SaveAsync(Context.UserIdentifier!, toUserId, text);
        await Clients.User(toUserId).SendAsync("message", msg);
    }
}

// Program.cs
builder.Services.AddSignalR().AddStackExchangeRedis(redisConn);`,
  },
  {
    id: "design-notification-system",
    level: "Advanced",
    q: "How do you design a notification system?",
    a: [
      "You accept notification requests through an API, put them on a queue, and let workers send them through email, SMS, and push providers.",
      "The queue is the key piece. It absorbs spikes, like a sale that triggers ten million emails at once. Use a separate queue per channel so a slow SMS provider does not block push notifications. Workers retry failures with backoff and send hopeless ones to a dead letter queue.",
      "Also check user preferences and opt outs before sending, and dedupe with an idempotency key so nobody gets the same alert twice. Add templates, rate limits per user, and tracking for delivered and opened.",
    ],
  },
  {
    id: "outbox-and-saga-patterns",
    level: "Advanced",
    q: "How do you keep data consistent across microservices? Explain the outbox and saga patterns.",
    a: [
      "You avoid distributed transactions and use the outbox pattern to publish events reliably and the saga pattern to coordinate multi step work.",
      "The outbox problem is simple. You save an order and then publish an event, but the app crashes in between. The fix is to save the event in an Outbox table in the same database transaction as the order. A background job then reads that table and publishes to the broker.",
      "A saga breaks a business process into steps, each with an undo step. If payment fails after you reserved stock, the saga runs the compensation and releases the stock. MassTransit and NServiceBus support both patterns in .NET.",
    ],
    code: `await using var tx = await db.Database.BeginTransactionAsync();

db.Orders.Add(order);
db.Outbox.Add(new OutboxMessage
{
    Type = nameof(OrderPlaced),
    Payload = JsonSerializer.Serialize(new OrderPlaced(order.Id))
});

await db.SaveChangesAsync();
await tx.CommitAsync(); // a background worker publishes Outbox rows later`,
  },
  {
    id: "resilience-patterns",
    level: "Advanced",
    q: "How do you make service calls resilient with retries, timeouts, and circuit breakers?",
    a: [
      "You wrap outgoing calls with a timeout, a retry with backoff, and a circuit breaker so one failing service does not take down the rest.",
      "Retries handle short glitches. Exponential backoff with jitter stops all clients from retrying at the same moment. A circuit breaker watches failures, and once they pass a threshold it stops calling the broken service for a while and fails fast instead.",
      "In .NET you add Microsoft.Extensions.Http.Resilience, which is built on Polly, with one line. Only retry idempotent calls, or pair retries with idempotency keys. Otherwise a retry repeats a payment.",
    ],
    code: `builder.Services.AddHttpClient<InventoryClient>(c =>
        c.BaseAddress = new Uri("https://inventory"))
    .AddStandardResilienceHandler(); // timeout, retry, circuit breaker`,
  },
];

export default questions;
