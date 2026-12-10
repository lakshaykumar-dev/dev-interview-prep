import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-is-azure-devops",
    level: "Basic",
    q: "What is Azure DevOps, and what services does it include?",
    a: [
      "Azure DevOps is Microsoft's set of tools for planning, building, testing and shipping software. It covers the whole path from a work item to a running app.",
      "It has five services. Boards tracks work items, sprints and bugs. Repos hosts Git repositories with pull requests. Pipelines builds, tests and deploys your code. Test Plans handles manual and exploratory testing. Artifacts hosts private NuGet and npm packages.",
      "You can use each service alone. Many teams keep code on GitHub and still use Azure Pipelines or Boards. Do not mix it up with Azure itself. Azure DevOps ships your app, and Azure is the cloud the app often runs on.",
    ],
    example: "Picture one feature from start to finish. A user story sits on the Boards backlog, the code lands in Repos through a pull request, Pipelines builds and deploys it, and a tester signs it off in Test Plans.",
    followUps: [
      {
        q: "What is the difference between Azure DevOps Services and Azure DevOps Server?",
        a: "Azure DevOps Services is the cloud version that Microsoft hosts and updates for you. Azure DevOps Server is the version you install and run on your own machines, often for strict compliance or air gapped networks. The cloud version gets new features first, so most teams pick it unless a rule forces them to self host.",
      },
      {
        q: "How do you link a commit or pull request to a work item?",
        a: "Mention the work item number with a hash sign in the commit message or pull request title, or link it in the pull request panel. The work item then shows the commits, builds and releases that touched it. A branch policy can require a linked work item on every pull request, which gives you traceability for audits.",
      },
    ],
  },
  {
    id: "yaml-vs-classic-pipelines",
    level: "Basic",
    q: "What is the difference between YAML pipelines and classic pipelines?",
    a: [
      "YAML pipelines live as a file in your repo, next to your code. Classic pipelines are built by clicking through the web UI.",
      "YAML wins for most teams. The pipeline goes through pull requests and code review, every change has history, and each branch can carry its own version. You can also reuse steps with templates.",
      "Classic pipelines still work, but Microsoft puts new features into YAML first. For new projects, always pick YAML.",
    ],
    code: `# azure-pipelines.yml
trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-latest

steps:
  - task: UseDotNet@2
    inputs:
      version: 10.0.x
  - script: dotnet build -c Release
  - script: dotnet test -c Release --no-build`,
    followUps: [
      {
        q: "How would you move an existing classic pipeline to YAML?",
        a: "For a classic build, open it and use the View YAML option on each job to get a starting file, then clean it up and commit it. Classic release pipelines have no export, so you rebuild them as stages with deployment jobs and environments. Run the old and new pipelines side by side for a few releases before you turn the classic one off.",
      },
      {
        q: "Can a pull request change the pipeline that validates it?",
        a: "Yes, because the YAML comes from the branch being built. That is a strength for trying changes, but it also means someone could edit the pipeline to skip tests. Approvals, checks and required templates on environments protect production, because those live outside the YAML file.",
      },
    ],
  },
  {
    id: "pipeline-structure",
    level: "Basic",
    q: "How is an Azure pipeline structured into stages, jobs and steps?",
    a: [
      "A pipeline holds stages, a stage holds jobs, and a job holds steps. Each level has its own purpose.",
      "Stages are the big phases, like Build, Test and Deploy to Production. Jobs run on an agent, and jobs in one stage can run in parallel. Steps are the single commands or tasks inside a job, and they run in order on the same machine.",
      "Use dependsOn and conditions to control the flow. A typical pipeline builds once, publishes the output as an artifact, and later stages deploy that same artifact to each environment.",
    ],
    code: `stages:
  - stage: Build
    jobs:
      - job: Build
        steps:
          - script: dotnet publish -c Release -o $(Build.ArtifactStagingDirectory)
          - publish: $(Build.ArtifactStagingDirectory)
            artifact: app

  - stage: Deploy
    dependsOn: Build
    condition: succeeded()
    jobs:
      - deployment: Web
        environment: production
        strategy:
          runOnce:
            deploy:
              steps:
                - download: current
                  artifact: app`,
    example: "Think of a restaurant order. The stages are prep, cook and serve, the jobs are the cooks working side by side, and the steps are each cook's recipe lines done in order.",
    followUps: [
      {
        q: "Why build once and deploy the same artifact, instead of building again for each environment?",
        a: "A second build can pull a newer package or use a different tool version, so what you tested is not what you ship. Deploying the same artifact everywhere means production runs the exact bits that passed testing. Only the configuration changes between environments.",
      },
      {
        q: "How do you pass a value from one job to a later job?",
        a: "Set an output variable in a step with the isOutput option, then read it in the later job through the dependencies of that job. Files do not carry over, because each job can run on a different agent. For files, publish them as a pipeline artifact and download them in the later job.",
      },
    ],
  },
  {
    id: "agents-hosted-vs-self-hosted",
    level: "Basic",
    q: "What is the difference between Microsoft hosted and self hosted agents?",
    a: [
      "An agent is the machine that runs your pipeline jobs. Microsoft hosted agents are fresh virtual machines that Microsoft manages. Self hosted agents are machines you install and look after yourself.",
      "Microsoft hosted agents are easy, always clean and come with common tools installed. The downsides are a time limit per job, no saved cache between runs, and no direct access to your private network.",
      "Pick self hosted when you need to reach private resources, need special tools or hardware, or want faster builds with a warm cache. Managed DevOps Pools sit in the middle. Microsoft runs the machines, but they live inside your own virtual network.",
    ],
    example: "A Microsoft hosted agent is like a hotel room. It is clean every time, but you bring nothing with you. A self hosted agent is your own flat, where your tools and cache wait for you, but you clean and fix it yourself.",
    followUps: [
      {
        q: "How do you speed up builds on Microsoft hosted agents if nothing is cached?",
        a: "Use the Cache task to save and restore folders like the NuGet packages folder between runs, keyed on a hash of your lock or project files. Turn on NuGet lock files so the key changes only when dependencies change. You can also split slow test suites into parallel jobs.",
      },
      {
        q: "What security risks come with self hosted agents?",
        a: "A self hosted agent keeps state between runs, so one pipeline can leave files or tools that affect the next. If it runs pipelines from forks or untrusted branches, that code runs inside your network. Run agents with a low privilege account, keep them patched, and use separate pools for production deployments.",
      },
    ],
  },
  {
    id: "variables-and-secrets",
    level: "Basic",
    q: "How do you handle variables and secrets in Azure Pipelines?",
    a: [
      "Put plain settings in pipeline variables or variable groups, and keep secrets in Azure Key Vault linked to a variable group.",
      "Variable groups share values across many pipelines, like the API URL for each environment. Mark a variable as secret and Azure Pipelines hides it in the logs, and it never appears in the YAML file.",
      "Never commit secrets to the repo. Linking a variable group to Key Vault means you rotate a secret in one place and every pipeline picks up the new value on the next run.",
    ],
    code: `variables:
  - group: shop-production       # linked to Key Vault
  - name: buildConfiguration
    value: Release

steps:
  - script: dotnet build -c $(buildConfiguration)
  - script: ./migrate.sh
    env:
      DB_PASSWORD: $(DbPassword)  # secrets must be mapped in explicitly`,
    followUps: [
      {
        q: "Why must secret variables be mapped into a script by hand?",
        a: "Azure Pipelines does not put secret variables into the environment of a script automatically. That stops every tool in the job from seeing every secret by accident. You map only the secrets a step needs, as the code shows, so the blast radius stays small.",
      },
      {
        q: "Does log masking fully protect a secret?",
        a: "No. Masking only hides the exact secret text in the logs. If a script prints the secret base64 encoded, reversed or split up, it shows in plain text. Treat masking as a safety net and avoid printing secrets at all.",
      },
    ],
  },
  {
    id: "branch-policies",
    level: "Basic",
    q: "What are branch policies in Azure Repos?",
    a: [
      "Branch policies protect important branches like main. Nobody can push straight to them, so every change goes through a pull request that has to pass your rules.",
      "Common rules include a minimum number of reviewers, linked work items, resolved comments, and a build validation pipeline that must pass before merge.",
      "Build validation is the most useful one. It runs your build and tests on every pull request, so broken code never reaches main.",
    ],
    example: "Say a developer adds a change that breaks two unit tests. The build validation run fails on the pull request, the merge button stays locked, and main stays green.",
    followUps: [
      {
        q: "Who can bypass branch policies, and should anyone?",
        a: "Users with the bypass permission can complete a pull request or push without meeting the rules. Keep that permission for a very small group and only for emergencies. Every bypass is recorded, so review them, because a habit of bypassing makes the policies useless.",
      },
      {
        q: "How do you make sure the right experts review a change?",
        a: "Add automatically included reviewers for certain paths. For example, any change under the database folder can require someone from the data team. This keeps expert review where it matters without slowing every pull request.",
      },
    ],
  },
  {
    id: "service-connections",
    level: "Intermediate",
    q: "What is a service connection, and how should you authenticate to Azure?",
    a: [
      "A service connection stores how your pipeline logs in to an outside system, like an Azure subscription, a container registry or a Kubernetes cluster.",
      "For Azure, use workload identity federation. The pipeline gets a short lived token through OpenID Connect, so there is no client secret to store, leak or rotate. Convert older connections that use a secret.",
      "Give the identity behind the connection only the access it needs, like Contributor on one resource group instead of Owner on the whole subscription. Also restrict which pipelines may use each connection.",
    ],
    code: `- task: AzureCLI@2
  inputs:
    azureSubscription: shop-prod-connection   # federated, no secret
    scriptType: bash
    scriptLocation: inlineScript
    inlineScript: az webapp list -g shop-prod -o table`,
    example: "Workload identity federation works like a visitor badge at reception. Instead of carrying a permanent key to the building, the pipeline shows who it is each time and gets a badge that stops working within the hour.",
    followUps: [
      {
        q: "Why is a client secret in a service connection a problem?",
        a: "A client secret is a long lived password that works from anywhere until it expires. Someone has to rotate it, and when it expires unnoticed, deployments suddenly fail. Federation removes the secret, so there is nothing to steal and nothing to rotate.",
      },
      {
        q: "How would you stop a dev pipeline from using the production service connection?",
        a: "Turn off the option that grants access to all pipelines, and authorize only the production release pipeline. You can also add approvals and checks on the connection itself. Use separate connections and separate identities per environment, so a dev identity has no rights in production anyway.",
      },
    ],
  },
  {
    id: "environments-and-approvals",
    level: "Intermediate",
    q: "How do you add approvals before deploying to production?",
    a: [
      "Create an environment called production and add checks to it. Every deployment job that targets that environment pauses until the checks pass.",
      "Checks include manual approval by named people, business hours windows, a required template, and Azure Monitor alerts that must be quiet. They live on the environment, so nobody can skip them by editing the YAML.",
      "Environments also give you a deployment history, so you see exactly which build is running where and who approved it.",
    ],
    code: `- stage: Production
  jobs:
    - deployment: Deploy
      environment: production   # approvals and checks live here
      strategy:
        runOnce:
          deploy:
            steps:
              - script: echo deploying`,
    followUps: [
      {
        q: "Can the person who started the run also approve it?",
        a: "By default, yes. You can change the approval settings so the person who triggered the run cannot approve it. Turn that on for production to enforce a four eyes rule.",
      },
      {
        q: "What happens if nobody approves the deployment?",
        a: "The run waits until the approval timeout, which you set on the check, and then the stage fails. Nothing is deployed. Set a sensible timeout so old runs do not hang around and get approved days later by mistake.",
      },
    ],
  },
  {
    id: "pipeline-templates",
    level: "Intermediate",
    q: "How do you reuse pipeline logic with templates?",
    a: [
      "Move shared steps, jobs or stages into a template file, then include it from many pipelines with parameters.",
      "One build template can serve every .NET service in your company. You fix a problem once and every pipeline gets the fix. Templates can live in a separate repo that all teams reference.",
      "Extends templates go further. A required extends template forces every pipeline to wrap its work in your approved security steps, which is how platform teams enforce standards.",
    ],
    code: `# templates/dotnet-build.yml
parameters:
  - name: project
    type: string

steps:
  - script: dotnet restore \${{ parameters.project }}
  - script: dotnet build \${{ parameters.project }} -c Release --no-restore
  - script: dotnet test \${{ parameters.project }} -c Release --no-build

# azure-pipelines.yml
steps:
  - template: templates/dotnet-build.yml
    parameters:
      project: src/Shop.Api/Shop.Api.csproj`,
    followUps: [
      {
        q: "How do you stop a template change in a shared repo from breaking every pipeline at once?",
        a: "Reference the template repo at a fixed tag or branch, not the moving main branch. Teams then move to the new version when they are ready. Test template changes on a few pipelines first, the same way you would release a library.",
      },
      {
        q: "What is the difference between template expressions and runtime variables?",
        a: "Template expressions, written with a dollar sign and double braces, are filled in when the pipeline is compiled, before any job runs. Runtime variables get their values while the pipeline runs. So you can use template expressions to add or remove whole steps, but they cannot see values that a script sets during the run.",
      },
    ],
  },
  {
    id: "deployment-slots",
    level: "Intermediate",
    q: "How do App Service deployment slots give you zero downtime releases?",
    a: [
      "A slot is a live copy of your web app with its own URL. You deploy to a staging slot, test it, then swap it with production.",
      "The swap warms up the new version first, then switches traffic over in one step, so users never see a cold start or an error. If something goes wrong, swap back and the old version is live again in seconds.",
      "Mark settings like connection strings as slot settings, so they stay with the slot and do not move during the swap. That keeps staging pointed at the staging database.",
    ],
    code: `- task: AzureWebApp@1
  inputs:
    azureSubscription: shop-prod-connection
    appName: shop-api
    deployToSlotOrASE: true
    resourceGroupName: shop-prod
    slotName: staging
    package: $(Pipeline.Workspace)/app

- task: AzureAppServiceManage@0
  inputs:
    azureSubscription: shop-prod-connection
    action: Swap Slots
    webAppName: shop-api
    resourceGroupName: shop-prod
    sourceSlot: staging`,
    example: "It works like a theatre with two stages. The next act sets up and rehearses behind the curtain, and when it is ready the stages rotate, so the audience never sees an empty stage.",
    followUps: [
      {
        q: "Which App Service plans support slots, and do they cost extra?",
        a: "Slots need the Standard tier or higher. They run on the same App Service plan as production, so they share its CPU and memory and add no separate plan cost. A busy staging slot can slow production, so keep heavy load tests off it or scale the plan up.",
      },
      {
        q: "How do you warm up the new version properly before the swap?",
        a: "App Service calls your site root by default before it swaps. You can set a custom warm up path through app settings, for example a health endpoint that touches the database and caches. Make that endpoint do the real startup work, so the first user request is fast.",
      },
    ],
  },
  {
    id: "infrastructure-as-code-azure",
    level: "Intermediate",
    q: "What are ARM, Bicep and Terraform, and which do you choose?",
    a: [
      "All three describe your Azure resources in code, so you create and change infrastructure through files and pull requests instead of clicking in the portal.",
      "ARM templates are Azure's native JSON format, and they are long and hard to read. Bicep is a cleaner language that compiles to ARM, gets new Azure features on day one and needs no state file. Terraform works across many clouds and tracks what it created in a state file.",
      "Pick Bicep for an Azure only shop. Pick Terraform when you also run on AWS or other clouds, or your team already knows it. Either way, run a what if or plan step in the pipeline so reviewers see changes before they apply.",
    ],
    code: `// main.bicep
param location string = resourceGroup().location

resource plan 'Microsoft.Web/serverfarms@2024-04-01' = {
  name: 'shop-plan'
  location: location
  sku: { name: 'P1v3' }
}

resource app 'Microsoft.Web/sites@2024-04-01' = {
  name: 'shop-api'
  location: location
  identity: { type: 'SystemAssigned' }
  properties: { serverFarmId: plan.id, httpsOnly: true }
}

// az deployment group what-if -g shop-prod -f main.bicep`,
    followUps: [
      {
        q: "Where do you keep the Terraform state file, and why does it matter?",
        a: "Keep it in a remote backend like an Azure Storage account, never on a laptop or in Git. The backend locks the state while one run applies, so two pipelines cannot change the same resources at once. The state can hold secrets in plain text, so restrict access to that storage account.",
      },
      {
        q: "What is drift, and how do you handle it?",
        a: "Drift is when someone changes a resource in the portal, so it no longer matches your code. A scheduled plan or what if run shows the difference. Either bring the change into code or let the next deployment overwrite it, and limit portal write access so drift stays rare.",
      },
    ],
  },
  {
    id: "managed-identity",
    level: "Intermediate",
    q: "What is a managed identity, and why use it?",
    a: [
      "A managed identity gives your Azure app its own identity in Microsoft Entra ID, so it can reach other Azure services without any password or key in your config.",
      "Your App Service gets an identity, you grant it access to Key Vault, SQL or Storage, and the Azure SDK picks up a token automatically. Nothing to store, nothing to leak and nothing to rotate.",
      "System assigned identities live and die with one resource. User assigned identities are separate resources you can share across several apps. In code, DefaultAzureCredential uses your own login on your laptop and the managed identity in Azure, so the same code runs in both.",
    ],
    code: `using Azure.Identity;
using Azure.Security.KeyVault.Secrets;

var client = new SecretClient(
    new Uri("https://shop-kv.vault.azure.net/"),
    new DefaultAzureCredential());   // managed identity in Azure

KeyVaultSecret secret = await client.GetSecretAsync("PaymentApiKey");`,
    example: "A managed identity is like an employee badge that the building issues and renews for you. Your app never carries a key, it just shows its badge and the doors it is allowed through open.",
    followUps: [
      {
        q: "When would you pick a user assigned identity over a system assigned one?",
        a: "Pick user assigned when several apps need the same access, or when you want to grant permissions before the app exists. It also survives when you delete and recreate the app, so role assignments stay in place. System assigned is simpler for a single app with its own access.",
      },
      {
        q: "Is DefaultAzureCredential a good choice in production?",
        a: "It works, but it tries a chain of credential types in order, which can add startup delay and pick up an identity you did not expect. Many teams use it locally and switch to ManagedIdentityCredential in production. Either way, test in a real Azure environment, not only on your laptop.",
      },
    ],
  },
  {
    id: "key-vault-in-aspnet-core",
    level: "Intermediate",
    q: "How do you load secrets from Key Vault into an ASP.NET Core app?",
    a: [
      "Add Key Vault as a configuration source. Your secrets then show up in IConfiguration just like values from appsettings.json.",
      "Key Vault secret names cannot hold a colon, so you write a double dash where the colon goes, as the code below shows. Combined with a managed identity, no secret ever touches your code or your pipeline.",
      "For local development keep using user secrets. Only production reads from Key Vault.",
    ],
    code: `// dotnet add package Azure.Extensions.AspNetCore.Configuration.Secrets
using Azure.Identity;

var builder = WebApplication.CreateBuilder(args);

if (builder.Environment.IsProduction())
{
    builder.Configuration.AddAzureKeyVault(
        new Uri("https://shop-kv.vault.azure.net/"),
        new DefaultAzureCredential());
}

// secret named ConnectionStrings--Default in Key Vault
var conn = builder.Configuration.GetConnectionString("Default");`,
    followUps: [
      {
        q: "What happens when you rotate a secret in Key Vault while the app runs?",
        a: "By default the provider loads secrets once at startup, so the app keeps the old value until it restarts. You can set a reload interval in the provider options to refresh secrets on a schedule. Read the value through IOptionsMonitor or IConfiguration each time, not into a static field at startup.",
      },
      {
        q: "What are Key Vault references in App Service, and how do they compare?",
        a: "A Key Vault reference is an app setting whose value points to a secret in Key Vault. App Service fetches the secret with the app's managed identity and hands it to your app as a normal setting. It needs no code change, but your app only sees new values after App Service refreshes them, so the code based provider gives you more control.",
      },
    ],
  },
  {
    id: "app-service-vs-container-apps-vs-aks",
    level: "Intermediate",
    q: "When do you choose App Service, Container Apps or AKS?",
    a: [
      "App Service runs web apps and APIs with the least effort. Container Apps runs containers without managing Kubernetes. AKS gives you full Kubernetes when you need its control.",
      "App Service suits a few web apps and APIs, with slots, autoscale and easy setup. Container Apps suits microservices and background workers, scales to zero, and has Dapr and KEDA built in. Dapr is a set of building blocks for service calls and messaging, and KEDA scales on events like queue length. AKS suits big platforms that need custom networking, operators or many teams on one cluster.",
      "Start with the simplest one that fits. Many teams move from App Service to Container Apps as they split into services, and only reach for AKS when they truly need Kubernetes features. Azure Functions fits small event driven jobs.",
    ],
    example: "Say you run one Orders API and an Angular site. App Service is enough. Later you split into eight services plus a queue worker that should sleep when the queue is empty, and Container Apps fits better.",
    followUps: [
      {
        q: "What does scale to zero cost you?",
        a: "When no replica runs, the first request has to wait for a container to start, which can take a few seconds for a .NET app. For user facing APIs, keep a minimum of one replica. Scale to zero fits background workers and internal tools where a short delay is fine.",
      },
      {
        q: "What extra work does AKS bring compared to Container Apps?",
        a: "With AKS you own cluster upgrades, node pools, ingress, network policies and often a service mesh. You also need people who know Kubernetes well. Container Apps hides all of that, so you trade control for less work.",
      },
    ],
  },
  {
    id: "build-and-push-to-acr",
    level: "Intermediate",
    q: "How do you build a Docker image and push it to Azure Container Registry in a pipeline?",
    a: [
      "Use the Docker task with a service connection to your registry. It builds the image, tags it, and pushes it in one step.",
      "Tag every image with the build ID or the Git commit, never only latest. That way you know exactly which code each running container holds, and rolling back means deploying an older tag.",
      "For .NET you can skip the Dockerfile and let dotnet publish build the container image for you. Scan images for known vulnerabilities before they reach production.",
    ],
    code: `- task: Docker@2
  inputs:
    containerRegistry: shop-acr-connection
    repository: shop-api
    command: buildAndPush
    Dockerfile: src/Shop.Api/Dockerfile
    tags: |
      $(Build.BuildId)
      $(Build.SourceVersion)`,
    followUps: [
      {
        q: "How does the app pull images from ACR without a registry password?",
        a: "Give the app's managed identity the AcrPull role on the registry. App Service, Container Apps and AKS can all pull with that identity. Then turn off the registry admin user, so no shared password exists at all.",
      },
      {
        q: "How do you keep the image small and fast to build?",
        a: "Use a multi stage Dockerfile that builds with the SDK image and copies only the published output into a small runtime image. Copy the project files and restore before copying the rest of the code, so Docker caches the restore layer. Chiseled or Alpine based .NET images cut the size further.",
      },
    ],
  },
  {
    id: "application-insights-monitoring",
    level: "Intermediate",
    q: "How do you monitor a .NET app in Azure?",
    a: [
      "Send logs, metrics and traces to Application Insights, which is part of Azure Monitor. You then see requests, failures, slow calls and dependencies in one place.",
      "For new apps, use the Azure Monitor OpenTelemetry distro. One line in Program.cs collects requests, SQL calls, HTTP calls and exceptions automatically, and it follows the open OpenTelemetry standard.",
      "Then set up alerts on things users feel, like error rate and response time, not only CPU. Log Analytics lets you query everything with KQL, the Kusto Query Language, when you investigate a problem.",
    ],
    code: `// dotnet add package Azure.Monitor.OpenTelemetry.AspNetCore
builder.Services.AddOpenTelemetry().UseAzureMonitor();
// reads APPLICATIONINSIGHTS_CONNECTION_STRING from config

// KQL in Log Analytics, the slowest endpoints today
// requests
// | where timestamp > ago(1d)
// | summarize p95 = percentile(duration, 95) by name
// | top 10 by p95`,
    example: "Say users report a slow checkout. In Application Insights you open one slow request and see that 2 of its 3 seconds went to a single SQL query, so you know where to look before you touch any code.",
    followUps: [
      {
        q: "Why alert on the 95th percentile instead of the average response time?",
        a: "An average hides the slow tail. If most requests take 100 milliseconds and a few take 10 seconds, the average still looks fine. The 95th percentile shows what your slowest real users feel.",
      },
      {
        q: "How do you keep Application Insights costs under control?",
        a: "Turn on sampling so you keep a share of traces rather than every one. Lower the log level for chatty categories and drop health check requests from telemetry. Set a daily cap on the workspace as a last safety net.",
      },
    ],
  },
  {
    id: "github-actions-vs-azure-pipelines",
    level: "Intermediate",
    q: "Should you use GitHub Actions or Azure Pipelines?",
    a: [
      "Both build and deploy .NET apps to Azure well. The choice usually follows where your code lives and what your company already uses.",
      "GitHub Actions fits best when your code is on GitHub. It has a huge marketplace and tight pull request integration, and Microsoft puts much of its new DevOps investment there. Azure Pipelines fits teams already on Azure DevOps, with mature environments, approvals and Test Plans.",
      "In an interview, show you can work with either. The ideas are the same. Triggers, jobs, secrets, environments and approvals exist in both with different names.",
    ],
    example: "A pipeline stage with jobs in Azure Pipelines maps closely to a workflow with jobs in GitHub Actions. A variable group maps to repository or environment secrets, and an Azure Pipelines environment maps to a GitHub environment with required reviewers.",
    followUps: [
      {
        q: "How does GitHub Actions deploy to Azure without a stored secret?",
        a: "Set up a federated credential on an Entra app registration or user assigned managed identity that trusts your repo and branch or environment. The azure login action then swaps the GitHub OIDC token for an Azure token. It is the same idea as workload identity federation in Azure Pipelines.",
      },
      {
        q: "What is a risk of using marketplace actions?",
        a: "A third party action runs with your workflow's permissions and secrets. If its author changes the code behind a version tag, your workflow runs the new code. Pin third party actions to a full commit hash and give the workflow token only the permissions it needs.",
      },
    ],
  },
  {
    id: "blue-green-and-canary-on-azure",
    level: "Advanced",
    q: "How do you do blue green and canary deployments on Azure?",
    a: [
      "Blue green runs two full copies of your app and switches all traffic at once. Canary sends a small share of traffic to the new version first and grows it while you watch the metrics.",
      "On App Service, slots give you blue green with a swap, and traffic routing lets you send a small percent to the staging slot for a canary. On Container Apps, revisions split traffic by percentage. On AKS, a service mesh or ingress controller splits traffic.",
      "The real skill is deciding when to roll forward or back. Watch error rate and latency in Application Insights during the rollout, and roll back automatically when they cross a limit.",
    ],
    code: `# send 10 percent of traffic to the new Container Apps revision
az containerapp ingress traffic set \\
  --name shop-api --resource-group shop-prod \\
  --revision-weight shop-api--v1=90 shop-api--v2=10`,
    example: "A canary works like a restaurant testing a new dish on two tables before adding it to the menu. If those diners complain, only two tables had a bad night, not the whole room.",
    followUps: [
      {
        q: "How do you keep one user on the same version during a canary?",
        a: "Without sticky routing, a user can bounce between versions on each request and see odd behavior. Container Apps supports session affinity, and App Service traffic routing sets a cookie that keeps a user on one slot. Feature flags targeted by user give you even finer control.",
      },
      {
        q: "What makes blue green hard when a database is involved?",
        a: "Both versions talk to the same database during the switch, and the old one must still work after you roll back. So schema changes must be backward compatible, using the expand and contract pattern. You add new structures first and remove old ones only after the old version is gone for good.",
      },
      {
        q: "How large should the canary share be, and how long do you wait?",
        a: "Start small, like 5 or 10 percent, and wait long enough to collect a meaningful number of requests, often 10 to 30 minutes for a busy API. A quiet service needs longer, because a few requests prove nothing. Then step up, for example to 50 percent and then 100.",
      },
    ],
  },
  {
    id: "database-migrations-in-pipeline",
    level: "Advanced",
    q: "How do you run EF Core migrations safely in a release pipeline?",
    a: [
      "Generate an idempotent SQL script or a migration bundle in the build stage, then run it as a separate step before you deploy the new app version. Idempotent means you can run it again safely, because it skips changes already applied.",
      "Do not call Database.Migrate when the app starts. With several instances starting at once, they race each other, and the app needs rights to change the schema, which is risky.",
      "Keep every migration backward compatible, so the old app version still works after the schema changes. Add new columns first, deploy code that uses them, and drop old columns in a later release. That keeps rollback safe.",
    ],
    code: `# build stage, create a self contained migration runner
- script: dotnet ef migrations bundle -p src/Shop.Data -s src/Shop.Api -o $(Build.ArtifactStagingDirectory)/efbundle --self-contained -r linux-x64

# deploy stage, run it before the app deploy
- script: ./efbundle --connection "$(DbConnection)"`,
    example: "Say you rename the column CustomerName to FullName. Release one adds FullName and copies the data, release two switches the code to FullName, and release three drops CustomerName once nothing reads it.",
    followUps: [
      {
        q: "When would you pick an idempotent SQL script over a migration bundle?",
        a: "Pick the SQL script when a DBA must review or run changes by hand, or when your process requires a script in the change ticket. Pick a bundle when you want the pipeline to run migrations with no .NET SDK or source code on the agent. Both are built from the same migrations.",
      },
      {
        q: "How do you handle a migration that locks a big table for minutes?",
        a: "Test the migration against a copy of production data to see how long it takes. Split heavy work, like adding an index online or backfilling data in batches, into separate steps outside the main migration. Run it in a quiet window if it still needs a lock.",
      },
    ],
  },
  {
    id: "secure-azure-pipelines",
    level: "Advanced",
    q: "How do you secure your Azure DevOps pipelines and supply chain?",
    a: [
      "Treat the pipeline like production, because it can deploy to production. Lock down who can change it, what it can reach and what it runs.",
      "Use federated service connections with least privilege, protect main with branch policies, and add approvals and required templates to production environments. Limit which pipelines can use each connection, agent pool and variable group.",
      "Scan the code and its dependencies. Turn on dependency and secret scanning, run dotnet list package with the vulnerable flag, and scan container images. Pin task and tool versions, so a changed upstream tool cannot silently change your build.",
    ],
    example: "Picture an attacker who gets a developer's account. Without these controls they edit the YAML in a feature branch, print the production secrets and deploy their own code. With them, the production connection refuses that pipeline and the environment waits for an approver.",
    followUps: [
      {
        q: "What is a supply chain attack in the context of a .NET build?",
        a: "It is when an attacker poisons something your build trusts, like a NuGet package, a build task or a base image, instead of attacking your code directly. Defend with a trusted package feed, NuGet lock files, package source mapping and signed or pinned versions. Package source mapping stops a public package with the same name as your private one from sneaking in.",
      },
      {
        q: "How do you stop pull requests from forks from stealing secrets?",
        a: "By default Azure Pipelines does not give secrets to builds of pull requests from forks, and you should keep it that way. Run fork builds on Microsoft hosted agents, not on agents inside your network. Require a team member to comment or approve before a fork build runs.",
      },
    ],
  },
  {
    id: "rollback-strategy-azure",
    level: "Advanced",
    q: "Production broke right after a release on Azure. How do you roll back?",
    a: [
      "Restore service first and investigate second. The fastest path depends on how you deployed.",
      "With App Service slots, swap back and the previous version is live in seconds. With Container Apps, move all traffic back to the previous revision. With AKS, run kubectl rollout undo or redeploy the previous image tag. With feature flags in Azure App Configuration, just turn the new feature off.",
      "A rollback only works if you planned for it. Keep the previous build artifact or image, make database changes backward compatible, and practice the rollback before you need it. Afterwards, write a blameless postmortem and add a check that would have caught the problem.",
    ],
    code: `# App Service, swap back
az webapp deployment slot swap -g shop-prod -n shop-api --slot staging --target-slot production

# AKS, go back one version
kubectl rollout undo deployment/shop-api`,
    followUps: [
      {
        q: "When would you roll forward instead of rolling back?",
        a: "Roll forward when the fix is tiny and clear, or when rolling back is risky, for example after a migration that the old code cannot handle. A roll forward still goes through the full pipeline, just quickly. If you are unsure, roll back first, because restoring service beats a rushed fix.",
      },
      {
        q: "How do you decide quickly that a release caused the problem?",
        a: "Compare error rate and latency before and after the deployment time in Application Insights. Azure DevOps environments and release annotations show exactly when each version went live. If the spike lines up with the deploy, roll back and prove the cause afterwards.",
      },
    ],
  },
  {
    id: "azure-cost-control",
    level: "Advanced",
    q: "How do you keep Azure costs under control as a DevOps engineer?",
    a: [
      "Make cost visible, set limits, and remove waste on a schedule. Cost is part of the design, not an afterthought.",
      "Tag every resource with a team and an environment, so Cost Management can show who spends what. Set budgets with alerts at 80 and 100 percent. Azure Advisor lists idle and oversized resources.",
      "Scale dev and test environments down at night, or delete them after each pull request. Use autoscale and scale to zero where you can, and buy reservations or savings plans for steady production load.",
    ],
    example: "Say a team spins up a full environment for every pull request and forgets them. Ten idle environments with their own database each can quietly cost more than production, until a cleanup job deletes any environment whose pull request is closed.",
    followUps: [
      {
        q: "Does an Azure budget stop spending when you hit it?",
        a: "No. A budget only sends alerts. To act on it, connect the budget to an action group that runs automation, like a runbook or a Logic App that scales down or stops dev resources. Production should never shut down from a budget alert alone.",
      },
      {
        q: "How do you make sure every resource has the right tags?",
        a: "Use Azure Policy to require tags, or to inherit them from the resource group automatically. Set tags in your Bicep or Terraform modules so every deployment adds them. Untagged spend then shows up clearly in Cost Management, and you can chase it down.",
      },
    ],
  },
];

export default questions;
