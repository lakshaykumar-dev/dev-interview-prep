import type { Question } from "./types";
import dotnet from "@/content/dotnet";
import angular from "@/content/angular";
import react from "@/content/react";
import sqlserver from "@/content/sqlserver";
import postgres from "@/content/postgres";
import systemDesign from "@/content/system-design";
import networking from "@/content/networking";
import securityAuth from "@/content/security-auth";
import javascript from "@/content/javascript";
import designPatterns from "@/content/design-patterns";
import efCore from "@/content/ef-core";
import microservices from "@/content/microservices";
import ai from "@/content/ai";
import aspnetCore from "@/content/aspnet-core";
import bestPractices from "@/content/best-practices";
import arrays from "@/content/arrays";
import lists from "@/content/lists";
import trees from "@/content/trees";
import strings from "@/content/strings";
import mathLogic from "@/content/math-logic";
import git from "@/content/git";
import azureDevops from "@/content/azure-devops";
import awsDevops from "@/content/aws-devops";
import scenarios from "@/content/scenarios";
import interviewSkills from "@/content/interview-skills";

export type TopicMeta = {
  slug: string;
  title: string;
  group: string;
  blurb: string;
  mark: string; // two letter logo
  color: string;
  lang: string; // label on code blocks
};

export type Topic = TopicMeta & { questions: Question[] };

