import type { Question } from "./types";
import dotnet from "@/content/dotnet";
import angular from "@/content/angular";
import react from "@/content/react";
import sqlserver from "@/content/sqlserver";
import postgres from "@/content/postgres";
import systemDesign from "@/content/system-design";
import ai from "@/content/ai";
import aspnetCore from "@/content/aspnet-core";
import bestPractices from "@/content/best-practices";
import arrays from "@/content/arrays";
import lists from "@/content/lists";
import trees from "@/content/trees";

export type Topic = {
  slug: string;
  title: string;
  group: string;
  blurb: string;
  questions: Question[];
};

export const TOPICS: Topic[] = [
  { slug: "dotnet", title: "C# and .NET", group: ".NET", blurb: "C# basics, the CLR, ASP.NET Core, EF Core, async code and performance.", questions: dotnet },
  { slug: "aspnet-core", title: "ASP.NET Core", group: ".NET", blurb: "MVC, Razor Pages, Blazor, SignalR, routing, filters and caching.", questions: aspnetCore },
  { slug: "best-practices", title: "Testing and Best Practices", group: ".NET", blurb: "Unit tests, mocking, SOLID, CI/CD, security and clean code.", questions: bestPractices },
  { slug: "angular", title: "Angular", group: "Frontend", blurb: "Components, services, routing, forms, RxJS and signals.", questions: angular },
  { slug: "react", title: "React", group: "Frontend", blurb: "Components, hooks, state, rendering and performance.", questions: react },
  { slug: "sqlserver", title: "SQL Server", group: "Databases", blurb: "Queries, joins, indexes, transactions, locking and tuning.", questions: sqlserver },
  { slug: "postgres", title: "PostgreSQL", group: "Databases", blurb: "Queries, JSONB, indexes, MVCC, vacuum and replication.", questions: postgres },
  { slug: "system-design", title: "System Design", group: "System Design", blurb: "Scaling, caching, queues, databases and real design problems.", questions: systemDesign },
  { slug: "arrays", title: "Arrays in C#", group: "Coding Problems", blurb: "Classic array problems solved in C# with their time and space cost.", questions: arrays },
  { slug: "lists", title: "List<T> in C#", group: "Coding Problems", blurb: "List problems with the loop way and the LINQ way side by side.", questions: lists },
  { slug: "trees", title: "Binary Trees in C#", group: "Coding Problems", blurb: "Traversals, BST checks and path problems with simple recursion.", questions: trees },
  { slug: "ai", title: "AI for Developers", group: "AI", blurb: "LLMs, prompts, embeddings, RAG, agents and AI in .NET apps.", questions: ai },
];

export const GROUPS = [...new Set(TOPICS.map((t) => t.group))];

export const getTopic = (slug: string) => TOPICS.find((t) => t.slug === slug);
