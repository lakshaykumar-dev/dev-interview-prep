import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "modular-monolith-and-when-not-to-split",
    level: "Basic",
    q: "What is a modular monolith, and when should you not split into microservices?",
    a: [
      "A modular monolith is one deployable app split inside into modules with hard walls. Each module owns its tables, exposes a small public API and never reaches into another module's internals. You get clean boundaries without the network in between.",
      "Do not split when you have one team, an unclear domain or no real scaling pain. Microservices solve people and deployment problems. They add network failures, distributed data, versioned contracts and a lot of ops work, and a small team pays all of that cost for little gain.",
      "Split a module out when you see a concrete reason. A separate team needs its own release cadence, one part needs very different scaling, or one part needs different tech or stricter isolation. If your modules already talk through clear interfaces or in process events, the move to a service is mostly plumbing.",
    ],
    example: "Think of an apartment building. Every flat has its own locked door and its own meters, but they share one roof and one address. Turning a flat into a separate house later is far easier than splitting an open plan room with no walls.",
    followUps: [
      { q: "How do you enforce module boundaries in one .NET solution?", a: "Put each module in its own project, keep its classes internal and expose only a small contracts project. Give each module its own DbContext and schema. Add architecture tests with a library like NetArchTest or ArchUnitNET so the build fails when one module reaches into another." },
      { q: "How do modules talk to each other inside a modular monolith?", a: "Through the other module's public interface, or through in process events, like MediatR notifications or a simple in memory bus. Never read another module's tables. Then a later split mostly means swapping an in process call for a network call." },
    ],
  },
  {
    id: "service-boundaries-and-bounded-contexts",
    level: "Basic",
    q: "How do you decide service boundaries? What is a bounded context?",
    a: [
      "A bounded context comes from Domain Driven Design. It is the area where a word has one exact meaning. A Product in the catalog context has photos and descriptions. A Product in the warehouse context has a bin location and a weight. Forcing one shared Product model on both creates a mess.",
      "Draw service boundaries around business capabilities and bounded contexts, not around database tables or technical layers. Ordering, Billing, Shipping and Catalog make good services. A CustomerTableService or a ValidationService does not.",
      "Test a boundary by how chatty it is. If two services must call each other for almost every request, or must change and deploy together, you cut in the wrong place. A good boundary lets one team change its service without asking anyone else.",
    ],
    followUps: [
      { q: "How do you find bounded contexts in a real project?", a: "Talk to the business experts and listen for words that change meaning between teams. Event storming, where you map business events on a wall together with the business, quickly shows natural groups. The way teams are organized also hints at boundaries." },
      { q: "What is an anti corruption layer?", a: "It is a translation layer between your model and another system's model. It converts their data and terms into yours, so their design does not leak into your code. You use it a lot when you talk to a legacy system." },
    ],
  },
  {
    id: "sync-vs-async-communication",
    level: "Basic",
    q: "When do services talk synchronously and when asynchronously?",
    a: [
      "Synchronous calls use HTTP or gRPC. The caller waits for an answer. Use them when the user needs the result right now, like reading a price or checking stock before you show the checkout page.",
      "Asynchronous calls go through a broker. The sender drops a message and moves on. Use them for work that can happen a moment later, like sending an email, updating a search index or telling other services that an order was placed.",
      "Long chains of synchronous calls hurt you. If A calls B, B calls C and C calls D, your availability is the product of all four, and latency adds up. Keep sync calls short and shallow, and push everything else onto messages so one slow service does not take down the rest.",
    ],
    example: "Checking stock before checkout is like asking a shop assistant and waiting for the answer. Sending the receipt email is like dropping a letter in a mailbox. You walk away and trust it arrives.",
    followUps: [
      { q: "How do you show the user a result if the work is async?", a: "Return 202 Accepted with an ID or a status URL. The client polls that URL, or gets a push through SignalR when the work finishes. The UI shows a pending state in the meantime." },
      { q: "How much does each sync hop cost in availability?", a: "Multiply the availability of every service in the chain. Four services at 99.9 percent each give about 99.6 percent together, which is roughly 35 hours of downtime a year instead of under 9. Every extra sync hop lowers the total." },
    ],
  },
  {
    id: "database-per-service",
    level: "Basic",
    q: "Why does each microservice own its database, and how do you query across services?",
    a: [
      "If two services share tables, they are one service in disguise. A column rename in one breaks the other, and you can no longer deploy them apart. So each service owns its data, and nobody else reads or writes those tables directly.",
      "Owning the data does not mean one server per service. Separate schemas or databases on the same server work fine. The rule is about access, not hardware.",
      "To answer a query that spans services, you have three choices. Call the owning service API, compose the result in a gateway or a Backend for Frontend (BFF), or keep a local read copy that you update from events. The last one gives you fast reads but the copy is eventually consistent, so you design the UI to accept a short delay.",
    ],
    example: "The Orders service shows the customer's name on every order screen. Instead of calling the Customers service each time, it listens to CustomerUpdated events and keeps a small local table of names.",
    followUps: [
      { q: "How do you build reports across all services' data?", a: "Stream changes from each service into a separate data warehouse or lake, using events or change data capture. Reports run there, not against the live service databases. That keeps reporting load and coupling away from the services." },
      { q: "What happens to foreign keys between services?", a: "You lose them. Store the other service's ID as a plain value and handle missing or deleted references in code, for example by listening to deletion events. That is the price of independent data." },
    ],
  },
  {
    id: "queue-vs-topic",
    level: "Basic",
    q: "What is the difference between a queue and a topic? Explain point to point and publish subscribe.",
    a: [
      "A queue is point to point. Each message goes to exactly one consumer, even if ten consumer instances listen. You use it to hand work to a single logical receiver, like a ChargePayment request going to the billing service.",
      "A topic is publish subscribe. The publisher sends once and every subscription gets its own copy. Billing, shipping and analytics each have a subscription to the orders topic, and each one processes OrderPlaced at its own pace.",
      "Each broker names these differently. Azure Service Bus has queues, and topics with subscriptions. RabbitMQ routes through exchanges into queues, and a fanout or topic exchange gives you publish subscribe. AWS pairs SNS topics with SQS queues. Kafka has only topics, and consumer groups decide who shares the work.",
    ],
    example: "A queue is a ticket counter where each customer gets served by exactly one clerk. A topic is a radio broadcast where every listener tuned in hears the same song.",
    followUps: [
      { q: "How do Service Bus subscription filters work?", a: "Each subscription can have rules, like a SQL filter on message properties or a correlation filter on fields like Subject. Only matching messages get copied into that subscription. So a consumer receives only the events it cares about." },
      { q: "How do you get queue behavior in Kafka?", a: "Put all workers in the same consumer group. Kafka gives each partition to one consumer in the group, so the group handles each message once. The number of partitions caps how many workers can share the load." },
    ],
  },
  {
    id: "commands-vs-events",
    level: "Basic",
    q: "What is the difference between a command and an event in messaging?",
    a: [
      "A command asks one specific service to do something. You name it in the imperative, like ChargePayment or ShipOrder. It has one owner, it goes to a queue, and the receiver may reject it.",
      "An event states a fact that already happened. You name it in the past tense, like PaymentCaptured or OrderShipped. The publisher does not know who listens, it goes to a topic, and nobody can reject a fact.",
      "The split shapes coupling. With commands the sender depends on the receiver. With events the receivers depend on the publisher. If you catch yourself publishing an event that only one service handles and that service must act on it, you probably have a command wearing an event name.",
    ],
    example: "ShipOrder is a manager telling the warehouse to ship a box. OrderShipped is the warehouse announcing over the speakers that the box left, for anyone who cares.",
    followUps: [
      { q: "Should an event carry just an ID or the full data?", a: "A thin event carries only IDs, so consumers call back for details, which adds coupling and load. A fat event carries the data consumers need, so they can work alone. Most teams include the key fields consumers need without dumping the whole entity." },
      { q: "Can a command get a reply?", a: "Yes. The receiver can publish an event like PaymentCaptured or PaymentFailed, or send a reply message back to the sender. In an orchestrated saga, the orchestrator sends commands and waits for these replies to choose the next step." },
    ],
  },
  {
    id: "delivery-guarantees",
    level: "Basic",
    q: "What do at most once, at least once and exactly once delivery mean?",
    a: [
      "At most once means a message arrives one time or never. The consumer acknowledges before it processes, so a crash loses the message. It suits metrics or telemetry where a lost sample does not matter.",
      "At least once means a message never gets lost but can arrive more than once. The consumer acknowledges after it processes, so a crash before the ack causes a redelivery. This is the default for Service Bus peek lock, RabbitMQ manual acks, SQS and Kafka with manual commits.",
      "Exactly once delivery across a network is not possible in general. What you build instead is exactly once processing. You take at least once delivery and make the consumer idempotent, so a duplicate has no extra effect. Kafka transactions give exactly once only inside Kafka, from topic to topic. The moment you write to a database or call an API, you are back to idempotency.",
    ],
    example: "At most once is a flyer left on a doorstep that may blow away. At least once is a courier who keeps coming back until you sign, even if you already signed. Exactly once processing is you checking the parcel number and ignoring the second copy.",
    followUps: [
      { q: "Why can't the broker just guarantee exactly once?", a: "The consumer's acknowledgement can get lost after the work is done, and the broker cannot tell that apart from a crash before the work. To stay safe it must redeliver. Only the consumer knows whether it already did the work." },
      { q: "When is at most once good enough?", a: "When losing a message costs nothing important, like live metrics, sensor readings that arrive every second or cache refresh hints. You save the overhead of acks and duplicate checks." },
    ],
  },
  {
    id: "dead-letter-queues-and-poison-messages",
    level: "Basic",
    q: "What is a dead letter queue, and what is a poison message?",
    a: [
      "A poison message is one that fails every time you process it. Bad JSON, a missing field or a bug in your handler can cause it. Without a limit, the broker redelivers it forever and blocks or slows everything behind it.",
      "A dead letter queue is where the broker parks messages it gave up on. Service Bus moves a message there after it hits MaxDeliveryCount, which defaults to 10, or when it expires. SQS uses a redrive policy with maxReceiveCount. RabbitMQ sends rejected messages to a dead letter exchange you configure on the queue.",
      "Treat the dead letter queue as an alert, not a trash can. Monitor its depth, log why each message failed, fix the cause and then replay the messages back to the main queue. You can also dead letter a message yourself the moment you know a retry will never help, like a validation failure.",
    ],
    example: "An order message arrives with a total of 'abc'. It fails parsing ten times and lands in the dead letter queue. An alert fires, you fix the producer bug, correct the message and send it back.",
    followUps: [
      { q: "How do you replay messages from a dead letter queue?", a: "Read them from the dead letter subqueue, fix the data or deploy the bug fix, then send them back to the main queue. Service Bus Explorer in the Azure portal can resubmit messages, and you can script it with the SDK. Replay only after you fix the cause, or they fail again." },
      { q: "Should every dead lettered message raise an alert?", a: "For critical flows like payments, yes. For high volume flows, alert on a threshold or on growth. The goal is that someone notices within minutes, not weeks later." },
    ],
  },
  {
    id: "service-discovery",
    level: "Intermediate",
    q: "What is service discovery, and how does it work in Kubernetes and .NET?",
    a: [
      "Service instances come and go and change addresses all the time. Service discovery lets a caller find a healthy instance by name instead of a hard coded IP.",
      "There are two styles. In client side discovery the caller asks a registry like Consul and picks an instance itself. In server side discovery the caller hits a stable address and the platform routes the call. Kubernetes does the second one, where a Service gets a DNS name like orders.default.svc.cluster.local and spreads traffic across healthy pods.",
      "In .NET, the Microsoft.Extensions.ServiceDiscovery package lets you use the bare service name orders, with an http or https scheme, as your HttpClient base address and resolves it from configuration or DNS. Aspire wires this up for you, so the same code runs locally and in the cluster.",
    ],
    example: "You do not memorize a friend's phone number, which changes when they switch carriers. You look them up by name in your contacts. Service discovery is that contact list for services.",
    followUps: [
      { q: "How does a Kubernetes Service know which pods are healthy?", a: "It selects pods by label and only sends traffic to pods whose readiness probe passes. A pod that fails readiness leaves the endpoint list until it recovers. So your readiness endpoint should check what the app needs to serve requests." },
      { q: "What is the difference between readiness and liveness probes?", a: "Liveness asks if the app is stuck and needs a restart. Readiness asks if it can take traffic right now. Keep database checks out of liveness, or one database blip restarts every pod at once." },
    ],
  },
  {
    id: "distributed-tracing-across-messages",
    level: "Intermediate",
    q: "How do you follow one request through HTTP calls and messages? Explain correlation IDs and trace context.",
    a: [
      "A correlation ID is one value that travels with a business operation through every service. You log it everywhere, so a single search shows the whole story of one order.",
      "Modern .NET uses W3C trace context for this, a standard format for passing trace IDs between services. Every incoming HTTP request gets an Activity with a trace ID, and HttpClient forwards it in the traceparent header. The Azure Service Bus SDK, MassTransit and NServiceBus copy the same value into message headers, so the trace continues when a consumer picks up the message minutes later.",
      "Add OpenTelemetry, register the sources for ASP.NET Core, HttpClient and your messaging library, and export to Jaeger, Application Insights or the Aspire dashboard. If you write a raw consumer, you must read traceparent from the message properties yourself and start an Activity with it as the parent. Skip that and every message starts a brand new trace.",
    ],
    example: "A ticket says order 42 never got its confirmation email. You search its trace ID in Application Insights and see the API call, the OrderPlaced message and the email worker failing on an SMTP timeout, all on one timeline.",
    followUps: [
      { q: "What is the difference between a trace ID and a span ID?", a: "The trace ID stays the same for the whole operation across every service. Each step, like one HTTP call or one message handler, gets its own span ID and points to its parent span. Together they form a tree of who called whom." },
      { q: "How do you get the trace ID into your logs?", a: "Send logs through OpenTelemetry, or use a Serilog enricher, and each log line carries the current Activity's trace ID and span ID. Then you can jump from a slow trace straight to its logs and back." },
    ],
  },
  {
    id: "dotnet-aspire-basics",
    level: "Intermediate",
    q: "What is Aspire, and what does it give you for microservices in .NET?",
    a: [
      "Aspire, formerly called .NET Aspire, is a toolkit for building and running distributed apps. You describe your services and their dependencies in C# in an AppHost project, and one F5 starts everything, including containers for Postgres, Redis or RabbitMQ.",
      "It gives you three things. The AppHost handles orchestration and passes connection strings to each project. Client integrations like AddRabbitMQClient add health checks, retries and telemetry with one call. The ServiceDefaults project turns on OpenTelemetry, health endpoints and service discovery the same way in every service.",
      "The dashboard shows logs, traces and metrics across all services while you develop, which makes debugging async flows much easier. For deployment, the Aspire CLI and azd publish the same model to Azure Container Apps, Kubernetes or Docker Compose.",
    ],
    code: `// AppHost/Program.cs
var builder = DistributedApplication.CreateBuilder(args);

var ordersDb = builder.AddPostgres("pg").AddDatabase("ordersdb");
var messaging = builder.AddRabbitMQ("messaging");

builder.AddProject<Projects.Orders_Api>("orders")
    .WithReference(ordersDb)
    .WithReference(messaging)
    .WaitFor(messaging);

builder.AddProject<Projects.Shipping_Worker>("shipping")
    .WithReference(messaging)
    .WaitFor(messaging);

builder.Build().Run();

// Orders.Api/Program.cs
builder.AddServiceDefaults();
builder.AddNpgsqlDbContext<OrdersDb>("ordersdb");
builder.AddRabbitMQClient("messaging");`,
    followUps: [
      { q: "Do you need Aspire in production?", a: "No. The AppHost mainly runs things locally and produces the model you deploy from. In production your services run like any other app with their own configuration. ServiceDefaults keeps working because it is plain code inside each project." },
      { q: "How does Aspire pass connection strings to each project?", a: "WithReference adds environment variables to the project, like a connection string named after the resource. The client integration reads that name from configuration. In production you supply the same name with a real Azure value, and the code does not change." },
    ],
  },
  {
    id: "choosing-a-message-broker",
    level: "Intermediate",
    q: "How do you choose between Azure Service Bus, RabbitMQ, Kafka and AWS SQS with SNS?",
    a: [
      "Azure Service Bus is a managed enterprise broker. It gives you queues, topics, sessions for ordering, duplicate detection, scheduled messages, dead lettering and transactions. Pick it for business workflows on Azure where you want features without running servers.",
      "RabbitMQ is an open source broker you host yourself or buy as a service. Its exchanges give you flexible routing by key or header, and it delivers low latency. Pick it when you need to run on premises, across clouds or locally in Docker, and when routing rules matter.",
      "Kafka is a distributed log, not a queue. Messages stay after you read them, so many consumers can replay history, and it handles millions of events per second. Pick it for event streaming, analytics pipelines and event sourcing. It is the wrong tool for simple task queues with per message retries.",
      "SQS and SNS are the simplest managed choice on AWS. SNS fans out to many SQS queues, SQS gives you cheap queues with visibility timeouts and dead letter queues, and FIFO queues add ordering and deduplication. If you are on AWS and need plain queues, start there.",
    ],
    followUps: [
      { q: "Can you use Kafka as a simple job queue?", a: "You can, but it is awkward. Kafka has no per message ack and no built in dead letter queue, and a slow message holds up its whole partition. For task queues with retries, Service Bus, RabbitMQ or SQS fit better." },
      { q: "Where does Azure Event Hubs fit?", a: "Event Hubs is Azure's managed event streaming service, much closer to Kafka than to Service Bus. It even speaks the Kafka protocol, so Kafka clients can connect to it. Use it for telemetry and high volume streams, and Service Bus for business messages." },
    ],
  },
  {
    id: "idempotent-consumers",
    level: "Intermediate",
    q: "How do you build an idempotent message consumer?",
    a: [
      "At least once delivery means your handler will see duplicates. An idempotent consumer makes the second run a no op, so a redelivered PaymentCaptured never marks an invoice paid twice or sends two emails.",
      "The common approach is a processed messages table. Give every message a stable MessageId set by the sender, not by the broker. In the same database transaction as your business change, insert that ID into a table with a unique key. A duplicate fails on the key, you roll back and skip it.",
      "Sometimes the operation is idempotent by nature. Setting status to Paid is safe to repeat, while adding 10 to a balance is not. Prefer natural idempotency when you can, and use upserts or version checks. Broker side deduplication, like Service Bus duplicate detection or SQS FIFO deduplication, only catches duplicate sends inside a time window, so it does not replace this.",
    ],
    code: `public async Task HandleAsync(ServiceBusReceivedMessage msg, CancellationToken ct)
{
    var evt = msg.Body.ToObjectFromJson<PaymentCaptured>()!;

    await using var tx = await db.Database.BeginTransactionAsync(ct);

    // Primary key on (MessageId, Consumer)
    db.ProcessedMessages.Add(new ProcessedMessage
    {
        MessageId = msg.MessageId,
        Consumer = "billing",
        ProcessedAt = DateTime.UtcNow
    });

    var invoice = await db.Invoices.SingleAsync(i => i.OrderId == evt.OrderId, ct);
    invoice.MarkPaid(evt.Amount);

    try
    {
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
    }
    catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2627 or 2601 })
    {
        // Duplicate delivery, already handled. Let the caller complete the message.
    }
}`,
    followUps: [
      { q: "Why must the sender set the MessageId and not the broker?", a: "If the sender retries a send, the broker gives the retry a new ID, so you cannot tell it is a duplicate. An ID set by the sender, like the outbox row ID, stays the same on every retry." },
      { q: "How long do you keep processed message rows?", a: "Longer than any realistic redelivery window, often a few days to a few weeks. Delete older rows with a scheduled job so the table stays small and its unique index stays fast." },
    ],
  },
  {
    id: "inbox-pattern",
    level: "Intermediate",
    q: "What is the inbox pattern, and how does it differ from the outbox pattern?",
    a: [
      "The outbox protects the sending side. It makes sure you publish a message if and only if your database change commits. The inbox protects the receiving side. It makes sure you process each incoming message once, even when the broker delivers it twice.",
      "With an inbox, the consumer first writes the incoming message to an InboxMessages table keyed by MessageId, then acknowledges the broker. A duplicate hits the unique key and gets dropped. A separate worker then processes rows from the inbox and marks them done in the same transaction as the business change.",
      "This lets you ack fast and keeps the broker lock short, which helps with slow handlers. It also gives you a local record of every message you received. MassTransit combines both sides in its transactional outbox, where the inbox state table tracks consumed message IDs and the outbox holds what the consumer publishes.",
    ],
    example: "The inbox is like a mailroom that logs every parcel's tracking number before it passes the parcel on. If the courier brings the same parcel twice, the clerk sees the number in the log and turns it away.",
    followUps: [
      { q: "Do you need both an inbox and an outbox?", a: "Often yes. A service that consumes one message and publishes another needs the inbox to avoid double processing and the outbox to publish reliably. MassTransit and NServiceBus combine both for you." },
      { q: "What does the inbox pattern cost you?", a: "An extra table write per message, a worker to process the rows and a cleanup job for old rows. It also adds some delay between receiving and processing. For fast handlers, a simple processed messages check inside the handler is often enough." },
    ],
  },
  {
    id: "message-retries-with-backoff",
    level: "Intermediate",
    q: "How do you retry failed messages, and why do you need backoff?",
    a: [
      "Most failures are transient. A database deadlock, a timeout or a 503 from a downstream API usually clears up in seconds. Retrying right away in a tight loop just hammers the struggling system, so you wait longer between each try and add some random jitter.",
      "Use two layers. Immediate retries run inside the consumer a few times with short exponential delays. If those fail, delayed redelivery puts the message back on the broker to try again minutes or hours later, freeing the consumer for other work. After that, the message goes to the dead letter queue.",
      "Never retry errors that cannot succeed. A validation failure or a missing customer will fail on every attempt, so dead letter those at once. Also respect the broker lock. If your retries run longer than the Service Bus lock or the SQS visibility timeout, the broker hands the same message to another consumer while you are still working on it.",
    ],
    code: `builder.Services.AddMassTransit(x =>
{
    x.AddConsumer<OrderPlacedConsumer>();

    x.UsingRabbitMq((context, cfg) =>
    {
        cfg.Host("localhost", "/", h =>
        {
            h.Username("guest");
            h.Password("guest");
        });

        // Delayed redelivery on RabbitMQ needs the delayed message exchange plugin
        cfg.UseDelayedMessageScheduler();

        cfg.ReceiveEndpoint("order-placed", e =>
        {
            e.UseDelayedRedelivery(r => r.Intervals(
                TimeSpan.FromMinutes(5),
                TimeSpan.FromMinutes(30),
                TimeSpan.FromHours(2)));

            e.UseMessageRetry(r =>
            {
                r.Exponential(5, TimeSpan.FromSeconds(1), TimeSpan.FromSeconds(30), TimeSpan.FromSeconds(2));
                r.Ignore<ValidationException>();
            });

            e.ConfigureConsumer<OrderPlacedConsumer>(context);
        });
    });
});`,
    example: "Say the payment provider is down for two minutes. Quick retries after 1, 2 and 4 seconds fail, then delayed redelivery tries again 5 minutes later and succeeds, and the consumer serves other messages in between.",
    followUps: [
      { q: "How does Service Bus retry without any framework?", a: "If you abandon a message or its lock expires, the broker delivers it again right away and raises its delivery count. After MaxDeliveryCount attempts it moves to the dead letter queue. For a delay, schedule a copy of the message for later and complete the original." },
      { q: "What is exponential backoff with jitter?", a: "Each wait doubles, like 1, 2, 4 and 8 seconds, so a struggling system gets more room each time. Jitter adds a small random amount to each wait so many consumers do not retry in the same instant." },
    ],
  },
  {
    id: "competing-consumers-and-scaling",
    level: "Intermediate",
    q: "What is the competing consumers pattern, and how do you scale message processing?",
    a: [
      "Competing consumers means several instances read from the same queue and the broker gives each message to only one of them. Add instances and throughput goes up, with no code change and no coordination between them.",
      "You tune it with two knobs. Concurrency sets how many messages one instance handles at once, like MaxConcurrentCalls in Service Bus. Prefetch sets how many messages the client pulls ahead into memory. A high prefetch with slow handlers lets locks expire on messages that sit in the buffer, so keep prefetch modest when processing is slow.",
      "Scale on queue depth, not CPU. KEDA in Kubernetes and Azure Container Apps watch the queue length and add or remove pods for you, down to zero when the queue is empty. Remember the trade off. Competing consumers break ordering, because message 2 can finish before message 1 on another instance.",
    ],
    example: "Think of a bakery with one ticket machine and several cashiers. Each ticket goes to whichever cashier is free, and adding a cashier shortens the line.",
    followUps: [
      { q: "How do you keep ordering while you scale out?", a: "Partition by key, so all messages for one entity go to the same consumer. Service Bus sessions and Kafka partition keys both do this. You still get parallel work across different entities." },
      { q: "What happens when KEDA scales to zero?", a: "No pods run, so you pay nothing. When a message arrives, KEDA sees the queue length and starts a pod, which adds a cold start delay. Keep at least one instance if that delay hurts." },
    ],
  },
  {
    id: "rabbitmq-exchanges-routing-acks",
    level: "Intermediate",
    q: "How does RabbitMQ route messages? Explain exchanges, routing keys, ack and nack.",
    a: [
      "Producers never publish straight to a queue in RabbitMQ. They publish to an exchange with a routing key, and bindings decide which queues get a copy. A direct exchange matches the key exactly. A topic exchange matches patterns where a star stands for one word and a hash for zero or more words. A fanout exchange copies to every bound queue and ignores the key.",
      "Consumers turn off auto ack and confirm each message. BasicAck tells the broker the work is done and it deletes the message. BasicNack with requeue set to true puts it back, and with requeue set to false sends it to the dead letter exchange if the queue has one. Never requeue a poison message, or it loops forever.",
      "Set a prefetch count with BasicQos so one consumer cannot grab thousands of unacked messages. Use durable quorum queues and persistent messages for anything that must survive a broker restart. Version 7 of RabbitMQ.Client is fully async, so every call in the example below is awaited.",
    ],
    code: `var factory = new ConnectionFactory { HostName = "localhost" };
await using var connection = await factory.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();

await channel.ExchangeDeclareAsync("orders", ExchangeType.Topic, durable: true);
await channel.QueueDeclareAsync("billing", durable: true, exclusive: false, autoDelete: false,
    arguments: new Dictionary<string, object?>
    {
        ["x-queue-type"] = "quorum",
        ["x-dead-letter-exchange"] = "orders.dlx"
    });
await channel.QueueBindAsync("billing", "orders", routingKey: "order.*.placed");
await channel.BasicQosAsync(prefetchSize: 0, prefetchCount: 20, global: false);

var consumer = new AsyncEventingBasicConsumer(channel);
consumer.ReceivedAsync += async (_, ea) =>
{
    try
    {
        var evt = JsonSerializer.Deserialize<OrderPlaced>(ea.Body.Span)!;
        await billing.ChargeAsync(evt);
        await channel.BasicAckAsync(ea.DeliveryTag, multiple: false);
    }
    catch (Exception)
    {
        await channel.BasicNackAsync(ea.DeliveryTag, multiple: false, requeue: false);
    }
};

await channel.BasicConsumeAsync("billing", autoAck: false, consumer);`,
    followUps: [
      { q: "What are publisher confirms?", a: "With publisher confirms the broker acknowledges each published message once it has stored it safely. Without them, a message can vanish if the broker crashes right after you send it. In RabbitMQ.Client 7 you turn them on in the options when you create the channel." },
      { q: "Why use quorum queues instead of classic mirrored queues?", a: "Quorum queues replicate data with the Raft consensus protocol, so they stay safe and consistent when a node fails. Classic mirrored queues were deprecated and then removed in RabbitMQ 4. Quorum queues also have a delivery limit that stops poison messages from looping forever." },
    ],
  },
  {
    id: "service-bus-peek-lock-sessions-scheduled",
    level: "Intermediate",
    q: "Explain peek lock, sessions and scheduled messages in Azure Service Bus.",
    a: [
      "Peek lock is the default receive mode. The broker locks the message for you, 30 seconds by default and 5 minutes at most, and hides it from others. You then complete it, abandon it to retry, dead letter it or defer it. If the lock expires first, the message returns to the queue and its delivery count goes up. Receive and delete mode removes the message on read, which gives you at most once.",
      "Sessions group messages by SessionId and give you ordered, one at a time processing per session. Set SessionId to the order ID, and all messages for that order go to one receiver in sequence, while different orders still run in parallel. The queue or subscription must have sessions enabled when you create it.",
      "Scheduled messages sit in the queue invisible until a given time. Use them for reminders, timeouts and delayed retries. ScheduleMessageAsync returns a sequence number you can pass to CancelScheduledMessageAsync if the timeout is no longer needed.",
    ],
    code: `var msg = new ServiceBusMessage(BinaryData.FromObjectAsJson(evt))
{
    MessageId = evt.EventId.ToString(), // used by duplicate detection
    SessionId = evt.OrderId.ToString()  // keeps one order in sequence
};
await sender.SendMessageAsync(msg);

// Payment timeout in 30 minutes, cancel it if payment arrives first
long seq = await sender.ScheduleMessageAsync(
    new ServiceBusMessage(BinaryData.FromObjectAsJson(new PaymentTimeout(evt.OrderId))),
    DateTimeOffset.UtcNow.AddMinutes(30));
// later: await sender.CancelScheduledMessageAsync(seq);

await using var processor = client.CreateSessionProcessor("orders", new ServiceBusSessionProcessorOptions
{
    MaxConcurrentSessions = 8,
    AutoCompleteMessages = false
});

processor.ProcessMessageAsync += async args =>
{
    await HandleAsync(args.Message, args.CancellationToken);
    await args.CompleteMessageAsync(args.Message);
};
processor.ProcessErrorAsync += args =>
{
    logger.LogError(args.Exception, "Error in {Entity}", args.EntityPath);
    return Task.CompletedTask;
};

await processor.StartProcessingAsync();`,
    followUps: [
      { q: "What if your handler runs longer than the lock duration?", a: "Renew the lock. ServiceBusProcessor renews locks for you up to MaxAutoLockRenewalDuration, which defaults to 5 minutes. For longer work, raise that value, or hand the work off and complete the message early." },
      { q: "What does deferring a message do?", a: "It sets the message aside so normal receives skip it. You keep its sequence number and fetch it later with ReceiveDeferredMessagesAsync. It helps when a message arrives before another one it depends on." },
    ],
  },
  {
    id: "backgroundservice-message-consumer",
    level: "Intermediate",
    q: "How do you write a message consumer as a BackgroundService in .NET?",
    a: [
      "Inherit from BackgroundService, start the broker processor in ExecuteAsync and keep the method alive until the host asks you to stop. Register it with AddHostedService, either in your API or in a dedicated worker project created from the Worker Service template.",
      "Create a DI scope for every message. The worker is a singleton, but your handler likely needs a DbContext, which is scoped. One shared DbContext across concurrent messages corrupts its change tracker.",
      "Settle messages yourself. Turn off auto complete, complete only after the handler succeeds and let exceptions bubble up so the processor abandons the message and the broker retries it. On shutdown, stop the processor so in flight messages finish cleanly instead of losing their locks.",
    ],
    code: `public sealed class OrderPlacedWorker(
    ServiceBusClient client,
    IServiceScopeFactory scopes,
    ILogger<OrderPlacedWorker> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await using var processor = client.CreateProcessor("order-placed", new ServiceBusProcessorOptions
        {
            AutoCompleteMessages = false,
            MaxConcurrentCalls = 10,
            PrefetchCount = 10
        });

        processor.ProcessMessageAsync += async args =>
        {
            using var scope = scopes.CreateScope();
            var handler = scope.ServiceProvider.GetRequiredService<OrderPlacedHandler>();

            var evt = args.Message.Body.ToObjectFromJson<OrderPlaced>()!;
            await handler.HandleAsync(evt, args.CancellationToken);
            await args.CompleteMessageAsync(args.Message, args.CancellationToken);
        };

        processor.ProcessErrorAsync += args =>
        {
            log.LogError(args.Exception, "Service Bus error from {Source}", args.ErrorSource);
            return Task.CompletedTask;
        };

        await processor.StartProcessingAsync(stoppingToken);
        try
        {
            await Task.Delay(Timeout.Infinite, stoppingToken);
        }
        catch (OperationCanceledException) { }

        await processor.StopProcessingAsync();
    }
}

// Program.cs
builder.Services.AddSingleton(new ServiceBusClient(builder.Configuration["ServiceBus:Connection"]));
builder.Services.AddScoped<OrderPlacedHandler>();
builder.Services.AddHostedService<OrderPlacedWorker>();`,
    followUps: [
      { q: "How do you test a BackgroundService consumer?", a: "Move the logic into a handler class and unit test that directly. For the full flow, run an integration test against a real broker in Testcontainers or the Service Bus emulator, and check the side effects. Keep the worker itself thin." },
      { q: "What happens to in flight messages when the app shuts down?", a: "The host cancels the stopping token and gives hosted services a shutdown timeout, 30 seconds by default. StopProcessingAsync lets running handlers finish inside that window. Anything left unfinished keeps its lock until it expires, and then the broker delivers it again." },
    ],
  },
  {
    id: "masstransit-and-nservicebus",
    level: "Intermediate",
    q: "Why use MassTransit or NServiceBus instead of the raw broker SDK?",
    a: [
      "The raw SDK gives you send and receive. Everything else you build yourself, like serialization, topology setup, retries, dead lettering, the outbox, sagas, scoped DI per message and trace propagation. A framework gives you all of that, tested, and lets you swap the transport later.",
      "With MassTransit you write a class that implements IConsumer of your message type and register it. MassTransit creates the queues, exchanges and subscriptions from your message types, so you rarely touch the broker by hand. It supports RabbitMQ, Azure Service Bus, Amazon SQS, Kafka riders and an in memory transport for tests.",
      "Check licensing before you pick. NServiceBus is commercial and comes with strong tooling and support. MassTransit v8 is open source, while v9 needs a paid license. Some teams pick Wolverine or stay on the raw SDK for small needs, and that is fine when you only have a couple of consumers.",
    ],
    code: `public record OrderPlaced(Guid OrderId, decimal Total);

public class OrderPlacedConsumer(ILogger<OrderPlacedConsumer> log) : IConsumer<OrderPlaced>
{
    public async Task Consume(ConsumeContext<OrderPlaced> context)
    {
        log.LogInformation("Reserving stock for {OrderId}", context.Message.OrderId);
        await context.Publish(new StockReserved(context.Message.OrderId));
    }
}

builder.Services.AddMassTransit(x =>
{
    x.SetKebabCaseEndpointNameFormatter();
    x.AddConsumer<OrderPlacedConsumer>();

    x.UsingAzureServiceBus((context, cfg) =>
    {
        cfg.Host(builder.Configuration.GetConnectionString("servicebus"));
        cfg.ConfigureEndpoints(context); // creates a queue per consumer
    });
});

// Publishing from an endpoint
app.MapPost("/orders", async (CreateOrder cmd, IPublishEndpoint bus) =>
{
    var orderId = Guid.NewGuid();
    await bus.Publish(new OrderPlaced(orderId, cmd.Total));
    return Results.Accepted($"/orders/{orderId}");
});`,
    followUps: [
      { q: "How do you test MassTransit consumers?", a: "Register the test harness with AddMassTransitTestHarness. It runs an in memory bus, so you publish a message and then check that your consumer consumed it and what it published. You need no broker." },
      { q: "What is the difference between Send and Publish in MassTransit?", a: "Send delivers a command to one specific endpoint address. Publish delivers an event to every consumer that subscribed to that message type. Use Send for commands and Publish for events." },
    ],
  },
  {
    id: "strangler-fig-migration",
    level: "Advanced",
    q: "How do you migrate a monolith to microservices with the strangler fig pattern?",
    a: [
      "You never rewrite the whole thing at once. You put a facade, usually a reverse proxy like YARP or an API gateway, in front of the monolith. Every request still goes to the old app at first. Then you build one capability as a new service and flip its routes in the proxy. Over time the new services grow around the old app until nothing is left of it.",
      "Start with a capability that has clear edges and real value, not the most tangled one. Move its data too. During the move, the monolith and the new service often sync through events or change data capture, and an anti corruption layer, a small translation layer, converts the old model so it does not leak into the new service.",
      "Keep each step reversible. Route by path, header or feature flag so you can send a small share of traffic first and switch back fast if something breaks. Delete the old code once the new service owns the traffic, or you end up running two systems forever.",
    ],
    code: `// appsettings.json for a YARP facade
{
  "ReverseProxy": {
    "Routes": {
      "orders": {
        "ClusterId": "orders-service",
        "Match": { "Path": "/api/orders/{**rest}" }
      },
      "everything-else": {
        "ClusterId": "legacy",
        "Order": 1000,
        "Match": { "Path": "{**catch-all}" }
      }
    },
    "Clusters": {
      "orders-service": { "Destinations": { "d1": { "Address": "https://orders.internal/" } } },
      "legacy": { "Destinations": { "d1": { "Address": "https://legacy.internal/" } } }
    }
  }
}

// Program.cs
builder.Services.AddReverseProxy()
    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));
app.MapReverseProxy();`,
    example: "The name comes from a fig vine that grows around a tree until it replaces it. You do the same thing when the proxy sends the orders path to the new service while every other path still reaches the legacy app.",
    followUps: [
      { q: "How do you handle data both systems need during the move?", a: "Pick one owner for each piece of data at any moment. Sync the other side with events or change data capture, and keep that copy read only. Two systems writing the same data is where migrations go wrong." },
      { q: "How do you know a migrated part is safe to switch over fully?", a: "Send a small share of traffic to the new service first, or mirror traffic to it, and compare results and error rates with the old path. Watch metrics and traces at each step. When the numbers match, route all traffic and delete the old code." },
    ],
  },
  {
    id: "outbox-relay-implementation",
    level: "Advanced",
    q: "How does the outbox relay publish messages, and what problems do you have to handle?",
    a: [
      "Writing the outbox row in the business transaction is the easy half. The relay is a background worker that reads unsent rows, publishes them to the broker and marks them sent. That relay decides how reliable and fast the whole pattern is.",
      "It gives you at least once publishing, never exactly once. If the relay publishes and crashes before it marks the row, it publishes again on restart. So stamp each message with the outbox row ID as its MessageId, turn on broker duplicate detection where you have it, and keep consumers idempotent.",
      "Watch three more things. Run several relay instances safely by locking rows with UPDLOCK and READPAST in SQL Server or FOR UPDATE SKIP LOCKED in Postgres. Keep order per aggregate by sending rows in ID order and not skipping a failed one. Clean up old sent rows on a schedule. If polling adds too much delay or load, read the transaction log with change data capture and Debezium instead.",
    ],
    code: `public sealed class OutboxRelay(
    IServiceScopeFactory scopes,
    ServiceBusSender sender,
    ILogger<OutboxRelay> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(2));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                using var scope = scopes.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<OrdersDb>();
                await using var tx = await db.Database.BeginTransactionAsync(stoppingToken);

                // Other relay instances skip the rows this one has locked
                var batch = await db.Outbox
                    .FromSql($"SELECT TOP (50) * FROM Outbox WITH (UPDLOCK, ROWLOCK, READPAST) WHERE SentAt IS NULL ORDER BY Id")
                    .ToListAsync(stoppingToken);

                foreach (var row in batch)
                {
                    await sender.SendMessageAsync(new ServiceBusMessage(row.Payload)
                    {
                        MessageId = row.Id.ToString(),
                        Subject = row.Type,
                        ContentType = "application/json"
                    }, stoppingToken);

                    row.SentAt = DateTime.UtcNow;
                }

                await db.SaveChangesAsync(stoppingToken);
                await tx.CommitAsync(stoppingToken);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                log.LogError(ex, "Outbox relay failed, will retry on next tick");
            }
        }
    }
}`,
    followUps: [
      { q: "What happens if the broker is down?", a: "The send fails, the relay logs it and tries again on the next tick. Rows stay in the outbox, so nothing gets lost and business transactions keep committing. Alert when the outbox grows or its oldest unsent row gets old." },
      { q: "Why does the relay send messages while its database transaction is still open?", a: "The transaction holds the row locks until the rows are marked sent, so another relay instance cannot grab the same rows. The cost is that a crash after sending but before the commit causes a resend, which duplicate detection and idempotent consumers absorb." },
    ],
  },
  {
    id: "saga-choreography-vs-orchestration",
    level: "Advanced",
    q: "Compare choreography and orchestration sagas. How do compensating actions work?",
    a: [
      "In choreography there is no central brain. Each service listens for events and publishes its own. Orders publishes OrderSubmitted, Inventory reserves stock and publishes StockReserved, Payments charges and publishes PaymentCaptured. It is simple for two or three steps, but the flow lives in many places and nobody can tell you where a given order is stuck.",
      "In orchestration one component owns the flow. It holds the saga state in a database, sends commands to each service and reacts to their replies. You see the whole process in one class, you can add timeouts, and you query its state directly. The cost is one more component, and you must keep it from turning into a god service full of business logic.",
      "A compensating action undoes a step that already committed, because you cannot roll back a distributed transaction. ReleaseStock undoes ReserveStock, RefundPayment undoes ChargePayment. Compensations must be idempotent and must always succeed in the end, so they retry and alert a human when they keep failing. Some steps cannot be undone, like sending an email, so you put those last.",
    ],
    code: `public class OrderState : SagaStateMachineInstance
{
    public Guid CorrelationId { get; set; }
    public string CurrentState { get; set; } = null!;
}

public class OrderSaga : MassTransitStateMachine<OrderState>
{
    public State AwaitingPayment { get; private set; } = null!;
    public State Completed { get; private set; } = null!;
    public State Cancelled { get; private set; } = null!;

    public Event<StockReserved> StockReserved { get; private set; } = null!;
    public Event<PaymentCaptured> PaymentCaptured { get; private set; } = null!;
    public Event<PaymentFailed> PaymentFailed { get; private set; } = null!;

    public OrderSaga()
    {
        InstanceState(x => x.CurrentState);

        Event(() => StockReserved, e => e.CorrelateById(m => m.Message.OrderId));
        Event(() => PaymentCaptured, e => e.CorrelateById(m => m.Message.OrderId));
        Event(() => PaymentFailed, e => e.CorrelateById(m => m.Message.OrderId));

        Initially(
            When(StockReserved)
                .Send(new Uri("queue:charge-payment"),
                    ctx => new ChargePayment(ctx.Message.OrderId, ctx.Message.Total))
                .TransitionTo(AwaitingPayment));

        During(AwaitingPayment,
            When(PaymentCaptured)
                .TransitionTo(Completed),
            When(PaymentFailed)
                // Compensation, undo the stock reservation
                .Send(new Uri("queue:release-stock"),
                    ctx => new ReleaseStock(ctx.Message.OrderId))
                .TransitionTo(Cancelled));
    }
}`,
    example: "Choreography is like dancers who each react to the others' moves. Orchestration is like an orchestra where a conductor tells each section when to play.",
    followUps: [
      { q: "How do you handle a saga step that never replies?", a: "Add a timeout. When the saga enters a waiting state, schedule a timeout message, and if no reply arrives in time, run the compensation or alert someone. MassTransit state machines support this with scheduled events." },
      { q: "Where do you store saga state?", a: "In a database the orchestrator owns, through a saga repository. MassTransit supports EF Core, Redis, MongoDB and others. Use optimistic concurrency so two messages for the same saga do not overwrite each other's changes." },
    ],
  },
  {
    id: "message-ordering",
    level: "Advanced",
    q: "How do you guarantee message ordering, and when do you really need it?",
    a: [
      "Global ordering kills throughput, because only one consumer can process at a time. What you usually need is ordering per entity. Every message for order 42 must arrive in sequence, but order 42 and order 43 can run in parallel.",
      "Each broker solves this with a key. Kafka keeps order inside a partition, and the message key picks the partition, so use the order ID as the key. Service Bus sessions lock one SessionId to one receiver. SQS FIFO queues order by MessageGroupId. RabbitMQ keeps order in a single queue only with one consumer, so you shard by key across queues with the consistent hash exchange.",
      "Ordering breaks easily. Retries, delayed redelivery and dead lettering can move a message behind later ones. So design consumers to cope instead. Carry a version or sequence number on each event and ignore anything older than what you have stored. Make events carry full state rather than deltas where you can, and then a late message cannot corrupt your data.",
    ],
    example: "A customer changes their address twice in one minute. If the second change gets processed first, they end up with the old address. A version number on each event lets the consumer drop the older one.",
    followUps: [
      { q: "What do Service Bus sessions cost you?", a: "One receiver handles a session at a time, so a slow or stuck session holds up all its messages. You also need many distinct session IDs to spread the work. A single busy session caps throughput for that key." },
      { q: "How does SQS FIFO keep order?", a: "Messages with the same MessageGroupId get delivered in order, and the next batch for that group waits until the current one is deleted. Different groups run in parallel. FIFO queues also drop duplicate sends within a five minute window." },
    ],
  },
  {
    id: "kafka-partitions-consumer-groups-offsets",
    level: "Advanced",
    q: "Explain Kafka partitions, consumer groups, offsets and retention.",
    a: [
      "A Kafka topic is split into partitions, and each partition is an append only log. Producers pick a partition by hashing the message key, so all events with the same key land in the same partition in order. The partition count caps your parallelism, and you cannot easily lower it later.",
      "A consumer group is a set of consumers that share the work. Kafka assigns each partition to exactly one consumer in the group. With 12 partitions and 4 consumers, each reads 3. A thirteenth consumer would sit idle. Different groups read the same topic independently, which is how you get publish subscribe.",
      "An offset is a position in a partition. The consumer commits the offset of what it finished, and after a restart or rebalance it resumes from there. Commit after processing for at least once. Messages are not deleted when read. Kafka keeps them for the retention period, 7 days by default, or by size, or forever with log compaction keeping the latest value per key. That retention lets you replay history and add new consumers later.",
    ],
    code: `// Producer, the key decides the partition
var producerConfig = new ProducerConfig
{
    BootstrapServers = "localhost:9092",
    Acks = Acks.All,
    EnableIdempotence = true
};
using var producer = new ProducerBuilder<string, string>(producerConfig).Build();
await producer.ProduceAsync("orders", new Message<string, string>
{
    Key = order.Id.ToString(),
    Value = JsonSerializer.Serialize(order)
});

// Consumer, commit only after the work succeeds
var consumerConfig = new ConsumerConfig
{
    BootstrapServers = "localhost:9092",
    GroupId = "billing",
    AutoOffsetReset = AutoOffsetReset.Earliest,
    EnableAutoCommit = false
};
using var consumer = new ConsumerBuilder<string, string>(consumerConfig).Build();
consumer.Subscribe("orders");

try
{
    while (!stoppingToken.IsCancellationRequested)
    {
        var result = consumer.Consume(stoppingToken);
        await HandleAsync(result.Message.Key, result.Message.Value);
        consumer.Commit(result);
    }
}
catch (OperationCanceledException) { }
finally
{
    consumer.Close(); // leave the group cleanly so partitions rebalance fast
}`,
    example: "Think of a partition as a numbered logbook. Writers only add lines at the end, and each reader keeps a bookmark. Two teams can read the same logbook at their own pace with their own bookmarks.",
    followUps: [
      { q: "What triggers a rebalance, and why does it hurt?", a: "A consumer joining, leaving or missing its heartbeats makes Kafka reassign partitions. During a rebalance consumers pause, so lag builds up. Cooperative rebalancing and static group membership shorten the pause." },
      { q: "What do Acks set to all and idempotence do for the producer?", a: "Acks set to all waits until every in sync replica stores the message, so one broker crash does not lose it. Idempotence lets the broker drop duplicate retries from the producer, so a retry does not write the message twice. Together they give you safe, ordered writes per partition." },
      { q: "How do you handle a message that keeps failing in Kafka?", a: "Kafka has no built in dead letter queue. Catch the error, write the message to a separate retry or dead letter topic, commit the offset and move on. Otherwise one bad message blocks its whole partition." },
    ],
  },
  {
    id: "message-schema-versioning",
    level: "Advanced",
    q: "How do you version message contracts without breaking consumers?",
    a: [
      "A message contract is a public API. Producers and consumers deploy at different times, and old messages may sit in a queue or a Kafka topic for days. So every change must work with both old and new readers at once.",
      "Make only additive changes. Add optional fields with safe defaults, never rename or remove a field and never change a field's type or meaning. Consumers must ignore fields they do not know, which System.Text.Json does by default. To remove a field, stop reading it everywhere first, then stop sending it.",
      "For a breaking change, publish a new message type like OrderPlacedV2 next to the old one, move consumers over, then retire V1. Share contracts as a small NuGet package or as schemas, not as a shared domain library. With Kafka, use a schema registry with Avro or Protobuf and set a compatibility rule so the registry rejects a producer that would break readers.",
    ],
    example: "You add a Currency field to OrderPlaced with a default of USD. Old consumers ignore it, new consumers read it, and messages already waiting in the queue still parse.",
    followUps: [
      { q: "What do backward and forward compatibility mean for messages?", a: "Backward compatible means new consumers can read old messages. Forward compatible means old consumers can read new messages. When a queue holds a mix of versions, you need both." },
      { q: "What happens when a consumer meets an enum value it does not know?", a: "With System.Text.Json and enums stored as strings, an unknown name throws during deserialization. Map unknown values to a safe default like Unknown, or read the field as a string. Add new values only after every consumer can handle them." },
    ],
  },
  {
    id: "request-reply-over-messaging",
    level: "Advanced",
    q: "How do you do request reply over a message broker, and when is it a bad idea?",
    a: [
      "The requester sends a message with a CorrelationId and a ReplyTo address, usually a temporary or per instance queue. The responder processes it and sends the answer to ReplyTo with the same CorrelationId. The requester matches replies to waiting calls by that ID and applies a timeout.",
      "Service Bus does this with ReplyTo and ReplyToSessionId, so each requester gets its own session on a shared reply queue. RabbitMQ offers direct reply to. MassTransit wraps it all in IRequestClient, where GetResponse returns a typed answer and throws on timeout.",
      "Use it with care. If a user sits waiting on the reply, you rebuilt a slow HTTP call with more moving parts. It fits when the responder lives behind a queue for load leveling or has no HTTP endpoint. For long work, reply asynchronously instead. Return 202 Accepted with a status URL, then notify the client through SignalR or a webhook when the result is ready.",
    ],
    code: `builder.Services.AddMassTransit(x =>
{
    x.AddRequestClient<CheckStock>();
    // transport setup omitted
});

app.MapGet("/stock/{sku}", async (string sku, IRequestClient<CheckStock> client) =>
{
    var response = await client.GetResponse<StockStatus>(
        new CheckStock(sku), timeout: RequestTimeout.After(s: 5));

    return Results.Ok(response.Message);
});

public class CheckStockConsumer(InventoryDb db) : IConsumer<CheckStock>
{
    public async Task Consume(ConsumeContext<CheckStock> context)
    {
        var qty = await db.Stock
            .Where(s => s.Sku == context.Message.Sku)
            .Select(s => s.Quantity)
            .SingleOrDefaultAsync();

        await context.RespondAsync(new StockStatus(context.Message.Sku, qty));
    }
}`,
    followUps: [
      { q: "What happens if the reply arrives after the timeout?", a: "The requester has stopped waiting, so the reply goes unmatched and gets dropped. The responder still did the work, so make that work safe to repeat in case the caller retries. Pick timeouts that fit the real processing time." },
      { q: "Why not just call the service over HTTP?", a: "Often you should. HTTP is simpler and has better tooling for request and reply. Messaging only makes sense when the responder must stay behind a queue, for load leveling or because it has no HTTP endpoint." },
    ],
  },
  {
    id: "backpressure-in-messaging",
    level: "Advanced",
    q: "What is backpressure, and how do you handle it in a messaging system?",
    a: [
      "Backpressure is how a system pushes back when producers send faster than consumers can handle. Without it, memory fills up, queues grow without limit, latency climbs and a downstream database falls over.",
      "A queue already absorbs bursts, which is the whole point of load leveling. But a queue that only grows is a problem you have postponed. Watch queue depth and the age of the oldest message, scale consumers on those numbers, and cap concurrency so consumers never overload the database behind them. Prefetch limits and RabbitMQ consumer prefetch do the same at the protocol level.",
      "When you cannot scale, slow the producers. Return 429 or 503 from the API, set a max length on the queue with a reject or drop oldest policy, or use rate limits on the publisher. Inside one process, a bounded Channel gives you backpressure for free, because WriteAsync waits when the channel is full.",
    ],
    code: `var channel = Channel.CreateBounded<OrderPlaced>(new BoundedChannelOptions(500)
{
    FullMode = BoundedChannelFullMode.Wait, // producers wait instead of growing memory
    SingleReader = false,
    SingleWriter = false
});

// Producer side, pauses when 500 items are waiting
await channel.Writer.WriteAsync(evt, ct);

// Consumer side, at most 4 handlers hit the database at once
await Parallel.ForEachAsync(
    channel.Reader.ReadAllAsync(ct),
    new ParallelOptions { MaxDegreeOfParallelism = 4, CancellationToken = ct },
    async (item, token) => await handler.HandleAsync(item, token));`,
    example: "Think of a funnel. If you pour faster than it drains, it overflows. Backpressure is the funnel telling you to pour slower before that happens.",
    followUps: [
      { q: "What does BoundedChannelFullMode.DropOldest do?", a: "When the channel is full, it throws away the oldest item to make room instead of making the writer wait. It suits data where only the latest value matters, like sensor readings. Never use it for orders or payments." },
      { q: "How do you signal backpressure to API clients?", a: "Return 429 or 503 with a Retry After header so clients know when to try again. Clients should back off with jitter. Accepting every request and queueing it forever only moves the failure somewhere else." },
    ],
  },
];

export default questions;
