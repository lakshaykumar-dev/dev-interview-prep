import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "client-server-model",
    level: "Basic",
    q: "What is the client server model?",
    a: [
      "A client asks for something and a server answers. Your browser, mobile app, or Angular frontend is the client. Your ASP.NET Core API is the server.",
      "Think of a restaurant. You order from the menu, the kitchen cooks, and the waiter brings the food back. You never walk into the kitchen yourself. The client never touches the database directly either.",
      "Keep your servers stateless. When a server keeps no user data in memory between requests, any server can handle any request. That makes scaling much easier later.",
    ],
    followUps: [
      { q: "Where do you keep session data if the server is stateless?", a: "Put it in a shared store like Redis or a database, or keep it on the client as a signed token like a JWT. Then any server can read it. Avoid sticky sessions as your main plan, because a server restart logs those users out." },
      { q: "How is client server different from peer to peer?", a: "In client server, a central server owns the data and clients only ask. In peer to peer, every machine acts as both client and server, like BitTorrent. Peer to peer removes the central bottleneck but makes trust, security and consistency much harder." },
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
    example: "Vertical scaling is like swapping your car for a bigger truck. Horizontal scaling is like adding more cars to a fleet. The truck has a size limit and the fleet does not, but the fleet needs a dispatcher, which is your load balancer.",
    followUps: [
      { q: "How do you scale the database horizontally?", a: "Add read replicas first, because most apps read far more than they write. If writes become the bottleneck, shard the data across several databases by a key like CustomerId. Managed options like Azure SQL Hyperscale or Cosmos DB handle much of this for you." },
      { q: "What breaks when you go from one server to many?", a: "Anything that lives in one server's memory or disk. In memory sessions, IMemoryCache, uploaded files on local disk and scheduled jobs that now run on every node. Move sessions and cache to Redis, files to Blob Storage, and make sure only one instance runs each scheduled job." },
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
    example: "Think of a supermarket with ten checkout lanes and a staff member who sends each shopper to a free lane. If a lane closes, nobody gets sent there.",
    followUps: [
      { q: "What is the difference between a layer 4 and a layer 7 load balancer?", a: "A layer 4 balancer looks only at IP addresses and ports, so it is very fast but cannot read the request. A layer 7 balancer reads HTTP, so it can route by path or header and end TLS. Azure Load Balancer works at layer 4, and Application Gateway works at layer 7." },
      { q: "What are sticky sessions, and should you use them?", a: "Sticky sessions send the same user to the same server every time, usually with a cookie. They help when a server keeps state in memory, but they spread load unevenly and break when that server dies. Prefer stateless servers with shared state instead." },
    ],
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
    followUps: [
      { q: "What should you not cache?", a: "Data that changes on every request, data that must always be exact, like a balance during a payment, and data for one user that nobody reads again. Be careful with personal data in a shared cache, and always put the user ID in the key." },
      { q: "How do you choose a TTL?", a: "Ask how stale the data can be before users or the business notice. A product description can live for hours, a stock count only for seconds. Start short, measure the hit rate, and pair the TTL with removing the key when the data changes." },
    ],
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
    followUps: [
      { q: "How do you clear stale files from a CDN after a deploy?", a: "The best way is to avoid the need. Put a content hash in each file name, which Angular and Vite builds do by default, so a new build means new URLs. For files you cannot rename, like index.html, use a short cache time or trigger a purge through the CDN." },
      { q: "Can you cache API responses on a CDN?", a: "Yes, for public data that is the same for every user, like a product list. Send Cache Control headers with a short max age from your API. Never cache responses that depend on the logged in user, or you leak one person's data to another." },
    ],
  },
  {
    id: "sql-vs-nosql",
    level: "Basic",
    q: "When do you pick SQL and when do you pick NoSQL?",
    a: [
      "Pick SQL when your data has clear relationships and you need transactions. Pick NoSQL when you need a flexible shape or massive scale on simple lookups.",
      "SQL Server and PostgreSQL give you joins, constraints, and ACID transactions, which run all or nothing and always leave the data valid. That fits orders, payments, and anything with money. NoSQL stores like Cosmos DB, MongoDB, or DynamoDB scale out easily and store documents or key value pairs without a fixed schema.",
      "Most real systems use both. Keep orders in PostgreSQL, sessions in Redis, and chat messages in a wide column store like Cassandra. Also mention that PostgreSQL handles JSON with jsonb, so you often do not need a separate document database.",
    ],
    example: "An online shop keeps orders and payments in SQL Server, because an order must never exist without its line items. It keeps the shopping cart in Redis and product reviews in Cosmos DB, where speed and a loose shape matter more.",
    followUps: [
      { q: "Is NoSQL always faster than SQL?", a: "No. NoSQL is fast for the access pattern you designed it for, usually a lookup by key. A query you did not plan for can be slow or need a full scan. A well indexed SQL database is fast enough for most business apps." },
      { q: "How do you model data in a document database?", a: "Model around your queries, not around entities. Keep data you read together in one document, like an order with its items. Pick a partition key that spreads load and matches your most common filter, because queries across partitions cost more." },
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
    example: "A small team builds an online shop as one ASP.NET Core app with separate Orders, Catalog and Billing modules that never touch each other's tables. Two years later Billing gets its own team, and only then do they split it into a service.",
    followUps: [
      { q: "What is a distributed monolith?", a: "It is a system split into services that still must deploy together, often because they share a database or call each other in long chains. You get all the cost of microservices and none of the independence. It usually comes from splitting by technical layer instead of business area." },
      { q: "How do microservices talk to each other?", a: "Over HTTP or gRPC when the caller needs an answer right now, and through a message broker for everything else. Messages keep one slow service from blocking the others, so use them for any work that can happen a moment later." },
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
    example: "Think of a hotel front desk. Guests ask one desk for room service, laundry or a taxi, and the desk passes each request to the right team. Guests never need to know where the laundry room is.",
    followUps: [
      { q: "What is the difference between an API gateway and a load balancer?", a: "A load balancer spreads traffic across copies of the same service. A gateway routes requests to different services and adds shared work like authentication and rate limiting. Many products do both, and YARP can act as either." },
      { q: "What is a Backend for Frontend?", a: "A BFF is a gateway built for one kind of client, like one for the Angular web app and one for the mobile app. Each one shapes the data for its client and combines several service calls into one. It stops a single shared gateway from filling up with special cases." },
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
    followUps: [
      { q: "What if the interviewer gives you no numbers?", a: "Propose your own and say them out loud, like 10 million daily users and 100 reads for every write. Ask if they sound right. The interviewer wants to see you size the problem, not hit an exact figure." },
      { q: "What do you do if you run short on time?", a: "Watch the clock and get a full high level design on the board in roughly the first 15 minutes. Then go deep on one area. A complete simple design beats a perfect database schema with no API or cache." },
    ],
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
    example: "A news site uses cache aside for articles. The first reader of a new story triggers a database read and fills the cache, and the next million readers get it from Redis until an editor changes the story and the key gets removed.",
    followUps: [
      { q: "Why remove the key on update instead of writing the new value into the cache?", a: "Two updates can race, and the slower one can write an older value into the cache last. Removing the key is safer, because the next read loads the current value from the database. It also avoids filling the cache with data nobody reads." },
      { q: "How else can you prevent a cache stampede?", a: "Add random jitter to TTLs so hot keys do not all expire together. Refresh popular keys in the background before they expire. Or use a lock so only one request rebuilds the value, which is what HybridCache does for you." },
    ],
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
    example: "Think of a teacher writing on the main whiteboard while assistants copy the notes onto boards around the room. Students read from the nearest board, but a board may be a sentence behind the main one.",
    followUps: [
      { q: "What is the difference between synchronous and asynchronous replication?", a: "With synchronous replication the primary waits until a replica confirms the write, so a failover loses no data but writes get slower. With asynchronous replication the primary answers right away, so writes are fast but a crash can lose the last few changes. SQL Server availability groups support both modes." },
      { q: "What happens when the primary fails?", a: "A replica gets promoted to be the new primary, either automatically or by an operator. Your app must reconnect, which works smoothly if it connects through a listener or failover group name instead of one server's name. With async replication, check how much data a failover might lose." },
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
    example: "Think of a phone book split into volumes, A to F, G to M and so on. You only open the volume you need. If you split by the year people moved in instead, everyone new lands in the last volume.",
    followUps: [
      { q: "What happens when you add a new shard?", a: "With a plain hash modulo the shard count, changing the count moves almost every row. Consistent hashing, or a lookup table that maps keys to shards, moves only a small part. Plan resharding before you need it, because moving live data is slow and risky." },
      { q: "How do you run a query that needs data from every shard?", a: "You send it to all shards in parallel and merge the results, which people call scatter gather. It is slow and loads every shard, so keep it for rare reports. For frequent cross shard queries, build a separate read model or a search index." },
    ],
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
    example: "Two bank branches lose their link to each other. A customer asks one branch for a balance. The branch can refuse, which keeps the data consistent, or answer with possibly old numbers, which keeps it available.",
    followUps: [
      { q: "Where do real databases sit on CAP?", a: "A single SQL Server is not a distributed system, so CAP does not really apply to it. Synchronous replicas lean toward consistency, because writes wait for the copies. Cassandra leans toward availability, and Cosmos DB lets you tune the balance with its consistency levels." },
      { q: "What does PACELC add?", a: "It says that during a partition you choose availability or consistency, and else, in normal running, you choose latency or consistency. Waiting for replicas to agree costs time even when the network is fine. It describes real trade offs better than CAP alone." },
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
    example: "You like a photo and see 11 likes while your friend still sees 10. A second later you both see 11. That is eventual consistency, and nobody minds. Two different bank balances would not be fine.",
    followUps: [
      { q: "What are the five Cosmos DB consistency levels?", a: "Strong, bounded staleness, session, consistent prefix and eventual, from strictest to loosest. Session is the default and the most common choice, because each user always sees their own writes. Stronger levels cost more request units and add latency." },
      { q: "How do you handle eventual consistency in the UI?", a: "Show the user's own change right away from local state, before the read side catches up. Use messages like 'your order is being processed' instead of an empty screen. Poll, or push an update with SignalR, once the backend catches up." },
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
    example: "Think of the order rail in a restaurant kitchen. The waiter clips a ticket and goes back to the tables. Cooks take tickets when they are free, and if a cook steps out, the tickets just wait.",
    followUps: [
      { q: "What happens if the consumer does the work but crashes before it completes the message?", a: "The lock expires and the broker delivers the message again, so the work runs twice. That is why consumers must be idempotent, for example by recording processed message IDs. Broker duplicate detection only catches duplicate sends, not this case." },
      { q: "How do you know if consumers are falling behind?", a: "Watch the queue length and the age of the oldest message. A steadily growing count means consumers cannot keep up. Alert on it, and scale consumers on queue length, which KEDA does in Kubernetes and Azure Container Apps." },
    ],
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
    example: "A shop publishes OrderPlaced. Later the marketing team wants loyalty points on every order, so they add a loyalty service that listens to the same event. The order team does not change a single line.",
    followUps: [
      { q: "What is the difference between an event and a command?", a: "A command asks one service to do something, like ChargePayment, and that service may refuse. An event says something already happened, like OrderPlaced, and any number of services can react. Commands usually go to a queue and events to a topic." },
      { q: "How do you handle events that arrive out of order?", a: "Put a version or sequence number on each event and ignore any event older than what you already stored. Where order matters for one entity, use a key that keeps its events together, like a Service Bus session or a Kafka partition key." },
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
    example: "A public weather API lets each free API key make 100 calls a minute. A buggy script that loops forever gets 429 after its hundredth call, and paying customers never notice.",
    followUps: [
      { q: "How does a token bucket work?", a: "A bucket holds a set number of tokens and refills at a steady rate. Each request takes one token, and a request that finds the bucket empty gets rejected. It allows short bursts up to the bucket size while keeping the average rate fixed." },
      { q: "How do you rate limit per user instead of for everyone together?", a: "Use a partitioned limiter keyed on the user ID or API key from the request, so each partition gets its own counter. ASP.NET Core supports this through RateLimitPartition when you add a policy. Fall back to the client IP for anonymous calls." },
    ],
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
    followUps: [
      { q: "What if two requests with the same key arrive at the same moment?", a: "Both can miss the existing row and try to insert. The unique index lets only one insert win, and the other gets an exception you turn into a 409 or into returning the saved result. Without that database constraint, the check alone has a race." },
      { q: "How long do you keep idempotency keys?", a: "Long enough to cover any realistic retry, often 24 hours to a few days. Delete older keys with a cleanup job so the table does not grow forever. Tell API clients how long a key stays valid." },
    ],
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
    example: "A customer says checkout is slow. Metrics show latency jumped at 10 AM, the trace shows 4 seconds spent in the payment service, and the logs for that trace show a timeout calling the bank.",
    followUps: [
      { q: "What is the difference between monitoring and observability?", a: "Monitoring checks for problems you already know about, like CPU above 90 percent. Observability lets you answer new questions you did not plan for, like why only users in one region see slow checkouts. Rich traces and structured logs make that possible." },
      { q: "How do you keep tracing costs under control?", a: "Use sampling, so you keep only a share of traces, like 10 percent, plus every trace with an error. OpenTelemetry supports sampling in the app and tail sampling in the collector, which decides after it sees the whole trace. Also cut noisy logs and set retention limits." },
      { q: "What are structured logs?", a: "Logs written as named fields instead of plain text, like OrderId and UserId as separate values. In .NET you get them by using message templates with placeholders in ILogger instead of string interpolation. Then you filter and search by field instead of parsing text." },
    ],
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
    followUps: [
      { q: "How do you generate unique IDs across many servers?", a: "Give each server a block of IDs from a central counter, so it hands them out from memory without asking each time. Or use a Snowflake style ID built from a timestamp, a machine number and a sequence. Both avoid collisions without a lock on every write." },
      { q: "What if two users shorten the same long URL?", a: "You can return the existing code by keeping an index on a hash of the long URL. Or you create a new code each time, which is simpler and lets each user track their own clicks. Ask the interviewer which behavior they want." },
      { q: "How do you record clicks without slowing down redirects?", a: "Do not write to the database during the redirect. Push a click event to a queue or event stream and return the redirect right away. A separate worker adds up the counts in an analytics store." },
    ],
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
    followUps: [
      { q: "How do you know if a user is online?", a: "Track connections in the hub's OnConnectedAsync and OnDisconnectedAsync methods and store presence in Redis with a short TTL. Clients send a heartbeat to refresh it. A user with several devices counts as online while any connection stays open." },
      { q: "How do you keep messages in order?", a: "Give each conversation its own sequence number and assign it when the server saves the message. Clients sort by that number, not by their own clock. Partitioning storage by conversation ID keeps one conversation's writes together." },
      { q: "How do group chats change the design?", a: "One message now goes to many members, so the server looks up the members and sends to each connection or queues a push notification. For very large groups, store the message once and let clients fetch it, instead of writing a copy per member." },
    ],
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
    example: "A flash sale starts at noon and marketing triggers ten million emails. The API accepts the request in milliseconds, the email queue fills up, and workers send at the rate the provider allows, while password reset texts flow through their own queue untouched.",
    followUps: [
      { q: "How do you send a notification at a set time, like a reminder?", a: "Store it with a send time and let a scheduler pick it up when it is due, or use scheduled messages in Azure Service Bus. Store times in UTC and convert from the user's time zone." },
      { q: "How do you make urgent notifications go first?", a: "Use separate queues by priority, one for password resets and security alerts and another for marketing. Give the urgent queue its own workers and never let bulk sends share it." },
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
    example: "A travel booking saga reserves a flight, then a hotel, then a car. If the car fails, it cancels the hotel and then the flight, just as a travel agent would call each company to cancel.",
    followUps: [
      { q: "Why not just use a distributed transaction?", a: "Two phase commit holds locks across services while it waits, so one slow participant blocks everyone. Most message brokers and cloud databases do not support it anyway. Sagas give up instant consistency in exchange for availability and loose coupling." },
      { q: "What is the difference between choreography and orchestration?", a: "In choreography each service reacts to events and publishes its own, with no central controller. In orchestration one component tells each service what to do and tracks the state. Orchestration is easier to follow and debug when a flow has many steps." },
    ],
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
    example: "Think of the breaker box in your house. When a faulty heater keeps tripping, the breaker cuts power to that circuit so the rest of the house keeps working. After a while you try switching it back on.",
    followUps: [
      { q: "What does a circuit breaker do when it is half open?", a: "After the break time passes, it lets a few trial calls through. If they succeed, it closes and traffic returns to normal. If they fail, it opens again for another break period." },
      { q: "Why add jitter to retries?", a: "Without jitter, every client that failed at the same moment also retries at the same moment, and the spike hits the recovering service again. Jitter adds a small random delay so retries spread out. The standard resilience handler adds it by default." },
      { q: "In what order does the standard resilience handler apply its strategies?", a: "From outside in, a rate limiter, a total timeout, a retry, a circuit breaker and a timeout for each attempt. So each try has its own short timeout, and the whole call, retries included, has an upper limit." },
    ],
  },
];

export default questions;