export const TOPICS: Topic[] = [
  { slug: "dotnet", mark: "C#", color: "#2563eb", lang: "C#", title: "C# and .NET", group: ".NET", blurb: "C# basics, the CLR, ASP.NET Core, EF Core, async code and performance.", questions: dotnet },
  { slug: "aspnet-core", mark: "AC", color: "#0e7490", lang: "C#", title: "ASP.NET Core", group: ".NET", blurb: "MVC, Razor Pages, Blazor, SignalR, routing, filters and caching.", questions: aspnetCore },
  { slug: "ef-core", mark: "EF", color: "#1d4ed8", lang: "C#", title: "EF Core and LINQ", group: ".NET", blurb: "DbContext, tracking, loading, raw SQL, concurrency, performance and LINQ operators.", questions: efCore },
  { slug: "design-patterns", mark: "DP", color: "#374151", lang: "C#", title: "Design Patterns", group: ".NET", blurb: "GoF patterns in modern C#, plus Mediator, CQRS, Specification and when a pattern is too much.", questions: designPatterns },
  { slug: "security-auth", mark: "SA", color: "#991b1b", lang: "C#", title: "Security and Auth", group: ".NET", blurb: "JWT, OAuth 2.0, OpenID Connect, policies, Identity, OWASP, CSRF, XSS and secrets.", questions: securityAuth },
  { slug: "best-practices", mark: "TP", color: "#047857", lang: "C#", title: "Testing and Best Practices", group: ".NET", blurb: "Unit tests, mocking, SOLID, CI/CD, security and clean code.", questions: bestPractices },
  { slug: "javascript", mark: "JS", color: "#854d0e", lang: "TypeScript", title: "JavaScript and TypeScript", group: "Frontend", blurb: "Closures, this, the event loop, promises, copying, modules and TypeScript types.", questions: javascript },
  { slug: "angular", mark: "NG", color: "#dc2626", lang: "TypeScript", title: "Angular", group: "Frontend", blurb: "Components, services, routing, forms, RxJS and signals.", questions: angular },
  { slug: "react", mark: "RE", color: "#026aa7", lang: "TSX", title: "React", group: "Frontend", blurb: "Components, hooks, state, rendering and performance.", questions: react },
  { slug: "sqlserver", mark: "MS", color: "#b45309", lang: "SQL", title: "SQL Server", group: "Databases", blurb: "Queries, joins, indexes, transactions, locking and tuning.", questions: sqlserver },
  { slug: "postgres", mark: "PG", color: "#1e40af", lang: "SQL", title: "PostgreSQL", group: "Databases", blurb: "Queries, JSONB, indexes, MVCC, vacuum and replication.", questions: postgres },
  { slug: "system-design", mark: "SD", color: "#475569", lang: "Code", title: "System Design", group: "System Design", blurb: "Scaling, caching, queues, databases and real design problems.", questions: systemDesign },
  { slug: "microservices", mark: "MQ", color: "#065f46", lang: "Code", title: "Microservices and Messaging", group: "System Design", blurb: "Service boundaries, queues and topics, outbox, sagas, retries, Kafka, RabbitMQ and Service Bus.", questions: microservices },
  { slug: "networking", mark: "NW", color: "#155e75", lang: "Code", title: "Networking", group: "System Design", blurb: "TCP, UDP, DNS, HTTP, TLS, CORS, proxies, subnets and how to debug a network issue.", questions: networking },
  { slug: "git", mark: "GT", color: "#7c2d12", lang: "Bash", title: "Git and Version Control", group: "Cloud and DevOps", blurb: "Git basics, merge and rebase, undoing mistakes, branching strategies, and Azure Repos pull requests and policies.", questions: git },
  { slug: "azure-devops", mark: "AZ", color: "#0369a1", lang: "Code", title: "Azure DevOps", group: "Cloud and DevOps", blurb: "Pipelines, Repos, Bicep, App Service slots, AKS, Key Vault and monitoring on Azure.", questions: azureDevops },
  { slug: "aws-devops", mark: "AW", color: "#c2410c", lang: "Code", title: "AWS DevOps", group: "Cloud and DevOps", blurb: "CodePipeline, CodeBuild, CDK, ECS, Lambda, IAM and CloudWatch on AWS.", questions: awsDevops },
  { slug: "arrays", mark: "AR", color: "#0f766e", lang: "C#", title: "Arrays in C#", group: "Coding Problems", blurb: "Classic array problems solved in C# with their time and space cost.", questions: arrays },
  { slug: "strings", mark: "SG", color: "#a16207", lang: "C#", title: "Strings in C#", group: "Coding Problems", blurb: "Reverse, palindrome, anagram, vowels, brackets and other classic string problems.", questions: strings },
  { slug: "lists", mark: "LI", color: "#4d7c0f", lang: "C#", title: "List<T> in C#", group: "Coding Problems", blurb: "List problems with the loop way and the LINQ way side by side.", questions: lists },
  { slug: "trees", mark: "TR", color: "#15803d", lang: "C#", title: "Binary Trees in C#", group: "Coding Problems", blurb: "Traversals, BST checks and path problems with simple recursion.", questions: trees },
  { slug: "math-logic", mark: "ML", color: "#57534e", lang: "C#", title: "Math and Logic in C#", group: "Coding Problems", blurb: "Factorial, Fibonacci, primes, FizzBuzz, swaps, bits and the classic sorts.", questions: mathLogic },
  { slug: "ai", mark: "AI", color: "#be185d", lang: "Code", title: "AI for Developers", group: "AI", blurb: "LLMs, prompts, embeddings, RAG, agents and AI in .NET apps.", questions: ai },
  { slug: "scenarios", mark: "RW", color: "#3f6212", lang: "Code", title: "Real World Scenarios", group: "Scenarios", blurb: "What you do when the API is slow, memory leaks, a release breaks, users get logged out or data leaks between tenants.", questions: scenarios },
  { slug: "interview-skills", mark: "IS", color: "#9a3412", lang: "Template", title: "Interview Skills", group: "Career", blurb: "Introducing yourself, STAR stories, production issues, conflicts and the questions to ask.", questions: interviewSkills },
];

export const GROUPS = [...new Set(TOPICS.map((t) => t.group))];

export const topicMeta = (): (TopicMeta & { count: number })[] =>
  TOPICS.map(({ questions, ...t }) => ({ ...t, count: questions.length }));

export const getTopic = (slug: string) => TOPICS.find((t) => t.slug === slug);
