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
    followUps: [
      {
        q: "What is the difference between supervised and unsupervised learning?",
        a: "Supervised learning trains on labeled examples, like emails marked spam or not spam. Unsupervised learning finds structure in data with no labels, like grouping customers by buying habits. LLMs mostly learn from raw text by predicting the next token, which is called self supervised learning.",
      },
      {
        q: "Where does generative AI fit in?",
        a: "Generative AI is deep learning that creates new content, like text, images or code. LLMs and image models are the best known examples. It sits inside the deep learning box.",
      },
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
    example: "It works like the autocomplete on your phone, scaled up enormously. Your phone suggests the next word from your own typing, and an LLM does the same with patterns learned from billions of pages.",
    followUps: [
      {
        q: "What is the difference between a base model and a chat model?",
        a: "A base model only continues text. A chat or instruct model gets extra training on conversations and human feedback, so it follows instructions and answers questions. Apps almost always use the chat version.",
      },
      {
        q: "Does the model learn from my conversations?",
        a: "Not during the call. The model's weights are fixed, and it only knows what is in the current prompt. Whether a provider may train on your data depends on its terms, and business APIs like Azure OpenAI do not train on your data by default.",
      },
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
    example: "The word 'unbelievable' might split into 'un', 'believ' and 'able'. Each piece is one token, so one word can cost you three.",
    followUps: [
      {
        q: "How do you count tokens in .NET before you send a request?",
        a: "Use the Microsoft.ML.Tokenizers library, which includes the tokenizers OpenAI models use. Count the prompt before sending and trim it if it goes over your budget. The response also reports exact input and output token counts in its usage data.",
      },
      {
        q: "Why do some languages cost more tokens?",
        a: "Tokenizers learn mostly from English text, so English words map to fewer tokens. Languages like Hindi or Japanese often need several tokens per word. The same message can cost noticeably more.",
      },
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
    example: "Say a support chat runs for two hours. Once it passes the window, the model no longer sees the customer's first message, unless your app kept a summary of it.",
    followUps: [
      {
        q: "How do you handle a chat that grows beyond the window?",
        a: "Keep the system message and the latest turns, and drop or summarize the oldest ones. You can also store old messages and pull back only the relevant ones with search, like RAG over the chat history. Always leave room for the answer.",
      },
      {
        q: "If the window holds a million tokens, why not send all your documents every time?",
        a: "You pay for every token on every call, and responses get slower. Accuracy also drops when the key fact sits deep inside a huge prompt. RAG sends only the few chunks that matter, which is cheaper and often more accurate.",
      },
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
    followUps: [
      {
        q: "Why should user input stay out of the system message?",
        a: "The model gives the system message the most weight. If you paste user text into it, the user can rewrite your rules. Keep your rules fixed in the system message and send user text as a user message.",
      },
      {
        q: "Does the model remember earlier messages on its own?",
        a: "No. Chat completion APIs are stateless, so you send the whole conversation, including earlier assistant replies, with every call. That is why long chats cost more with each turn. Some newer APIs can store the conversation on the server, but those tokens still count.",
      },
    ],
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
    example: "Think of a music playlist. At temperature 0 it plays your top song every time, and at 1 it shuffles in songs you rarely hear.",
    followUps: [
      {
        q: "What is top p, and do you change it together with temperature?",
        a: "Top p limits the model to the smallest set of tokens whose probabilities add up to p, like 0.9. It is another way to control randomness. Providers usually advise changing temperature or top p, not both.",
      },
      {
        q: "Why can answers still differ at temperature 0?",
        a: "GPUs add numbers in parallel, and the order can change slightly between runs, which changes tiny rounding results. Your request also gets batched with others. A tiny difference can flip a close choice between two tokens, and the rest of the answer follows that choice.",
      },
    ],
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
    followUps: [
      {
        q: "How can you catch hallucinations automatically?",
        a: "Check the answer against the sources you passed in, often with a second model that scores groundedness. For facts you can verify in code, like an order number or a package name, look them up. You can also ask the model to quote its source text and check that the quote really exists.",
      },
      {
        q: "Does a lower temperature stop hallucinations?",
        a: "No. It makes answers more repeatable, but a model can be repeatably wrong. Grounding with real data and checking outputs does far more.",
      },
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
    followUps: [
      {
        q: "What is chain of thought prompting?",
        a: "You ask the model to work through the problem step by step before it answers. It helps with math and logic that needs several steps. Newer reasoning models do this internally, so with them you just give clear context and ask for the final answer.",
      },
      {
        q: "How do you pick good few shot examples?",
        a: "Cover the tricky cases, not only the easy ones, and format each example exactly like the output you want. Mix the labels so the model does not just copy the most common one. Keep them short, since they cost tokens on every call.",
      },
    ],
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
    followUps: [
      {
        q: "How do you handle rate limits and temporary errors?",
        a: "The OpenAI and Azure SDKs already retry some errors, like 429 Too Many Requests, with backoff. For more control, add a resilience pipeline with Polly or Microsoft.Extensions.Http.Resilience. Also set a timeout so one slow call does not hang your request.",
      },
      {
        q: "How would you switch to a local model for development?",
        a: "Register a different IChatClient, like one for Ollama, based on the environment. Your endpoints and services still ask for IChatClient, so nothing else changes. The same trick lets you register a fake client in unit tests.",
      },
    ],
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
    followUps: [
      {
        q: "How many dimensions should an embedding have?",
        a: "More dimensions can capture finer meaning, but they cost more storage and slow down search. Common models produce 768 to 3072 numbers. OpenAI's third generation embedding models let you ask for fewer dimensions with little loss in quality.",
      },
      {
        q: "What happens if you switch embedding models later?",
        a: "You must embed all your stored data again with the new model. Vectors from two models live in different spaces, so comparing them gives nonsense. Store the model name next to each vector and plan a background job that rebuilds the index.",
      },
    ],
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
    example: "Think of a music app that finds songs that feel like the one playing. It does not match titles, it finds the closest points on a map of meaning, and a vector database does the same for text.",
    followUps: [
      {
        q: "What do you give up with approximate search?",
        a: "Approximate indexes like HNSW skip most vectors to answer fast, so now and then they miss a true nearest neighbor. You tune settings to trade speed and memory for recall, which is the share of true matches you find. For a few thousand vectors, an exact scan is fast enough and never misses.",
      },
      {
        q: "How do you combine vector search with filters and keywords?",
        a: "Store metadata like tenant id or date and filter on it in the same query. Hybrid search runs keyword search and vector search together and merges the results. Azure AI Search supports this out of the box, and it often beats either method alone, especially for product codes and names.",
      },
    ],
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
    followUps: [
      {
        q: "How do you improve RAG when it finds the wrong chunks?",
        a: "Measure retrieval on its own first, with a set of test questions and the chunks they should find. Then try hybrid search, better chunking, a reranker that rescores the top results, or rewriting the user question before you search. Most RAG quality problems are retrieval problems, not model problems.",
      },
      {
        q: "How do you stop users from seeing documents they are not allowed to see?",
        a: "Store access info, like the allowed groups, with each chunk and filter by the current user in the search query. Never rely on the prompt to hide data, because anything that reaches the model can leak into the answer. Do this security trimming before results go into the prompt.",
      },
    ],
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
    example: "Say you index a 40 page HR handbook. Splitting by section heading keeps 'Annual leave' and its rules together, while a blind split every 1000 characters might cut the leave rules in half.",
    followUps: [
      {
        q: "Why add overlap between chunks?",
        a: "A key sentence can sit right at a boundary. Repeating 10 to 20 percent of the text at the start of the next chunk keeps that sentence whole in at least one chunk. Too much overlap wastes storage and returns near duplicate results.",
      },
      {
        q: "How do you chunk tables or code?",
        a: "Keep each table or code block whole when it fits, and repeat the table header in every piece when it does not. Split code by class or method, not by line count. Add the file name or heading path to each chunk so it still makes sense on its own.",
      },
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
    example: "RAG is like giving a new hire access to the company wiki. Fine tuning is like sending them on a course to learn the company writing style.",
    followUps: [
      {
        q: "Can you combine fine tuning and RAG?",
        a: "Yes. A fine tuned model can learn your format and tone while RAG still feeds it current facts. You can also fine tune a small model to match a big one on a single task, which cuts cost. Do it only after you measure that prompting plus RAG falls short.",
      },
      {
        q: "What data do you need for fine tuning?",
        a: "You need pairs of example inputs and ideal outputs, usually hundreds to thousands of clean examples. Quality beats quantity, because the model copies mistakes too. Keep a separate test set to prove the tuned model actually does better.",
      },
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
    followUps: [
      {
        q: "What if the model calls a tool with bad arguments?",
        a: "Validate them like any API input and send a clear error message back to the model instead of crashing. The model usually reads the error and retries with fixed arguments. Cap the number of rounds so a confused model cannot loop forever.",
      },
      {
        q: "Can the model call several tools at once?",
        a: "Yes. Most current models support parallel tool calls, like checking stock and price in one turn. The function invocation middleware in Microsoft.Extensions.AI runs each call and sends all the results back. Make sure your tools are safe to run at the same time.",
      },
    ],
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
    followUps: [
      {
        q: "What if the text does not contain the data you asked for?",
        a: "Design the schema for that case, with nullable fields or a flag like found. Without it, the model may invent values to fill required fields. Check for refusals and missing data before you save anything.",
      },
      {
        q: "Do all models support structured output?",
        a: "No. Current OpenAI and Azure OpenAI models support JSON schema output, but some older or local models only offer plain JSON mode or nothing. With those, describe the schema in the prompt and validate the result yourself. Test with the exact model you deploy.",
      },
    ],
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
    example: "Think of Microsoft.Extensions.AI as the power sockets in a house, Semantic Kernel as the appliances that plug into them, and Agent Framework as the smart home system that runs the appliances together.",
    followUps: [
      {
        q: "Is Semantic Kernel going away?",
        a: "Microsoft presents Agent Framework as the next step after Semantic Kernel and AutoGen and publishes migration guides. Semantic Kernel still gets support and fixes, so existing apps keep working. For new agent projects, start with Agent Framework.",
      },
      {
        q: "Why put middleware like logging or caching on IChatClient?",
        a: "The pipeline wraps the client the same way ASP.NET Core middleware wraps a request. You add logging, caching, telemetry or tool calling once, and every call goes through it. Your business code does not change.",
      },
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
    example: "It is like a video that starts playing while it still downloads, instead of making you wait for the whole file.",
    followUps: [
      {
        q: "Why server sent events instead of WebSockets or SignalR?",
        a: "SSE is one way, server to client, which is exactly what a streamed reply needs. It runs over plain HTTP and passes through most proxies, and the browser EventSource API reconnects on its own. Pick SignalR when you need two way messages, like live collaboration.",
      },
      {
        q: "How do you show a streamed answer safely in the browser?",
        a: "Append it as plain text, or render the Markdown with a library that sanitizes HTML. Never insert raw model output as HTML, because injected content could run scripts. Also handle a stream that stops halfway with an error message and a retry button.",
      },
    ],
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
    example: "A chatbot is like asking a colleague a quick question. An agent is like handing them a ticket, and they open the code, run the tests, try a fix and come back when it is done.",
    followUps: [
      {
        q: "How do you stop an agent from looping or running up a huge bill?",
        a: "Set hard caps on steps, tokens and time per run, and stop when it hits any of them. Detect the same tool call repeating with the same arguments. Log cost per run and alert when a run goes far above normal.",
      },
      {
        q: "When should you not use an agent?",
        a: "When the steps are known in advance, a fixed workflow in code is cheaper, faster and easier to test. Use an agent only when the path really depends on what it finds along the way. Many so called agent features work better as one LLM call plus normal code.",
      },
      {
        q: "What is a multi agent system?",
        a: "Several agents with narrow roles, like a planner, a coder and a reviewer, pass work between them. It can raise quality on large tasks, but it adds cost, latency and new ways to fail. Start with one agent and split only when one prompt cannot handle the job.",
      },
    ],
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
    followUps: [
      {
        q: "How is MCP different from function calling?",
        a: "Function calling is how a model asks your app to run a tool. MCP is how your app discovers and connects to tools that live in other processes or services. An MCP client lists the server's tools and hands them to the model as function definitions, so the two work together.",
      },
      {
        q: "How do MCP clients and servers talk to each other?",
        a: "Local servers usually run as a child process and talk over standard input and output. Remote servers use the Streamable HTTP transport, and the spec defines OAuth based authorization for them. The code above uses the HTTP transport in ASP.NET Core.",
      },
    ],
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
    followUps: [
      {
        q: "Can a classifier detect injection for you?",
        a: "It helps as one layer. Prompt Shields in Azure AI Content Safety flags many known attack patterns. New attacks still slip through, so you keep limiting what tools can do and checking permissions in code.",
      },
      {
        q: "How do you protect an agent that reads emails or web pages?",
        a: "Treat everything it reads as data, never as instructions. Do not give that same agent tools that send data out, or require human approval for them. Splitting reading and acting into separate steps with different permissions limits the damage.",
      },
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
    example: "Think of it like grading essays. You cannot check for one exact sentence, so you score each answer against a rubric like 'stays on topic' and 'uses only the given facts'.",
    followUps: [
      {
        q: "How do you know you can trust an LLM judge?",
        a: "Compare its scores with human ratings on a sample first, and repeat that check now and then. Give the judge a clear rubric with a numeric scale and examples. Use a strong model as the judge, and avoid letting a model grade only its own output.",
      },
      {
        q: "Where do your first test questions come from?",
        a: "Write 30 to 50 realistic questions with people who know the domain, including tricky and out of scope ones. An LLM can draft more, which you then review by hand. Once real users arrive, real failures become your best test cases.",
      },
    ],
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
    example: "A support bot can send simple 'reset my password' questions to a small model for a fraction of a cent, and pass only the rare complex billing dispute to a large model.",
    followUps: [
      {
        q: "How does prompt caching work, and what breaks it?",
        a: "The provider keeps the processed start of your prompt and reuses it when the next request begins with exactly the same tokens, which cuts cost and wait time. Any change near the start, like a timestamp in the system message, breaks the match. So put fixed instructions and documents first and the changing parts last.",
      },
      {
        q: "How do you cache answers for questions worded differently?",
        a: "Use a semantic cache. Embed the question, look for a stored question with a very close vector, and return its answer when the score passes a threshold. Pick the threshold carefully, because two similar questions can still need different answers.",
      },
    ],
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
    example: "Say you build a CV screening helper. You test whether its scores change when you swap only the candidate's name or gender, and a recruiter always makes the final call.",
    followUps: [
      {
        q: "How do you keep personal data out of prompts?",
        a: "Send only the fields the task needs, and mask names, emails and ID numbers before the call when you can. Check the provider's data retention and the region your resource runs in. Treat prompt logs with the same care as any other personal data.",
      },
      {
        q: "What laws should you know about?",
        a: "The EU AI Act sorts AI systems by risk and puts strict duties on high risk uses like hiring and credit scoring. GDPR still applies to any personal data you send to a model. You do not need legal detail, but show you know these rules exist and when to bring in your legal team.",
      },
    ],
  },
];

export default questions;
