import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "primary-key-vs-unique-key",
    level: "Basic",
    q: "What is the difference between a primary key and a unique key?",
    a: [
      "Both stop duplicate values, but a table has only one primary key and it never allows NULL.",
      "A unique key works like a second ID check. You can have many of them on one table, and each one allows a single NULL in SQL Server.",
      "By default SQL Server builds the primary key as a clustered index and a unique key as a nonclustered index. Interviewers often follow up on that, so remember it.",
    ],
    code: `CREATE TABLE Users (
  Id    INT IDENTITY PRIMARY KEY,
  Email NVARCHAR(256) NOT NULL UNIQUE,
  Name  NVARCHAR(100) NOT NULL
);`,
    example: "Think of an Employees table. The employee number is the primary key, while email and badge number are unique keys. All three must be unique, but only the employee number is the main ID that other tables point to.",
    followUps: [
      {
        q: "Can a foreign key point at a unique key instead of the primary key?",
        a: "Yes. A foreign key can reference any primary key or unique constraint on the parent table. You see this when other tables reference a natural key like a product code. Most designs still point at the primary key, because it is narrow and never changes.",
      },
      {
        q: "What if you need a unique column that allows many NULL values?",
        a: "A plain unique constraint in SQL Server allows only one NULL. Create a filtered unique index with WHERE Email IS NOT NULL instead. Uniqueness then applies only to rows that actually have a value.",
      },
    ],
  },
  {
    id: "what-is-a-foreign-key",
    level: "Basic",
    q: "What is a foreign key and why do you need it?",
    a: [
      "A foreign key is a column that points to the primary key of another table, so the database knows two rows belong together.",
      "Think of an Orders table with a CustomerId column. The foreign key makes sure every order points to a real customer. SQL Server rejects an insert with a customer that does not exist.",
      "You can add ON DELETE CASCADE so child rows go away with the parent. Use it with care. Also index your foreign key columns yourself, because SQL Server does not do it for you and joins on them get slow.",
    ],
    code: `CREATE TABLE Orders (
  Id         INT IDENTITY PRIMARY KEY,
  CustomerId INT NOT NULL
    REFERENCES Customers(Id),
  Total      DECIMAL(10,2) NOT NULL
);`,
    followUps: [
      {
        q: "What options do you have besides ON DELETE CASCADE?",
        a: "SQL Server supports NO ACTION, which is the default and blocks the delete, plus CASCADE, SET NULL, and SET DEFAULT. Many teams prefer soft deletes with an IsDeleted flag, so history stays intact. EF Core also sets cascade rules in your migrations, so check what it generates.",
      },
      {
        q: "Do foreign keys slow down writes?",
        a: "A little. On every insert or key update, SQL Server checks the parent table, which is usually one fast seek on its primary key. Deleting a parent costs more, because SQL Server must search the child table. That is where the index on the foreign key column pays off.",
      },
    ],
  },
  {
    id: "types-of-joins",
    level: "Basic",
    q: "Explain the different types of joins.",
    a: [
      "Joins combine rows from two tables based on a matching column.",
      "INNER JOIN returns only rows that match on both sides. LEFT JOIN returns every row from the left table plus matches from the right, with NULL where nothing matches. RIGHT JOIN does the opposite. FULL JOIN keeps everything from both sides. CROSS JOIN pairs every row with every other row.",
      "A classic follow up is finding customers with no orders. Use a LEFT JOIN and filter where the order side is NULL, or use NOT EXISTS.",
    ],
    code: `SELECT c.Name
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
WHERE o.Id IS NULL;`,
    followUps: [
      {
        q: "What is a self join?",
        a: "A self join joins a table to itself with two aliases. The classic case is an Employees table where ManagerId points to another row in the same table. You join the employee alias to the manager alias on ManagerId equals Id to list each person next to their boss.",
      },
      {
        q: "Does a LEFT JOIN with a WHERE filter on the right table still act like a LEFT JOIN?",
        a: "No. A WHERE condition on a right side column throws away the NULL rows, so the query behaves like an INNER JOIN. Move that condition into the ON clause to keep every left row. The exception is an IS NULL check, which is exactly how you find rows with no match.",
      },
    ],
  },
  {
    id: "where-vs-having",
    level: "Basic",
    q: "What is the difference between WHERE and HAVING?",
    a: [
      "WHERE filters rows before grouping, and HAVING filters groups after GROUP BY runs.",
      "So you cannot use an aggregate like SUM or COUNT in WHERE, because the groups do not exist yet. HAVING is where those checks go.",
      "Put as much filtering as you can in WHERE. Fewer rows reach the grouping step, and the query runs faster.",
    ],
    code: `SELECT CustomerId, SUM(Total) AS Spent
FROM Orders
WHERE OrderDate >= '2026-01-01'
GROUP BY CustomerId
HAVING SUM(Total) > 1000;`,
    followUps: [
      {
        q: "In what order does SQL Server logically process a query?",
        a: "FROM and JOIN come first, then WHERE, GROUP BY, HAVING, SELECT, and finally ORDER BY. That order explains why you cannot use a SELECT alias in WHERE but you can use it in ORDER BY. It is the logical order, and the optimizer may physically run steps differently.",
      },
      {
        q: "Can you use HAVING without GROUP BY?",
        a: "Yes. SQL Server then treats the whole result as one group. A query with HAVING and a row count greater than zero returns one row only when the table has data. It is rare in real code, but it shows you know HAVING works on groups.",
      },
    ],
  },
  {
    id: "delete-vs-truncate-vs-drop",
    level: "Basic",
    q: "What is the difference between DELETE, TRUNCATE, and DROP?",
    a: [
      "DELETE removes rows one by one, TRUNCATE empties the whole table fast, and DROP removes the table itself.",
      "DELETE supports a WHERE clause, logs every row, and fires triggers. TRUNCATE frees whole data pages instead of logging each row, resets the identity counter, and fails if a foreign key references the table.",
      "A common myth says you cannot roll back TRUNCATE. You can, if you run it inside a transaction in SQL Server.",
    ],
    example: "Think of a notebook. DELETE erases chosen lines one at a time, TRUNCATE tears out every page but keeps the cover, and DROP throws the whole notebook away.",
    followUps: [
      {
        q: "Which one needs more permissions?",
        a: "TRUNCATE needs ALTER permission on the table, while DELETE only needs DELETE permission. That matters when your app login follows least privilege. Your app can usually delete rows but cannot truncate the table.",
      },
      {
        q: "How do you delete millions of rows without hurting production?",
        a: "Delete in batches of a few thousand rows in a loop until nothing is left. Small batches keep transactions short, avoid escalating to a full table lock, and let the log clear between batches. For old data in a partitioned table, switching out a partition is even faster.",
      },
    ],
  },
  {
    id: "what-is-normalization",
    level: "Basic",
    q: "What is normalization?",
    a: [
      "Normalization means you split data into tables so each fact lives in one place.",
      "If you store the customer address on every order, one address change means updating hundreds of rows. Put the address in a Customers table and reference it instead. First, second, and third normal form are the steps interviewers expect you to name.",
      "Reporting tables sometimes break these rules on purpose. That is denormalization, and you do it to avoid expensive joins when reads matter more than writes.",
    ],
    followUps: [
      {
        q: "What problems does normalization prevent?",
        a: "It prevents update, insert, and delete anomalies. An update anomaly is changing an address in one row and missing the others. A delete anomaly is losing the only copy of a customer when you delete their last order.",
      },
      {
        q: "Is a normalized design always slower to read?",
        a: "Usually not. With good indexes, joins on keys are cheap, and SQL Server handles them well. Denormalize only after you measure a real read problem, because every copy of data is something you must keep in sync.",
      },
    ],
  },
  {
    id: "what-is-an-index",
    level: "Basic",
    q: "What is an index?",
    a: [
      "An index is a sorted structure that helps SQL Server find rows without reading the whole table.",
      "It works like the index at the back of a book. Instead of reading every page, you jump straight to the right one. SQL Server stores indexes as B trees, balanced trees that keep every lookup only a few levels deep.",
      "Indexes are not free. Every insert, update, and delete has to maintain them too. Add them for real query patterns, not for every column.",
    ],
    code: `CREATE INDEX IX_Orders_CustomerId
ON Orders (CustomerId);`,
    followUps: [
      {
        q: "When does SQL Server ignore your index?",
        a: "When a query returns a large share of the table, a scan is cheaper than many seeks plus lookups. It also cannot seek when you wrap the column in a function, use a leading wildcard in LIKE, or compare against a different data type that forces a conversion. Stale statistics can push it to a bad choice too.",
      },
      {
        q: "How do you find indexes nobody uses?",
        a: "Check sys.dm_db_index_usage_stats. An index with many updates but no seeks, scans, or lookups costs you writes for nothing. The numbers reset when the server restarts, so look over a full business cycle before you drop anything.",
      },
    ],
  },
  {
    id: "union-vs-union-all",
    level: "Basic",
    q: "What is the difference between UNION and UNION ALL?",
    a: [
      "UNION removes duplicate rows, and UNION ALL keeps every row.",
      "To remove duplicates, UNION has to sort or hash the results. That costs time and memory on big sets.",
      "If you know the sets do not overlap, or duplicates are fine, always pick UNION ALL. It is the faster choice.",
    ],
    example: "Say you merge active customers and archived customers into one mailing list. If the same person can sit in both tables, UNION gives them one row. If the tables never overlap, UNION ALL skips the extra work.",
    followUps: [
      {
        q: "What rules must the two queries follow?",
        a: "Both must return the same number of columns, in the same order, with compatible data types. The column names come from the first query. ORDER BY goes once at the very end and sorts the combined result.",
      },
      {
        q: "How do you get rows that are in one set but not the other?",
        a: "Use EXCEPT, which returns distinct rows from the first query that are missing from the second. INTERSECT returns rows found in both. Like UNION, both remove duplicates, and they treat two NULL values as equal, unlike NOT IN.",
      },
    ],
  },
  {
    id: "what-is-a-subquery",
    level: "Basic",
    q: "What is a subquery, and when do you use EXISTS?",
    a: [
      "A subquery is a query inside another query, used to feed a value or a list into the outer query.",
      "A correlated subquery refers to the outer row, so it logically runs once per row. EXISTS checks whether any matching row exists and stops at the first match.",
      "Prefer NOT EXISTS over NOT IN when the inner column allows NULL. One NULL in the list makes NOT IN return no rows at all, and that bug surprises a lot of people.",
    ],
    code: `SELECT c.Name
FROM Customers c
WHERE EXISTS (
  SELECT 1 FROM Orders o
  WHERE o.CustomerId = c.Id
);`,
    followUps: [
      {
        q: "Is a correlated subquery always slow?",
        a: "No. SQL Server often rewrites it into a join, so the plan looks the same as a hand written join. Check the actual plan instead of guessing. It gets slow when the optimizer cannot rewrite it and scans the inner table once per outer row.",
      },
      {
        q: "Where else can you put a subquery?",
        a: "In SELECT as a scalar subquery that returns one value per row, in FROM as a derived table, and in WHERE or HAVING. A scalar subquery must return at most one row. If it returns more, SQL Server raises an error at run time.",
      },
    ],
  },
  {
    id: "aggregate-functions-group-by-having",
    level: "Basic",
    q: "What are aggregate functions, and how do GROUP BY and HAVING work together?",
    a: [
      "Aggregate functions like COUNT, SUM, AVG, MIN, and MAX turn many rows into one value.",
      "GROUP BY splits rows into buckets, and the aggregate runs once per bucket. Think of sorting receipts into piles by customer and then adding up each pile. Every column in your SELECT must either appear in the GROUP BY or sit inside an aggregate.",
      "HAVING then filters the piles, for example customers with more than five orders. A common follow up is COUNT of star versus COUNT of a column. The star version counts every row, and the column version skips NULL values.",
    ],
    code: `SELECT CustomerId,
       COUNT(*)       AS OrderCount,
       AVG(Total)     AS AvgTotal,
       MAX(OrderDate) AS LastOrder
FROM Orders
GROUP BY CustomerId
HAVING COUNT(*) > 5;`,
    followUps: [
      {
        q: "How do aggregates treat NULL values?",
        a: "SUM, AVG, MIN, and MAX skip NULL values. So AVG divides by the number of non NULL values, not by the row count. If you want NULL treated as zero, wrap the column in COALESCE first.",
      },
      {
        q: "How do you count several conditions in one query?",
        a: "Put a CASE expression inside SUM, for example adding 1 when Status is Paid and 0 otherwise. You get several totals in one pass over the table. For unique values, use COUNT with DISTINCT, like the number of distinct customers.",
      },
    ],
  },
  {
    id: "composite-keys",
    level: "Basic",
    q: "What is a composite key?",
    a: [
      "A composite key is a primary or unique key made of two or more columns that together identify a row.",
      "It works like a theater seat. Row C alone is not unique and seat 7 alone is not unique, but C7 is. Junction tables are the classic case, like an Enrollments table where a student and a course pair up exactly once.",
      "Column order matters because the key becomes an index. A key on StudentId then CourseId helps queries that filter by StudentId, but not queries that filter only by CourseId. Many teams add a surrogate identity column instead and keep a unique constraint on the pair.",
    ],
    code: `CREATE TABLE Enrollments (
  StudentId  INT  NOT NULL REFERENCES Students(Id),
  CourseId   INT  NOT NULL REFERENCES Courses(Id),
  EnrolledOn DATE NOT NULL,
  CONSTRAINT PK_Enrollments PRIMARY KEY (StudentId, CourseId)
);`,
    followUps: [
      {
        q: "Do you prefer a surrogate key or a natural composite key?",
        a: "A surrogate identity key keeps foreign keys narrow, since child tables store one INT instead of two columns. It also survives changes to business values. Keep a unique constraint on the natural columns so you still block duplicates.",
      },
      {
        q: "How does EF Core handle a composite key?",
        a: "You configure it with HasKey and an anonymous object holding both properties, or with the PrimaryKey attribute on the class in EF Core 7 and later. Calls like Find then need both values in key order.",
      },
    ],
  },
  {
    id: "handling-null-values",
    level: "Basic",
    q: "How do you handle NULL values in SQL Server?",
    a: [
      "NULL means unknown, so you test it with IS NULL and replace it with ISNULL or COALESCE.",
      "SQL uses three valued logic. A comparison returns TRUE, FALSE, or UNKNOWN, and NULL = NULL returns UNKNOWN, not TRUE. WHERE keeps only TRUE rows, so a filter like Discount <> 10 silently drops rows where Discount is NULL. SQL Server 2022 and later also support IS DISTINCT FROM, which treats two NULL values as equal.",
      "ISNULL takes two arguments and returns the data type of the first one. COALESCE takes any number of arguments, returns the first value that is not NULL, and follows the ANSI standard. Interviewers like to ask which one is faster. The difference rarely matters, so pick COALESCE for portability and watch the data type.",
    ],
    code: `SELECT Name,
       COALESCE(MobilePhone, WorkPhone, 'none') AS Phone
FROM Customers
WHERE Discount IS NULL OR Discount <> 10;`,
    example: "Think of NULL as a blank on a paper form. Two blank answers do not prove two people gave the same answer, which is why NULL compared with NULL is not TRUE.",
    followUps: [
      {
        q: "Where do NULL values go when you sort?",
        a: "SQL Server treats NULL as lower than any value. NULL rows come first in ascending order and last in descending order. To push them to the end in ascending order, sort first by a CASE expression that checks for NULL.",
      },
      {
        q: "What happens when you concatenate a string with NULL?",
        a: "With the plus operator, anything plus NULL returns NULL, so one missing middle name blanks out the full name. CONCAT treats NULL as an empty string, and CONCAT_WS skips NULL values along with their separators. Use those for display text.",
      },
    ],
  },
  {
    id: "clustered-vs-nonclustered-index",
    level: "Intermediate",
    q: "What is the difference between a clustered and a nonclustered index?",
    a: [
      "A clustered index is the table itself, stored in key order, and a nonclustered index is a separate copy of some columns that points back to the table.",
      "You get one clustered index per table because the data can only be sorted one way. You can have many nonclustered indexes. When a nonclustered index lacks a column you need, SQL Server does a key lookup, an extra trip into the clustered index for each row.",
      "Pick a clustered key that is narrow, unique, and always increasing, like an INT identity. A random GUID as the clustered key causes page splits, where SQL Server moves half of a full page to a new one, and leaves the index fragmented.",
    ],
    example: "A phone book is a clustered index, because the entries themselves are sorted by last name. A separate list of people by city that gives you the page number is a nonclustered index.",
    followUps: [
      {
        q: "What happens if a table has no clustered index?",
        a: "The table is a heap. Rows sit in no order, and nonclustered indexes point to a physical row ID instead of a key. Heaps can work for staging loads, but updates can leave forwarded records that slow reads, so most tables should have a clustered index.",
      },
      {
        q: "Can the primary key and the clustered index be on different columns?",
        a: "Yes. The primary key is a logical rule and the clustered index is the physical layout. You can keep a GUID primary key as nonclustered for public IDs and cluster on an INT identity or on a date that queries often range over.",
      },
    ],
  },
  {
    id: "covering-index-include",
    level: "Intermediate",
    q: "What is a covering index and what does INCLUDE do?",
    a: [
      "A covering index holds every column a query needs, so SQL Server never goes back to the table.",
      "INCLUDE adds columns to the leaf level of the index without making them part of the key. The key stays small and sorted, and the extra columns ride along.",
      "When you see a key lookup in an execution plan for a hot query, a covering index usually fixes it. Do not include half the table though, or you end up with a second copy of it.",
    ],
    code: `CREATE INDEX IX_Orders_Customer_Date
ON Orders (CustomerId, OrderDate)
INCLUDE (Total, Status);`,
    followUps: [
      {
        q: "What is the difference between a key column and an included column?",
        a: "Key columns are sorted, so they help with seeks, filters, and ORDER BY. Included columns live only at the leaf level, so they cannot help a seek, but they save a lookup. Put filter and sort columns in the key and pure output columns in INCLUDE.",
      },
      {
        q: "Does column order in the key matter?",
        a: "Yes. The index sorts by the first column, then by the second within it. Put equality filters first and range filters after, so a query on one CustomerId and a date range seeks straight to the right slice.",
      },
    ],
  },
  {
    id: "what-is-a-cte",
    level: "Intermediate",
    q: "What is a CTE and when do you use one?",
    a: [
      "A CTE, or common table expression, is a named temporary result you define with WITH and use in the next statement.",
      "It makes long queries readable because you build them in steps. It also supports recursion, which you use for trees like an employee and manager hierarchy.",
      "A CTE is not cached. If you reference it twice, SQL Server runs it twice. If you need to reuse a heavy result, put it in a temp table instead.",
    ],
    code: `WITH Org AS (
  SELECT Id, ManagerId, Name, 0 AS Depth
  FROM Employees WHERE ManagerId IS NULL
  UNION ALL
  SELECT e.Id, e.ManagerId, e.Name, o.Depth + 1
  FROM Employees e
  JOIN Org o ON e.ManagerId = o.Id
)
SELECT * FROM Org;`,
    example: "Think of an org chart. The recursive CTE starts at the CEO, then finds everyone who reports to the CEO, then everyone who reports to them, one level at a time.",
    followUps: [
      {
        q: "How do you stop a recursive CTE from looping forever?",
        a: "SQL Server stops at 100 levels by default and raises an error. You change that with the MAXRECURSION query option, where zero means no limit. Bad data like a cycle in the manager chain still loops, so track the depth or the path and stop when you see a repeat.",
      },
      {
        q: "Can you change data through a CTE?",
        a: "Yes, when the CTE reads from one base table. A common trick removes duplicates. Number the rows with ROW_NUMBER inside a CTE, then delete from the CTE where the number is greater than one.",
      },
    ],
  },
  {
    id: "window-functions",
    level: "Intermediate",
    q: "What are window functions? Explain ROW_NUMBER, RANK, and DENSE_RANK.",
    a: [
      "Window functions calculate a value across a set of related rows without collapsing them into one row like GROUP BY does.",
      "ROW_NUMBER gives 1, 2, 3 with no ties. RANK gives ties the same number and then skips, so you get 1, 1, 3. DENSE_RANK gives ties the same number without gaps, so you get 1, 1, 2.",
      "The classic interview task is finding the latest order per customer or the second highest salary. Partition by the group, order by the value, and filter on the row number.",
    ],
    code: `SELECT * FROM (
  SELECT CustomerId, Id, OrderDate,
    ROW_NUMBER() OVER (
      PARTITION BY CustomerId
      ORDER BY OrderDate DESC) AS rn
  FROM Orders
) x
WHERE rn = 1;`,
    example: "Think of a race leaderboard. Every runner keeps their own row, and the window function just writes their position next to their name.",
    followUps: [
      {
        q: "How do you compute a running total?",
        a: "Use SUM with OVER, partitioned by CustomerId and ordered by OrderDate. Add ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. The default RANGE frame is slower and treats rows with the same date as one step.",
      },
      {
        q: "What do LAG and LEAD do?",
        a: "They read a value from the previous or next row in the window without a self join. You use them to compare this month's sales with last month's, or to measure the gap between orders. Both accept a default for the first or last row, where no neighbor exists.",
      },
    ],
  },
  {
    id: "stored-procedure-vs-function",
    level: "Intermediate",
    q: "What is the difference between a stored procedure and a function?",
    a: [
      "A stored procedure performs actions and can change data, and a function returns a value you can use inside a query.",
      "Procedures can run INSERT, UPDATE, DELETE, and manage transactions. Functions cannot change data and must return a scalar or a table. You can call a function in a SELECT, but you call a procedure with EXEC.",
      "Watch out for scalar functions in big queries. Older versions ran them once per row. SQL Server 2019 and later can inline many of them, but inline table valued functions are still the safer choice.",
    ],
    code: `await using var cmd = new SqlCommand("dbo.GetOrders", conn)
{
    CommandType = CommandType.StoredProcedure
};
cmd.Parameters.Add("@CustomerId", SqlDbType.Int).Value = customerId;
await using var reader = await cmd.ExecuteReaderAsync();`,
    followUps: [
      {
        q: "Can a function call a stored procedure?",
        a: "No, apart from rare extended procedures. A function must not have side effects, so it cannot call a regular procedure, run dynamic SQL, or change tables. Move that logic into a procedure.",
      },
      {
        q: "How do you call a stored procedure from EF Core?",
        a: "Use FromSql when the procedure returns rows that map to an entity, or Database.SqlQuery for unmapped types in EF Core 8 and later. For a procedure that only changes data, use ExecuteSql. All three turn interpolated values into parameters for you.",
      },
    ],
  },
  {
    id: "transactions-and-acid",
    level: "Intermediate",
    q: "What is a transaction and what does ACID mean?",
    a: [
      "A transaction groups statements so they all succeed together or all fail together.",
      "ACID stands for Atomicity, Consistency, Isolation, and Durability. Atomicity means all or nothing. Consistency means rules like constraints hold before and after. Isolation means running transactions do not see each other's half done work. Durability means committed data survives a crash.",
      "A bank transfer is the usual example. You take money from one account and add it to another, and you never want only half of that to happen.",
      "In your C# code, wrap the work in a transaction and use SET XACT_ABORT ON in procedures. That setting rolls back the whole transaction on most errors instead of leaving it half done.",
    ],
    code: `SET XACT_ABORT ON;
BEGIN TRY
  BEGIN TRAN;
    UPDATE Accounts SET Balance -= 100 WHERE Id = 1;
    UPDATE Accounts SET Balance += 100 WHERE Id = 2;
  COMMIT;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK;
  THROW;
END CATCH;`,
    followUps: [
      {
        q: "How do you run a transaction in EF Core?",
        a: "SaveChanges already wraps all its changes in one transaction. When several SaveChanges calls or raw SQL must commit together, call BeginTransactionAsync on the Database property and commit at the end. If you use a retrying execution strategy, run that whole block inside the strategy so it retries as one unit.",
      },
      {
        q: "What happens if you skip XACT_ABORT and an error occurs?",
        a: "Many errors only stop the failing statement, and the transaction stays open. Without a CATCH block, earlier changes can still commit, or the open transaction holds locks until the connection closes. SET XACT_ABORT ON makes SQL Server roll back the whole thing instead.",
      },
    ],
  },
  {
    id: "isolation-levels",
    level: "Intermediate",
    q: "What are the transaction isolation levels in SQL Server?",
    a: [
      "Isolation levels control how much one transaction sees of another transaction's unfinished work.",
      "Read Uncommitted allows dirty reads, which means reading changes that might still roll back. Read Committed, the default, only reads committed data. Repeatable Read stops rows you already read from changing. Serializable also blocks new rows from appearing in your range. Snapshot gives you a consistent view using row versions instead of locks.",
      "Higher levels give safer reads but more blocking. Many teams turn on Read Committed Snapshot Isolation, so readers stop blocking writers without changing any application code.",
    ],
    example: "Think of reading a shared document while a colleague types. Read Uncommitted shows their half typed sentences, Read Committed shows only saved changes, and Snapshot shows the document exactly as it was when you opened it.",
    followUps: [
      {
        q: "How do you set the isolation level from .NET?",
        a: "Run SET TRANSACTION ISOLATION LEVEL in SQL, or pass an IsolationLevel value to BeginTransaction on the SqlConnection or to BeginTransactionAsync in EF Core. A TransactionScope defaults to Serializable, which surprises many people, so set its level yourself.",
      },
      {
        q: "What is the difference between Snapshot and Read Committed Snapshot?",
        a: "Snapshot gives the whole transaction one view of the data, and you must ask for it explicitly. Read Committed Snapshot changes the default level so each statement sees data as committed when that statement starts. Snapshot can also fail with an update conflict when two transactions change the same row.",
      },
    ],
  },
  {
    id: "temp-table-vs-table-variable",
    level: "Intermediate",
    q: "What is the difference between a temp table and a table variable?",
    a: [
      "A temp table behaves like a real table in tempdb, and a table variable is a lighter object scoped to your batch.",
      "Temp tables have statistics and support extra indexes, so the optimizer makes good choices on big data. Table variables historically had no statistics. SQL Server 2019 and later improved this with deferred compilation, but they still fit small row counts best.",
      "Use a table variable for a handful of rows. Use a temp table when you hold thousands of rows or join on them. A table variable also ignores a ROLLBACK, which sometimes helps when you log errors.",
    ],
    code: `CREATE TABLE #Recent (Id INT PRIMARY KEY, Total DECIMAL(10,2));

DECLARE @Ids TABLE (Id INT PRIMARY KEY);`,
    followUps: [
      {
        q: "What is a global temp table?",
        a: "A name that starts with two hash signs creates a global temp table that every session can see. It goes away when the session that created it ends and no other session still uses it. It is rarely the right tool, since names clash across sessions.",
      },
      {
        q: "How do you pass a whole table to a stored procedure from C#?",
        a: "Use a table valued parameter. You define a user defined table type, declare the procedure parameter READONLY, and send a DataTable or a list of SqlDataRecord from C#. It beats thousands of single inserts or one long comma separated string.",
      },
    ],
  },
  {
    id: "reading-execution-plans",
    level: "Intermediate",
    q: "How do you read an execution plan?",
    a: [
      "An execution plan shows the steps SQL Server takes to run your query, and you read it from right to left.",
      "Look for the expensive operators first. A scan reads the whole index, and a seek jumps straight to the rows. Key lookups, sorts, and hash matches on large data are common warning signs.",
      "Always use the actual plan, not just the estimated one. When estimated rows and actual rows differ a lot, your statistics are stale or the query has a parameter sniffing problem.",
    ],
    code: `SET STATISTICS IO, TIME ON;
SELECT Id, Total FROM Orders WHERE CustomerId = 42;
-- In SSMS press Ctrl+M first to include the actual plan`,
    followUps: [
      {
        q: "How do nested loops, hash match, and merge join differ?",
        a: "Nested loops works best when one side is small, because it seeks into the other side once per row. Hash match builds a hash table from one input and suits big unsorted sets. Merge join walks two inputs already sorted on the join key, and it is very fast when both are sorted.",
      },
      {
        q: "Why look at logical reads instead of only the time?",
        a: "STATISTICS IO reports logical reads, the number of 8 KB pages read from memory. That number stays stable between runs, while time changes with cache state and server load. A drop in logical reads is the clearest proof that your index or rewrite helped.",
      },
    ],
  },
  {
    id: "normal-forms-explained",
    level: "Intermediate",
    q: "Explain 1NF, 2NF, and 3NF. When do you denormalize?",
    a: [
      "Each normal form removes one kind of duplication, so every fact lives in exactly one place.",
      "First normal form means every column holds one value. No comma separated lists of phone numbers and no Phone1, Phone2, Phone3 columns. Second normal form means every column depends on the whole key, which matters for composite keys. In an OrderItems table keyed on OrderId and ProductId, ProductName depends only on ProductId, so it belongs in Products.",
      "Third normal form means columns depend on the key and nothing else. If Orders stores CustomerId and CustomerCity, the city depends on the customer, not the order, so move it to Customers. The old saying is that every column depends on the key, the whole key, and nothing but the key.",
      "Denormalize when reads dominate and joins hurt, like reporting tables, data warehouses, or a cached total on an order. You trade extra storage and update work for faster reads, so keep the copies in sync with triggers, jobs, or indexed views.",
    ],
    followUps: [
      {
        q: "What is BCNF?",
        a: "Boyce Codd normal form is a stricter version of third normal form. Every column that determines another column must be a candidate key. Tables in third normal form almost always meet it too, so interviewers mostly want you to know it exists.",
      },
      {
        q: "How do you keep a denormalized total in sync?",
        a: "Update it in the same transaction as the source change, from your application code or a trigger. An indexed view does it automatically for sums and counts. For reporting copies, a scheduled job or change data capture works when a small delay is fine.",
      },
    ],
  },
  {
    id: "cte-vs-subquery",
    level: "Intermediate",
    q: "What is the difference between a CTE and a subquery?",
    a: [
      "A CTE and a subquery usually produce the same plan, so the real difference is readability and recursion.",
      "A subquery sits inline inside your FROM, WHERE, or SELECT. A CTE moves that logic to the top with a name, so you read the query from top to bottom like steps in a recipe. A CTE can also reference itself recursively, and a subquery cannot.",
      "Neither one stores results. SQL Server expands both into the main query, so a CTE referenced twice runs twice. When you need to reuse an expensive result, load it into a temp table. Use a plain subquery for short one off filters and a CTE when the query grows past a few steps.",
    ],
    code: `-- Subquery
SELECT * FROM (
  SELECT CustomerId, SUM(Total) AS Spent
  FROM Orders GROUP BY CustomerId
) t
WHERE Spent > 1000;

-- Same thing as a CTE
WITH Spend AS (
  SELECT CustomerId, SUM(Total) AS Spent
  FROM Orders GROUP BY CustomerId
)
SELECT * FROM Spend
WHERE Spent > 1000;`,
    followUps: [
      {
        q: "How is a view different from a CTE?",
        a: "A view is a saved query stored in the database that any query can reuse. A CTE lives only for the one statement that follows it. SQL Server expands both into the main query, so neither stores data unless you index the view.",
      },
      {
        q: "Why do you sometimes see a semicolon right before WITH?",
        a: "The statement before a CTE must end with a semicolon, because WITH has other meanings in T SQL. Some people start every CTE with one to stay safe. Ending every statement with a semicolon is the cleaner habit.",
      },
    ],
  },
  {
    id: "exists-vs-in",
    level: "Intermediate",
    q: "What is the difference between EXISTS and IN, and what is the NOT IN NULL trap?",
    a: [
      "IN compares a value against a list, and EXISTS checks whether a subquery returns any row at all.",
      "For positive checks, SQL Server usually turns both into the same semi join, a join that only checks whether a match exists. So performance is the same. IN reads well with a short fixed list like Status IN ('New', 'Paid'). EXISTS reads well with a correlated check against another table.",
      "The trap is NOT IN. If the subquery returns even one NULL, NOT IN returns no rows. That happens because x <> NULL is UNKNOWN, and one UNKNOWN makes the whole NOT IN check fail. NOT EXISTS does not have this problem.",
      "So the rule interviewers want is simple. Use NOT EXISTS for anti joins, or filter NULL values out of the subquery when you keep NOT IN.",
    ],
    code: `-- Returns nothing if any ManagerId is NULL
SELECT Name FROM Employees
WHERE Id NOT IN (SELECT ManagerId FROM Employees);

-- Correct. Employees who manage nobody.
SELECT e.Name FROM Employees e
WHERE NOT EXISTS (
  SELECT 1 FROM Employees m
  WHERE m.ManagerId = e.Id
);`,
    followUps: [
      {
        q: "What about IN with a very long list of values from C#?",
        a: "A huge literal list bloats the query text and creates a new plan for many list sizes. Pass the values as a table valued parameter instead. EF Core 8 and later also sends a Contains list as parameters rather than inlined values, so plans get reused.",
      },
      {
        q: "Does it matter what you select inside EXISTS?",
        a: "No. EXISTS only checks whether a row comes back, so SELECT 1 and selecting every column behave the same. Writing SELECT 1 just makes your intent clear.",
      },
    ],
  },
  {
    id: "stored-procedures-pros-and-cons",
    level: "Intermediate",
    q: "What are the pros and cons of stored procedures?",
    a: [
      "Stored procedures keep data logic close to the data, but they split your business logic across two codebases.",
      "The pros are security, fewer round trips, and plan reuse. You grant EXECUTE on a procedure without giving access to the tables, and one call runs many statements on the server. A DBA also tunes a procedure without redeploying your app.",
      "The cons are harder testing, versioning, and debugging. T SQL is a weak language for business rules, procedures tie you to SQL Server, and logic hidden in procedures surprises developers who only read the C# code. Parameter sniffing also hits procedures hard.",
      "Most .NET teams today use EF Core or Dapper for everyday queries and save procedures for heavy set based work, bulk operations, and reports. Keep procedures in source control with SQL database projects so they deploy like code.",
    ],
    code: `CREATE OR ALTER PROCEDURE dbo.GetCustomerOrders
  @CustomerId INT
AS
BEGIN
  SET NOCOUNT ON;
  SELECT Id, OrderDate, Total
  FROM Orders
  WHERE CustomerId = @CustomerId;
END;
GO
GRANT EXECUTE ON dbo.GetCustomerOrders TO AppUser;`,
    followUps: [
      {
        q: "How do you version and deploy stored procedures?",
        a: "Keep each procedure as a file in a SQL database project or in migration scripts, so changes go through code review. Use CREATE OR ALTER so the script runs on any environment. Your pipeline then builds a dacpac and publishes it, or runs the migrations in order.",
      },
      {
        q: "What does SET NOCOUNT ON do?",
        a: "It stops SQL Server from sending a rows affected message after each statement. That cuts a little network chatter and avoids confusing some older client libraries. Put it at the top of every procedure.",
      },
    ],
  },
  {
    id: "scalar-vs-table-valued-functions",
    level: "Intermediate",
    q: "What is the difference between scalar functions and table valued functions?",
    a: [
      "A scalar function returns one value, and a table valued function returns a table you can join to, like a view with parameters.",
      "There are two kinds of table valued functions. An inline TVF is a single SELECT, and SQL Server expands it into your query like a macro, so it gets proper estimates and uses your indexes. A multi statement TVF fills a table variable step by step, and the optimizer has a hard time estimating its rows.",
      "Scalar functions used to run once per row and blocked parallel plans. SQL Server 2019 and later inline many of them automatically, but not all. When you need speed, rewrite a scalar function as an inline TVF and call it with CROSS APPLY.",
    ],
    code: `CREATE OR ALTER FUNCTION dbo.CustomerSpend (@CustomerId INT)
RETURNS TABLE
AS RETURN
  SELECT SUM(Total) AS Spent, COUNT(*) AS OrderCount
  FROM Orders
  WHERE CustomerId = @CustomerId;
GO
SELECT c.Name, s.Spent
FROM Customers c
CROSS APPLY dbo.CustomerSpend(c.Id) s;`,
    followUps: [
      {
        q: "What is the difference between CROSS APPLY and OUTER APPLY?",
        a: "CROSS APPLY works like an inner join and drops an outer row when the function returns nothing. OUTER APPLY works like a left join and keeps that row with NULL values. Use OUTER APPLY when every customer must show up.",
      },
      {
        q: "How do you tell if SQL Server inlined a scalar function?",
        a: "Check the is_inlineable column in sys.sql_modules. The actual plan also shows it, because an inlined function turns into regular operators. Some features, like a call to GETDATE, stop a function from being inlined.",
      },
    ],
  },
  {
    id: "sql-injection-parameterized-queries",
    level: "Intermediate",
    q: "What is SQL injection, and how do you detect and prevent it?",
    a: [
      "SQL injection happens when user input gets glued into a SQL string and runs as code, and you prevent it with parameterized queries.",
      "If you concatenate a name into the query text, a user can type a quote followed by OR 1=1 and read every row, or close the statement and run DROP TABLE. Parameters send the value separately from the query text, so SQL Server treats it as data and never as code.",
      "EF Core and Dapper parameterize for you. In EF Core, FromSql with an interpolated string is safe because it turns each hole into a parameter. Inside procedures, run dynamic SQL through sp_executesql with parameters and wrap table or column names in QUOTENAME.",
      "To detect it, search your code for string concatenation near SqlCommand, FromSqlRaw, or EXEC, and run a static analysis tool in your build. Also give your app login least privilege, so a successful attack still cannot drop tables.",
    ],
    code: `// Vulnerable
var sql = "SELECT Id FROM Users WHERE Email = '" + email + "'";

// Safe
await using var cmd = new SqlCommand(
    "SELECT Id FROM Users WHERE Email = @Email", conn);
cmd.Parameters.Add("@Email", SqlDbType.NVarChar, 256).Value = email;
var id = await cmd.ExecuteScalarAsync();

// EF Core, also safe. Each {} becomes a parameter.
var users = await db.Users
    .FromSql($"SELECT * FROM Users WHERE Email = {email}")
    .ToListAsync();`,
    followUps: [
      {
        q: "Is FromSqlRaw always unsafe?",
        a: "No. FromSqlRaw is safe when you pass values as separate parameters with placeholders. It becomes unsafe when you build the string yourself with concatenation or interpolation. Prefer FromSql with an interpolated string, which makes the safe path the default.",
      },
      {
        q: "How do you let users pick a sort column safely?",
        a: "You cannot pass a column name as a parameter. Map the user's choice to a fixed allow list of known columns in C# and reject anything else. In dynamic SQL inside a procedure, wrap the name in QUOTENAME as a second guard.",
      },
    ],
  },
  {
    id: "locking-blocking-deadlocks",
    level: "Advanced",
    q: "What is the difference between blocking and a deadlock, and how do you fix deadlocks?",
    a: [
      "Blocking means one transaction waits for another, and a deadlock means two transactions wait for each other forever.",
      "SQL Server detects deadlocks and kills one transaction, the victim, with error 1205. Your other transaction then finishes. A typical cause is two procedures that update the same tables in opposite order.",
      "To fix them, access tables in the same order everywhere, keep transactions short, and add indexes so fewer rows get locked. Capture the deadlock graph from the system_health Extended Events session. In your .NET code, retry on error 1205.",
      "SQL Server 2025 adds optimized locking, which holds fewer row locks during updates and cuts down on blocking. It needs Accelerated Database Recovery turned on.",
    ],
    example: "Blocking is like waiting at a single checkout while someone else pays. A deadlock is two people in a narrow hallway, each waiting for the other to step aside, so nobody ever moves until someone backs out.",
    followUps: [
      {
        q: "How do you retry a deadlock victim in .NET?",
        a: "Catch SqlException with Number 1205 and run the whole transaction again after a short random delay. In EF Core, EnableRetryOnFailure on the SQL Server provider retries transient errors, and deadlocks are on that list. Make the work idempotent, so a second run does no harm.",
      },
      {
        q: "Can you choose which transaction becomes the victim?",
        a: "Yes. SET DEADLOCK_PRIORITY LOW on less important work, like a report, makes SQL Server pick it as the victim. Without priorities, SQL Server rolls back the transaction that is cheapest to undo.",
      },
      {
        q: "Does Read Committed Snapshot Isolation help with deadlocks?",
        a: "It removes deadlocks between readers and writers, because readers no longer take shared locks. Deadlocks between two writers stay. You still need a consistent access order and short transactions.",
      },
    ],
  },
  {
    id: "parameter-sniffing",
    level: "Advanced",
    q: "What is parameter sniffing and how do you fix it?",
    a: [
      "Parameter sniffing happens when SQL Server builds a plan for the first parameter value it sees and then reuses that plan for every other value.",
      "Picture a CustomerId with ten orders and another with ten million. A plan built for the small customer runs terribly for the big one. That is why a procedure suddenly gets slow and then fast again after a restart.",
      "Fixes include OPTION (RECOMPILE) on the statement, OPTIMIZE FOR, or splitting the logic for very different data shapes. SQL Server 2022 and later also has Parameter Sensitive Plan optimization, which keeps several plans for one query. Query Store lets you force a known good plan.",
    ],
    code: `SELECT Id, Total
FROM Orders
WHERE CustomerId = @CustomerId
OPTION (RECOMPILE);`,
    followUps: [
      {
        q: "What does OPTION (RECOMPILE) cost?",
        a: "SQL Server compiles a fresh plan on every run, which costs CPU. That is fine for a report that runs a few times an hour, but expensive for a query that runs thousands of times a second. Put it on the one statement, not the whole procedure, to keep the cost small.",
      },
      {
        q: "Why is a query fast in SSMS but slow from the app?",
        a: "SSMS and ADO.NET use different SET options by default, mainly ARITHABORT, so they get separate cached plans. Your SSMS run compiles a fresh plan for your values, while the app reuses a plan sniffed for other values. Compare the plans in Query Store instead of trusting the SSMS timing.",
      },
    ],
  },
  {
    id: "table-partitioning",
    level: "Advanced",
    q: "What is table partitioning and when do you use it?",
    a: [
      "Partitioning splits one big table into pieces by a column, usually a date, while you still query it as one table.",
      "You define a partition function for the boundaries and a partition scheme that maps them to filegroups, which are groups of data files. Queries that filter on the partition column only touch the matching pieces.",
      "The biggest win is data management. You can switch out a whole old month in milliseconds instead of deleting millions of rows. Partitioning alone does not make every query faster, so do not sell it as a tuning trick.",
    ],
    code: `CREATE PARTITION FUNCTION pfMonthly (DATE)
AS RANGE RIGHT FOR VALUES ('2026-01-01', '2026-02-01', '2026-03-01');

CREATE PARTITION SCHEME psMonthly
AS PARTITION pfMonthly ALL TO ([PRIMARY]);`,
    example: "Think of a filing cabinet with one drawer per month. When you need March, you open one drawer, and when you archive last year, you lift out whole drawers.",
    followUps: [
      {
        q: "How does partition switching work?",
        a: "You create an empty staging table with the same columns and indexes on the same filegroup, then run ALTER TABLE with SWITCH. SQL Server only changes metadata, so millions of rows move instantly. Then you archive or truncate the staging table.",
      },
      {
        q: "What happens if a query does not filter on the partition column?",
        a: "SQL Server reads every partition, so you get no benefit and sometimes a slower plan. Pick a partition column that most of your queries filter on. For time based data, that is usually the date.",
      },
    ],
  },
  {
    id: "always-on-availability-groups",
    level: "Advanced",
    q: "What are Always On availability groups?",
    a: [
      "Always On availability groups keep copies of your databases on other servers, so you survive a server failure.",
      "One primary replica takes writes and sends log records to secondary replicas. With synchronous commit you get automatic failover with no data loss. Asynchronous commit fits replicas far away, but you risk losing the latest transactions.",
      "As a .NET developer, connect through the listener name, not a server name. Add ApplicationIntent=ReadOnly to your connection string to send reports to a readable secondary, and MultiSubnetFailover=True for faster reconnects.",
    ],
    code: `Server=tcp:sql-listener,1433;Database=Shop;
ApplicationIntent=ReadOnly;MultiSubnetFailover=True;
Encrypt=True;Integrated Security=True;`,
    example: "Think of a main office and a backup office that receives a copy of every ledger entry. If the main office burns down, the backup office takes over with the same books.",
    followUps: [
      {
        q: "What happens to your app during a failover?",
        a: "Open connections drop, and transactions in progress roll back. The listener then points to the new primary, usually within seconds. Your app needs retry logic, like EnableRetryOnFailure in EF Core, so users see a short delay instead of an error.",
      },
      {
        q: "How do availability groups differ from a failover cluster instance?",
        a: "A failover cluster instance shares one copy of storage and protects the whole instance. An availability group keeps separate copies of chosen databases on each replica, so it also survives a storage failure and offers readable secondaries. Logins and Agent jobs are not part of a regular availability group, so you sync them yourself, unless you use a contained availability group from SQL Server 2022.",
      },
    ],
  },
  {
    id: "query-tuning-approach",
    level: "Advanced",
    q: "A query is slow in production. How do you tune it?",
    a: [
      "Find the real slow query first, then read its actual plan, then fix the biggest cost.",
      "Query Store shows the top queries by duration and CPU and how their plans changed over time. Then check the plan for scans on big tables, key lookups, spills to tempdb, and big gaps between estimated and actual rows.",
      "Common fixes are a better or covering index, updated statistics, and rewriting predicates so they can seek. Wrapping a column in a function like YEAR(OrderDate) blocks index seeks, so compare against a date range instead.",
      "Also check the .NET side. N plus one queries from Entity Framework, missing AsNoTracking, and pulling whole tables into memory are often the real problem.",
    ],
    code: `-- Bad. Cannot seek on OrderDate.
WHERE YEAR(OrderDate) = 2026

-- Good. Seeks on an index on OrderDate.
WHERE OrderDate >= '2026-01-01'
  AND OrderDate <  '2027-01-01'`,
    followUps: [
      {
        q: "What does SARGable mean?",
        a: "A SARGable predicate can use an index seek. Comparing the bare column to a value is SARGable. Wrapping the column in a function, doing math on it, or comparing it to a mismatched data type usually is not.",
      },
      {
        q: "How do you fix an N plus one problem in EF Core?",
        a: "Load related data in one query with Include, or project only the fields you need with Select. Turn on EF Core logging to see how many queries a page fires. For big Include chains, AsSplitQuery avoids one huge joined result.",
      },
      {
        q: "What if the plan looks fine but the query is still slow?",
        a: "Check the waits for that query in Query Store or sys.dm_exec_requests. The query may be blocked by locks, waiting on disk, or waiting for a memory grant. If the app reads results slowly, you see ASYNC_NETWORK_IO waits.",
      },
    ],
  },
  {
    id: "read-committed-snapshot-isolation",
    level: "Advanced",
    q: "What is Read Committed Snapshot Isolation and why not just use NOLOCK?",
    a: [
      "Read Committed Snapshot Isolation, or RCSI, makes readers see the last committed version of a row instead of waiting on locks, so readers and writers stop blocking each other.",
      "SQL Server keeps old row versions in the version store in tempdb. Writers still block other writers, but your SELECT statements never wait on them. Azure SQL Database has it on by default.",
      "NOLOCK reads uncommitted data. You get dirty reads, rows counted twice, or rows skipped during page splits. RCSI gives you the speed without wrong answers, so pick it over sprinkling NOLOCK everywhere. Just watch tempdb size after you turn it on.",
    ],
    code: `ALTER DATABASE Shop
SET READ_COMMITTED_SNAPSHOT ON
WITH ROLLBACK IMMEDIATE;`,
    example: "Think of a news site. Readers see the last published version of an article while an editor works on a draft, and nobody waits for the editor to finish.",
    followUps: [
      {
        q: "Can turning on RCSI break existing code?",
        a: "It can. Code that reads a row and then updates it, expecting the read to block other writers, may now read an old version and race. Add UPDLOCK to that read, or do the check and the change in one UPDATE statement.",
      },
      {
        q: "Why does the ALTER use WITH ROLLBACK IMMEDIATE?",
        a: "The change needs exclusive access to the database. ROLLBACK IMMEDIATE rolls back open transactions from other connections so the change goes through. Run it in a maintenance window.",
      },
    ],
  },
  {
    id: "finding-slow-queries-query-store-dmvs",
    level: "Advanced",
    q: "How do you find slow queries and missing indexes with Query Store and DMVs?",
    a: [
      "Query Store gives you history, and DMVs show you what is happening right now and since the last restart.",
      "Query Store records every query, its plans, and its runtime stats per time window. It is on by default for new databases since SQL Server 2022. Open the Top Resource Consuming Queries report, or the Regressed Queries report when something got slow after a deploy, and force the old plan if you need a quick fix.",
      "DMVs are system views. sys.dm_exec_query_stats lists cached queries with total CPU, reads, and duration. sys.dm_exec_requests shows what runs and what blocks right now. The missing index DMVs list indexes the optimizer wished it had.",
      "Treat missing index suggestions as hints, not orders. They ignore your existing indexes and often overlap, so merge them into one sensible index before you create anything.",
    ],
    code: `SELECT TOP 10
  qs.total_worker_time / qs.execution_count AS avg_cpu,
  qs.execution_count,
  SUBSTRING(st.text, qs.statement_start_offset / 2 + 1, 200) AS query_text
FROM sys.dm_exec_query_stats qs
CROSS APPLY sys.dm_exec_sql_text(qs.sql_handle) st
ORDER BY avg_cpu DESC;`,
    followUps: [
      {
        q: "Do DMV numbers survive a restart?",
        a: "No. Most DMVs reset when the service restarts, and plan cache stats vanish when a plan leaves the cache. That is why Query Store matters, since it saves its data inside the database itself.",
      },
      {
        q: "How do you see what is blocking right now?",
        a: "Query sys.dm_exec_requests and look at the blocking_session_id column. Follow the chain to the head blocker, the session that blocks others but is not blocked itself. Read its SQL text, then decide whether to wait or kill it.",
      },
    ],
  },
  {
    id: "indexed-views",
    level: "Advanced",
    q: "What is the difference between a regular view and a materialized view, and how does SQL Server do it?",
    a: [
      "A regular view is a saved query that runs every time, and a materialized view stores its results on disk. SQL Server calls a materialized view an indexed view.",
      "You create one by adding WITH SCHEMABINDING and then a unique clustered index on the view. From then on SQL Server keeps the stored result up to date on every insert, update, and delete in the base tables. It works like a running score on a scoreboard instead of recounting every goal.",
      "The rules are strict. You need two part names, COUNT_BIG when you use GROUP BY, no outer joins, and no nondeterministic functions. Every write to the base tables also pays to maintain the view, so use it for heavy aggregates over data that changes rarely.",
      "Enterprise edition uses the view automatically even when you query the base tables. Other editions only use it when you query the view with the NOEXPAND hint.",
    ],
    code: `CREATE VIEW dbo.CustomerTotals
WITH SCHEMABINDING
AS
SELECT CustomerId,
       COUNT_BIG(*) AS OrderCount,
       SUM(Total)   AS Spent
FROM dbo.Orders
GROUP BY CustomerId;
GO
CREATE UNIQUE CLUSTERED INDEX IX_CustomerTotals
ON dbo.CustomerTotals (CustomerId);`,
    followUps: [
      {
        q: "Why does an indexed view need SCHEMABINDING?",
        a: "It stops anyone from changing or dropping the base tables in a way that breaks the view. SQL Server stores the view's data on disk, so it cannot let the tables underneath change shape silently.",
      },
      {
        q: "Why COUNT_BIG instead of COUNT?",
        a: "SQL Server needs a row count per group to maintain the view as rows come and go. It requires the BIGINT version so that count can never overflow. When a group's count drops to zero, SQL Server removes that row from the view.",
      },
      {
        q: "Can an indexed view cause blocking?",
        a: "Yes. Every insert into Orders also updates the matching row in the view, so many writers for the same customer now fight over one row. On a busy table, that hot spot can cost more than the faster reads save.",
      },
    ],
  },
  {
    id: "multi-tenant-schema-design",
    level: "Advanced",
    q: "How do you design a schema for a multi tenant application?",
    a: [
      "You pick one of three models. A database per tenant, a schema per tenant, or one shared database with a TenantId column on every table.",
      "A database per tenant gives the strongest isolation and easy per tenant backup and restore, but thousands of databases are hard to migrate and monitor. Elastic pools in Azure SQL keep the cost down. A shared database is the cheapest and simplest to run, but one missing TenantId filter leaks data between customers. A schema per tenant sits in between and rarely pays off.",
      "In a shared database, put TenantId first in your clustered key and indexes, and enforce isolation in the database with Row Level Security instead of trusting every query. Set the tenant in SESSION_CONTEXT when you open the connection. EF Core global query filters add a second layer in your C# code.",
      "Many SaaS products mix the models. Small tenants share a database and big or regulated tenants get their own. Interviewers often ask about noisy neighbors, so mention that one heavy tenant slows everyone down in a shared database.",
    ],
    code: `CREATE FUNCTION dbo.fn_TenantFilter (@TenantId INT)
RETURNS TABLE
WITH SCHEMABINDING
AS RETURN
  SELECT 1 AS ok
  WHERE @TenantId = CAST(SESSION_CONTEXT(N'TenantId') AS INT);
GO
CREATE SECURITY POLICY dbo.TenantPolicy
ADD FILTER PREDICATE dbo.fn_TenantFilter(TenantId) ON dbo.Orders,
ADD BLOCK PREDICATE dbo.fn_TenantFilter(TenantId) ON dbo.Orders
WITH (STATE = ON);
GO
-- The app runs this on every new connection
EXEC sp_set_session_context N'TenantId', 42;`,
    example: "Think of housing. A database per tenant is a separate house, a shared database is one apartment building, and Row Level Security is the lock that stops anyone walking into the wrong flat.",
    followUps: [
      {
        q: "How do you set SESSION_CONTEXT when you use EF Core?",
        a: "Add a connection interceptor that calls sp_set_session_context with the current tenant every time a connection opens. Mark the value read only so later code on that connection cannot change it. Pooled connections get their session context cleared on reuse, so set it on every open.",
      },
      {
        q: "How do you run migrations across thousands of tenant databases?",
        a: "Run them from a pipeline or background job that loops over a tenant catalog, with limited parallelism and a record of each database's version. Keep every change backward compatible, so the old and new app versions both work while the rollout runs.",
      },
      {
        q: "How do you deal with a noisy neighbor?",
        a: "First measure usage per tenant, for example request time or query cost tagged with the TenantId. Then throttle that tenant in the app, or move it to its own database or elastic pool. Moving is easy when TenantId is already on every row.",
      },
    ],
  },
];

export default questions;
