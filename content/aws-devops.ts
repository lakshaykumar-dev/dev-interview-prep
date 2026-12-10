import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "aws-devops-services",
    level: "Basic",
    q: "Which AWS services make up a DevOps pipeline?",
    a: [
      "AWS splits the pipeline into small services. CodePipeline runs the flow, CodeBuild builds and tests, and CodeDeploy rolls the new version out to servers, containers or Lambda.",
      "Around them you use CloudFormation or the CDK for infrastructure, ECR for container images, CloudWatch for logs and alarms, and IAM to control who and what can do each step.",
      "Many teams keep their code on GitHub and connect it to CodePipeline, or run GitHub Actions that deploy straight to AWS. Know the AWS native tools, but say you are comfortable with either setup.",
    ],
    example: "Picture a .NET API on ECS. A push to GitHub starts CodePipeline, CodeBuild runs the tests and pushes an image to ECR, and CodeDeploy shifts traffic to the new tasks while CloudWatch watches the error rate.",
    followUps: [
      {
        q: "How does CodePipeline connect to a GitHub repository?",
        a: "You create a connection through AWS CodeConnections, which installs an AWS app in your GitHub account. The pipeline then gets notified on each push, with no personal access token stored anywhere. The same connection type works for Bitbucket and GitLab.",
      },
      {
        q: "Why might a team choose GitHub Actions over the AWS Code services?",
        a: "If the code, reviews and issues already live on GitHub, keeping CI there means one place to look. GitHub Actions also has a large marketplace and works the same across clouds. The AWS services fit better when you want everything inside AWS accounts, IAM and billing.",
      },
    ],
  },
  {
    id: "codebuild-buildspec",
    level: "Basic",
    q: "What is CodeBuild, and what goes in a buildspec file?",
    a: [
      "CodeBuild is a managed build service. It starts a fresh container, runs your build commands and shuts down, and you pay only for the minutes you use.",
      "The buildspec.yml file in your repo tells it what to do. It has phases like install, pre build, build and post build, plus the artifacts to keep and optional reports for test results.",
      "Use a cache for NuGet packages to speed up builds. Store secrets in Secrets Manager or Parameter Store and reference them from the buildspec, never as plain text.",
    ],
    code: `# buildspec.yml
version: 0.2
phases:
  install:
    commands:
      - dotnet --info
  build:
    commands:
      - dotnet restore
      - dotnet build -c Release --no-restore
      - dotnet test -c Release --no-build --logger trx
      - dotnet publish src/Shop.Api -c Release -o out
artifacts:
  base-directory: out
  files:
    - '**/*'
reports:
  tests:
    files: ['**/*.trx']
    file-format: VisualStudioTrx`,
    followUps: [
      {
        q: "What is the difference between a local cache and an S3 cache in CodeBuild?",
        a: "A local cache lives on the build host and is fast, but it only helps when the next build lands on the same host soon after. An S3 cache is uploaded at the end of each build and downloaded at the start of the next, so it always works but costs some transfer time. For NuGet packages, try the S3 cache first if your builds are spread out.",
      },
      {
        q: "How does CodeBuild get permission to read secrets or push to ECR?",
        a: "Every CodeBuild project runs with a service role. You grant that role exactly the actions it needs, like reading one secret or pushing to one repository. The build then gets temporary credentials, so you never put access keys in the buildspec.",
      },
    ],
  },
  {
    id: "codepipeline-basics",
    level: "Basic",
    q: "How does CodePipeline work?",
    a: [
      "CodePipeline connects stages in order, like Source, Build, Test and Deploy. Each stage runs actions, and the output of one stage becomes the input of the next.",
      "A change in your repo starts the pipeline. The Source stage grabs the code, the Build stage runs CodeBuild, and the Deploy stage hands the result to CodeDeploy, ECS, CloudFormation or Lambda.",
      "You can add a manual approval action before production, so a person confirms the release. Artifacts move between stages through an S3 bucket that the pipeline manages.",
    ],
    example: "It works like an assembly line. Each station does one job and passes the part forward, and the approval action is the quality inspector who must sign off before the part leaves the factory.",
    followUps: [
      {
        q: "What happens if two commits land while the pipeline is still running?",
        a: "In the default superseded mode, a newer run can replace an older one waiting at a stage, so only the latest change moves forward. Newer pipelines also let you pick queued mode, which runs every change in order, or parallel mode. Choose queued when every commit must be deployed and tested.",
      },
      {
        q: "How do you deploy the same build to several environments?",
        a: "Add a stage per environment, like Staging and then Production, each using the same build artifact. Put a manual approval or automated test action between them. Each deploy action can assume a role in a different AWS account when environments live in separate accounts.",
      },
    ],
  },
  {
    id: "iam-roles-least-privilege",
    level: "Basic",
    q: "What are IAM users, roles and policies, and what does least privilege mean?",
    a: [
      "IAM controls who can do what in AWS. A policy is a JSON document that allows or denies actions. A user is a long lived identity for a person. A role is an identity that apps and services take on for a short time.",
      "Your apps, Lambda functions and pipelines should always use roles, never access keys. A role hands out temporary credentials that expire on their own, so there is nothing to leak or rotate.",
      "Least privilege means each role gets only the actions and resources it needs. A role that reads one S3 bucket should not be able to delete every bucket in the account. Start narrow and add permissions when something fails.",
    ],
    code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject"],
    "Resource": "arn:aws:s3:::shop-invoices/*"
  }]
}`,
    example: "A role is like a hotel key card. It opens only the rooms on your booking and stops working at checkout, while an access key is a master key that works until someone remembers to change the locks.",
    followUps: [
      {
        q: "What wins when one policy allows an action and another denies it?",
        a: "An explicit deny always wins. AWS starts from an implicit deny, any allow opens access, and any explicit deny closes it again. That is why guardrails like service control policies use deny statements.",
      },
      {
        q: "How do you find the permissions a role really needs?",
        a: "Start from a narrow policy and check CloudTrail when something fails. IAM Access Analyzer can generate a policy from the role's real activity in CloudTrail, and it shows unused permissions you can remove. Review roles on a schedule, because permissions only ever grow if nobody trims them.",
      },
    ],
  },
  {
    id: "secrets-manager-vs-parameter-store",
    level: "Basic",
    q: "What is the difference between Secrets Manager and Parameter Store?",
    a: [
      "Both keep configuration and secrets out of your code. Secrets Manager is built for secrets and can rotate them automatically. Parameter Store is a cheaper store for settings and simple secrets.",
      "Use Secrets Manager for database passwords and API keys, especially when you want automatic rotation for RDS. Use Parameter Store for feature settings, URLs and values that rarely change. Its standard tier is free.",
      "In .NET you can load both into IConfiguration, so your code just reads settings as normal. Your app's IAM role needs permission to read the exact secrets it uses.",
    ],
    example: "Say your Orders API needs a database password and a payments base URL. The password goes in Secrets Manager with monthly rotation, and the URL goes in Parameter Store as a plain string.",
    followUps: [
      {
        q: "How does automatic rotation avoid breaking the running app?",
        a: "Secrets Manager keeps the current and the previous version of the secret during rotation, and the database accepts the new password before the old one is dropped. Your app must read the secret again on failure or on a timer, not only once at startup. The AWS secrets caching library for .NET helps with that.",
      },
      {
        q: "How do you encrypt values in Parameter Store?",
        a: "Store them as the SecureString type. Parameter Store encrypts them with a KMS key, either the AWS managed default or your own customer managed key. The reading role then needs permission to decrypt with that key as well as to read the parameter.",
      },
    ],
  },
  {
    id: "cloudwatch-basics",
    level: "Basic",
    q: "What do you use CloudWatch for?",
    a: [
      "CloudWatch collects logs, metrics and alarms for everything you run on AWS. It is the first place you look when something breaks.",
      "Logs come from your apps, Lambda functions and containers. Metrics show things like CPU, request count and errors. Alarms watch a metric and notify you or trigger an action when it crosses a limit.",
      "Write structured JSON logs from .NET, for example with Serilog, so Logs Insights can filter and count them. Alarm on what users feel, like the error rate and latency on your load balancer.",
    ],
    code: `# CloudWatch Logs Insights, count errors per 5 minutes
