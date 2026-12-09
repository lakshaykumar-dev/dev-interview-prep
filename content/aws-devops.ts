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
  },
  {
    id: "codebuild-buildspec",
    level: "Basic",
    q: "What is CodeBuild, and what goes in a buildspec file?",
    a: [
      "CodeBuild is a managed build service. It starts a fresh container, runs your build commands and shuts down, and you pay only for the minutes you use.",
      "The buildspec.yml file in your repo tells it what to do. It has phases like install, pre build, build and post build, plus the artifacts to keep and optional reports for test results.",
      "Use a local cache for NuGet packages to speed up builds. Store secrets in Secrets Manager or Parameter Store and reference them from the buildspec, never as plain text.",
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
  },
  {
    id: "dotnet-on-lambda",
    level: "Intermediate",
    q: "How do you run .NET on AWS Lambda, and how do you reduce cold starts?",
    a: [
      "Lambda runs your code per request, with no servers to manage, and you pay only while it runs. AWS offers managed .NET runtimes for the LTS releases, and you can also run any version with a container image or a custom runtime.",
      "You can even host a whole ASP.NET Core minimal API in one function with the Lambda hosting package, which makes moving an existing API easy.",
      "Cold starts happen when Lambda starts a new instance. Reduce them with Native AOT, which starts much faster, with SnapStart, which restores a ready snapshot, or with more memory, which also brings more CPU. Keep the package small and avoid heavy work at startup.",
    ],
    code: `// dotnet add package Amazon.Lambda.AspNetCoreServer.Hosting
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAWSLambdaHosting(LambdaEventSource.HttpApi);

var app = builder.Build();
app.MapGet("/orders/{id}", (int id) => new { id, status = "shipped" });
app.Run();`,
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
  },
];

export default questions;
