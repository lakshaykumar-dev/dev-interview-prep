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
  },
  {
    id: "http1-http2-http3",
    level: "Intermediate",
    q: "What changed between HTTP/1.1, HTTP/2 and HTTP/3?",
    a: [
      "HTTP/1.1 sends one request at a time on a connection. Browsers opened six connections per site to work around it, and a slow response blocked the ones behind it.",
      "HTTP/2 multiplexes many requests on one connection as binary frames, compresses headers and lets the server push data. gRPC depends on it. One lost TCP packet still stalls every stream, though.",
      "HTTP/3 runs on QUIC over UDP. Each stream recovers lost packets on its own, the handshake is faster, and a phone keeps its connection when it switches from WiFi to mobile data. Kestrel supports all three.",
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
  },
];

export default questions;