fields @timestamp, @message
| filter level = "Error"
| stats count() by bin(5m)`,
    followUps: [
      {
        q: "How do you stop CloudWatch Logs costs from growing forever?",
        a: "New log groups keep data forever by default, so set a retention period on each one, like 30 days for app logs. Drop noisy debug logs in production. Archive logs you must keep for compliance to S3, which costs much less.",
      },
      {
        q: "How do you avoid an alarm that fires on every small spike?",
        a: "Require the threshold to be breached for several periods in a row, for example 3 out of 5 minutes. Alarm on rates like error percentage rather than raw counts. Composite alarms can combine signals, so you only get paged when errors and latency are both bad.",
      },
    ],
  },
  {
    id: "cloudformation-vs-cdk-vs-terraform",
    level: "Intermediate",
    q: "What are CloudFormation, the CDK and Terraform, and which do you choose?",
    a: [
      "All three define your AWS resources as code. CloudFormation uses YAML or JSON templates. The CDK lets you write the same thing in C#, TypeScript or Python and turns it into CloudFormation. Terraform uses its own language and works across many clouds.",
      "The CDK suits .NET teams well. You get loops, types and IntelliSense, and one line can create a whole load balanced service with sensible defaults.",
      "Pick CloudFormation or the CDK for an AWS only shop, and Terraform when you run on several clouds or your team already knows it. Always review the change set or plan in the pipeline before applying.",
    ],
    code: `// AWS CDK in C#
