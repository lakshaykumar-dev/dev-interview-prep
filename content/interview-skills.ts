import type { Question } from "@/lib/types";

// Sample answers are made up examples. Swap in your own projects, numbers and names.
const questions: Question[] = [
  {
    id: "tell-me-about-yourself",
    level: "Basic",
    q: "How do you answer “Tell me about yourself”?",
    a: [
      "Tell a short work story in three parts. Who you are now, what you did before that matters for this job, and why you want this role next. Keep it to about 90 seconds.",
      "The interviewer wants a quick summary and a feel for how you talk. They do not want your life story or your whole resume read out loud.",
      "Start with your current role, your years of experience and your main stack. Then pick one or two wins with real numbers. End with why this job fits you, which hands the talk back to them.",
      "Skip personal details like age, family or hobbies unless they link to the job. Practice it out loud until it sounds natural, not memorized.",
      "Here is a sample you can adapt. “I am a .NET developer with five years of experience building web APIs and Angular apps. Right now I work at a logistics company, where I own the order service that handles about 50,000 orders a day. Last year I moved it from a single server to Azure containers and cut response time by 40 percent. Before that I built internal tools with ASP.NET MVC and SQL Server. I am looking for a team where I can work on bigger distributed systems, and your move to event driven services is exactly that.”",
    ],
    code: `Present   current role, years, main stack
Past      1 or 2 wins with numbers
Future    why this role, why now
Length    about 90 seconds`,
  },
  {
    id: "star-method",
    level: "Basic",
    q: "What is the STAR method, and how do you use it?",
    a: [
      "STAR is a simple way to tell a story about your past work. Situation, Task, Action and Result, in that order.",
      "Situation sets the scene in one or two sentences. Task says what you had to achieve. Action is the biggest part and explains what you did, step by step. Result shares the outcome, with numbers when you can, and what you learned.",
      "Use it for every question that starts with “Tell me about a time” or “Give me an example”. Those are behavioral questions, and the interviewer believes your past actions predict your future ones.",
      "Two common mistakes hurt good stories. Spending too long on the situation, and saying “we” for everything. Say “I” for the parts you did, so the interviewer knows your role.",
      "Aim for two minutes per story. If they want more detail, they will ask.",
    ],
    code: `S  Situation  10%  where, when, what was going on
T  Task       10%  what you had to achieve
A  Action     60%  what YOU did, step by step
R  Result     20%  outcome with numbers + what you learned`,
  },
  {
    id: "walk-through-a-project",
    level: "Basic",
    q: "How do you explain a project you worked on?",
    a: [
      "Explain the problem first, then the design, then your part, then the result. Most people jump straight into the tech, which confuses the listener.",
      "Start with one sentence on what the project does for users or the business. Then describe the main pieces at a high level, like the frontend, the API, the database and any queues or caches.",
      "Next say clearly what you built yourself. Pick one hard part and go deeper, like a tricky bug, a performance fix or a design choice you made and why.",
      "Finish with the impact, like users served, time saved or errors cut. Be ready for follow ups on anything you mention, so never name a tool you cannot explain.",
      "Here is a sample opening. “It is an invoicing system for small shops. Shops upload orders, and we generate and email invoices. It has an Angular frontend, an ASP.NET Core API, SQL Server, and a background worker that sends the emails through a queue. I built the invoice generator and the retry logic for failed emails. The hard part was sending 20,000 invoices at the end of each month without timeouts, which I solved by moving the work to a queue with batches of 500.”",
    ],
  },
  {
    id: "why-this-company",
    level: "Basic",
    q: "How do you answer “Why do you want to work here?”",
    a: [
      "Link something real about the company to something real about you. Generic praise like “you are a great company” sounds like you did no homework.",
      "Before the interview, read their website, product, engineering blog and the job post. Note their tech stack, the problem they solve and any recent news.",
      "Then pick two reasons. One about the work, like their product or tech, and one about growth, like the team or the scale. Show how your skills help them, not only what you get.",
      "Here is a sample. “You are moving your platform to .NET 10 and microservices, and I just did a similar move at my current job, so I can help from day one. I also like that your product is used by hospitals. I want my work to matter to real people, and your scale would teach me a lot about distributed systems.”",
    ],
  },
  {
    id: "why-leaving-your-job",
    level: "Basic",
    q: "How do you answer “Why are you leaving your current job?”",
    a: [
      "Talk about what you are moving toward, not what you are running from. Never speak badly about your current manager or company.",
      "Good reasons are growth, new challenges, a bigger scale, a new tech stack or a career goal your current role cannot offer. Keep it short and honest.",
      "If you were laid off, say so plainly. Layoffs are common, and a calm, factual answer is all they need.",
      "Here is a sample. “I have learned a lot in three years, and I now own most of our main API. The product is stable, so the work is mostly maintenance now. I want to work on harder problems at a bigger scale, and this role gives me that.”",
    ],
  },
  {
    id: "strengths-and-weaknesses",
    level: "Basic",
    q: "How do you answer questions about your strengths and weaknesses?",
    a: [
      "For a strength, name one that matters for the job and prove it with a short example. For a weakness, name a real one and show what you are doing to improve it.",
      "Avoid fake weaknesses like “I work too hard” or “I am a perfectionist”. Interviewers hear them every day and they sound like you are hiding something.",
      "Pick a weakness that does not kill the job. A backend developer can say public speaking or frontend CSS, but not “I struggle with debugging”.",
      "Here is a sample weakness. “I used to say yes to every request and ended up with too much on my plate, which delayed my own tasks. Now I check my current work before I commit, and I tell my lead when something has to move. My estimates have become much more reliable.”",
      "Here is a sample strength. “I am good at finding the root cause of hard bugs. Last quarter I tracked down a memory leak in our API that had restarted the servers every few days for months.”",
    ],
  },
  {
    id: "when-you-dont-know-the-answer",
    level: "Basic",
    q: "What do you do when you do not know the answer to a technical question?",
    a: [
      "Say you do not know, then show how you would find out or reason about it. Honesty earns trust, and guessing with confidence loses it fast.",
      "Share what you do know that is close. Explain how you would think it through, then say where you would look, like the docs, a quick test project or a colleague who knows the area.",
      "Interviewers often push until you hit your limit on purpose. They want to see how you behave at the edge of your knowledge, not a perfect score.",
      "Here is a sample. “I have not used gRPC streaming in production, so I do not know the details. I know gRPC runs on HTTP/2 and supports streaming both ways, so I would expect it to keep one connection open and push messages over it. I would check the Microsoft docs and build a small test before I used it in a real project.”",
    ],
  },
  {
    id: "questions-to-ask-the-interviewer",
    level: "Basic",
    q: "What do you ask when the interviewer says “Do you have any questions for us?”",
    a: [
      "Always ask two or three real questions. Saying “no” makes you look uninterested, and this is your chance to check if the job suits you.",
      "Ask about the work, the team and how success is measured. Save salary and leave for the HR round unless they bring it up.",
      "Good questions include these. What does a normal week look like for this role? What is the biggest technical challenge the team faces right now? How do you deploy, and how often? How do you handle on call and production issues? What would make someone successful here in the first six months?",
      "Listen to the answers and ask a follow up. It turns the end of the interview into a real conversation.",
    ],
  },
  {
    id: "salary-expectations",
    level: "Basic",
    q: "How do you answer questions about salary expectations?",
    a: [
      "Research the market rate first, then give a range based on that research, with your target near the bottom of the range.",
      "Check salary sites, job posts that list pay and people you know in similar roles. Look at your city, your years of experience and your stack.",
      "If it is early in the process, you can ask about their budget for the role first. If they insist, share your range calmly and say you are flexible for the right role and total package.",
      "Here is a sample. “Based on my research and my experience, I am looking for something in the range of X to Y. I am open to discussing it, since the whole package and the work matter to me too.”",
    ],
  },
  {
    id: "production-issue-you-solved",
    level: "Intermediate",
    q: "How do you answer “Tell me about a production issue you solved”?",
    a: [
      "Walk through the issue in five steps. How you found out, how you stopped the damage, how you found the root cause, how you fixed it, and what you changed so it never happens again.",
      "The interviewer checks whether you stay calm, fix the user impact first, debug with data instead of guesses, and learn from the incident. The prevention part is what separates a senior answer from a junior one.",
      "Give numbers for the impact, like how many users were affected and for how long. Name the tools you used, like logs, Application Insights or a profiler, so the story feels real.",
      "Here is a sample. “On a Monday morning our order API started returning timeouts, and about 30 percent of checkouts failed. I saw the alert and checked our dashboards, which showed the SQL connection pool was full. To stop the damage, I rolled back the release from Friday, and errors dropped to zero in ten minutes. Then I compared the two versions and found a new report query that opened a connection and never disposed it when an exception was thrown. I fixed it with a using block, added a test for the error path, and added an alert on connection pool usage. We also wrote a short postmortem, and now we run a load test before every release.”",
    ],
    code: `1. Detect     how did you find out? (alert, user report)
2. Mitigate   how did you stop the damage? (rollback, feature flag)
3. Diagnose   how did you find the root cause? (logs, metrics, traces)
4. Fix        what was the real fix?
5. Prevent    what changed so it never happens again?`,
  },
  {
    id: "hardest-bug",
    level: "Intermediate",
    q: "How do you answer “What is the hardest bug you have fixed?”",
    a: [
      "Pick a bug that was hard to find, not just hard to type. The story is about how you hunted it down.",
      "Good choices are bugs that only happened sometimes, only in production, or only under load. Race conditions, memory leaks, time zone bugs and caching bugs make great stories.",
      "Show your method. You reproduced it, narrowed down the cause step by step, proved your theory and then fixed it. Finish with what you learned.",
      "Here is a sample. “Some users saw other users’ cart items, but only a few times a week. I could not reproduce it locally. I added logging and noticed it only happened under heavy load. That led me to a service registered as a singleton that stored the current user in a field. Two requests at the same time overwrote each other. I changed it to scoped, added a test that ran parallel requests, and added a code review check for state in singleton services.”",
    ],
  },
  {
    id: "disagreement-with-a-teammate",
    level: "Intermediate",
    q: "How do you answer “Tell me about a time you disagreed with a teammate”?",
    a: [
      "Show that you disagreed with respect, used facts instead of opinions, and cared more about the right result than about winning.",
      "Pick a technical disagreement, not a personal fight. Explain both views fairly, how you settled it, and how you worked together after.",
      "It is fine if you were wrong in the end. Saying “I changed my mind after seeing the data” shows maturity.",
      "Here is a sample. “A teammate wanted to add Redis caching to fix a slow page. I thought the real problem was a missing index. Instead of arguing, I suggested we measure first. I ran the query plan together with him and we saw a full table scan. We added the index and the page went from four seconds to 200 milliseconds, so we skipped the cache for now. He later told me he liked that we decided with data, and we still pair on performance work.”",
    ],
  },
  {
    id: "a-time-you-failed",
    level: "Intermediate",
    q: "How do you answer “Tell me about a time you failed or made a mistake”?",
    a: [
      "Pick a real mistake, own it without excuses, explain how you fixed it and show what you changed after. The lesson is the most important part.",
      "Do not pick something tiny or something that blames others. Also avoid a mistake so big that it raises doubts about the core skill of the job.",
      "Keep the tone calm and honest. Everyone makes mistakes, and the interviewer wants to see that you learn from them.",
      "Here is a sample. “I ran a database migration that renamed a column, and I forgot that an older service still read the old name. That service broke for 20 minutes in production. I told my lead right away, rolled the migration back and got the service working. Since then I make schema changes in two steps. First I add the new column and keep the old one, and only after every service has moved do I remove the old one. I also shared this pattern with the team.”",
    ],
  },
  {
    id: "tight-deadline",
    level: "Intermediate",
    q: "How do you answer “Tell me about a time you worked under a tight deadline”?",
    a: [
      "Show that you planned, cut scope wisely and kept people informed. Working all night is not the answer they want to hear.",
      "Explain how you split the work, decided what must ship and what could wait, and told stakeholders early about the risks.",
      "Finish with the result and what you would do differently next time.",
      "Here is a sample. “A client needed a CSV export feature in one week for an audit. The full request included filters, scheduling and email delivery. I listed the parts and asked the product owner which one the audit really needed. It was the plain export. I shipped that in four days with tests, and we delivered the filters and the email in the next sprint. The client passed the audit and nobody had to work the weekend.”",
    ],
  },
  {
    id: "unclear-requirements",
    level: "Intermediate",
    q: "How do you answer “What do you do when requirements are unclear?”",
    a: [
      "Say you ask questions early, write down what you understood, and confirm it before you build much.",
      "Explain that you talk to the product owner or the user, list the open questions and agree on examples of the expected behavior. A small prototype or a quick sketch often clears up confusion faster than a long document.",
      "When you cannot get an answer, you make a sensible assumption, write it down, and build it so it is easy to change.",
      "Here is a sample. “I got a ticket that said ‘add discounts to orders’. I asked three questions. Can discounts stack? Do they apply before or after tax? Who can create them? The answers changed the design a lot. I wrote them in the ticket as examples, and those examples became my unit tests.”",
    ],
  },
  {
    id: "learning-new-technology",
    level: "Intermediate",
    q: "How do you answer “Tell me about a time you learned something new quickly”?",
    a: [
      "Show your learning method and prove it worked with a result. Interviewers know tech changes fast and want people who keep up.",
      "A good method is to read the official docs and a tutorial, build something small, then apply it to the real task with a teammate reviewing your work.",
      "Here is a sample. “Our team decided to use Angular signals, and I had only used RxJS. I read the docs, built a small todo app with signals over a weekend, then moved one screen of our app to signals. A senior dev reviewed the pull request. Within two weeks I was helping others move their screens.”",
    ],
  },
  {
    id: "code-review-feedback",
    level: "Intermediate",
    q: "How do you answer questions about code review feedback?",
    a: [
      "Show that you take feedback without getting defensive, and that you give feedback that is kind, clear and about the code, not the person.",
      "When you receive feedback, you ask questions to understand it, fix what makes sense and explain your view when you disagree. When you give feedback, you explain why, suggest a fix and praise good work too.",
      "Here is a sample. “A senior dev told me my service class was doing too much. My first reaction was that it worked fine, but I asked him to explain. He showed me how hard it was to test. I split it into three smaller classes and the tests became much simpler. Now I give the same kind of feedback to juniors, and I always explain why, not just what.”",
    ],
  },
  {
    id: "explain-to-non-technical-people",
    level: "Intermediate",
    q: "How do you answer “How do you explain technical things to non technical people?”",
    a: [
      "Say you focus on the impact, use everyday comparisons and skip the jargon. Then give a real example.",
      "Business people care about what changes for them, like cost, time, risk and users. Lead with that, and add technical detail only if they ask.",
      "Here is a sample. “Our product manager asked why we needed two weeks to upgrade .NET. I did not talk about runtimes. I said it is like a car that has stopped getting safety recalls. It still drives, but if something breaks, nobody will fix it. That made the risk clear, and the upgrade was planned for the next sprint.”",
    ],
  },
  {
    id: "performance-improvement-story",
    level: "Intermediate",
    q: "How do you answer “Tell me about a time you improved performance”?",
    a: [
      "Tell it as measure, find, fix, measure again. Numbers before and after are what make this story strong.",
      "Explain how you measured the problem, how you found the slow part with a tool and not a guess, what you changed and the result.",
      "Here is a sample. “Our dashboard API took six seconds to load. I used Application Insights and saw 200 SQL queries per request, the classic N+1 problem in EF Core. I rewrote the query to load the related data in one call with a projection, and added an index on the filter column. The response dropped to 300 milliseconds, and database CPU fell by half.”",
    ],
  },
  {
    id: "where-in-five-years",
    level: "Intermediate",
    q: "How do you answer “Where do you see yourself in five years?”",
    a: [
      "Share a realistic goal that fits the role and shows you want to grow. They want to know if you will stay and grow with them.",
      "Talk about skills and responsibility, not job titles at other companies. You can mention growing into a senior or lead role, owning bigger systems or mentoring others.",
      "Here is a sample. “I want to be a senior engineer who owns the design of a whole system, not just features. I also want to mentor newer developers. This role, with its scale and its strong team, is a great place to build those skills.”",
    ],
  },
  {
    id: "technical-decision-tradeoff",
    level: "Advanced",
    q: "How do you answer “Tell me about a technical decision you made and its tradeoffs”?",
    a: [
      "Explain the options you considered, why you picked one, what you gave up and how it worked out. Senior roles are judged heavily on this kind of thinking.",
      "Show that you weighed things like cost, team skills, time, risk and future changes, not just which tech was newest.",
      "It is a strong move to say what you would do differently today. It shows you reflect on your decisions.",
      "Here is a sample. “We needed to send notifications from several services. The options were calling the notification service over HTTP, or using a message queue. I chose Azure Service Bus because a failed notification should never break an order. The tradeoff was more moving parts and harder local debugging. It paid off when the email provider went down for an hour and no orders failed, since the messages just waited in the queue. Looking back, I would add tracing from day one, because following a message across services was hard at first.”",
    ],
  },
  {
    id: "leading-or-mentoring",
    level: "Advanced",
    q: "How do you answer “Tell me about a time you led a project or mentored someone”?",
    a: [
      "Show how you helped others succeed, not how you did all the work yourself. Leadership means setting direction, unblocking people and sharing credit.",
      "For a project, explain how you planned the work, split it across the team, handled a risk and delivered. For mentoring, explain what the person struggled with, what you did and how they grew.",
      "Here is a sample. “A junior developer joined and was scared to touch our payment code. I paired with him for an hour each day in his first two weeks. I gave him small tickets first, then bigger ones, and reviewed every pull request with comments that explained why. After three months he shipped the refund feature on his own, and he now helps the next new joiner.”",
    ],
  },
  {
    id: "pushing-back",
    level: "Advanced",
    q: "How do you answer “Tell me about a time you pushed back on a manager or product owner”?",
    a: [
      "Show that you raised concerns with data and respect, offered options, and accepted the final decision once everyone understood the risks.",
      "The interviewer wants to see that you speak up when something is wrong, but that you are not stubborn or difficult.",
      "Here is a sample. “My manager wanted to skip tests to ship a payment feature faster. I explained that a bug in payments could cost real money and showed him two past incidents in similar code. I offered to cover only the main payment paths with tests, which took one extra day instead of four. He agreed, and those tests caught a rounding bug before release.”",
    ],
  },
  {
    id: "tech-debt-vs-features",
    level: "Advanced",
    q: "How do you answer “How do you balance technical debt and new features?”",
    a: [
      "Say you treat tech debt like any other work. You explain its cost in business terms, then fix it in small steps alongside features.",
      "Explain how you track debt, how you link it to real pain like slow delivery or frequent bugs, and how you get time for it, like a share of each sprint or fixing code while you work on a nearby feature.",
      "Here is a sample. “Our checkout code had no tests and every change broke something. I counted the bugs from that area in the last quarter, which was 12, and showed the team how much time we lost. We agreed to spend 20 percent of each sprint on it. Over two months we added tests and split the code, and bugs in that area dropped to two per quarter.”",
    ],
  },
  {
    id: "leading-an-incident",
    level: "Advanced",
    q: "How do you answer “How do you lead the response to a major incident?”",
    a: [
      "Explain a clear process. Take ownership, assign roles, focus on recovery first, keep people updated and run a blameless postmortem after.",
      "During the incident, one person leads, others investigate, and someone updates stakeholders on a fixed schedule, like every 30 minutes. You restore service first with a rollback or feature flag, and look for the deep cause after.",
      "After the incident, write a blameless postmortem with a timeline, the root cause, what went well and action items with owners. Blameless means you fix the system, not punish a person.",
      "Here is a sample. “When our payment provider failed on a Black Friday, I took the incident lead role. I asked one developer to check our logs and another to contact the provider, and I posted updates to the business every 20 minutes. We switched to our backup provider with a feature flag in 15 minutes. In the postmortem we found we had no alert on payment failure rate, so we added one, plus an automatic switch to the backup.”",
    ],
  },
  {
    id: "build-your-story-bank",
    level: "Advanced",
    q: "How do you prepare for behavioral questions without memorizing answers?",
    a: [
      "Build a story bank. Write six to eight real stories from your work in STAR form, then reuse each one for several different questions.",
      "One good story about a production issue can answer questions about pressure, debugging, ownership and learning from failure. You just change which part you highlight.",
      "Cover these themes in your bank. A production issue, a hard bug, a disagreement, a mistake, a tight deadline, a project you led, a time you helped someone and a performance win.",
      "Write bullet points, not full scripts, and practice out loud. Recording yourself once helps a lot. You will spot filler words and stories that run too long.",
    ],
    code: `Story bank, one row per story

Story            Situation   Action            Result           Fits questions
Pool exhaustion  Mon 9 AM    rollback, fix     0 errors         prod issue, pressure
Singleton bug    rare bug    logs, load test   fixed, checked   hardest bug, ownership
Redis vs index   slow page   measured first    4s to 200ms      conflict, performance`,
  },
  {
    id: "thinking-aloud-in-coding-rounds",
    level: "Advanced",
    q: "How do you talk through your thinking in a live coding round?",
    a: [
      "Think out loud the whole time. The interviewer judges how you solve the problem, not only whether the code runs.",
      "First repeat the problem in your own words and ask about inputs, edge cases and limits. Then share a simple solution, even a slow one, before you improve it.",
      "Explain each step as you write it, and say the time and space cost at the end. Test your code by walking through a small example out loud.",
      "If you get stuck, say what you are thinking and what you are unsure about. Interviewers often give hints, and taking a hint well counts in your favor.",
    ],
    code: `1. Clarify    repeat the problem, ask about edge cases
2. Example    walk through a small input by hand
3. Brute      describe the simple solution and its cost
4. Improve    find a faster way, explain why it works
5. Code       write it while you talk
6. Test       run your example through the code
7. Cost       say the time and space complexity`,
  },
];

export default questions;
