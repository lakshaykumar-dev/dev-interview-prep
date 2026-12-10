import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "osi-and-tcp-ip-models",
    level: "Basic",
    q: "What are the OSI and TCP/IP models?",
    a: [
      "Both models split networking into layers, so each layer does one job and trusts the layer below it. OSI has seven layers. TCP/IP has four, and it is the one the internet actually runs on.",
      "In TCP/IP the link layer moves frames on the local network, the internet layer routes packets with IP addresses, the transport layer gives you TCP or UDP with ports, and the application layer holds HTTP, DNS, SMTP and the rest.",
      "In an interview you mostly need three of them. Layer 3 is IP and routing, layer 4 is TCP and UDP, and layer 7 is HTTP. That is why people say a load balancer works at layer 4 or layer 7.",
    ],
    example: "Think of mailing a letter. You write the letter, which is the application layer. You put a name on the envelope, the post office picks a route between cities, and a truck carries it down the road. Each step ignores the details of the others.",
    followUps: [
      { q: "At which layer does a router work, and at which does a switch work?", a: "A router works at layer 3, because it forwards packets by IP address. A classic switch works at layer 2 and forwards frames by MAC address inside one local network. Some switches can also route, and people call them layer 3 switches." },
      { q: "Where does TLS fit in the layers?", a: "TLS sits between TCP and HTTP. In the OSI model people often place it at layer 6, presentation, while TCP/IP simply treats it as part of the application side. The exact label matters less than knowing it encrypts what HTTP sends over TCP." },
    ],
  },
  {
    id: "ip-address-and-port",
    level: "Basic",
    q: "What is an IP address, and what is a port?",
    a: [
      "An IP address finds a machine on a network. A port finds a program on that machine. Together they form an endpoint, like 10.0.0.5 on port 443.",
      "IPv4 addresses have 32 bits and look like 192.168.1.10. The world ran out of them, so IPv6 uses 128 bits written as eight groups of hex digits. Most systems run both side by side today.",
      "Some ports are well known. HTTP uses 80, HTTPS 443, SSH 22, SQL Server 1433 and PostgreSQL 5432. Your ASP.NET Core app picks its own port in development, and Kestrel listens on whatever you configure.",
    ],
    example: "An IP address is like the street address of an apartment building, and a port is the apartment number. The mail carrier finds the building first, then the right door.",
    followUps: [
      { q: "What is localhost?", a: "Localhost is a name for your own machine. It maps to 127.0.0.1 in IPv4 and to a loopback address in IPv6. Traffic to it never leaves the machine, which is why localhost inside a Docker container means the container itself, not your laptop." },
      { q: "What is an ephemeral port?", a: "When your app opens an outgoing connection, the OS picks a temporary source port from a high range. The reply comes back to that port. If you open thousands of connections quickly, you can run out of them." },
    ],
  },
  {
    id: "tcp-vs-udp",
    level: "Basic",
    q: "What is the difference between TCP and UDP?",
    a: [
      "TCP gives you a reliable connection. It sets up a session first, numbers every byte, resends anything that gets lost and delivers data in order. HTTP/1.1, HTTP/2, SQL Server and SSH all use it.",
      "UDP just sends packets and hopes. There is no connection, no resend and no ordering, so it is fast and light. DNS lookups, video calls, online games and HTTP/3 use it.",
      "Pick TCP when every byte matters and order matters. Pick UDP when speed matters more than a lost packet, or when the app adds its own reliability on top, as QUIC does for HTTP/3.",
    ],
    example: "TCP is like a phone call where the other person confirms they heard each sentence. UDP is like shouting across a room. It is fast, but if a word gets lost, nobody repeats it.",
    followUps: [
      { q: "Why does DNS use UDP?", a: "A DNS question and answer usually fit in one small packet each, so a TCP handshake would double the time. If the answer gets lost, the client just asks again. DNS falls back to TCP for large answers and zone transfers." },
      { q: "What is head of line blocking?", a: "It happens when one lost or slow item holds up everything behind it. In TCP, one lost packet stops delivery of all later data until the resend arrives. QUIC fixes this by giving each stream its own ordering." },
    ],
  },
  {
    id: "dns-how-it-works",
    level: "Basic",
    q: "How does DNS work?",
    a: [
      "DNS turns a name like api.shop.com into an IP address. Your machine asks a resolver, usually from your ISP, your company or a public one like 8.8.8.8.",
      "If the resolver has no cached answer, it asks a root server, then the server for .com, then the server that owns shop.com. That last one returns the record, and every step caches it for the record's TTL.",
      "Know the common records. A maps a name to an IPv4 address, AAAA to IPv6, CNAME points one name at another, MX handles mail and TXT holds proofs like domain ownership checks. A low TTL lets you switch servers fast but adds more lookups.",
    ],
    example: "DNS works like asking for directions. You ask a local guide, who asks the city office, who sends you to the street office, who gives the exact house number. Next time the guide remembers it.",
    followUps: [
      { q: "Why did your DNS change take hours to show up?", a: "Resolvers and browsers keep cached answers until the old TTL runs out. If the record had a TTL of a day, some users see the old IP for up to a day. Lower the TTL a day before a planned move, then raise it again afterwards." },
      { q: "What is the difference between a CNAME and an A record?", a: "An A record points a name straight at an IPv4 address. A CNAME points a name at another name, which then resolves to an address. You cannot put a CNAME at the root of a domain, so DNS providers like Azure DNS and Route 53 offer alias records for that." },
    ],
  },
  {
    id: "what-happens-when-you-type-a-url",
    level: "Basic",
    q: "What happens when you type a URL into the browser and press Enter?",
    a: [
      "The browser parses the URL and looks up the host name through DNS to get an IP address. It checks its own cache, then the OS cache, then asks the resolver.",
      "It opens a TCP connection to that IP on port 443, then runs a TLS handshake to agree on keys and check the server's certificate. With HTTP/3 it does both in one step over QUIC.",
      "It sends the HTTP request. The request often passes a CDN, a load balancer and a reverse proxy before your ASP.NET Core app handles it and sends back HTML.",
      "The browser reads the HTML, fetches the CSS, JavaScript and images it points to, builds the page and paints it. Mention caching at each step and you give a strong answer.",
    ],
    followUps: [
      { q: "Where can caching skip steps in this flow?", a: "DNS answers come from the browser or OS cache. An open connection to the same host gets reused, which skips TCP and TLS. A CDN can answer without reaching your app, and the browser cache can skip the request entirely for static files." },
      { q: "What changes if the site uses HTTP/2?", a: "The browser sends all requests for the page over one connection, in parallel, instead of opening several. Headers get compressed. Browsers only use HTTP/2 over TLS, and both sides agree on it during the TLS handshake." },
    ],
  },
  {
    id: "http-methods",
    level: "Basic",
    q: "What are the main HTTP methods and when do you use each?",
    a: [
      "GET reads data and never changes anything. POST creates something or runs an action. PUT replaces a whole resource. PATCH changes part of it. DELETE removes it.",
      "GET, PUT and DELETE are idempotent, so sending the same request twice leaves the same result. POST is not, which is why a double click can create two orders unless you guard it.",
      "HEAD returns only the headers, which is handy to check if a file exists. OPTIONS asks what the server allows, and browsers send it as the CORS preflight.",
    ],
    example: "Think of a library catalog. GET reads a book's record, POST adds a new book, PUT replaces the whole record, PATCH fixes only the title, and DELETE removes the book.",
    followUps: [
      { q: "What is the difference between safe and idempotent methods?", a: "A safe method never changes server state, like GET and HEAD. An idempotent method may change state, but repeating it gives the same result, like PUT and DELETE. Every safe method is idempotent, but not the other way around." },
      { q: "Is PATCH idempotent?", a: "It depends on the patch. Setting a field to a value is idempotent, but 'add 1 to quantity' is not. The HTTP spec does not require PATCH to be idempotent, so do not assume it." },
    ],
  },
  {
    id: "http-status-codes",
    level: "Basic",
    q: "Which HTTP status codes should every developer know?",
    a: [
      "The first digit tells you the group. 2xx means success, 3xx means go somewhere else, 4xx means the client sent something wrong and 5xx means the server failed.",
      "Know 200 OK, 201 Created, 204 No Content, 301 and 302 redirects, 304 Not Modified, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 429 Too Many Requests, 500, 502 Bad Gateway, 503 Service Unavailable and 504 Gateway Timeout.",
      "Interviewers like the 401 and 403 pair. 401 means you did not prove who you are. 403 means the server knows you and still says no. A 502 or 504 usually points at a proxy that could not reach your app.",
    ],
    followUps: [
      { q: "Which status code do you return for a validation error?", a: "Return 400 Bad Request with a problem details body that lists the field errors. ASP.NET Core does this for you in controllers marked with ApiController, and you can return ValidationProblem yourself in minimal APIs. Some teams use 422 when the JSON is valid but breaks business rules." },
      { q: "When do you return 201, 200 or 204?", a: "Return 201 Created after a POST that creates something, with a Location header that points to it. Return 200 when you send data back, and 204 when the action worked and there is nothing to return, like a successful DELETE." },
    ],
  },
  {
    id: "http-vs-https",
    level: "Basic",
    q: "What is the difference between HTTP and HTTPS?",
    a: [
      "HTTPS is HTTP sent inside a TLS connection. TLS encrypts the traffic so nobody on the path can read it, checks it so nobody can change it, and proves through a certificate that you talk to the real server.",
      "A certificate binds a domain name to a public key, and a trusted certificate authority signs it. Your browser trusts that authority, so it trusts the certificate.",
      "Always use HTTPS, even inside your own network. In ASP.NET Core add UseHttpsRedirection and UseHsts, and get free certificates from Let's Encrypt or your cloud provider.",
    ],
    example: "HTTP is like sending a postcard that every mail worker can read. HTTPS puts it in a sealed, tamper proof envelope, and the recipient shows ID before you hand it over.",
    followUps: [
      { q: "What does HSTS do?", a: "HSTS tells the browser to use only HTTPS for your domain for a set time. After the first visit, the browser upgrades every HTTP link on its own, so an attacker cannot downgrade the connection. Turn it on only once HTTPS works everywhere, because browsers remember it." },
      { q: "Does HTTPS hide the URL you visit?", a: "It hides the path, query string, headers and body. The domain name still leaks through DNS and through the server name the client sends in the TLS handshake, unless you use encrypted DNS and Encrypted Client Hello. So never put secrets in a URL anyway, since URLs also end up in logs." },
    ],
  },
  {
    id: "public-private-ip-nat",
    level: "Basic",
    q: "What are public and private IP addresses, and what does NAT do?",
    a: [
      "A public IP address is reachable from the internet. A private one only works inside a network. The private ranges are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.",
      "NAT lets many private machines share one public address. The router rewrites the source address on the way out and remembers the mapping, so replies find their way back.",
      "In the cloud your servers sit on private addresses inside a VNet or VPC. A load balancer takes incoming traffic, and a NAT gateway handles outgoing calls, so the servers never face the internet directly.",
    ],
    example: "A company has one main phone number and hundreds of desk extensions. Outside callers only ever see the main number, and the switchboard routes each reply to the right desk.",
    followUps: [
      { q: "Why can't someone on the internet connect straight to your home laptop?", a: "Your laptop has a private address, and the router has no mapping for traffic your laptop did not start. Incoming packets get dropped unless you set up port forwarding. That is a side effect of NAT, not a real firewall, though it helps." },
      { q: "Why does a partner API see the same IP for all your cloud servers?", a: "All outgoing traffic leaves through the NAT gateway's public IP. That is handy when a partner needs to allow your IP, because you give them one stable address. It also means their rate limits apply to all your servers together." },
    ],
  },
  {
    id: "tcp-three-way-handshake",
    level: "Intermediate",
    q: "How does the TCP three way handshake work?",
    a: [
      "The client sends SYN with a starting sequence number. The server answers SYN ACK with its own number and an acknowledgement. The client sends ACK, and the connection is open.",
      "Closing takes four messages. Each side sends FIN and gets an ACK, because each direction closes on its own. The side that closes first waits in TIME_WAIT for a while to catch late packets.",
      "This matters for performance. Every new connection costs a round trip before any data moves, plus more for TLS. That is why you reuse connections instead of opening a new one per request.",
    ],
    example: "It is like starting a phone call. 'Can you hear me?' 'Yes, can you hear me?' 'Yes.' Only then does the real conversation start.",
    followUps: [
      { q: "What is a SYN flood?", a: "An attacker sends many SYN packets and never finishes the handshake, so the server fills its table of half open connections. SYN cookies let the server skip storing anything until the final ACK arrives. Cloud providers also filter these floods at the edge." },
      { q: "Why does TIME_WAIT exist?", a: "It makes sure late packets from an old connection do not mix into a new one that reuses the same ports. It also lets the final ACK be resent if it got lost. The wait usually lasts between one and four minutes, depending on the OS." },
    ],
  },
  {
    id: "tls-handshake",
    level: "Intermediate",
    q: "What happens during a TLS handshake?",
    a: [
      "The client says hello and lists the TLS versions and ciphers it supports. The server picks one and sends its certificate.",
      "The client checks that a trusted authority signed the certificate, that it has not expired and that it matches the domain. Then both sides use a key exchange to agree on a shared secret without ever sending it.",
      "From then on they encrypt everything with fast symmetric keys built from that secret. TLS 1.3 does all this in one round trip and can resume a past session with zero round trips.",
    ],
    example: "Picture two people agreeing on a secret paint color in public. Each mixes a private color into a shared base and they swap the mixes. Each then adds their own private color again, and both end up with the same final color that no watcher can make.",
    followUps: [
      { q: "Why does TLS use both asymmetric and symmetric encryption?", a: "Asymmetric keys solve the hard part, agreeing on a secret with a stranger and proving identity. But they are slow. Symmetric ciphers like AES are very fast, so TLS uses them for the actual data once both sides share a key." },
      { q: "What is forward secrecy?", a: "Each session uses a fresh temporary key exchange, so someone who steals the server's private key later still cannot decrypt old recorded traffic. TLS 1.3 requires it. The older RSA key exchange did not give you this." },
      { q: "What happens when a certificate expires?", a: "Browsers show a full page warning and most HTTP clients, HttpClient included, refuse to connect. Automate renewal with Let's Encrypt or your cloud's managed certificates, and alert well before the expiry date." },
    ],
  },
  {
    id: "http1-http2-http3",
    level: "Intermediate",
    q: "What changed between HTTP/1.1, HTTP/2 and HTTP/3?",
    a: [
      "HTTP/1.1 sends one request at a time on a connection. Browsers opened six connections per site to work around it, and a slow response blocked the ones behind it.",
      "HTTP/2 multiplexes many requests on one connection as binary frames and compresses headers. It also added server push, which browsers have since dropped. gRPC depends on it. One lost TCP packet still stalls every stream, though.",
      "HTTP/3 runs on QUIC over UDP. Each stream recovers lost packets on its own, the handshake is faster, and a phone keeps its connection when it switches from WiFi to mobile data. Kestrel supports all three.",
    ],
    example: "HTTP/1.1 is a single checkout lane. HTTP/2 lets one cashier serve many customers at once, but if the conveyor belt jams, everyone waits. HTTP/3 gives each customer their own belt.",
    followUps: [
      { q: "How do you turn on HTTP/3 in Kestrel?", a: "Set the endpoint protocols to Http1AndHttp2AndHttp3 and use HTTPS, because HTTP/3 always needs TLS. The server also needs the msquic library, which Windows ships and Linux gets from a package. Browsers discover HTTP/3 through the Alt Svc header on an earlier response, so the first request still uses HTTP/1.1 or HTTP/2." },
      { q: "Why does gRPC need HTTP/2?", a: "gRPC uses HTTP/2 streams for streaming calls and HTTP/2 trailers to send its status at the end of a response. Browsers do not give JavaScript access to those parts, which is why browsers need gRPC Web." },
    ],
  },
  {
    id: "cors",
    level: "Intermediate",
    q: "What is CORS, and how do you set it up in ASP.NET Core?",
    a: [
      "Browsers block a page from reading responses from another origin. An origin is the scheme, host and port together, so your Angular app on port 4200 and your API on port 5001 count as different origins.",
      "CORS lets the server say which origins may call it. For simple requests the browser just checks the response headers. For anything else, like a JSON POST or a custom header, it first sends an OPTIONS preflight and only goes ahead if the server allows it.",
      "CORS protects users in the browser. It does not protect your API, because Postman or curl ignore it. Name exact origins instead of allowing any origin, and never combine any origin with credentials.",
    ],
    code: `// Program.cs
builder.Services.AddCors(o => o.AddPolicy("web", p => p
    .WithOrigins("https://shop.com", "http://localhost:4200")
    .AllowAnyHeader()
    .WithMethods("GET", "POST", "PUT", "DELETE")));

var app = builder.Build();
app.UseCors("web"); // before auth and endpoints

// Response the browser checks
// Access-Control-Allow-Origin: https://shop.com`,
    example: "Your Angular app on localhost port 4200 calls your API on port 5001, and the console shows a CORS error. Postman calls the same endpoint fine, because only browsers enforce CORS.",
    followUps: [
      { q: "Why does a preflight fail even though the endpoint works?", a: "Often UseCors sits in the wrong place in the pipeline, or authentication rejects the OPTIONS request before CORS answers it. Also check that the exact origin, with scheme and port, is in your list. An origin with a trailing slash will not match." },
      { q: "Does CORS stop CSRF attacks?", a: "Not on its own. A plain form POST from another site needs no preflight, so the browser still sends it with cookies. Use antiforgery tokens, SameSite cookies, or send the auth token in a header instead of a cookie." },
    ],
  },
  {
    id: "websockets-sse-polling",
    level: "Intermediate",
    q: "How do you push live updates to the browser? Compare polling, Server Sent Events and WebSockets.",
    a: [
      "Polling asks the server every few seconds. It is simple and works everywhere, but it wastes requests and the data is always a bit late. Long polling holds the request open until there is news.",
      "Server Sent Events keep one HTTP response open and stream text events from server to client. They reconnect on their own and pass through most proxies, but they only go one way.",
      "WebSockets upgrade an HTTP connection into a two way channel that stays open. Use them for chat, games and live dashboards. In .NET, SignalR picks the best of these for you and falls back when WebSockets are blocked.",
    ],
    example: "Polling is a kid asking 'are we there yet?' every minute. Server Sent Events is the driver announcing each town as you pass it. WebSockets is a phone call where both sides can talk at any time.",
    followUps: [
      { q: "How do you scale SignalR across several servers?", a: "Each server only knows its own connections, so a message sent on one server must reach clients on the others. Use a Redis backplane, or Azure SignalR Service, which holds the connections for you. Without one, users on different servers miss each other's messages." },
      { q: "Do WebSockets work through load balancers?", a: "Yes, if the balancer supports the upgrade and keeps long idle connections open. Raise idle timeouts, and use sticky sessions when SignalR may fall back to long polling. Azure Application Gateway and AWS ALB both support WebSockets." },
    ],
  },
  {
    id: "httpclient-socket-exhaustion",
    level: "Intermediate",
    q: "Why should you not create a new HttpClient for every request?",
    a: [
      "Each HttpClient you dispose closes its connection, and the socket sits in TIME_WAIT for a few minutes. Under load you run out of ports and get socket errors, even though your code looks clean.",
      "One static HttpClient fixes that but brings a new problem. It never notices DNS changes, so it keeps calling an old server after a failover.",
      "Use IHttpClientFactory. It pools the handlers, recycles them every couple of minutes so DNS changes get picked up, and lets you add retries and timeouts in one place. Typed clients make it clean.",
    ],
    code: `builder.Services.AddHttpClient<PaymentsClient>(c =>
{
    c.BaseAddress = new Uri("https://payments.internal/");
    c.Timeout = TimeSpan.FromSeconds(10);
});

public class PaymentsClient(HttpClient http)
{
    public Task<Receipt?> GetAsync(int id) =>
        http.GetFromJsonAsync<Receipt>($"receipts/{id}");
}`,
    followUps: [
      { q: "What is the difference between a named client and a typed client?", a: "You register a named client under a string and ask the factory for it by that name. A typed client is a class that takes HttpClient in its constructor and wraps the calls. Typed clients give you compile time safety and a clean home for API methods." },
      { q: "Can you inject a typed client into a singleton?", a: "Avoid it. The singleton keeps that HttpClient forever, so its handler never gets recycled and DNS changes get missed. Keep the consumer transient or scoped, or use a long lived HttpClient with a SocketsHttpHandler that sets PooledConnectionLifetime." },
    ],
  },
  {
    id: "forward-vs-reverse-proxy",
    level: "Intermediate",
    q: "What is the difference between a forward proxy and a reverse proxy?",
    a: [
      "A forward proxy sits in front of clients. Your company network may send all outgoing web traffic through one to filter it and log it. The website only sees the proxy.",
      "A reverse proxy sits in front of servers. Clients talk to it, and it passes requests on to your apps. Nginx, YARP, Azure Front Door and AWS ALB all act as reverse proxies.",
      "Reverse proxies end TLS, balance load, cache, compress and hide your internal layout. In .NET you can build one yourself with YARP in a few lines.",
    ],
    example: "A forward proxy is like an assistant who makes calls for you, so the other side never sees your number. A reverse proxy is a company switchboard, so callers never see which desk picked up.",
    followUps: [
      { q: "What is the difference between a reverse proxy and an API gateway?", a: "Every gateway is a reverse proxy, but it adds API features like authentication, rate limits, API keys and request transformation. A plain reverse proxy mostly forwards, balances and ends TLS. YARP can be either, depending on the middleware you add." },
      { q: "Can you expose Kestrel to the internet directly?", a: "Yes, Kestrel is a supported edge server in modern .NET. Teams still put a reverse proxy in front for certificates, load balancing and hosting many apps on one IP. On Windows, IIS often fills that role." },
    ],
  },
  {
    id: "subnets-and-cidr",
    level: "Intermediate",
    q: "What is a subnet, and how do you read CIDR notation?",
    a: [
      "A subnet is a slice of a network. You split a VNet or VPC into subnets so you can put web servers, app servers and databases in separate areas with their own rules.",
      "CIDR writes a range as an address and a prefix, like 10.0.1.0/24. The prefix says how many bits are fixed. A /24 leaves 8 bits, so 256 addresses. A /16 leaves 16 bits, so 65,536.",
      "Clouds keep a few addresses in each subnet for themselves, so a /24 gives you a bit less than 256. Plan ranges early, because overlapping ranges block peering and VPN links later.",
    ],
    example: "A /24 is like a street with 256 house numbers, and a /16 is a town with 256 such streets. You give the web servers one street and the databases another, and put a gate between them.",
    followUps: [
      { q: "How many addresses do Azure and AWS keep in each subnet?", a: "Both keep five, the first four and the last one. So a /24 gives you 251 usable addresses." },
      { q: "How do you size subnets for Kubernetes?", a: "Plan for pod IPs, not just nodes. With classic Azure CNI each pod takes a subnet address, so 50 nodes with 30 pods each need over 1,500 addresses. Overlay networking avoids that by giving pods addresses from a separate private range." },
    ],
  },
  {
    id: "grpc-vs-rest",
    level: "Intermediate",
    q: "When would you pick gRPC over REST?",
    a: [
      "REST sends JSON over HTTP and works with any client, including browsers and curl. It is easy to read and debug, so it suits public APIs.",
      "gRPC sends small binary Protobuf messages over HTTP/2 using a contract in a .proto file. It is faster, generates typed clients for you and supports streaming in both directions.",
      "Use gRPC between your own services where speed matters. Keep REST for browsers and outside partners, since browsers need gRPC Web and a proxy to call gRPC at all.",
    ],
    code: `// greet.proto
syntax = "proto3";
service Orders {
  rpc GetOrder (OrderRequest) returns (OrderReply);
}
message OrderRequest { int32 id = 1; }
message OrderReply { int32 id = 1; string status = 2; }`,
    example: "An order service calls the pricing service hundreds of times a second to price carts. gRPC keeps those calls small and fast, while the public product API stays REST so partners can call it with curl.",
    followUps: [
      { q: "What kinds of gRPC calls are there?", a: "Unary, where one request gets one response. Then server streaming, client streaming and bidirectional streaming, where one side or both send a stream of messages. Streaming fits live feeds and large uploads." },
      { q: "How do you change a .proto contract without breaking clients?", a: "Add new fields with new field numbers, and never reuse or renumber an old field. Old clients skip fields they do not know. For a breaking change, add a new service or package version next to the old one." },
    ],
  },
  {
    id: "firewalls-and-security-groups",
    level: "Intermediate",
    q: "How do firewalls, security groups and NSGs protect your servers?",
    a: [
      "A firewall allows or blocks traffic based on rules about source, destination, port and protocol. In the cloud you set these rules as security groups on AWS and network security groups on Azure.",
      "Open only what you need. The load balancer accepts 443 from the internet, the app servers accept traffic only from the load balancer, and the database accepts 1433 only from the app servers.",
      "Stateful rules remember connections, so you do not need a rule for the reply. Never open SSH or RDP to the whole internet. Use a bastion host, a VPN or the cloud's own session tools instead.",
    ],
    example: "Picture an office building. The front door lets in anyone with a visitor badge, the office floor only accepts people coming from the lobby, and the server room only opens for IT staff.",
    followUps: [
      { q: "What is the difference between stateful and stateless rules?", a: "A stateful rule tracks connections, so the reply to an allowed request comes back without a separate rule. A stateless rule checks each packet alone, so you must allow both directions. AWS security groups are stateful, and AWS network ACLs are stateless." },
      { q: "How do you let your app reach Azure SQL without opening it to the internet?", a: "Add a private endpoint, which gives the database a private IP inside your VNet, and turn off public network access. A private DNS zone makes the usual host name resolve to that private IP, so your connection string stays the same." },
    ],
  },
  {
    id: "debug-network-issue",
    level: "Advanced",
    q: "Your API cannot reach the database after a deployment. How do you find the cause?",
    a: [
      "Work up the layers. First check DNS, because a wrong or stale name is common. Run nslookup on the host name from the app server, not from your laptop.",
      "Then check if the port is open. A port test in PowerShell, or nc on Linux, tells you if a TCP connection works. A timeout usually means a firewall or security group drops it. A refused connection means nothing listens there.",
      "If the port is open, look higher. Check TLS settings, the connection string, the credentials and the database firewall list. Read the exact exception message, since SQL Server tells you a lot.",
      "Finish by asking what changed in the deployment. A new subnet, a new outbound IP or a rotated secret explains most of these cases.",
    ],
    code: `# from the app server
nslookup shopdb.database.windows.net
Test-NetConnection shopdb.database.windows.net -Port 1433

# Linux
nc -vz shopdb.internal 5432
curl -v https://payments.internal/health`,
    followUps: [
      { q: "What if the database works from your laptop but not from the server?", a: "Then the path differs. The server may use another DNS server, a different outbound IP that the database firewall does not allow, or a proxy setting. Run the same tests from the server itself, or inside the container if the app runs in one." },
      { q: "How do you tell a timeout from a refused connection?", a: "A refused connection fails at once, because the host answered that nothing listens on that port. A timeout waits and then fails, because something dropped the packets silently, usually a firewall or a wrong route. That difference tells you where to look next." },
    ],
  },
  {
    id: "forwarded-headers-behind-proxy",
    level: "Advanced",
    q: "Your ASP.NET Core app sits behind a load balancer and sees the wrong client IP and scheme. How do you fix it?",
    a: [
      "The proxy ends the TLS connection and opens a new one to your app. Your app sees the proxy's IP and plain HTTP, so redirects break and logs show the wrong client.",
      "Proxies pass the original values in forwarded headers. Turn on the ForwardedHeaders middleware so ASP.NET Core reads them and fixes the request before anything else runs.",
      "Only trust headers from your own proxies. Anyone can send these headers, so list the known proxy addresses or networks, or a client can fake its IP and dodge your rate limits.",
    ],
    code: `builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    o.KnownNetworks.Add(new IPNetwork(IPAddress.Parse("10.0.0.0"), 16));
});

var app = builder.Build();
app.UseForwardedHeaders(); // first in the pipeline`,
    example: "Your app runs behind Azure Front Door. Without this fix, every login redirect points to http instead of https, and every log line shows the same proxy IP.",
    followUps: [
      { q: "What happens if you trust forwarded headers from anyone?", a: "A client can send a fake forwarded IP and pretend to be any address. That bypasses IP based rate limits and allow lists and fills your logs with lies. Always limit trust to known proxies or networks." },
      { q: "Where does UseForwardedHeaders go in the pipeline?", a: "First, before authentication, HTTPS redirection, HSTS and anything else that reads the scheme or remote IP. If it runs later, the earlier middleware still sees the proxy's values." },
    ],
  },
  {
    id: "tls-termination-and-mtls",
    level: "Advanced",
    q: "Where should TLS end, and what is mutual TLS?",
    a: [
      "Many teams end TLS at the load balancer or gateway. It keeps certificates in one place and frees your app from the work. The trade off is plain traffic inside your network.",
      "For sensitive systems you encrypt again from the proxy to the app, or you pass TLS straight through. Zero trust setups encrypt every hop, even inside the cluster.",
      "Mutual TLS adds a client certificate, so the server also checks who the caller is. Service meshes like Istio and Linkerd use it between services, and banks use it for partner APIs.",
    ],
    example: "Normal TLS is like checking a bank's ID before you hand over cash. Mutual TLS is when the bank also checks your ID before it talks to you.",
    followUps: [
      { q: "How do you require a client certificate in ASP.NET Core?", a: "Set Kestrel to require client certificates in its HTTPS options, then add certificate authentication with AddCertificate. Check the issuer or thumbprint against a list you trust. If a proxy ends TLS in front of you, it must forward the client certificate in a header instead." },
      { q: "How do you rotate certificates without downtime?", a: "Automate issuing and renewal, with cert manager in Kubernetes or Key Vault with automatic renewal. Deploy the new certificate well before the old one expires, and trust both the old and new issuing CA during the switch." },
    ],
  },
  {
    id: "latency-and-connection-reuse",
    level: "Advanced",
    q: "A call between two services is slow. Where does network time go, and how do you cut it?",
    a: [
      "Break the time down. DNS lookup, TCP handshake, TLS handshake, waiting for the first byte and downloading the body all add up. Each handshake costs at least one round trip.",
      "Reuse connections so you pay the handshakes once. IHttpClientFactory pools them for you. HTTP/2 lets many calls share one connection.",
      "Then cut the trips themselves. Batch small calls, compress large responses, keep services in the same region and cache what does not change. If services talk in a chain, make the calls in parallel where you can.",
      "Measure before you guess. Distributed tracing with OpenTelemetry shows exactly which hop eats the time.",
    ],
    example: "An order page calls the customer, cart and pricing services one after another, and each takes 80 ms. Calling them in parallel cuts the wait from 240 ms to about 80 ms.",
    followUps: [
      { q: "How do you measure each part of an HTTP call in .NET?", a: "Recent .NET versions emit metrics for DNS lookups, connection setup and request duration from HttpClient, and OpenTelemetry collects them. For a quick check, curl can print timing for DNS, connect, TLS and the first byte." },
      { q: "Does HTTP/2 always beat HTTP/1.1 between services?", a: "Not always. It shines with many parallel calls to the same host, since they share one connection. With few calls and pooled connections, the gain is small, and one lost packet stalls every stream on that connection." },
    ],
  },
];

export default questions;
