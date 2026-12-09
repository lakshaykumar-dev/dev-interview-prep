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
  },
  {
    id: "pipeline-structure",
    level: "Basic",
    q: "How is an Azure pipeline structured into stages, jobs and steps?",
    a: [
      "A pipeline holds stages, a stage holds jobs, and a job holds steps. Each level has its own job.",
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
  },
  {
    id: "service-connections",
    level: "Intermediate",
    q: "What is a service connection, and how should you authenticate to Azure?",
    a: [
      "A service connection stores how your pipeline logs in to an outside system, like an Azure subscription, a container registry or a Kubernetes cluster.",
      "For Azure, use workload identity federation. The pipeline gets a short lived token through OpenID Connect, so there is no client secret to store, leak or rotate. Older connections that use a secret should be converted.",
      "Give the identity behind the connection only the access it needs, like Contributor on one resource group instead of Owner on the whole subscription. Also restrict which pipelines may use each connection.",
    ],
    code: `- task: AzureCLI@2
  inputs:
    azureSubscription: shop-prod-connection   # federated, no secret
    scriptType: bash
    scriptLocation: inlineScript
    inlineScript: az webapp list -g shop-prod -o table`,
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
  },
  {
    id: "app-service-vs-container-apps-vs-aks",
    level: "Intermediate",
    q: "When do you choose App Service, Container Apps or AKS?",
    a: [
      "App Service runs web apps and APIs with the least effort. Container Apps runs containers without managing Kubernetes. AKS gives you full Kubernetes when you need its control.",
      "App Service suits a few web apps and APIs, with slots, autoscale and easy setup. Container Apps suits microservices and background workers, scales to zero, and has Dapr and KEDA built in. AKS suits big platforms that need custom networking, operators or many teams on one cluster.",
      "Start with the simplest one that fits. Many teams move from App Service to Container Apps as they split into services, and only reach for AKS when they truly need Kubernetes features. Azure Functions fits small event driven jobs.",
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
  },
  {
    id: "application-insights-monitoring",
    level: "Intermediate",
    q: "How do you monitor a .NET app in Azure?",
    a: [
      "Send logs, metrics and traces to Application Insights, which is part of Azure Monitor. You then see requests, failures, slow calls and dependencies in one place.",
      "For new apps, use the Azure Monitor OpenTelemetry distro. One line in Program.cs collects requests, SQL calls, HTTP calls and exceptions automatically, and it follows the open OpenTelemetry standard.",
      "Then set up alerts on things users feel, like error rate and response time, not only CPU. Log Analytics lets you query everything with KQL when you investigate a problem.",
    ],
    code: `// dotnet add package Azure.Monitor.OpenTelemetry.AspNetCore
builder.Services.AddOpenTelemetry().UseAzureMonitor();
// reads APPLICATIONINSIGHTS_CONNECTION_STRING from config

// KQL in Log Analytics, the slowest endpoints today
// requests
// | where timestamp > ago(1d)
// | summarize p95 = percentile(duration, 95) by name
// | top 10 by p95`,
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
  },
  {
    id: "database-migrations-in-pipeline",
    level: "Advanced",
    q: "How do you run EF Core migrations safely in a release pipeline?",
    a: [
      "Generate an idempotent SQL script or a migration bundle in the build stage, then run it as a separate step before you deploy the new app version.",
      "Do not call Database.Migrate when the app starts. With several instances starting at once, they race each other, and the app needs rights to change the schema, which is risky.",
      "Keep every migration backward compatible, so the old app version still works after the schema changes. Add new columns first, deploy code that uses them, and drop old columns in a later release. That keeps rollback safe.",
    ],
    code: `# build stage, create a self contained migration runner
- script: dotnet ef migrations bundle -p src/Shop.Data -s src/Shop.Api -o $(Build.ArtifactStagingDirectory)/efbundle --self-contained -r linux-x64

# deploy stage, run it before the app deploy
- script: ./efbundle --connection "$(DbConnection)"`,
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
  },
];

export default questions;
