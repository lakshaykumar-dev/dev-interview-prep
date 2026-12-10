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
  },
  {
    id: "database-per-service",
    level: "Basic",
    q: "Why does each microservice own its database, and how do you query across services?",
    a: [
      "If two services share tables, they are one service in disguise. A column rename in one breaks the other, and you can no longer deploy them apart. So each service owns its data, and nobody else reads or writes those tables directly.",
      "Owning the data does not mean one server per service. Separate schemas or databases on the same server work fine. The rule is about access, not hardware.",
      "To answer a query that spans services, you have three choices. Call the owning service API, compose the result in a gateway or BFF, or keep a local read copy that you update from events. The last one gives you fast reads but the copy is eventually consistent, so you design the UI to accept a short delay.",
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
  },
  {
    id: "distributed-tracing-across-messages",
    level: "Intermediate",
    q: "How do you follow one request through HTTP calls and messages? Explain correlation IDs and trace context.",
    a: [
      "A correlation ID is one value that travels with a business operation through every service. You log it everywhere, so a single search shows the whole story of one order.",
      "Modern .NET uses W3C trace context for this. Every incoming HTTP request gets an Activity with a trace ID, and HttpClient forwards it in the traceparent header. The Azure Service Bus SDK, MassTransit and NServiceBus copy the same value into message headers, so the trace continues when a consumer picks up the message minutes later.",
      "Add OpenTelemetry, register the sources for ASP.NET Core, HttpClient and your messaging library, and export to Jaeger, Application Insights or the Aspire dashboard. If you write a raw consumer, you must read traceparent from the message properties yourself and start an Activity with it as the parent. Skip that and every message starts a brand new trace.",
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
  },
  {
    id: "strangler-fig-migration",
    level: "Advanced",
    q: "How do you migrate a monolith to microservices with the strangler fig pattern?",
    a: [
      "You never rewrite the whole thing at once. You put a facade, usually a reverse proxy like YARP or an API gateway, in front of the monolith. Every request still goes to the old app at first. Then you build one capability as a new service and flip its routes in the proxy. Over time the new services grow around the old app until nothing is left of it.",
      "Start with a capability that has clear edges and real value, not the most tangled one. Move its data too. During the move, the monolith and the new service often sync through events or change data capture, and an anti corruption layer translates the old model so it does not leak into the new service.",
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
  },
];

export default questions;
