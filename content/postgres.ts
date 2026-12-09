import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "postgresql-vs-sql-server",
    level: "Basic",
    q: "How is PostgreSQL different from SQL Server?",
    a: [
      "PostgreSQL is a free, open source relational database, and SQL Server is a commercial database from Microsoft. Both speak SQL, but the dialects differ in many small ways.",
      "You write LIMIT instead of TOP, use || or concat to join strings, and get rich types like arrays, JSONB, and ranges out of the box. PostgreSQL also folds unquoted names to lowercase, and it handles concurrency with MVCC by default, while SQL Server leans on locks unless you turn on snapshot isolation.",
      "In an interview, mention cost and portability. PostgreSQL runs anywhere, has no license fees, and every major cloud offers it as a managed service. That's why many .NET teams pick it for new projects.",
    ],
    code: `-- SQL Server
SELECT TOP 10 * FROM orders ORDER BY created_at DESC;

-- PostgreSQL
SELECT * FROM orders ORDER BY created_at DESC LIMIT 10;`,
  },
  {
    id: "common-data-types",
    level: "Basic",
    q: "Which PostgreSQL data types do you use most often?",
    a: [
      "You use text, integer, bigint, numeric, boolean, uuid, timestamptz, and jsonb for most tables.",
      "Use text instead of varchar unless you need a hard length limit, because PostgreSQL stores them the same way. Use numeric for money so you never lose cents to rounding. Use timestamptz instead of timestamp, because it stores a real moment in time and converts to your session time zone.",
      "PostgreSQL 18 adds a built in uuidv7() function. Version 7 UUIDs sort by time, so they make much better primary keys than random version 4 UUIDs when you need global ids.",
    ],
  },
  {
    id: "serial-vs-identity",
    level: "Basic",
    q: "What is the difference between SERIAL and IDENTITY columns?",
    a: [
      "Both give you an auto increment number, but IDENTITY is the modern SQL standard way and SERIAL is an older PostgreSQL shortcut.",
      "SERIAL quietly creates a separate sequence and sets a default on the column. That sequence lives its own life, so permissions and ownership get messy. IDENTITY ties the sequence to the column and follows the same standard SQL Server uses.",
      "Use GENERATED ALWAYS AS IDENTITY for new tables. EF Core with Npgsql already maps int and long keys to identity columns by default.",
    ],
    code: `CREATE TABLE customers (
  id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL
);`,
  },
  {
    id: "json-vs-jsonb",
    level: "Basic",
    q: "What is the difference between JSON and JSONB?",
    a: [
      "JSON stores the raw text you send, and JSONB stores a parsed binary version that you can index and query fast.",
      "JSONB drops extra whitespace and duplicate keys, and it does not keep key order. In return, you get operators like @> for containment and GIN indexes that make lookups inside documents quick.",
      "Pick JSONB almost every time. Keep JSON only when you must store the exact original text, like an audit copy of a webhook payload.",
    ],
    code: `SELECT id, data->>'email' AS email
FROM users
WHERE data @> '{"plan": "pro"}';

CREATE INDEX ix_users_data ON users USING gin (data);`,
  },
  {
    id: "types-of-joins",
    level: "Basic",
    q: "What types of joins does PostgreSQL support?",
    a: [
      "PostgreSQL supports INNER, LEFT, RIGHT, FULL OUTER, and CROSS joins, plus LATERAL joins.",
      "An INNER join keeps only rows that match on both sides. A LEFT join keeps every row from the left table and fills NULL when nothing matches. FULL OUTER keeps everything from both sides.",
      "A common follow up is LATERAL. It lets the right side refer to columns from the left side, so you can grab the top 3 orders per customer in one query. SQL Server calls this CROSS APPLY.",
    ],
    code: `SELECT c.name, o.total
FROM customers c
CROSS JOIN LATERAL (
  SELECT total FROM orders
  WHERE orders.customer_id = c.id
  ORDER BY created_at DESC
  LIMIT 3
) o;`,
  },
  {
    id: "connect-from-dotnet",
    level: "Basic",
    q: "How do you connect to PostgreSQL from a .NET application?",
    a: [
      "You use Npgsql, the ADO.NET driver for PostgreSQL, and its EF Core provider if you use Entity Framework.",
      "Register a data source once with AddNpgsqlDataSource or call UseNpgsql in your DbContext setup. Npgsql pools connections for you, so open a connection, do your work, and dispose it quickly.",
      "Dapper works on top of Npgsql too. Whatever you pick, always pass values as parameters and never glue user input into the SQL string.",
    ],
    code: `builder.Services.AddDbContext<AppDb>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("Main")));

// Connection string
// Host=localhost;Database=shop;Username=app;Password=secret`,
  },
  {
    id: "upsert-on-conflict",
    level: "Basic",
    q: "How do you insert a row or update it if it already exists?",
    a: [
      "You use INSERT with ON CONFLICT, which PostgreSQL calls an upsert.",
      "You name the unique column or constraint, then choose DO NOTHING or DO UPDATE. Inside DO UPDATE, the special EXCLUDED row holds the values you tried to insert. The whole thing is atomic, so two requests racing each other don't create duplicates.",
      "PostgreSQL also supports MERGE, but ON CONFLICT is still the safer choice for simple upserts under heavy concurrency.",
    ],
    code: `INSERT INTO products (sku, price)
VALUES ('ABC1', 19.99)
ON CONFLICT (sku)
DO UPDATE SET price = EXCLUDED.price;`,
  },
  {
    id: "identifier-case-sensitivity",
    level: "Basic",
    q: "Why does PostgreSQL say a table does not exist when you can see it?",
    a: [
      "Your table name probably has capital letters and was created with double quotes, so PostgreSQL treats it as case sensitive.",
      "PostgreSQL turns every unquoted name into lowercase. If EF Core created a table called \"Orders\" with quotes, then SELECT id FROM Orders looks for orders and fails. You must write \"Orders\" with quotes every time.",
      "Most teams avoid the pain by using lowercase snake case names. The EFCore.NamingConventions package does this for you with UseSnakeCaseNamingConvention.",
    ],
  },
  {
    id: "what-is-an-index",
    level: "Basic",
    q: "What is an index and when should you add one?",
    a: [
      "An index is a separate sorted structure that lets the database find rows without reading the whole table, like the index at the back of a book.",
      "Add one on columns you filter, join, or sort by often, such as foreign keys and email lookups. PostgreSQL does not create indexes on foreign key columns for you, unlike what many people assume.",
      "Indexes are not free. Every insert and update must change them too, so skip indexes that no query uses.",
    ],
    code: `CREATE INDEX ix_orders_customer_id ON orders (customer_id);`,
  },
  {
    id: "what-is-a-cte",
    level: "Intermediate",
    q: "What is a CTE and when do you use one?",
    a: [
      "A CTE is a named subquery you write with WITH at the top of a query. It makes long queries readable.",
      "You break a big query into steps and give each step a name. A recursive CTE goes further and walks trees, like a category hierarchy or an org chart.",
      "Since PostgreSQL 12, the planner inlines simple CTEs like normal subqueries, so they no longer block optimization. Add MATERIALIZED if you want PostgreSQL to compute the CTE once and reuse the result.",
    ],
    code: `WITH RECURSIVE tree AS (
  SELECT id, name, parent_id FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.name, c.parent_id
  FROM categories c JOIN tree t ON c.parent_id = t.id
)
SELECT * FROM tree;`,
  },
  {
    id: "window-functions",
    level: "Intermediate",
    q: "What are window functions?",
    a: [
      "Window functions calculate a value across a group of related rows while still returning every row.",
      "GROUP BY squashes rows into one per group. A window function keeps them all and adds a column, like a rank or a running total. You define the group with OVER, PARTITION BY, and ORDER BY.",
      "Interviewers love the top N per group question. Use ROW_NUMBER partitioned by the group, then keep rows where the number is 1.",
    ],
    code: `SELECT *
FROM (
  SELECT o.*,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY total DESC) AS rn
  FROM orders o
) ranked
WHERE rn = 1;`,
  },
  {
    id: "index-types",
    level: "Intermediate",
    q: "What index types does PostgreSQL offer and when do you use each?",
    a: [
      "PostgreSQL gives you B tree, Hash, GIN, GiST, SP GiST, and BRIN indexes, and B tree is the default.",
      "Use B tree for equality, ranges, and sorting on normal columns. Use GIN for values that hold many items, like JSONB, arrays, and full text search. Use GiST for geometric data, ranges, and nearest neighbor searches. Use BRIN for huge tables where values follow the physical order, like an append only log sorted by time.",
      "A BRIN index on a billion row table can be a few megabytes, while a B tree on the same column takes gigabytes. Also know partial indexes, which index only rows matching a WHERE clause.",
    ],
    code: `CREATE INDEX ix_events_time ON events USING brin (created_at);
CREATE INDEX ix_docs_tags ON docs USING gin (tags);
CREATE INDEX ix_orders_open ON orders (created_at) WHERE status = 'open';`,
  },
  {
    id: "explain-analyze",
    level: "Intermediate",
    q: "How do you use EXPLAIN ANALYZE to find a slow query problem?",
    a: [
      "EXPLAIN shows the plan PostgreSQL wants to use, and EXPLAIN ANALYZE runs the query and shows what really happened.",
      "Read the plan from the innermost node outward. Look for sequential scans on big tables, and compare estimated rows with actual rows. A big gap means stale statistics, so run ANALYZE on the table.",
      "In PostgreSQL 18, EXPLAIN ANALYZE includes buffer counts by default, which tell you how much data came from memory versus disk. Be careful with ANALYZE on writes. It really runs the INSERT or DELETE, so wrap it in a transaction and roll back.",
    ],
    code: `BEGIN;
EXPLAIN ANALYZE
DELETE FROM orders WHERE created_at < now() - interval '1 year';
ROLLBACK;`,
  },
  {
    id: "transaction-isolation-levels",
    level: "Intermediate",
    q: "What transaction isolation levels does PostgreSQL support?",
    a: [
      "PostgreSQL supports Read Committed, Repeatable Read, and Serializable, and Read Committed is the default.",
      "Read Committed gives each statement a fresh snapshot of committed data. Repeatable Read gives the whole transaction one snapshot, so you see the same data every time you read. Serializable behaves as if transactions ran one after another.",
      "You can ask for Read Uncommitted, but PostgreSQL treats it as Read Committed and never shows dirty reads. Under Repeatable Read and Serializable, PostgreSQL throws serialization errors with code 40001 instead of blocking, so your .NET code must catch them and retry the whole transaction.",
    ],
    code: `await using var tx = await conn.BeginTransactionAsync(IsolationLevel.Serializable);
try
{
    // reads and writes
    await tx.CommitAsync();
}
catch (PostgresException ex) when (ex.SqlState == "40001")
{
    // retry the whole transaction
}`,
  },
  {
    id: "what-is-mvcc",
    level: "Intermediate",
    q: "What is MVCC and how does PostgreSQL use it?",
    a: [
      "MVCC means Multi Version Concurrency Control. PostgreSQL keeps several versions of a row so readers never block writers and writers never block readers.",
      "An UPDATE does not change the row in place. It writes a new row version and marks the old one as dead. Each transaction looks at a snapshot and only sees versions that were committed when its snapshot started.",
      "The cost is dead rows piling up in your tables. That's the reason VACUUM exists, and interviewers often ask about the two together.",
    ],
  },
  {
    id: "vacuum-and-autovacuum",
    level: "Intermediate",
    q: "What do VACUUM and autovacuum do?",
    a: [
      "VACUUM cleans up dead row versions so PostgreSQL can reuse that space, and autovacuum runs it for you in the background.",
      "Without VACUUM, tables and indexes grow with garbage, which people call bloat, and queries slow down. VACUUM also updates the visibility map, which makes index only scans possible, and it freezes old rows to protect against transaction ID wraparound.",
      "Never turn autovacuum off. On busy tables, tune it to run more often by lowering autovacuum_vacuum_scale_factor for that table. VACUUM FULL rewrites the whole table and locks it, so avoid it in production.",
    ],
    code: `ALTER TABLE orders SET (autovacuum_vacuum_scale_factor = 0.02);

SELECT relname, n_dead_tup, last_autovacuum
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC;`,
  },
  {
    id: "row-locking-skip-locked",
    level: "Intermediate",
    q: "How does row locking work in PostgreSQL?",
    a: [
      "PostgreSQL locks rows automatically when you update or delete them, and you lock rows on purpose with SELECT FOR UPDATE.",
      "A row lock blocks other writers on that row until your transaction ends, but plain readers still read the old version thanks to MVCC. Keep transactions short so locks don't pile up.",
      "A classic follow up is building a job queue. Add SKIP LOCKED so each worker grabs a different row instead of waiting on rows another worker already holds.",
    ],
    code: `SELECT id, payload
FROM jobs
WHERE status = 'pending'
ORDER BY id
LIMIT 1
FOR UPDATE SKIP LOCKED;`,
  },
  {
    id: "postgresql-extensions",
    level: "Intermediate",
    q: "What are PostgreSQL extensions and which ones are popular?",
    a: [
      "Extensions are add on packages that give PostgreSQL new types, functions, and index methods, and you turn them on with CREATE EXTENSION.",
      "pg_stat_statements tracks query performance. pgcrypto adds hashing and encryption functions. PostGIS adds maps and geography. pgvector stores AI embeddings and runs similarity searches. pg_trgm makes LIKE searches with a leading wildcard fast.",
      "On managed services like Azure Database for PostgreSQL or Amazon RDS, you can only install extensions the provider allows. Check that list before you design around one.",
    ],
    code: `CREATE EXTENSION IF NOT EXISTS vector;

SELECT id FROM docs
ORDER BY embedding <=> '[0.1, 0.2, 0.3]'
LIMIT 5;`,
  },
  {
    id: "table-partitioning",
    level: "Advanced",
    q: "How does table partitioning work in PostgreSQL?",
    a: [
      "Partitioning splits one big logical table into smaller physical tables by range, list, or hash on a key you choose.",
      "Queries that filter on the partition key only touch the matching partitions, which is called partition pruning. Deleting old data becomes instant too, because you just drop or detach a partition instead of running a huge DELETE.",
      "Know the catches. Any primary key or unique constraint must include the partition key, and queries that don't filter on that key scan every partition. Partition big time series tables, not every table.",
    ],
    code: `CREATE TABLE events (
  id bigint GENERATED ALWAYS AS IDENTITY,
  created_at timestamptz NOT NULL,
  payload jsonb,
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE events_2026_12 PARTITION OF events
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');`,
  },
  {
    id: "replication",
    level: "Advanced",
    q: "How does replication work in PostgreSQL?",
    a: [
      "PostgreSQL offers streaming replication, which copies the whole database byte for byte, and logical replication, which copies changes for chosen tables.",
      "Streaming replication ships the write ahead log to standby servers. Standbys serve read only queries and can take over if the primary fails. By default it's asynchronous, so a standby can lag a little. Synchronous mode waits for the standby to confirm and trades speed for zero data loss.",
      "Logical replication uses publications and subscriptions. You use it for upgrades with little downtime, for sending some tables to another system, or for feeding change data capture tools. In .NET, send reads to a replica only when slightly stale data is fine.",
    ],
  },
  {
    id: "connection-pooling-pgbouncer",
    level: "Advanced",
    q: "Why do you need connection pooling with PgBouncer?",
    a: [
      "Every PostgreSQL connection is a full operating system process, so thousands of connections eat memory and CPU. PgBouncer lets many clients share a small number of real connections.",
      "Npgsql already pools connections inside one app instance. That breaks down when you run many instances, like 50 pods with 100 connections each. PgBouncer sits in the middle and caps the real connections the server sees.",
      "Use transaction pooling mode for the best sharing. In that mode, session state like SET commands, session advisory locks, and LISTEN does not survive between transactions. Recent PgBouncer versions support prepared statements when you set max_prepared_statements.",
    ],
    code: `[pgbouncer]
pool_mode = transaction
max_client_conn = 5000
default_pool_size = 40
max_prepared_statements = 200`,
  },
  {
    id: "find-slow-queries-production",
    level: "Advanced",
    q: "How do you find and fix slow queries in a production PostgreSQL database?",
    a: [
      "Start with pg_stat_statements to find the queries that use the most total time, then study each one with EXPLAIN ANALYZE.",
      "Sort by total execution time, not just the slowest single call. A 5 millisecond query that runs a million times hurts more than one slow report. Use pg_stat_activity to spot queries that are running right now or waiting on locks.",
      "Typical fixes are a missing index, stale statistics, an N plus 1 query pattern from EF Core, or fetching far more columns than needed. Turn on log_min_duration_statement so slow queries land in the logs automatically.",
    ],
    code: `SELECT query, calls, total_exec_time, mean_exec_time
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;`,
  },
  {
    id: "safe-schema-migrations",
    level: "Advanced",
    q: "How do you change the schema of a large table without downtime?",
    a: [
      "You avoid operations that hold strong locks for a long time, and you split risky changes into small steps.",
      "Use CREATE INDEX CONCURRENTLY so writes keep flowing while the index builds. Adding a column with a constant default is instant in modern PostgreSQL. For a new NOT NULL rule or foreign key, add the constraint as NOT VALID first, then validate it in a separate step that does not block writes.",
      "Set lock_timeout before each migration. If the migration waits behind a long query, it fails fast instead of blocking every request behind it. EF Core migrations run inside a transaction, and CONCURRENTLY can't, so write those steps as raw SQL with the transaction suppressed.",
    ],
    code: `SET lock_timeout = '5s';

CREATE INDEX CONCURRENTLY ix_orders_email ON orders (email);

ALTER TABLE orders
  ADD CONSTRAINT fk_orders_customer
  FOREIGN KEY (customer_id) REFERENCES customers (id) NOT VALID;

ALTER TABLE orders VALIDATE CONSTRAINT fk_orders_customer;`,
  },
  {
    id: "transaction-id-wraparound",
    level: "Advanced",
    q: "What is transaction ID wraparound and why does it matter?",
    a: [
      "PostgreSQL uses 32 bit transaction IDs, so it runs out after about 2 billion transactions unless VACUUM freezes old rows.",
      "Freezing marks old rows as visible to everyone, which frees their transaction IDs for reuse. If freezing falls too far behind, PostgreSQL first warns you and finally stops accepting writes to protect your data. That's a full outage.",
      "Watch the age of datfrozenxid for each database and keep autovacuum healthy. Long running transactions and abandoned replication slots block freezing, so hunt those down first when the age keeps climbing.",
    ],
    code: `SELECT datname, age(datfrozenxid) AS xid_age
FROM pg_database
ORDER BY xid_age DESC;`,
  },
];

export default questions;
