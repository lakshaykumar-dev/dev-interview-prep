import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "401-vs-403",
    level: "Basic",
    q: "What is the difference between a 401 and a 403 response, and when does ASP.NET Core send each one?",
    a: [
      "A 401 means the server does not know who you are. Your request had no credentials, or the token was expired, badly signed or meant for another API. A 403 means the server knows exactly who you are and still says no.",
      "ASP.NET Core sends them through two calls on the authentication handler. When an endpoint needs a user and nobody is signed in, it calls Challenge, and a JWT bearer handler answers with a 401. When the user is known but fails a policy, it calls Forbid, which gives a 403.",
      "Cookie authentication behaves differently by default. Instead of a 401 it redirects the browser to the login page, and instead of a 403 it redirects to the access denied page. That surprises people when a JavaScript client calls a cookie protected API and gets back HTML.",
    ],
  },
  {
    id: "cookies-vs-tokens",
    level: "Basic",
    q: "What is the difference between cookie based and token based authentication?",
    a: [
      "With cookies, the server signs you in and hands the browser an encrypted cookie. The browser sends it back on every request to that site automatically. You do nothing in your JavaScript, which is great for server rendered apps like MVC, Razor Pages and Blazor Server.",
      "With tokens, the client gets an access token, usually a JWT, and puts it in the Authorization header as a bearer token. Nothing happens automatically, so the client code has to attach it. This suits APIs called by mobile apps, other services and single page apps that talk to several backends.",
      "Each has its own risk. Cookies are sent automatically, so you need CSRF protection and SameSite settings. Tokens held in JavaScript can be stolen by any script that runs on your page, so XSS becomes far more dangerous. Many teams now use a backend for frontend, where the browser only holds a cookie and the server holds the tokens.",
    ],
  },
  {
    id: "what-is-a-jwt",
    level: "Basic",
    q: "What is a JWT, and what is inside it?",
    a: [
      "A JSON Web Token is a compact, signed set of claims. It has three parts joined by dots. The header says which algorithm signed it, the payload holds the claims, and the signature proves nobody changed the first two parts.",
      "The header and payload are only base64url encoded, not encrypted. Anyone who holds the token can decode it and read every claim. So never put a password, a card number or anything secret inside a normal JWT.",
      "Common claims include sub for the user id, iss for the issuer, aud for the API the token is meant for, exp for the expiry time and iat for when it was issued. Your API trusts these claims only after it checks the signature with the issuer's key.",
    ],
    code: `// Header
{ "alg": "RS256", "typ": "JWT", "kid": "abc123" }

// Payload
{
  "iss": "https://login.example.com/",
  "sub": "8f2c1e",
  "aud": "orders-api",
  "exp": 1767225600,
  "scope": "orders.read",
  "roles": ["Manager"]
}

// Token = base64url(header) + "." + base64url(payload) + "." + signature`,
  },
  {
    id: "storing-passwords",
    level: "Basic",
    q: "How should you store user passwords?",
    a: [
      "You hash them with a slow, salted password hashing algorithm. You never encrypt them, because encryption can be reversed by anyone who gets the key, and you never need the original password back. You only need to check that a typed password produces the same hash.",
      "A fast hash like plain SHA256 is the wrong tool. Attackers with a GPU can try billions of guesses per second against it. Password hashes like PBKDF2, bcrypt and Argon2id are slow on purpose. A random salt per user means two people with the same password get different hashes, which kills precomputed rainbow tables.",
      "In .NET you rarely write this yourself. ASP.NET Core Identity's PasswordHasher uses PBKDF2 with HMAC SHA512 and 100,000 iterations by default, stores the salt and settings inside the hash string, and tells you when a hash should be upgraded.",
    ],
    code: `var hasher = new PasswordHasher<AppUser>();

// On register
user.PasswordHash = hasher.HashPassword(user, password);

// On login
var result = hasher.VerifyHashedPassword(user, user.PasswordHash, typed);
if (result == PasswordVerificationResult.SuccessRehashNeeded)
    user.PasswordHash = hasher.HashPassword(user, typed);
bool ok = result != PasswordVerificationResult.Failed;`,
  },
  {
    id: "owasp-top-10",
    level: "Basic",
    q: "What is the OWASP Top 10, and which items should a .NET developer know well?",
    a: [
      "The OWASP Top 10 is a list of the most common and damaging web application risks, updated every few years from real breach data. It is not a standard you pass. It is a checklist of the mistakes attackers find most often.",
      "Broken access control sits at the top. That is a user reaching data or actions they should not, like changing an id in the URL to read someone else's order. Next come cryptographic failures such as weak hashing or plain HTTP, then injection, which covers SQL injection and cross site scripting.",
      "The rest include insecure design, security misconfiguration, vulnerable or outdated packages, authentication failures, software and data integrity failures, missing logging and monitoring, and server side request forgery. In an interview, name a few and say which line of your code or setup handles each one. That shows you know the list in practice, not just by heart.",
    ],
  },
  {
    id: "cross-site-scripting",
    level: "Basic",
    q: "What is cross site scripting, and how do you stop it in ASP.NET Core?",
    a: [
      "Cross site scripting, or XSS, happens when an attacker gets their own script to run in another user's browser on your site. A comment box that saves a script tag and later shows it to every visitor is the classic case. That script can read the page, call your API as the victim and steal any token held in JavaScript.",
      "Your main defense is output encoding. Razor encodes everything you write with the at sign by default, so a script tag shows up as harmless text. You open the hole yourself when you use Html.Raw, or a MarkupString in Blazor, on content a user controls.",
      "Add more layers on top. Set a strict content security policy so the browser refuses inline and unknown scripts. Keep auth cookies HttpOnly so script cannot read them. In React or Angular, avoid the APIs that insert raw HTML, and sanitize any HTML you truly must render with a library built for it.",
    ],
  },
  {
    id: "hsts",
    level: "Basic",
    q: "What does HSTS do, and why is HTTPS redirection alone not enough?",
    a: [
      "HTTPS redirection sends a user who typed plain HTTP over to HTTPS. The problem is that first request still goes out in clear text, and an attacker on the same coffee shop network can intercept it and keep the user on HTTP.",
      "HSTS, HTTP Strict Transport Security, closes that gap. Your site sends a header that tells the browser to use only HTTPS for your domain for a set time. After the first visit, the browser upgrades every request itself before anything leaves the machine. You can also submit your domain to the browser preload list so even the first visit is safe.",
      "In ASP.NET Core you call UseHsts and UseHttpsRedirection, normally only outside development. The default max age is 30 days and localhost is excluded. Raise it to a year once you are sure every subdomain serves HTTPS, because a browser will refuse plain HTTP for your domain until the time runs out.",
    ],
  },
  {
    id: "multi-factor-authentication",
    level: "Basic",
    q: "What is multi factor authentication, and why does it beat a strong password alone?",
    a: [
      "Multi factor authentication asks for proof from at least two different kinds of factor. Something you know, like a password. Something you have, like a phone or a security key. Something you are, like a fingerprint.",
      "Passwords leak through phishing, reuse across sites and breached databases. A strong password does nothing when the user typed it into a fake login page. With a second factor, the stolen password alone no longer gets the attacker in.",
      "Not all second factors are equal. SMS codes can be intercepted through SIM swaps. Authenticator app codes are better. Passkeys and FIDO2 security keys are best, because they are bound to your real domain and a phishing site cannot use them. ASP.NET Core Identity supports authenticator app codes out of the box, and most teams get MFA by signing in through a provider like Microsoft Entra ID.",
    ],
  },
  {
    id: "jwt-bearer-validation",
    level: "Intermediate",
    q: "How does ASP.NET Core validate a JWT bearer token?",
    a: [
      "The JWT bearer handler reads the token from the Authorization header and runs a list of checks. It verifies the signature with the issuer's public key, then checks the issuer, the audience and the expiry. If any check fails, the request stays anonymous and a protected endpoint returns 401.",
      "When you set Authority, the handler downloads the issuer's OpenID Connect metadata and signing keys on its own and refreshes them when keys rotate. You do not paste keys into config. The kid value in the token header tells it which key to use.",
      "Two details trip people up. The default clock skew is five minutes, so an expired token still works for a few minutes unless you lower it. And the audience check matters, because without it a token issued for some other API that trusts the same provider would work against yours.",
    ],
    code: `builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.Authority = "https://login.microsoftonline.com/<tenant-id>/v2.0";
        o.Audience = "api://orders-api";
        o.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(1)
        };
    });

var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();`,
  },
  {
    id: "access-and-refresh-tokens",
    level: "Intermediate",
    q: "Why do access tokens expire quickly, and how do refresh tokens work?",
    a: [
      "A JWT access token is checked by signature alone, so the API never asks anyone whether it is still valid. That makes it fast, but you cannot easily revoke it. Keeping its life short, often 5 to 60 minutes, limits how long a stolen token is useful.",
      "A refresh token solves the annoyance of signing in again every hour. The client sends it to the token endpoint and gets a new access token back. Refresh tokens live much longer, so the authorization server stores them and can revoke them when a user signs out, changes a password or gets disabled.",
      "Use refresh token rotation. Every time a refresh token is used, the server issues a new one and invalidates the old one. If an attacker and the real user both try the same old token, the server sees the reuse and kills the whole token family. Refresh tokens are high value, so keep them out of browser JavaScript whenever you can.",
    ],
  },
  {
    id: "token-storage-in-browser",
    level: "Intermediate",
    q: "Where should a browser app store its tokens?",
    a: [
      "Local storage and session storage are easy, but any script on your page can read them. One XSS bug, or one compromised npm package, and your tokens are gone. Keeping tokens in memory only is a little better, because they vanish on refresh and are harder to reach, but a running script can still use them.",
      "The safest pattern today is a backend for frontend. Your ASP.NET Core server runs the OpenID Connect sign in, keeps the access and refresh tokens on the server side, and gives the browser only an HttpOnly, Secure, SameSite cookie. JavaScript calls your backend with that cookie, and the backend attaches the real token when it calls downstream APIs.",
      "With a cookie you take on CSRF risk, so set SameSite to Lax or Strict and use antiforgery tokens or a custom request header on state changing calls. That trade is worth it. CSRF is far easier to defend against than token theft through XSS.",
    ],
  },
  {
    id: "oauth2-roles",
    level: "Intermediate",
    q: "What is OAuth 2.0, and what are its four roles?",
    a: [
      "OAuth 2.0 is a framework for delegated authorization. It lets an app get limited access to an API on behalf of a user, without the app ever seeing the user's password. It answers what this app may do, not who the user is.",
      "There are four roles. The resource owner is the user who owns the data. The client is the app asking for access. The authorization server, like Microsoft Entra ID, Auth0 or Duende IdentityServer, signs the user in and issues tokens. The resource server is your API, which accepts those tokens.",
      "The client asks for scopes such as orders.read, the user consents, and the authorization server issues an access token limited to those scopes. Which grant you use depends on the client. Use authorization code with PKCE for apps with a user, and client credentials for service to service calls. The implicit and password grants are deprecated, and OAuth 2.1 removes them.",
    ],
  },
  {
    id: "openid-connect-id-token",
    level: "Intermediate",
    q: "What does OpenID Connect add on top of OAuth 2.0, and what is an ID token?",
    a: [
      "OAuth 2.0 only hands out access to APIs. It never defined how to tell the app who the user is, so people bent access tokens into login tokens and got it wrong. OpenID Connect is a thin identity layer that fixes this with a standard way to sign users in.",
      "You ask for the openid scope, and the authorization server returns an ID token alongside the access token. The ID token is a JWT meant for the client app. It says who signed in, when, how and to which app, through claims like sub, aud and auth_time.",
      "Keep the two tokens apart. The ID token is for your client to learn the user's identity, and you never send it to an API. The access token is for the API, and the client should treat it as opaque. OpenID Connect also adds a nonce to stop replayed ID tokens, a userinfo endpoint and a discovery document that lists the provider's endpoints and keys.",
    ],
  },
  {
    id: "authentication-schemes",
    level: "Intermediate",
    q: "What is an authentication scheme in ASP.NET Core, and how do you use more than one?",
    a: [
      "A scheme is a named authentication handler with its own options. Cookies is one scheme, Bearer is another, and OpenIdConnect is a third. Each scheme knows how to authenticate a request, how to challenge when the user is missing and how to forbid.",
      "You register schemes with AddAuthentication and set a default. The default scheme runs on every request to build HttpContext.User. When a sign in comes from OpenID Connect, a common setup uses OpenIdConnect as the challenge scheme to send users to the provider, and Cookies as the sign in scheme so the user stays signed in afterward.",
      "When one app serves both pages and an API, you can pick the scheme per endpoint. Put the scheme names in the Authorize attribute or in a policy with AddAuthenticationSchemes, and that endpoint will accept a bearer token while the rest of the site uses cookies. A policy scheme can also look at each request and forward it to the right handler.",
    ],
  },
  {
    id: "roles-claims-policies",
    level: "Intermediate",
    q: "When do you use roles, claims or policies for authorization in ASP.NET Core?",
    a: [
      "A role is a group name like Admin or Manager. Role checks are quick to write, but they spread role names across every controller. When a new role needs the same access, you hunt down every check.",
      "A claim is a fact about the user, such as their department, their tenant or a permission like orders.approve. Claims come from the token or the identity store and let you make finer decisions than a role name allows.",
      "A policy is a named rule that you apply with the Authorize attribute or RequireAuthorization. Inside, it can require roles, claims, an authenticated user or a custom requirement with its own handler. Put your rules in policies, even when a policy only checks a role, and your endpoints never change when the rule does. Also set a fallback policy so any endpoint you forget to mark still needs a signed in user.",
    ],
  },
  {
    id: "aspnet-core-identity",
    level: "Intermediate",
    q: "What does ASP.NET Core Identity give you, and when would you use an external identity provider instead?",
    a: [
      "ASP.NET Core Identity is a membership system for your own user database. It stores users with EF Core, hashes passwords, handles lockout after failed attempts, email confirmation, password reset tokens, authenticator app MFA and external logins like Google. Since .NET 8, MapIdentityApi also gives you ready made endpoints for register, login and refresh in APIs and single page apps.",
      "Identity is not a token server. Its API endpoints issue their own bearer tokens for your app, but they are not standard JWTs and other services cannot validate them. If several apps or APIs need single sign on, you want a real OpenID Connect provider.",
      "Use Identity for a single app that owns its users. For anything bigger, sign users in through Microsoft Entra ID, Entra External ID, Auth0, Okta or Duende IdentityServer. You then skip storing passwords at all, and you get MFA, passkeys and breach detection from a team whose whole job is identity.",
    ],
  },
  {
    id: "csrf-antiforgery",
    level: "Intermediate",
    q: "What is CSRF, and how does antiforgery protection work in ASP.NET Core?",
    a: [
      "Cross site request forgery tricks a signed in user's browser into sending a request to your site. An evil page posts a hidden form to your transfer endpoint, the browser attaches your auth cookie automatically, and your server thinks the user meant it.",
      "Antiforgery tokens stop it. The server puts a secret token in a cookie and a matching token in each form. On a post it checks that both are present and match. The evil site can make the browser send the cookie, but it cannot read your page, so it cannot know the form token.",
      "Razor Pages and forms built with tag helpers add and validate the token for you. In MVC you add the AutoValidateAntiforgeryToken filter. Since .NET 8, minimal API endpoints that bind form data check the token once you call UseAntiforgery. APIs that only accept a bearer token in a header are not exposed, because the browser never attaches that header by itself. SameSite cookies add a second layer, not a replacement.",
    ],
  },
  {
    id: "managing-secrets",
    level: "Intermediate",
    q: "How do you keep secrets out of source control from development through production?",
    a: [
      "Never put a real secret in appsettings.json, in code or in a committed environment file. Anything that reaches Git is shared with everyone who ever clones the repo, and history keeps it even after you delete the line.",
      "In development, use the user secrets tool. It stores values in a JSON file in your user profile, outside the project folder, and the configuration system loads it automatically in the Development environment. Your code reads Configuration the same way in every environment, so nothing changes in your code between machines.",
      "In production, read secrets from a vault like Azure Key Vault or AWS Secrets Manager, and let the app reach it through a managed identity so there is no secret needed to fetch the secrets. Even better, drop the secret entirely where you can. Managed identities can sign in to Azure SQL, Storage and Service Bus without any password. Add a secret scanner to your pipeline and turn on push protection so a slip gets blocked before it lands.",
    ],
    code: `# Development only, stored outside the repo
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:Orders" "Server=.;Database=Orders;Trusted_Connection=True"
dotnet user-secrets set "Stripe:ApiKey" "sk_test_..."

// Program.cs reads it the same way in every environment
var cs = builder.Configuration.GetConnectionString("Orders");`,
  },
  {
    id: "authorization-code-flow-pkce",
    level: "Advanced",
    q: "Walk through the OAuth authorization code flow with PKCE.",
    a: [
      "The client first makes a random string called the code verifier and keeps it to itself. It hashes it with SHA256 to get the code challenge. Then it redirects the browser to the authorization server with its client id, redirect URI, scopes, a state value and that code challenge.",
      "The user signs in and consents. The authorization server redirects back with a short lived authorization code and the same state. The client checks the state matches what it sent, which blocks forged callbacks. Then, over a direct back channel call, it swaps the code plus the original code verifier for tokens.",
      "The server hashes the verifier and compares it with the challenge it saw earlier. If someone stole the code from the redirect, they still lack the verifier, so the code is worthless to them. That is why PKCE is now required for public clients like mobile apps and single page apps, and recommended for confidential clients too. In ASP.NET Core the OpenID Connect handler does all of this for you and uses PKCE by default.",
    ],
  },
  {
    id: "service-to-service-auth",
    level: "Advanced",
    q: "How should one service call another securely, and where do API keys fit?",
    a: [
      "For service to service calls with no user involved, use the OAuth client credentials grant. The calling service proves its own identity to the authorization server, with a secret, a certificate or ideally a managed identity, and gets an access token for the target API. The target validates it like any other JWT, checking audience and an app role or scope.",
      "Cache the token until shortly before it expires. MSAL and Azure.Identity do this for you, so do not call the token endpoint on every request. A certificate or managed identity beats a client secret, because there is nothing to copy into a config file.",
      "API keys are simpler but weaker. A key is a long random string with no expiry, no scopes and no standard way to rotate it, and whoever copies it gets full access. They still fit public APIs that third party developers call, or for metering usage. If you use them, store only a hash of each key, send them in a header and never in the URL, scope each key to one client, and support rotation with two active keys.",
    ],
    code: `// Calling service, using MSAL with a client certificate
var app = ConfidentialClientApplicationBuilder
    .Create(clientId)
    .WithCertificate(cert)
    .WithAuthority($"https://login.microsoftonline.com/{tenantId}")
    .Build();

var result = await app
    .AcquireTokenForClient(new[] { "api://orders-api/.default" })
    .ExecuteAsync();   // MSAL caches the token until it nears expiry

http.DefaultRequestHeaders.Authorization =
    new AuthenticationHeaderValue("Bearer", result.AccessToken);`,
  },
  {
    id: "data-protection-api",
    level: "Advanced",
    q: "What is the ASP.NET Core Data Protection API, and what breaks when you run more than one instance?",
    a: [
      "Data Protection is the built in API that encrypts and signs small pieces of data. ASP.NET Core uses it for auth cookies, antiforgery tokens, TempData and Identity tokens. You can use it yourself for things like a tamper proof link in an email, through IDataProtector and its Protect and Unprotect methods.",
      "It manages its own key ring. Keys rotate every 90 days by default, and old keys stay around so older data can still be read. A purpose string isolates each use, so data protected for password reset links cannot be unprotected as a cookie.",
      "The trap is where the keys live. By default each machine or container keeps its own keys locally. Put two instances behind a load balancer, or redeploy a container, and users get logged out or see antiforgery errors because one instance cannot read what another wrote. Persist the key ring to shared storage such as Azure Blob Storage, a database or Redis, protect the keys at rest, for example with Key Vault, and set the same application name on every instance.",
    ],
    code: `builder.Services.AddDataProtection()
    .SetApplicationName("orders")
    .PersistKeysToAzureBlobStorage(blobUri, new DefaultAzureCredential())
    .ProtectKeysWithAzureKeyVault(keyUri, new DefaultAzureCredential());

// Your own use
public class LinkService(IDataProtectionProvider provider)
{
    private readonly ITimeLimitedDataProtector _p =
        provider.CreateProtector("EmailLinks").ToTimeLimitedDataProtector();

    public string Make(string userId) => _p.Protect(userId, TimeSpan.FromHours(24));
    public string Read(string token) => _p.Unprotect(token);
}`,
  },
  {
    id: "resource-based-authorization",
    level: "Advanced",
    q: "How do you stop one user from reading or changing another user's data?",
    a: [
      "This is broken access control, the top item on the OWASP list, and an Authorize attribute alone does not catch it. The user is signed in and has the right role. They simply changed the order id in the URL from 1041 to 1042, and your code loaded whatever it was given.",
      "The simple fix is to filter every query by the current user or tenant, so the row is never found. For a multi tenant app, a global query filter in EF Core applies the tenant id to every query automatically.",
      "When the rule is richer, like owners can edit but managers in the same region can also approve, use resource based authorization. You load the resource first, then call IAuthorizationService with the user, the resource and a policy, and a handler decides. Return 404 rather than 403 when you do not want to reveal that the record exists. Write tests that sign in as user A and try to touch user B's data.",
    ],
    code: `public class OrderOwnerHandler
    : AuthorizationHandler<OperationAuthorizationRequirement, Order>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext ctx,
        OperationAuthorizationRequirement req, Order order)
    {
        if (order.OwnerId == ctx.User.FindFirstValue(ClaimTypes.NameIdentifier))
            ctx.Succeed(req);
        return Task.CompletedTask;
    }
}

// In the endpoint
var order = await db.Orders.FindAsync(id);
if (order is null) return Results.NotFound();
var auth = await authz.AuthorizeAsync(user, order, Operations.Update);
if (!auth.Succeeded) return Results.NotFound();`,
  },
  {
    id: "security-headers",
    level: "Advanced",
    q: "Which security headers should an ASP.NET Core app send, and how do you add them?",
    a: [
      "ASP.NET Core has no single middleware that sets them all, so you add them yourself in a small middleware or at your reverse proxy. The content security policy is the most powerful. It tells the browser which sources may load scripts, styles, images and frames, and it blocks inline script unless you allow it with a nonce or hash.",
      "Add the content type options header with nosniff so the browser never guesses a file's type and runs an upload as script. Add frame ancestors to your content security policy, or the older frame options header, so other sites cannot put your page in an iframe for clickjacking. Set a referrer policy so full URLs with ids do not leak to other sites, and a permissions policy to turn off the camera, microphone and location if you never use them.",
      "Remove headers that only help attackers, like the Server header that names Kestrel. Skip the old XSS protection header, because modern browsers ignore it. Start a new content security policy in report only mode, watch the reports, then enforce it once real traffic stops breaking.",
    ],
    code: `builder.WebHost.ConfigureKestrel(o => o.AddServerHeader = false);

app.Use(async (ctx, next) =>
{
    var h = ctx.Response.Headers;
    h["X-Content-Type-Options"] = "nosniff";
    h["Referrer-Policy"] = "strict-origin-when-cross-origin";
    h["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
    h["Content-Security-Policy"] =
        "default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'";
    await next();
});`,
  },
  {
    id: "leaked-secret-response",
    level: "Advanced",
    q: "A developer pushed a production database password and a JWT signing key to a public GitHub repo. What do you do?",
    a: [
      "Treat both as compromised the moment they went public. Bots scan GitHub for secrets within minutes, so deleting the commit does not undo anything. Your first move is to rotate, not to clean up history.",
      "Change the database password, or better, switch that app to a managed identity and drop the password for good. For the signing key, publish a new key, move the issuer to sign with it, then remove the old key from the published key set. Every token signed with the old key then fails validation, which logs users out, and that is the point because any token the attacker forged dies too. Revoke refresh tokens if they could have been minted with that key.",
      "Then look for damage. Check database audit logs and sign in logs for connections from unknown addresses since the commit time, and tell your security team, because a breach may need to be reported. Only after that, rewrite the history and turn on secret scanning with push protection. Finish with a blameless review that asks why the secret was in a file at all, and fix that root cause by moving the team to user secrets and a vault.",
    ],
  },
];

export default questions;
