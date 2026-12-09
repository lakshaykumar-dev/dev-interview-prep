import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "ai-vs-ml-vs-deep-learning",
    level: "Basic",
    q: "What is the difference between AI, machine learning, and deep learning?",
    a: [
      "AI is the big umbrella, machine learning is one way to build AI, and deep learning is one kind of machine learning.",
      "AI means any software that does tasks we link with human thinking. Machine learning means the software learns patterns from data instead of you writing every rule by hand. Deep learning uses large neural networks with many layers, and it powers modern image, speech, and language models.",
      "Think of three nested boxes. A spam filter built from hand written rules is AI. A spam filter trained on labeled emails is machine learning. ChatGPT style models are deep learning.",
    ],
  },
  {
    id: "what-is-an-llm",
    level: "Basic",
    q: "What is a large language model (LLM)?",
    a: [
      "An LLM is a deep learning model trained on huge amounts of text to predict the next token in a sequence.",
      "That one simple job, predicting the next piece of text, gives the model the ability to answer questions, write code, summarize, and translate. It learns grammar, facts, and patterns because they help it predict better.",
      "Remember that an LLM does not look things up by default. It generates text that sounds likely. So it can write a confident answer that is wrong, and you need ways to ground it in real data.",
    ],
  },
  {
    id: "what-are-tokens",
    level: "Basic",
    q: "What are tokens and why do they matter?",
    a: [
      "Tokens are the small chunks of text a model reads and writes, often a word or part of a word.",
      "In English, one token is roughly four characters, so 100 tokens is about 75 words. Models count everything in tokens. Your prompt, the chat history, the documents you attach, and the reply all use tokens.",
      "Tokens matter for two reasons. Providers bill you per token, and every model has a token limit. If you send a huge prompt, you pay more and you leave less room for the answer.",
    ],
  },
  {
    id: "what-is-a-context-window",
    level: "Basic",
    q: "What is a context window?",
    a: [
      "The context window is the maximum number of tokens the model can see at once, input and output combined.",
      "Think of it as the model's short term memory. Anything outside the window does not exist for the model. In a long chat, your app has to drop or summarize old messages once you hit the limit.",
      "Modern models offer windows from 128K to over a million tokens. Bigger is not always better though. Long prompts cost more, run slower, and models often pay less attention to facts buried in the middle.",
    ],
  },
  {
    id: "what-is-a-prompt",
    level: "Basic",
    q: "What is a prompt, and what is the difference between system and user messages?",
    a: [
      "A prompt is the input you send to the model, and chat APIs split it into roles like system, user, and assistant.",
      "The system message sets the rules. It tells the model who it is, what tone to use, and what it must never do. User messages hold the actual question. Assistant messages hold earlier replies so the model keeps the conversation going.",
      "A good tip is to keep stable instructions in the system message and keep user input separate. That separation also helps you defend against prompt injection later.",
    ],
    code: `var messages = new List<ChatMessage>
{
    new(ChatRole.System, "You are a helpful .NET tutor. Answer in 3 sentences."),
    new(ChatRole.User, "What is dependency injection?")
};

ChatResponse reply = await chatClient.GetResponseAsync(messages);
Console.WriteLine(reply.Text);`,
  },
  {
    id: "what-is-temperature",
    level: "Basic",
    q: "What does temperature do in an LLM call?",
    a: [
      "Temperature controls how random the model's word choices are.",
      "At low temperature, close to 0, the model picks the most likely tokens, so answers stay focused and repeatable. At higher temperature, like 0.8 or 1, the model picks less likely tokens more often, so answers get more varied and creative.",
      "Use low temperature for data extraction, classification, and code. Use higher temperature for brainstorming or marketing copy. Even at 0, you can still see small differences between runs, so do not rely on exact repeatability.",
    ],
    code: `var options = new ChatOptions
{
    Temperature = 0.1f,
    MaxOutputTokens = 500
};

var reply = await chatClient.GetResponseAsync("Extract the invoice total.", options);`,
  },
  {
    id: "what-is-a-hallucination",
    level: "Basic",
    q: "What is a hallucination in AI?",
    a: [
      "A hallucination is when the model gives an answer that sounds right but is false or made up.",
      "It happens because the model predicts likely text. It does not check facts. Ask it about a NuGet package that does not exist, and it can invent a name, a version, and sample code.",
      "You reduce hallucinations by giving the model real data through RAG, telling it to say \"I don't know\" when the answer is missing, asking for sources, and checking outputs in code where you can.",
    ],
  },
  {
    id: "prompt-engineering-basics",
    level: "Basic",
    q: "What are zero shot and few shot prompting?",
    a: [
      "Zero shot means you ask the model to do a task with no examples, and few shot means you include a few examples in the prompt first.",
      "Few shot works like showing a new teammate two finished tickets before asking them to write a third. The model copies the format and style of your examples. That makes outputs far more consistent.",
      "Start with zero shot and clear instructions. Add two or three examples only when the output format keeps drifting. Each example costs tokens on every call.",
    ],
    code: `System: Classify the support ticket as Bug, Billing, or Question.

User: I was charged twice this month.
Assistant: Billing

User: The export button throws a 500 error.
Assistant: Bug

User: How do I reset my password?`,
  },
  {
    id: "call-llm-from-dotnet",
    level: "Basic",
    q: "How do you call an LLM from a .NET app?",
    a: [
      "You use an official SDK like the OpenAI .NET library or Azure.AI.OpenAI, ideally through the IChatClient abstraction from Microsoft.Extensions.AI.",
      "IChatClient gives you one interface for many providers, like OpenAI, Azure OpenAI, and Ollama. You register it in dependency injection like any other service, and your business code stays the same if you switch models.",
      "Keep your API key in user secrets or Azure Key Vault, never in source code. In production, prefer managed identity with Azure so you have no key to leak at all.",
    ],
    code: `using Microsoft.Extensions.AI;
using OpenAI;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddChatClient(
    new OpenAIClient(builder.Configuration["OpenAI:Key"])
        .GetChatClient("gpt-4.1-mini")
        .AsIChatClient());

var app = builder.Build();
app.MapGet("/ask", async (IChatClient ai, string q) =>
    (await ai.GetResponseAsync(q)).Text);
app.Run();`,
  },
  {
    id: "what-are-embeddings",
    level: "Intermediate",
    q: "What are embeddings?",
    a: [
      "An embedding is a list of numbers, a vector, that represents the meaning of a piece of text.",
      "An embedding model turns text into a vector with hundreds or thousands of numbers. Texts with similar meaning end up close together. So \"reset my password\" and \"I forgot my login\" get similar vectors even though they share almost no words.",
      "You compare vectors with cosine similarity. Embeddings power semantic search, recommendations, duplicate detection, and RAG. Always use the same embedding model for your stored data and your search queries, or the numbers will not match.",
    ],
    code: `IEmbeddingGenerator<string, Embedding<float>> generator =
    openAi.GetEmbeddingClient("text-embedding-3-small")
          .AsIEmbeddingGenerator();

var a = await generator.GenerateVectorAsync("reset my password");
var b = await generator.GenerateVectorAsync("I forgot my login");

float score = TensorPrimitives.CosineSimilarity(a.Span, b.Span);
Console.WriteLine(score); // close to 1 means similar meaning`,
  },
  {
    id: "what-is-a-vector-database",
    level: "Intermediate",
    q: "What is a vector database, and do you always need one?",
    a: [
      "A vector database stores embeddings and finds the nearest vectors to a query vector fast.",
      "A normal index finds exact matches. A vector index, like HNSW, finds approximate nearest neighbors among millions of vectors in milliseconds. Popular options include Azure AI Search, Qdrant, and Pinecone.",
      "You often do not need a separate product. PostgreSQL has the pgvector extension, and SQL Server 2025 has a native VECTOR type with VECTOR_DISTANCE. If your data already lives there, start there and keep one database.",
    ],
    code: `-- PostgreSQL with pgvector
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE docs (
  id bigserial PRIMARY KEY,
  content text,
  embedding vector(1536)
);

CREATE INDEX ON docs USING hnsw (embedding vector_cosine_ops);

SELECT content FROM docs
ORDER BY embedding <=> $1
LIMIT 5;`,
  },
  {
    id: "what-is-rag",
    level: "Intermediate",
    q: "What is RAG (Retrieval Augmented Generation)?",
    a: [
      "RAG means you search your own data first, then pass the best matches to the model so it answers from real facts.",
      "The flow has three steps. You turn the user question into an embedding. You find the most similar chunks in your vector store. Then you put those chunks in the prompt and tell the model to answer only from them.",
      "RAG is like an open book exam. The model does not need to memorize your HR policy. It just reads the right page before it answers. That cuts hallucinations and lets you cite sources.",
    ],
    code: `var queryVector = await embedder.GenerateVectorAsync(question);
var chunks = await vectorStore.SearchAsync(queryVector, top: 5);

string context = string.Join("\\n---\\n", chunks.Select(c => c.Text));

var reply = await chat.GetResponseAsync(
[
    new(ChatRole.System, "Answer only from the context. If missing, say you don't know."),
    new(ChatRole.User, $"Context:\\n{context}\\n\\nQuestion: {question}")
]);`,
  },
  {
    id: "chunking-strategies",
    level: "Intermediate",
    q: "How do you chunk documents for RAG?",
    a: [
      "You split documents into small, meaningful pieces, often 300 to 800 tokens, with a little overlap between them.",
      "Chunks that are too big mix many topics, so search matches get vague and you waste tokens. Chunks that are too small lose context, so a sentence like \"this limit is 30 days\" no longer says which limit.",
      "Split on natural boundaries like headings and paragraphs instead of fixed character counts. Store metadata with each chunk, like title, URL, and date, so you can filter results and show sources to the user.",
    ],
  },
  {
    id: "fine-tuning-vs-rag",
    level: "Intermediate",
    q: "When do you use fine tuning instead of RAG?",
    a: [
      "Use RAG to give the model knowledge, and use fine tuning to change the model's behavior or style.",
      "Fine tuning trains the model further on your examples. It is good for a fixed output format, a company tone, or a narrow task done millions of times. It is bad for facts that change, because you must retrain every time the data changes.",
      "RAG updates the moment you update your data, and it can show sources. In interviews, say you start with prompting, add RAG for knowledge, and reach for fine tuning only when those two cannot hit your quality or cost targets.",
    ],
  },
  {
    id: "function-calling",
    level: "Intermediate",
    q: "What is function calling or tool use?",
    a: [
      "Function calling lets the model ask your code to run a function and then use the result in its answer.",
      "You describe your functions to the model with a name, a description, and a parameter schema. When the user asks \"what is the status of order 42\", the model replies with a request to call GetOrderStatus(42). Your app runs it, sends back the result, and the model writes the final answer.",
      "The model never runs code itself. Your app stays in control. So validate every argument and check the user's permissions before you run a tool, just like any API input.",
    ],
    code: `[Description("Gets the shipping status of an order")]
static string GetOrderStatus(int orderId) =>
    orderId == 42 ? "Shipped" : "Processing";

IChatClient client = baseClient.AsBuilder()
    .UseFunctionInvocation()
    .Build();

var options = new ChatOptions
{
    Tools = [AIFunctionFactory.Create(GetOrderStatus)]
};

var reply = await client.GetResponseAsync("Where is order 42?", options);`,
  },
  {
    id: "structured-output",
    level: "Intermediate",
    q: "How do you get reliable JSON out of an LLM?",
    a: [
      "Use the provider's structured output feature with a JSON schema, then deserialize into a C# type.",
      "Asking for \"JSON please\" in the prompt works most of the time, and most of the time is not enough in production. Structured output forces the model to follow your schema, so you get valid JSON with the fields you expect.",
      "In .NET, GetResponseAsync<T> from Microsoft.Extensions.AI builds the schema from your type for you. Still validate the values, because valid JSON can hold wrong data.",
    ],
    code: `public record Invoice(string Vendor, decimal Total, DateOnly DueDate);

ChatResponse<Invoice> result =
    await chatClient.GetResponseAsync<Invoice>(
        $"Extract the invoice details:\\n{emailText}");

Invoice invoice = result.Result;
Console.WriteLine(invoice.Total);`,
  },
  {
    id: "semantic-kernel-vs-extensions-ai",
    level: "Intermediate",
    q: "What is Semantic Kernel, and how does it relate to Microsoft.Extensions.AI and Microsoft Agent Framework?",
    a: [
      "Microsoft.Extensions.AI gives you the basic building blocks, Semantic Kernel adds plugins and orchestration on top, and Microsoft Agent Framework is the newer home for building agents.",
      "Microsoft.Extensions.AI defines IChatClient and IEmbeddingGenerator, plus middleware for logging, caching, and tool calls. Semantic Kernel builds on those and adds plugins, prompt templates, and vector store connectors. Microsoft Agent Framework joins ideas from Semantic Kernel and AutoGen into one framework for single agents and multi agent workflows.",
      "For a simple chat or RAG feature, Microsoft.Extensions.AI is usually enough. Pick Agent Framework when you need agents that plan, call many tools, and hand work to each other.",
    ],
  },
  {
    id: "streaming-responses",
    level: "Intermediate",
    q: "Why and how do you stream LLM responses?",
    a: [
      "You stream so the user sees words appear right away instead of waiting for the full answer.",
      "A long answer can take 10 seconds to finish. With streaming, the first tokens show up in under a second, so the app feels fast even though the total time is the same.",
      "In ASP.NET Core you return an IAsyncEnumerable or write server sent events. On the frontend you read the stream and append text as it arrives. Remember to handle cancellation when the user closes the page, so you stop paying for tokens nobody reads.",
    ],
    code: `app.MapGet("/chat", async (IChatClient ai, string q, CancellationToken ct) =>
{
    async IAsyncEnumerable<string> Stream()
    {
        await foreach (var update in ai.GetStreamingResponseAsync(q, cancellationToken: ct))
            yield return update.Text;
    }
    return TypedResults.ServerSentEvents(Stream());
});`,
  },
  {
    id: "what-is-an-ai-agent",
    level: "Advanced",
    q: "What is an AI agent, and how is it different from a chatbot?",
    a: [
      "An agent is an LLM that runs in a loop, decides which tools to call, looks at the results, and keeps going until it finishes a goal.",
      "A chatbot answers one message at a time. An agent gets a goal like \"find failing tests and open a fix\", then plans steps, calls tools, reads results, and adjusts. The model picks the next action each turn.",
      "Agents are powerful and risky. Give them only the tools they need, cap the number of steps, log every action, and require human approval for anything that deletes data, spends money, or sends messages.",
    ],
    code: `loop until done or steps > 10:
    response = llm(goal, history, tools)
    if response.wantsTool:
        result = runTool(response.tool, response.args)  // validate first
        history.add(result)
    else:
        return response.text`,
  },
  {
    id: "what-is-mcp",
    level: "Advanced",
    q: "What is MCP (Model Context Protocol)?",
    a: [
      "MCP is an open standard that lets AI apps connect to tools and data through one common protocol.",
      "Before MCP, every AI app needed custom code for every tool. MCP works like USB for AI. You build an MCP server once that exposes tools, resources, and prompts, and any MCP client, like AI desktop apps, VS Code, or your own agent, can use it.",
      "In .NET you use the official ModelContextProtocol C# SDK. Treat every MCP server as code you trust with your data. Only install servers you trust, and give them the smallest permissions you can.",
    ],
    code: `builder.Services
    .AddMcpServer()
    .WithHttpTransport()
    .WithToolsFromAssembly();

[McpServerToolType]
public static class OrderTools
{
    [McpServerTool, Description("Gets an order by id")]
    public static Task<Order?> GetOrder(OrdersDb db, int id) =>
        db.Orders.FindAsync(id).AsTask();
}`,
  },
  {
    id: "prompt-injection-and-guardrails",
    level: "Advanced",
    q: "What is prompt injection, and how do you defend against it?",
    a: [
      "Prompt injection is when untrusted text tricks the model into ignoring your instructions and following the attacker's instead.",
      "Direct injection is a user typing \"ignore previous instructions\". Indirect injection is sneakier. A web page, email, or PDF your RAG pulls in contains hidden instructions, and the model obeys them, maybe calling a tool to leak data.",
      "No prompt fully stops it, so you design for it. Keep user content separate from instructions, limit what tools can do, check permissions in code, require approval for risky actions, filter inputs and outputs with services like Azure AI Content Safety, and never put secrets in the prompt.",
    ],
  },
  {
    id: "evaluating-llm-apps",
    level: "Advanced",
    q: "How do you test and evaluate an LLM feature?",
    a: [
      "You build a set of test questions with expected answers and score your app's outputs automatically on every change.",
      "Normal unit tests check exact values, and LLM output changes wording every run. So you score qualities instead, like relevance, groundedness, and correctness. Often a second LLM acts as the judge, plus simple code checks like valid JSON or a required keyword.",
      "In .NET, the Microsoft.Extensions.AI.Evaluation libraries give you ready evaluators and reports. Run them in CI, track scores over time, and add every bad answer from production to your test set.",
    ],
    code: `IEvaluator evaluator = new CompositeEvaluator(
    new RelevanceEvaluator(),
    new GroundednessEvaluator());

EvaluationResult result = await evaluator.EvaluateAsync(
    messages, response, chatConfig);

var relevance = result.Get<NumericMetric>(RelevanceEvaluator.RelevanceMetricName);
Assert.True(relevance.Value >= 4);`,
  },
  {
    id: "cost-and-latency",
    level: "Advanced",
    q: "How do you control cost and latency in an AI feature?",
    a: [
      "You send fewer tokens, use the smallest model that does the job, and cache whatever you can.",
      "Route easy tasks like classification to a small, cheap model and save the big model for hard reasoning. Trim chat history, send only the top RAG chunks, and set a max output token limit. Output tokens cost more than input tokens and take longer to generate.",
      "Use prompt caching from your provider by keeping the stable part of the prompt at the start. Cache full answers for repeated questions. Stream responses, set timeouts, retry with backoff on rate limits, and log token usage per request so you know where the money goes.",
    ],
    code: `IChatClient client = new OpenAIClient(key)
    .GetChatClient("gpt-4.1-mini")
    .AsIChatClient()
    .AsBuilder()
    .UseDistributedCache(cache)
    .UseOpenTelemetry()
    .Build();`,
  },
  {
    id: "responsible-ai",
    level: "Advanced",
    q: "What does responsible AI mean for you as a developer?",
    a: [
      "Responsible AI means you build AI features that are fair, safe, private, transparent, and accountable.",
      "In practice, you tell users when they talk to AI. You keep personal data out of prompts unless you need it, and you check your provider's data retention policy. You test for biased or harmful outputs, and you keep a human in the loop for decisions that affect people, like hiring or loans.",
      "Microsoft's Responsible AI Standard is a good reference for interviews. Mention concrete steps you took, like content filters, audit logs, a feedback button, and an easy way for users to reach a human.",
    ],
  },
];

export default questions;