var vpc = new Vpc(this, "ShopVpc", new VpcProps { MaxAzs = 2 });
var cluster = new Cluster(this, "ShopCluster", new ClusterProps { Vpc = vpc });

new ApplicationLoadBalancedFargateService(this, "ShopApi",
    new ApplicationLoadBalancedFargateServiceProps
    {
        Cluster = cluster,
        DesiredCount = 2,
        TaskImageOptions = new ApplicationLoadBalancedTaskImageOptions
        {
            Image = ContainerImage.FromRegistry("123456789012.dkr.ecr.eu-west-1.amazonaws.com/shop-api:42"),
        },
    });

// cdk diff, then cdk deploy`,
    followUps: [
      {
        q: "What does cdk bootstrap do?",
        a: "It creates the resources the CDK needs in an account and region before the first deploy, like an S3 bucket for assets, an ECR repository and deploy roles. You run it once per account and region. In a multi account setup, you bootstrap each target account to trust the tools account that runs the pipeline.",
      },
      {
        q: "How do you protect a production database from being deleted by an infrastructure change?",
        a: "Set a retain removal policy on stateful resources like databases and buckets, so deleting the stack leaves them in place. Turn on deletion protection on the database itself. Always read the change set or plan for any replace or delete before you approve.",
      },
    ],
  },
  {
    id: "ecs-fargate-vs-eks",
    level: "Intermediate",
    q: "When do you choose ECS with Fargate or EKS for containers?",
    a: [
      "ECS is AWS's own container service and is simpler. EKS is managed Kubernetes and gives you the full Kubernetes toolset.",
      "With Fargate you do not manage any servers. You define a task with CPU, memory and an image, and AWS runs it. ECS with Fargate is the easiest way to run .NET APIs and workers in containers on AWS.",
      "Pick EKS when your company already standardizes on Kubernetes, you need tools from its ecosystem, or you want to stay portable across clouds. It needs more skills to run well.",
    ],
    example: "Say a team of six runs four .NET services. ECS with Fargate gets them live in a day with no cluster to patch. A company with 40 teams that already use Helm charts and Kubernetes operators would rather run EKS.",
    followUps: [
      {
        q: "When would you run ECS on EC2 instead of Fargate?",
        a: "Pick EC2 when you need GPUs, special instance types, or very high steady load where reserved EC2 capacity is cheaper. You then patch and scale the instances yourself. For most APIs and workers, Fargate's simplicity is worth the small price difference.",
      },
      {
        q: "How do ECS tasks get AWS permissions?",
        a: "Each task gets a task role, which your code uses through the AWS SDK automatically. There is also a separate task execution role that ECS itself uses to pull the image and write logs. Keep them apart so your app code never holds the broader execution rights.",
      },
    ],
  },
  {
    id: "build-and-push-to-ecr",
    level: "Intermediate",
    q: "How do you build a Docker image and push it to ECR?",
    a: [
      "Log Docker in to ECR with a short lived token, build the image, tag it with the registry address, and push.",
      "Tag images with the Git commit or build number, not only latest, so every running task points at a known version. Turn on scan on push to check images for known vulnerabilities.",
      "Add a lifecycle policy so ECR deletes old untagged images. Otherwise storage costs grow quietly over time.",
    ],
    code: `REPO=123456789012.dkr.ecr.eu-west-1.amazonaws.com/shop-api

aws ecr get-login-password --region eu-west-1 \\
  | docker login --username AWS --password-stdin $REPO

docker build -t $REPO:$COMMIT_SHA .
docker push $REPO:$COMMIT_SHA`,
    followUps: [
      {
        q: "What are immutable tags, and why turn them on?",
        a: "With immutable tags, ECR refuses to push a new image over an existing tag. So the tag 42 always means the same image, and nobody can quietly replace it. That makes rollbacks and audits trustworthy.",
      },
      {
        q: "How do you share one image across dev, test and production accounts?",
        a: "Keep the repository in a shared account and add a repository policy that lets the other accounts pull. Promote the exact same image through each environment instead of rebuilding it. ECR replication can also copy images to other regions or accounts when you need them closer to the workload.",
      },
    ],
  },
  {
    id: "github-actions-to-aws-oidc",
    level: "Intermediate",
    q: "How do you deploy from GitHub Actions to AWS without storing access keys?",
    a: [
      "Use OpenID Connect. GitHub proves who the workflow is, and AWS hands it temporary credentials for an IAM role. No long lived keys ever sit in your GitHub secrets.",
      "You add GitHub as an identity provider in IAM once, then create a role whose trust policy allows only your repo and branch to assume it. The workflow uses the configure AWS credentials action with that role.",
      "This is the recommended setup today. Leaked access keys are one of the most common causes of AWS breaches, and OIDC removes them completely.",
    ],
    code: `permissions:
  id-token: write
  contents: read

steps:
  - uses: actions/checkout@v4
  - uses: aws-actions/configure-aws-credentials@v4
    with:
      role-to-assume: arn:aws:iam::123456789012:role/github-deploy
      aws-region: eu-west-1
  - run: aws ecs update-service --cluster shop --service api --force-new-deployment`,
    example: "It works like a concert wristband. GitHub vouches for the workflow at the gate, AWS gives it a wristband that lasts for the show, and nobody ever gets a permanent ticket they could lose.",
    followUps: [
      {
        q: "What goes wrong if the trust policy is too loose?",
        a: "If the trust policy checks only the audience and not the subject claim, any GitHub repository could assume your role. Always limit the subject to your organization, repository and a branch or environment. For production, tie it to a GitHub environment that has required reviewers.",
      },
      {
        q: "How long do the temporary credentials last?",
        a: "By default the action asks for one hour, and you can set a shorter or longer session up to the role's maximum session duration. Keep it close to how long the deploy really takes. If the job runs longer, it simply asks again in a later step.",
      },
    ],
  },
  {
    id: "dotnet-on-lambda",
    level: "Intermediate",
    q: "How do you run .NET on AWS Lambda, and how do you reduce cold starts?",
    a: [
      "Lambda runs your code per request, with no servers to manage, and you pay only while it runs. AWS offers managed .NET runtimes for the LTS releases, and you can also run any version with a container image or a custom runtime.",
      "You can even host a whole ASP.NET Core minimal API in one function with the Lambda hosting package, which makes moving an existing API easy.",
      "A cold start happens when Lambda starts a new instance and your code has to load before it can answer. Reduce them with Native AOT, which starts much faster, with SnapStart, which restores a ready snapshot, or with more memory, which also brings more CPU. Keep the package small and avoid heavy work at startup.",
    ],
    code: `// dotnet add package Amazon.Lambda.AspNetCoreServer.Hosting
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAWSLambdaHosting(LambdaEventSource.HttpApi);

var app = builder.Build();
app.MapGet("/orders/{id}", (int id) => new { id, status = "shipped" });
app.Run();`,
    example: "A cold start is like the first coffee of the morning in an office. Someone has to switch the machine on and wait for it to heat up, and every cup after that is quick.",
    followUps: [
      {
        q: "What is provisioned concurrency, and when is it worth paying for?",
        a: "Provisioned concurrency keeps a set number of instances warm and ready at all times, so those requests never hit a cold start. You pay for those instances even when idle. Use it for user facing APIs with strict latency goals, and skip it for background jobs.",
      },
      {
        q: "What limits make Lambda a poor fit for some work?",
        a: "A single invocation can run for at most 15 minutes, and memory tops out around 10 GB. Long running jobs, steady heavy traffic or anything needing a persistent connection fit better on ECS. At constant high load, Lambda can also cost more than containers.",
      },
      {
        q: "What does Native AOT cost you in a .NET Lambda?",
        a: "Native AOT trims your app and compiles it ahead of time, so reflection heavy libraries and some serializers may break. You need source generated JSON serialization and a build on Linux for the target architecture. Test carefully, because some problems only show up at runtime.",
      },
    ],
  },
  {
    id: "codedeploy-strategies",
    level: "Intermediate",
    q: "What deployment strategies does CodeDeploy support?",
    a: [
      "CodeDeploy supports in place and blue green deployments, and for Lambda and ECS it can shift traffic gradually with canary or linear rollouts.",
      "In place updates the existing servers a few at a time. Blue green starts a new set of servers or tasks, moves traffic over, and keeps the old set for a quick rollback. Canary sends a small share like 10 percent first, waits, then sends the rest. Linear moves traffic in equal steps.",
      "Attach CloudWatch alarms to the deployment. If the error alarm fires during the rollout, CodeDeploy rolls back automatically before most users notice.",
    ],
    code: `# appspec.yml for ECS blue green
version: 0.0
Resources:
  - TargetService:
      Type: AWS::ECS::Service
      Properties:
        TaskDefinition: <TASK_DEFINITION>
        LoadBalancerInfo:
          ContainerName: shop-api
          ContainerPort: 8080`,
    example: "Say you ship a new pricing Lambda. With a canary of 10 percent for 5 minutes, one in ten checkouts uses the new code first, and if the error alarm fires CodeDeploy points the alias back before the other nine see it.",
    followUps: [
      {
        q: "How can you run smoke tests before real users reach the new version?",
        a: "For ECS and Lambda, CodeDeploy runs lifecycle hooks, which are Lambda functions you write. A hook before traffic shifts can call the new version through a test listener and fail the deployment if it misbehaves. For ECS blue green you can also send your own test traffic to a separate test port first.",
      },
      {
        q: "What is the downside of in place deployments?",
        a: "While servers update one batch at a time, you run with less capacity and with two versions side by side. Rollback means deploying the old version again, which is slow. Blue green costs more for a short time but gives you a much faster way back.",
      },
    ],
  },
  {
    id: "load-balancer-and-auto-scaling",
    level: "Intermediate",
    q: "How do load balancers and Auto Scaling keep an AWS app available?",
    a: [
      "An Application Load Balancer spreads requests across healthy instances in several availability zones. Auto Scaling adds instances when load grows and removes them when it drops.",
      "The load balancer runs health checks on each target and stops sending traffic to any that fail. Spreading across at least two availability zones means one data center going down does not take your app down.",
      "Target tracking is the easiest scaling policy. You pick a goal, like 50 percent CPU or 1,000 requests per target, and AWS adds or removes capacity to stay near it. Give your .NET app a health endpoint the load balancer can call.",
    ],
    code: `// Program.cs, endpoint for the load balancer health check
builder.Services.AddHealthChecks()
    .AddDbContextCheck<ShopDbContext>();

app.MapHealthChecks("/health");`,
    followUps: [
      {
        q: "Should the load balancer health check test the database?",
        a: "Be careful. If the database has a short hiccup, every instance fails its check at once and the load balancer has nobody healthy to send traffic to. Many teams keep the load balancer check light, checking only that the app runs, and watch dependencies with separate alarms.",
      },
      {
        q: "What happens to requests in flight when an instance is removed?",
        a: "The load balancer stops sending new requests and waits for the deregistration delay, 300 seconds by default, so open requests can finish. Your .NET app should handle the shutdown signal gracefully and finish its work. Lower the delay if your requests are always short, so deployments go faster.",
      },
    ],
  },
  {
    id: "static-site-s3-cloudfront",
    level: "Intermediate",
    q: "How do you host an Angular or React frontend on AWS?",
    a: [
      "Upload the built files to a private S3 bucket and serve them through CloudFront, the AWS content delivery network.",
      "CloudFront caches files close to your users and adds HTTPS with a free certificate. Keep the bucket private and let only CloudFront read it, using origin access control.",
      "Cache hashed files like main.abc123.js for a long time, but not index.html, so users always get the newest version. After each deploy, invalidate index.html in CloudFront. Amplify Hosting does all of this for you if you want less setup.",
    ],
    code: `npm run build
aws s3 sync dist/shop s3://shop-frontend --delete
aws cloudfront create-invalidation --distribution-id E1ABCDEF --paths "/index.html"`,
    followUps: [
      {
        q: "Why does a deep link like the orders page return an error, and how do you fix it?",
        a: "The browser asks S3 for a file at that path, which does not exist, because the route lives only in your Angular or React router. Set a CloudFront custom error response that returns index.html with a 200 status for 403 and 404 errors. A CloudFront Function that rewrites unknown paths to index.html works too.",
      },
      {
        q: "How does the frontend call your API without CORS trouble?",
        a: "Add the API as a second origin on the same CloudFront distribution and route a path like api to it. The browser then sees one domain for both, so no cross origin request happens. Turn off caching on the API path, or cache only safe GET responses.",
      },
    ],
  },
  {
    id: "observability-xray-opentelemetry",
    level: "Advanced",
    q: "How do you trace a request across services on AWS?",
    a: [
      "Use distributed tracing. Each request gets a trace ID that travels through every service it touches, so you see the full path and where the time goes.",
      "The modern way is OpenTelemetry. Instrument your .NET app with the OpenTelemetry SDK and send traces through the AWS Distro for OpenTelemetry collector to X Ray or CloudWatch. Your code stays standard and portable.",
      "Combine traces with logs and metrics. Put the trace ID in every log line, so you can jump from a slow trace straight to its logs.",
    ],
    code: `builder.Services.AddOpenTelemetry()
    .WithTracing(t => t
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddOtlpExporter());   // to the ADOT collector`,
    example: "A trace is like a parcel tracking number. Every depot the order passes through, the API, the payment service and the queue worker, scans the same number, so you see exactly where it sat for four seconds.",
    followUps: [
      {
        q: "How does the trace ID cross a message queue like SQS?",
        a: "HTTP calls carry it in a standard header automatically, but a queue message needs it added as a message attribute. The OpenTelemetry instrumentation for the AWS SDK can inject and read it for you. Without that, the trace breaks into two unrelated pieces at the queue.",
      },
      {
        q: "Do you keep every trace?",
        a: "Usually not, because tracing every request at high volume costs a lot. Use sampling, for example keep 5 percent of normal traffic. Tail sampling in the collector can keep every trace that had an error or was slow, which are the ones you care about.",
      },
    ],
  },
  {
    id: "multi-account-strategy",
    level: "Advanced",
    q: "Why do companies use many AWS accounts, and how do you manage them?",
    a: [
      "Separate accounts for dev, test and production give you a hard wall between them. A mistake or a breach in dev cannot touch production, and costs are easy to split.",
      "AWS Organizations groups the accounts, and Control Tower sets them up with guardrails. Service control policies block risky actions everywhere, like turning off CloudTrail or using regions you do not allow.",
      "People sign in once through IAM Identity Center and switch into roles per account. Pipelines usually run in a tools account and assume a deploy role in each target account.",
    ],
    example: "Think of accounts as separate flats in one building instead of rooms in one flat. A fire in the dev flat stays behind its walls, and each flat gets its own electricity bill.",
    followUps: [
      {
        q: "Does a service control policy grant any permissions?",
        a: "No. A service control policy only sets the maximum permissions for accounts under it. A user still needs an IAM policy that allows the action, and the SCP can only take rights away. Also note that SCPs do not apply to the management account, so keep workloads out of it.",
      },
      {
        q: "How does a pipeline in a tools account deploy into the production account?",
        a: "The production account has a deploy role whose trust policy allows only the pipeline's role in the tools account to assume it. The pipeline assumes that role for the deploy step and gets temporary credentials there. Shared resources like the artifact bucket and its KMS key must also allow access from the production account.",
      },
    ],
  },
  {
    id: "aws-security-in-cicd",
    level: "Advanced",
    q: "How do you secure a CI/CD pipeline on AWS?",
    a: [
      "Give the pipeline its own roles with least privilege, use temporary credentials only, and add checks that stop bad code and bad infrastructure before they ship.",
      "Use OIDC or CodePipeline service roles instead of access keys. Scan dependencies and container images, and scan your infrastructure code with tools like cfn nag or Checkov. Require manual approval for production.",
      "Log everything. CloudTrail records every API call, so you can see who changed what. GuardDuty watches for unusual activity, and Security Hub gives you one view of findings across all accounts.",
    ],
    example: "Say a pull request opens a security group to the whole internet on the database port. Checkov fails the build on that change, so the mistake never reaches the account.",
    followUps: [
      {
        q: "Why is the deploy role itself a target for attackers?",
        a: "The deploy role can usually create and change many resources, so whoever controls it controls production. Limit what it can do with a permissions boundary, and restrict who and what can assume it. Watch CloudTrail for that role being used outside pipeline runs.",
      },
      {
        q: "How do you keep a build that runs untrusted code away from production?",
        a: "Run pull request builds in a separate CodeBuild project with a role that has no deploy rights and no access to production secrets. Only builds from the protected main branch use the deploy role. Network isolation in a private VPC with limited outbound access adds another layer.",
      },
    ],
  },
  {
    id: "rollback-on-aws",
    level: "Advanced",
    q: "A release on AWS broke production. How do you roll back?",
    a: [
      "Restore service first, then look for the cause. The fastest path depends on what you deployed.",
      "With CodeDeploy blue green, stop the deployment and traffic returns to the old set. With ECS, update the service to the previous task definition revision. With Lambda, point the alias back to the previous version. CloudFormation rolls back failed stack updates by itself.",
      "Prepare before you need it. Keep old images and versions, make database changes backward compatible, and wire CloudWatch alarms to automatic rollback. Afterwards, run a blameless postmortem and add the check that would have caught the problem.",
    ],
    code: `# ECS, go back to the previous task definition
aws ecs update-service --cluster shop --service api --task-definition shop-api:41

# Lambda, point the live alias back to version 7
aws lambda update-alias --function-name orders --name live --function-version 7`,
    followUps: [
      {
        q: "What if the CloudFormation rollback itself fails?",
        a: "The stack can get stuck in a failed rollback state, often because someone changed a resource by hand. You then fix the cause and continue the rollback, and you can tell CloudFormation to skip resources it cannot roll back. This is one more reason to stop people from editing stack resources in the console.",
      },
      {
        q: "How does the ECS deployment circuit breaker help?",
        a: "The circuit breaker watches a rolling deployment, and if new tasks keep failing to start or pass health checks, it stops the rollout. With rollback turned on, ECS returns to the last working deployment by itself. It catches crashing containers, but not a version that runs and returns wrong answers, so you still need alarms.",
      },
    ],
  },
  {
    id: "aws-cost-optimization",
    level: "Advanced",
    q: "How do you keep AWS costs down?",
    a: [
      "Measure first, then cut waste, then commit to steady usage. Cost Explorer and budgets with alerts show you where the money goes.",
      "Tag resources by team and environment. Right size instances that sit mostly idle, shut down dev environments at night, and delete unused volumes, snapshots and old images. Graviton instances, which use ARM chips, run .NET well and usually cost less.",
      "For steady load, Savings Plans or Reserved Instances cut the price a lot. Spot instances are much cheaper for work that can be stopped at any time, like batch jobs and build agents.",
    ],
    example: "Say dev and test run 24 hours a day but the team works 10 hours on weekdays. A schedule that stops them nights and weekends cuts their compute bill by roughly two thirds.",
    followUps: [
      {
        q: "What is the difference between Compute Savings Plans and Reserved Instances?",
        a: "Both trade a one or three year commitment for a lower price. Reserved Instances are tied to an instance family in a region, while Compute Savings Plans commit to a dollar amount per hour and apply across EC2, Fargate and Lambda. Savings Plans are more flexible, so most teams start there.",
      },
      {
        q: "Which hidden costs surprise teams most often?",
        a: "Data transfer, especially NAT gateway traffic and cross zone or cross region traffic, is a common surprise. Others are logs with no retention, unattached volumes and old snapshots. Check Cost Explorer by usage type, not only by service, to find them.",
      },
    ],
  },
  {
    id: "well-architected-framework",
    level: "Advanced",
    q: "What is the AWS Well Architected Framework?",
    a: [
      "It is AWS's guide for judging a cloud design. It looks at six pillars and asks a set of questions for each.",
      "The pillars are operational excellence, security, reliability, performance efficiency, cost optimization and sustainability. The free Well Architected Tool walks your team through the questions and lists risks to fix.",
      "In a design interview, use the pillars as a checklist. Mention how you would monitor the system, secure it, survive a zone failure, scale it, and keep the cost reasonable.",
    ],
    example: "Say you design an order system in an interview. You walk the pillars out loud, with alarms and runbooks, IAM roles and encryption, two availability zones, autoscaling, and Graviton with Savings Plans.",
    followUps: [
      {
        q: "How do you handle trade offs between pillars?",
        a: "Pillars often pull against each other. Running in three regions improves reliability but raises cost, so you match the design to the business need, like how much downtime the business can accept. Say the trade off out loud in an interview and explain why you chose it.",
      },
      {
        q: "What are Well Architected lenses?",
        a: "Lenses add questions for a specific kind of workload, like serverless or SaaS. You apply them on top of the general framework in the Well Architected Tool. They help when the general questions miss things that matter for your type of system.",
      },
    ],
  },
];

export default questions;
