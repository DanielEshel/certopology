import type { Topic } from '@/types/curriculum';

export const ccnaRestApisJsonAutomationTopic: Topic = {
  id: 'ccna-rest-apis-json-automation',
  certId: 'ccna-200-301',
  domainId: 'ccna-d6',
  blueprintCode: '6.2',
  title: 'REST APIs, JSON Data Encoding & Ansible/Terraform (v1.1)',
  subtitle: 'REST CRUD & HTTP Status Codes, Auth Schemes, JSON/XML/YAML Parsing, Ansible Playbooks & Terraform HCL State-Driven IaC',
  summary:
    'Master CCNA 200-301 v1.1 blueprint objectives 6.5 through 6.7: REST stateless architecture, URI anatomy, CRUD-to-HTTP verb mapping, status codes, authentication schemes, strict JSON syntax and nested Cisco API payloads versus XML/YAML, agentless Ansible YAML playbooks, declarative Terraform HCL state files, and contrast with agent-based Puppet and Chef.',
  difficulty: 'Intermediate',
  estimatedMinutes: 55,
  protocolTags: ['Automation', 'Fundamentals', 'Security', 'Troubleshooting'],
  rfcReferences: ['RFC 9110', 'RFC 8259', 'RFC 8040', 'RFC 7617', 'RFC 6750', 'RFC 3986'],
  officialDocs: [
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Domain 6.0 objectives 6.5–6.7 cover REST APIs, Ansible/Terraform configuration management, and JSON data encoding.',
    },
    {
      title: 'RFC 9110 — HTTP Semantics',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc9110',
      note: 'Defines HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), idempotency, headers, and status code classes.',
    },
    {
      title: 'RFC 8259 — The JavaScript Object Notation (JSON) Data Interchange Format',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc8259',
      note: 'Specifies strict JSON syntax including double-quoted strings, objects, arrays, numbers, booleans, and `null`.',
    },
    {
      title: 'Cisco Catalyst Center REST API Authentication Guide',
      source: 'Cisco TechNote',
      url: 'https://developer.cisco.com/docs/catalyst-center/authentication/',
      note: 'Documents HTTP Basic token retrieval and `X-Auth-Token` header usage across northbound REST API calls.',
    },
    {
      title: 'Programmability Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/prog/configuration/1712/b_1712_programmability_cg.html',
      note: 'Reference for IOS-XE RESTCONF endpoints, `application/yang-data+json` headers, and daemon verification.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Automation Control Node / CI Runner',
      roleInDomain: 'Executes Python scripts, `curl` tests, Ansible playbooks, and Terraform plans from a centralized Linux workstation or pipeline.',
      protocolExchange: 'Initiates outbound SSH (TCP 22), NETCONF (TCP 830), and HTTPS REST/RESTCONF calls (TCP 443) carrying JSON or XML payloads.',
      failureImpact: 'Expired tokens, missing Ansible collections, or network firewall blocks stop automated deployments without altering existing device forwarding.',
    },
    {
      equipmentType: 'Cisco Catalyst Center (REST API Server)',
      roleInDomain: 'Provides northbound REST endpoints returning structured JSON telemetry and accepting automated provisioning intents.',
      protocolExchange: 'Receives Basic Auth on `POST /dna/system/api/v1/auth/token`, issues session tokens, and validates `X-Auth-Token` on follow-up HTTPS requests.',
      failureImpact: 'HTTP `401`/`403` authentication or RBAC mismatches reject automation calls; HTTP `429` throttling delays high-volume scripts.',
    },
    {
      equipmentType: 'IOS-XE Router / Switch (RESTCONF & SSH Target)',
      roleInDomain: 'Exposes YANG-modeled configuration and state directly through RESTCONF (HTTPS 443) and accepts Ansible `cisco.ios` CLI/NETCONF edits.',
      protocolExchange: 'Validates `Accept` and `Content-Type` headers (`application/yang-data+json`) against loaded YANG schemas before committing edits.',
      failureImpact: 'Invalid JSON syntax triggers HTTP `400`, wrong media types trigger `415`/`406`, and manual CLI edits cause Terraform state drift.',
    },
    {
      equipmentType: 'Git Repository & Remote State Backend',
      roleInDomain: 'Stores version-controlled playbooks, HCL templates, variables, and locked `terraform.tfstate` snapshots for team collaboration.',
      protocolExchange: 'Syncs source files and state locks over HTTPS/SSH during CI/CD plan, peer-review, and apply cycles.',
      failureImpact: 'Storing plaintext secrets or losing `terraform.tfstate` compromises credentials and breaks drift reconciliation across engineers.',
    },
  ],
  prerequisites: ['ccna-sdn-controller-architectures', 'ccna-network-architectures'],
  relatedTopicIds: [
    'ccna-sdn-controller-architectures',
    'ccna-snmp-syslog-qos-mgmt',
    'ccna-security-threats-aaa-vpn',
  ],
  sections: [
    {
      id: 'ccna-rest-apis-json-automation-s1',
      heading: 'REST API Fundamentals & HTTP Architecture',
      summary:
        'Learn how stateless REST constraints work, break a REST URI into scheme, host, path, and query parameters, and map CRUD operations to HTTP verbs.',
      content: [
        'Representational State Transfer (REST) is the dominant architectural style behind Cisco Catalyst Center, Meraki, Webex, and IOS-XE RESTCONF APIs. This part establishes REST’s stateless client-server contract, dissects every component of a URI, and maps Create, Read, Update, and Delete actions onto standard HTTP methods.',
      ],
      equipmentDiagram: {
        id: 'ccna-rest-automation-pipeline-diagram',
        title: 'REST API, Ansible & Terraform Automation Pipeline',
        caption: 'Engineers commit YAML/HCL templates to Git; control nodes run Ansible (SSH/NETCONF) or Terraform (RESTCONF/HCL + state) against controllers and IOS-XE devices.',
        nodes: [
          { id: 'git', label: 'Git & State Store', role: 'Playbooks, HCL & tfstate', x: 85, y: 135, tone: 'zinc' },
          { id: 'ans', label: 'Ansible Control', role: 'Agentless SSH / YAML', x: 260, y: 65, tone: 'emerald' },
          { id: 'tf', label: 'Terraform Engine', role: 'Declarative HCL / State', x: 260, y: 205, tone: 'violet' },
          { id: 'curl', label: 'REST Client / Script', role: 'curl, Postman, Python', x: 435, y: 65, tone: 'cyan' },
          { id: 'ctrl', label: 'Catalyst Center', role: 'Northbound REST API', x: 435, y: 205, tone: 'blue' },
          { id: 'ios', label: 'IOS-XE Devices', role: 'SSH 22 & RESTCONF 443', x: 595, y: 135, tone: 'amber' },
        ],
        links: [
          { fromId: 'git', toId: 'ans', label: 'YAML Playbooks', protocol: 'Git / HTTPS', bidirectional: false },
          { fromId: 'git', toId: 'tf', label: 'HCL & Remote State', protocol: 'Git / State Lock', bidirectional: true },
          { fromId: 'ans', toId: 'ios', label: 'cisco.ios Modules', protocol: 'SSH 22 / NETCONF', bidirectional: true },
          { fromId: 'curl', toId: 'ctrl', label: 'REST / JSON CRUD', protocol: 'HTTPS 443', bidirectional: true },
          { fromId: 'tf', toId: 'ctrl', label: 'Provider API Calls', protocol: 'HTTPS 443', bidirectional: true },
          { fromId: 'tf', toId: 'ios', label: 'RESTCONF Sync', protocol: 'HTTPS 443', bidirectional: true },
        ],
      },
      lessons: [
        {
          id: 'ccna-rest-apis-json-automation-s1-l1',
          heading: 'What REST Is & Stateless Client-Server Constraints',
          summary: 'Understand the core REST design constraints—especially statelessness—and why they enable scalable automation APIs.',
          content: [
            'REST (Representational State Transfer) treats every network object—such as a switch interface, VLAN, site, or client device—as an addressable resource identified by a URI. Clients request or modify representations of that resource, typically formatted as JSON, over standard HTTP/HTTPS rather than screen-scraping CLI prompts.',
            'Statelessness is REST’s defining constraint. The server does not remember prior client requests or maintain conversational session state between HTTP calls; every single request must be completely self-contained, carrying its authentication token, target resource URI, headers, and full payload needed to process that action independently.',
            'Other REST constraints include client-server separation (allowing UIs and API backends to evolve independently), cacheability (responses may state whether proxies can reuse them), a uniform interface (standard HTTP verbs and status codes), and layered systems (requests transparently traverse load balancers or API gateways).',
          ],
          comparisonTable: {
            headers: ['REST Constraint', 'Core Rule', 'Operational Benefit'],
            rows: [
              ['Client-Server', 'Client handles workflow; server stores resources', 'Python scripts, web portals, and Terraform share one API'],
              ['Stateless', 'Every request contains all auth and context required', 'Any backend server node can handle any request seamlessly'],
              ['Uniform Interface', 'Standard URIs, HTTP verbs, headers, and media types', 'Consistent pattern across Catalyst Center, Meraki, and IOS-XE'],
              ['Cacheable / Layered', 'Responses declare caching; proxies/LBs stay transparent', 'Scales read-heavy dashboards across global enterprise sites'],
            ],
          },
          keyTakeaways: [
            'REST models devices, interfaces, and policies as URI-addressed resources exchanged as representations (usually JSON).',
            'Stateless means every HTTP request carries its own credentials/token and complete context; the server stores no per-client session memory.',
            'Standard verbs and layered architecture let REST APIs scale horizontally behind load balancers.',
          ],
        },
        {
          id: 'ccna-rest-apis-json-automation-s1-l2',
          heading: 'Anatomy of a REST URI: Scheme, Host, Path & Query',
          summary: 'Parse scheme, authority (host/port), resource path, and query string parameters inside Cisco API URIs.',
          content: [
            'Every REST call targets a Uniform Resource Identifier (URI, RFC 3986) structured like a postal address directing the request to the right server and object. Consider `https://catc.example.com:443/dna/intent/api/v1/network-device?role=ACCESS&limit=25`: each delimiter separates a distinct piece of routing or filtering metadata.',
            'The scheme (`https://`) selects the encrypted transport protocol; omitting TLS (`http://`) exposes credentials in cleartext. The authority combines the DNS hostname or IP (`catc.example.com`) with an optional TCP port (`:443`, implied for HTTPS), followed by the resource path (`/dna/intent/api/v1/network-device`) identifying the exact collection or item.',
            'A question mark (`?`) introduces query parameters formatted as `key=value` pairs joined by ampersands (`&`) to filter, sort, or paginate results (`role=ACCESS&limit=25`). Special characters inside query or path values (such as interface slashes in `GigabitEthernet0/1`) must be percent-encoded (for example `%2F`) so parsers do not confuse them with path delimiters.',
          ],
          comparisonTable: {
            headers: ['URI Component', 'Example Segment', 'Purpose in REST Call'],
            rows: [
              ['Scheme', '`https://`', 'Selects protocol and encryption (TLS over TCP `443`)'],
              ['Authority (Host & Port)', '`catc.example.com:443`', 'Identifies target API server DNS name/IP and TCP port'],
              ['Resource Path', '`/dna/intent/api/v1/network-device`', 'Pinpoints API version and specific resource collection/item'],
              ['Query String', '`?role=ACCESS&limit=25`', 'Filters, sorts, or paginates returned JSON records without changing path'],
              ['Percent-Encoding', '`GigabitEthernet1%2F0%2F1`', 'Escapes reserved characters like `/` or spaces inside values'],
            ],
          },
          keyTakeaways: [
            'Read a REST URI left to right: scheme, host/port authority, hierarchical resource path, and optional `?key=value&...` query string.',
            'Always prefer `https://` so authentication headers and configuration payloads remain encrypted in transit.',
            'Percent-encode slashes or spaces inside interface names or parameters (for example `/` becomes `%2F`).',
          ],
        },
        {
          id: 'ccna-rest-apis-json-automation-s1-l3',
          heading: 'CRUD Operations & HTTP Verb Semantics',
          summary: 'Map Create, Read, Update, and Delete database actions to `POST`, `GET`, `PUT`, `PATCH`, and `DELETE`, distinguishing safe and idempotent verbs.',
          content: [
            'Network automation scripts perform four core resource lifecycle actions known as CRUD: Create, Read, Update, and Delete. HTTP RFC 9110 maps each action directly to a standardized request verb so API clients instantly communicate intent without inventing custom method names.',
            '`GET` reads state without modifying the device (making it both safe and idempotent). `POST` creates a new resource—or triggers an action such as minting a Catalyst Center token—and is neither safe nor guaranteed idempotent, because submitting `POST` twice can create duplicate objects or return a conflict error.',
            '`PUT` replaces the entire target resource with the supplied body, whereas `PATCH` merges only the fields provided (partial update). `DELETE` removes the target resource. Repeating `GET`, `PUT`, or `DELETE` produces the same intended server state, making them idempotent.',
          ],
          comparisonTable: {
            headers: ['HTTP Verb', 'CRUD Role', 'Safe (Read-Only)?', 'Idempotent?', 'Cisco API / RESTCONF Example'],
            rows: [
              ['`GET`', 'Read', 'Yes', 'Yes', 'Fetch interface list or Catalyst Center inventory'],
              ['`POST`', 'Create / Action', 'No', 'No', 'Create a new site or request `/auth/token`'],
              ['`PUT`', 'Full Replace', 'No', 'Yes', 'Overwrite entire interface config container'],
              ['`PATCH`', 'Partial Update', 'No', 'Implementation-dependent', 'Change only `description` or `enabled` leaf'],
              ['`DELETE`', 'Delete', 'No', 'Yes', 'Remove a static route, ACL entry, or loopback'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'PUT (Full Replace) vs. PATCH (Partial Update)',
            body: 'Submitting a `PUT` request containing only `description` can erase unspecified optional fields inside that YANG container because `PUT` defines full replacement. Use `PATCH` when updating a single attribute like interface description without touching IP address settings.',
          },
          keyTakeaways: [
            'CRUD maps to HTTP verbs: Create = `POST`, Read = `GET`, Full Replace = `PUT`, Partial Update = `PATCH`, Delete = `DELETE`.',
            '`GET` is safe and idempotent; `PUT` and `DELETE` are idempotent; `POST` is typically non-idempotent.',
            'Prefer `PATCH` over `PUT` on IOS-XE RESTCONF when modifying only one or two leaves inside an existing configuration object.',
          ],
        },
      ],
      keyTakeaways: [
        'REST uses stateless HTTP/HTTPS requests carrying full credentials and context against URI-addressed resources.',
        'URIs combine scheme, authority (host:port), resource path, and `?key=value` query parameters separated by `&`.',
        'Map CRUD to `POST` (Create), `GET` (Read), `PUT` (Replace), `PATCH` (Partial Update), and `DELETE` (Remove).',
        'Knowing which verbs are safe and idempotent prevents unintended duplicate resources or wiped interface attributes.',
      ],
    },
    {
      id: 'ccna-rest-apis-json-automation-s2',
      heading: 'HTTP Wire Structure, Status Codes & Authentication',
      summary:
        'Trace exact HTTP/1.1 REST request and JSON response wire frames, interpret `2xx`/`4xx`/`5xx` status codes, and compare Basic, API Key, and Bearer/OAuth auth.',
      content: [
        'When a Python script or `curl` client communicates with a controller or router, every REST transaction travels inside standard HTTP request and response messages over TLS/TCP port `443`. This part inspects the wire anatomy of both messages, categorizes HTTP response codes, and compares API authentication mechanisms.',
      ],
      lessons: [
        {
          id: 'ccna-rest-apis-json-automation-s2-l1',
          heading: 'HTTP/1.1 REST Request Wire Structure',
          summary: 'Inspect every component of an outbound REST request: Request Line, Host, Authorization, Accept, Content-Type, blank line, and JSON body.',
          content: [
            'An HTTP/1.1 REST request is plain text (protected inside a TLS 1.3 tunnel on HTTPS port `443`) divided into three strict regions: the Request Line, one or more `Header: Value` lines terminated by CRLF (`\\r\\n`), and an optional body separated by a single blank line (`\\r\\n\\r\\n`).',
            'The `Accept` header tells the server which encoding format the client wants back in the response, while the `Content-Type` header tells the server what format the client is sending inside the request body. Standard REST APIs use `application/json`, whereas IOS-XE RESTCONF strictly requires `application/yang-data+json` (or `+xml`).',
            'The `Authorization` header (or vendor header such as Catalyst Center’s `X-Auth-Token`) carries client credentials on every call to preserve REST statelessness. Requests using `GET` or `DELETE` omit the message body, whereas `POST`, `PUT`, and `PATCH` carry JSON payloads matching the target schema.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-http-rest-json-wire-header',
              title: 'HTTP/1.1 REST Request & JSON Payload Wire Structure',
              subtitle: 'Outbound RESTCONF PATCH request serialized inside TLS/TCP port 443 showing Request Line, headers, CRLF boundary, and JSON body',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, Protocol 6 TCP)',
                'TCP Header (20 B, Dst Port 443)',
                'TLS Record Layer (Encrypted Tunnel)',
                'HTTP/1.1 REST Request + JSON Body',
              ],
              totalOverheadBytes: 'Variable text headers (~180–450 B typical) + JSON payload length',
              fields: [
                {
                  name: 'Request Line',
                  bits: 'Variable ASCII',
                  offset: 'Line 1 (before CRLF)',
                  valueExample: 'PATCH /restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet2 HTTP/1.1',
                  description: 'Three space-separated tokens: HTTP method (`PATCH`), target URI path (plus optional `?query`), and HTTP protocol version (`HTTP/1.1`).',
                  colorTone: 'blue',
                },
                {
                  name: 'Host Header',
                  bits: 'Variable ASCII',
                  offset: 'Header Section',
                  valueExample: 'Host: 10.255.0.11',
                  description: 'Mandatory in HTTP/1.1; identifies target server hostname/IP (and non-default port) so virtual hosts route the call accurately.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Authorization / Token Header',
                  bits: 'Variable ASCII',
                  offset: 'Header Section',
                  valueExample: 'Authorization: Bearer eyJhbGciOi...',
                  description: 'Carries authentication proof on every stateless request: `Basic <base64>`, `Bearer <jwt>`, `X-API-Key`, or Catalyst Center `X-Auth-Token`.',
                  colorTone: 'rose',
                },
                {
                  name: 'Accept Header',
                  bits: 'Variable ASCII',
                  offset: 'Header Section',
                  valueExample: 'Accept: application/yang-data+json',
                  description: 'Declares the response media type the client understands. Mismatched values can trigger HTTP `406 Not Acceptable` on RESTCONF.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Content-Type Header',
                  bits: 'Variable ASCII',
                  offset: 'Header Section',
                  valueExample: 'Content-Type: application/yang-data+json',
                  description: 'Identifies encoding of the outbound request body (`POST`/`PUT`/`PATCH`). Wrong types trigger HTTP `415 Unsupported Media Type`.',
                  colorTone: 'amber',
                },
                {
                  name: 'Content-Length Header',
                  bits: 'Variable ASCII',
                  offset: 'Header Section',
                  valueExample: 'Content-Length: 92',
                  description: 'Decimal octet count of the serialized request body so the receiver knows exactly where the HTTP payload terminates.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Blank Line Separator',
                  bits: '16 bits (CRLF)',
                  offset: 'End of Headers',
                  valueExample: '\\r\\n (empty line)',
                  description: 'Mandatory empty line dividing HTTP metadata headers from the structured JSON request body.',
                  colorTone: 'violet',
                },
                {
                  name: 'JSON Request Body',
                  bits: 'Variable UTF-8',
                  offset: 'Message Body',
                  valueExample: '{"ietf-interfaces:interface":{"name":"GigabitEthernet2","description":"WAN","enabled":true}}',
                  description: 'Strictly double-quoted JSON object conforming to the API schema or YANG model; omitted on `GET` and `DELETE` requests.',
                  colorTone: 'emerald',
                },
              ],
            },
          ],
          keyTakeaways: [
            'Every HTTP/1.1 request places the Method/URI/Version on Line 1, followed by headers, a mandatory blank line (`\\r\\n`), and optional body.',
            '`Accept` negotiates the response format; `Content-Type` describes the request body format.',
            'IOS-XE RESTCONF requires `application/yang-data+json` rather than plain `application/json`.',
          ],
        },
        {
          id: 'ccna-rest-apis-json-automation-s2-l2',
          heading: 'HTTP Status Codes & Response Structure',
          summary: 'Decode HTTP response status lines and recognize critical `2xx`, `3xx`, `4xx`, and `5xx` automation outcomes.',
          content: [
            'The server replies with an HTTP response mirroring the request structure: a Status Line (`HTTP/1.1 200 OK`), response headers (`Content-Type`, `Cache-Control`, `Content-Length`), a blank CRLF line, and an optional JSON body containing requested data or error details.',
            'HTTP three-digit status codes group into five classes by leading digit: `1xx` Informational, `2xx` Success, `3xx` Redirection, `4xx` Client Error (problem in the caller’s request, URL, syntax, or auth), and `5xx` Server Error (internal failure or overload on the controller/device).',
            'Robust automation scripts always check the status code before parsing JSON. A `204 No Content` reply after `PATCH` or `DELETE` succeeds with an empty body—calling `response.json()` unconditionally on `204` crashes Python scripts.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-http-rest-json-response-header',
              title: 'HTTP/1.1 REST JSON Response Wire Structure',
              subtitle: 'Server reply confirming success or failure via Status Line, encoding headers, blank line, and JSON response payload',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, Protocol 6 TCP)',
                'TCP Header (20 B, Src Port 443)',
                'TLS Record Layer (Encrypted Tunnel)',
                'HTTP/1.1 REST Response + JSON Body',
              ],
              totalOverheadBytes: 'Variable response headers (~150–350 B) + JSON payload (0 B for 204)',
              fields: [
                {
                  name: 'Status Line',
                  bits: 'Variable ASCII',
                  offset: 'Line 1 (before CRLF)',
                  valueExample: 'HTTP/1.1 200 OK',
                  description: 'HTTP version, 3-digit status code (`200`, `201`, `204`, `400`, `401`, `404`, `500`), and human-readable reason phrase.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Content-Type Header',
                  bits: 'Variable ASCII',
                  offset: 'Header Section',
                  valueExample: 'Content-Type: application/json',
                  description: 'Declares payload encoding returned by the server so clients pick the right parser (for example JSON vs XML vs HTML error page).',
                  colorTone: 'blue',
                },
                {
                  name: 'Cache-Control / Date / Rate Headers',
                  bits: 'Variable ASCII',
                  offset: 'Header Section',
                  valueExample: 'Cache-Control: no-store',
                  description: 'Conveys freshness policy, server timestamp, and optional API rate-limit hints (such as `Retry-After` on HTTP `429`).',
                  colorTone: 'amber',
                },
                {
                  name: 'Blank Line Separator',
                  bits: '16 bits (CRLF)',
                  offset: 'End of Headers',
                  valueExample: '\\r\\n (empty line)',
                  description: 'Terminates HTTP response headers immediately before the response body begins.',
                  colorTone: 'violet',
                },
                {
                  name: 'JSON Response Body',
                  bits: 'Variable UTF-8',
                  offset: 'Message Body',
                  valueExample: '{"hostname":"R1","enabled":true}',
                  description: 'Contains returned resource attributes, created object IDs, or structured error text; empty when status is `204 No Content`.',
                  colorTone: 'cyan',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Status Code', 'Class & Meaning', 'Common Automation Trigger'],
            rows: [
              ['`200 OK` / `201 Created`', 'Success (read or created)', '`GET` returned inventory (`200`) or `POST` created object (`201`)'],
              ['`204 No Content`', 'Success (empty body)', 'RESTCONF `PATCH` or `DELETE` succeeded with no JSON returned'],
              ['`400 Bad Request`', 'Client Error (syntax)', 'Invalid JSON syntax, missing required key, or YANG constraint error'],
              ['`401 Unauthorized`', 'Client Error (auth)', 'Missing, wrong, or expired credentials / API token'],
              ['`403 Forbidden`', 'Client Error (authz)', 'Authenticated user lacks RBAC role permission for that endpoint'],
              ['`404 Not Found`', 'Client Error (URI)', 'Typo in URL path, wrong API version, or deleted resource ID'],
              ['`415` / `429`', 'Client Error (media/rate)', 'Wrong `Content-Type` (`415`) or too many requests per second (`429`)'],
              ['`500` / `503`', 'Server Error', 'Internal controller crash (`500`) or service restarting/unavailable (`503`)'],
            ],
          },
          keyTakeaways: [
            '`2xx` indicates success (`200`/`201`/`204`), `4xx` points to client-side mistakes, and `5xx` signals server-side failures.',
            'Distinguish `401` (not authenticated / bad or expired token) from `403` (authenticated, yet forbidden by RBAC).',
            'Expect an empty response body on `204 No Content` rather than parsing JSON unconditionally.',
          ],
        },
        {
          id: 'ccna-rest-apis-json-automation-s2-l3',
          heading: 'API Authentication: Basic, API Key & Bearer/OAuth Tokens',
          summary: 'Compare HTTP Basic Base64 credentials, static API keys, and short-lived Bearer/OAuth 2.0 tokens across security posture and header syntax.',
          content: [
            'Because REST is stateless, every request must prove identity. HTTP Basic authentication (RFC 7617) joins `username:password`, Base64-encodes it, and sends `Authorization: Basic <base64>`. Base64 is reversible encoding—not encryption—so Basic Auth must only travel inside HTTPS TLS tunnels.',
            'API Key authentication sends a generated secret string inside a custom HTTP header such as `X-Cisco-Meraki-API-Key` or Catalyst Center’s short-lived `X-Auth-Token`. Static keys are convenient for scripts, though if leaked in Git or logs they stay valid until manually rotated or revoked.',
            'Token-based / OAuth 2.0 Bearer authentication (RFC 6750) issues scoped, time-limited tokens (often signed JSON Web Tokens, JWTs) sent as `Authorization: Bearer <token>`. Short lifetimes and fine-grained scopes limit blast radius compared to static passwords, making Bearer tokens the modern standard for cloud and enterprise APIs.',
          ],
          comparisonTable: {
            headers: ['Auth Mechanism', 'HTTP Header Format', 'Encoding / Lifetime', 'Security Note'],
            rows: [
              ['HTTP Basic', '`Authorization: Basic <b64>`', 'Base64 `user:pass`; static password', 'Encoding is reversible; requires HTTPS TLS always'],
              ['API Key / Custom Token', '`X-API-Key: <key>` / `X-Auth-Token`', 'Opaque secret; static or short-lived', 'Never commit to Git; rotate regularly and restrict scope'],
              ['Bearer / OAuth 2.0 JWT', '`Authorization: Bearer <token>`', 'Signed/scoped token; expires automatically', 'Supports least privilege, refresh flows, and no raw password per call'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Store Credentials in Vaults or Environment Variables',
            body: 'Never hardcode passwords, API keys, or Bearer tokens inside Python scripts, Ansible playbooks, or Terraform `.tf` files pushed to Git. Inject secrets dynamically via environment variables, Ansible Vault, or a dedicated secrets manager.',
          },
          keyTakeaways: [
            'Base64 in HTTP Basic auth is encoding, not encryption; HTTPS/TLS is mandatory to protect every API auth scheme.',
            'Catalyst Center trades Basic credentials once at `/auth/token` for a temporary token passed in `X-Auth-Token`.',
            'OAuth 2.0 Bearer tokens limit risk via expiration timers and scoped least-privilege permissions.',
          ],
        },
      ],
      keyTakeaways: [
        'HTTP/1.1 REST requests pair Method/URI/Version, headers (`Host`, Auth, `Accept`, `Content-Type`), a blank CRLF line, and optional JSON.',
        'Interpret `2xx` (OK/Created/No Content), `4xx` (`400` syntax, `401` auth, `403` RBAC, `404` path, `415` media), and `5xx` (server error).',
        'Protect Basic, API Key, and Bearer/OAuth credentials with HTTPS and store them outside source control.',
      ],
    },
    {
      id: 'ccna-rest-apis-json-automation-s3',
      heading: 'Data Encoding Formats: JSON, XML & YAML',
      summary:
        'Master strict JSON object/array syntax and primitive types, walk nested Cisco API JSON payloads, and compare JSON, XML, and YAML.',
      content: [
        'Machines cannot reliably parse unstructured CLI tables designed for human eyes. Structured data encoding formats serialize network state into predictable trees that Python, Ansible, RESTCONF, and NETCONF parse natively. This part teaches strict JSON rules, nested Cisco payload reading, and format tradeoffs versus XML and YAML.',
      ],
      lessons: [
        {
          id: 'ccna-rest-apis-json-automation-s3-l1',
          heading: 'JSON Syntax & Primitive Data Types',
          summary: 'Write syntactically valid JSON objects, arrays, and key-value pairs using strings, numbers, booleans, and null.',
          content: [
            'JSON (JavaScript Object Notation, RFC 8259) is a lightweight, language-independent format built from two containers: objects (`{}` holding unordered `"key": value` pairs) and arrays (`[]` holding ordered lists of values). Every key must be a string wrapped in double quotes, separated from its value by a colon (`:`), with commas between siblings.',
            'JSON defines exactly six value types: strings (`"GigabitEthernet2"`), numbers (`1500` or `99.5`, unquoted), booleans (`true` or `false`, lowercase and unquoted), `null` (representing an explicitly empty value), nested objects (`{}`), and nested arrays (`[]`).',
            'Common syntax mistakes break parsers immediately: JSON forbids single quotes around keys or strings, forbids comments (`//` or `#`), and forbids trailing commas after the last element inside an object or array. Valid RESTCONF interface JSON looks like: `{"ietf-interfaces:interface":{"name":"GigabitEthernet2","enabled":true,"mtu":1500,"description":null}}`.',
          ],
          comparisonTable: {
            headers: ['JSON Construct', 'Delimiter / Example', 'Strict Rule'],
            rows: [
              ['Object (Dictionary)', '`{"name": "R1", "up": true}`', 'Keys MUST be double-quoted; comma between pairs only'],
              ['Array (List)', '`["10.0.0.1", "10.0.0.2"]`', 'Ordered elements inside square brackets; NO trailing comma'],
              ['String', '`"GigabitEthernet2"`', 'Double quotes only (single quotes are invalid JSON)'],
              ['Number', '`1500`, `24`, `3.14`', 'No quotes around numeric values (quotes make it a string)'],
              ['Boolean & Null', '`true`, `false`, `null`', 'Strictly lowercase; unquoted'],
            ],
          },
          keyTakeaways: [
            'JSON builds trees from `{}` objects (key-value pairs) and `[]` arrays (ordered lists).',
            'Keys and string values require double quotes; numbers, `true`/`false`, and `null` remain unquoted.',
            'JSON prohibits comments, single quotes, and trailing commas after the final item in an object or array.',
          ],
        },
        {
          id: 'ccna-rest-apis-json-automation-s3-l2',
          heading: 'Parsing Nested Cisco API JSON Payloads',
          summary: 'Read multi-level Cisco RESTCONF and Catalyst Center JSON responses by distinguishing nested objects from arrays of objects.',
          content: [
            'Real Cisco API payloads nest objects inside arrays inside outer wrapper objects. For example, Catalyst Center wraps inventory inside a top-level `"response"` array: `{"response":[{"hostname":"Core-1","uptime":"14 days","ports":[1,2]}],"version":"1.0"}`. Knowing whether each bracket is `{` (key lookup) or `[` (zero-based index lookup) lets you extract any field accurately.',
            'In Python (after `data = resp.json()`), stepping through objects uses key brackets (`data["version"]`), while stepping into arrays uses integer indexes starting at `0` (`data["response"][0]["hostname"]` returns `"Core-1"`). Loop over arrays whenever multiple devices or interfaces are returned.',
            'Exam questions frequently ask you to validate a JSON snippet or trace the exact type/value at a nested path. Count every opening `{` and `[`, match its closing partner, confirm keys are quoted, and verify commas sit strictly between elements rather than after the final line.',
          ],
          sequence: [
            {
              label: '1. Inspect Root Container',
              detail: 'Check whether the payload starts with `{` (dictionary/object root, standard for RESTCONF/Catalyst Center) or `[` (array root).',
            },
            {
              label: '2. Trace Object Keys vs. Array Indexes',
              detail: 'Follow `"key": { ... }` by key name, and follow `"list": [ { ... }, { ... } ]` using zero-based numeric indexes (`[0]`, `[1]`).',
            },
            {
              label: '3. Verify Leaf Data Type',
              detail: 'Distinguish `"443"` (string) from `443` (integer), `"true"` (string) from `true` (boolean), and `null` (empty) from an omitted key.',
            },
            {
              label: '4. Audit Comma & Quote Placement',
              detail: 'Confirm zero trailing commas precede `}` or `]`, all strings use `"..."`, and nested braces balance evenly.',
            },
          ],
          keyTakeaways: [
            'Objects `{}` are indexed by string key names; arrays `[]` are indexed by zero-based integers (`[0]`, `[1]`).',
            'Watch Catalyst Center’s wrapper pattern: `data["response"][0]["hostname"]` accesses the first device’s hostname.',
            'Verify balanced braces, double quotes, and absent trailing commas whenever reading JSON snippets on exams.',
          ],
        },
        {
          id: 'ccna-rest-apis-json-automation-s3-l3',
          heading: 'Comparing JSON, XML & YAML in Network Automation',
          summary: 'Choose the right serialization format across REST APIs (JSON), NETCONF/SOAP (XML), and Ansible/OpenAPI configs (YAML).',
          content: [
            'JSON dominates REST APIs because browsers, Python, Go, and controllers parse it rapidly with minimal byte overhead. However, CCNA engineers regularly encounter two sibling formats across Cisco ecosystems: XML and YAML.',
            'XML (Extensible Markup Language) wraps values inside paired opening and closing tags such as `<enabled>true</enabled>` with support for namespaces, attributes, and formal schema validation. Because NETCONF (RFC 6241) and legacy SOAP APIs rely heavily on XML namespaces, XML remains standard for transactional NETCONF RPCs despite higher verbosity.',
            'YAML (YAML Ain’t Markup Language) strips away braces and closing tags in favor of whitespace indentation (spaces only), hyphens (`-`) for lists, and inline `#` comments. Humans read and write YAML effortlessly—making it the native language for Ansible playbooks and OpenAPI docs—though one misplaced space or tab breaks parsing.',
          ],
          comparisonTable: {
            headers: ['Feature', 'JSON', 'XML', 'YAML'],
            rows: [
              ['Primary Delimiters', '`{}` objects, `[]` arrays, `:` and `,`', 'Paired `<tag>...</tag>` elements', '2-space indentation, `:` and `-` lists'],
              ['Comments Allowed?', 'No (RFC 8259)', 'Yes (`<!-- ... -->`)', 'Yes (`# comment`)'],
              ['Readability & Verbosity', 'Balanced; compact for APIs', 'Verbose; strong namespaces/schemas', 'Highest human readability'],
              ['Common Network Uses', 'REST APIs, Catalyst Center, RESTCONF', 'NETCONF (TCP `830`), SOAP, config archives', 'Ansible playbooks, inventory, Docker/CI YAML'],
              ['Common Syntax Trap', 'Trailing comma or single quotes', 'Mismatched closing tag or namespace', 'Mixing tab characters instead of spaces'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'YAML Is a Superset of JSON',
            body: 'YAML 1.2 treats valid JSON as valid YAML, which means indentation-based YAML converts cleanly into equivalent JSON dicts and lists inside Python and Ansible before being sent over network APIs.',
          },
          keyTakeaways: [
            'JSON is compact and strict (no comments), serving as the primary encoding for REST APIs and RESTCONF.',
            'XML uses paired tags and namespaces for NETCONF RPCs and rigorous schema validation.',
            'YAML prioritizes human readability via space-based indentation and `#` comments, powering Ansible and CI pipelines.',
          ],
        },
      ],
      keyTakeaways: [
        'Valid JSON enforces double-quoted keys/strings, unquoted numbers/booleans/`null`, balanced `{}`/`[]`, and zero trailing commas or comments.',
        'Trace nested Cisco payloads cleanly by combining string keys for objects and zero-based indexes for arrays.',
        'Select JSON for REST, XML for NETCONF, and YAML (spaces only, never tabs) for Ansible playbooks and human-authored templates.',
      ],
    },
    {
      id: 'ccna-rest-apis-json-automation-s4',
      heading: 'Configuration Management & IaC: Ansible, Terraform & Agent-Based Tools',
      summary:
        'Master Ansible agentless YAML playbooks and inventories, Terraform declarative HCL state management, and compare both with agent-based Puppet and Chef.',
      content: [
        'Calling raw `curl` commands works for one-off queries, yet enterprise teams manage hundreds of switches using dedicated configuration management and Infrastructure as Code (IaC) tools. This part covers CCNA v1.1 objective 6.6: Ansible, Terraform, and how both contrast with Puppet and Chef.',
      ],
      lessons: [
        {
          id: 'ccna-rest-apis-json-automation-s4-l1',
          heading: 'Ansible: Agentless SSH, Inventory & YAML Playbooks',
          summary: 'Understand Ansible’s push architecture, inventory files, YAML playbooks, `cisco.ios` modules, and idempotency.',
          content: [
            'Ansible is an open-source, agentless configuration management tool written in Python. Because most Cisco routers and switches cannot install custom Linux agents, Ansible pushes changes remotely over SSH (TCP `22`), NETCONF (`830`), or RESTCONF (`443`) using only a control node—no agent software runs on the managed switch.',
            'An Ansible project relies on two primary YAML/INI artifacts: an inventory listing managed devices grouped by role (`[routers]`, `[campus_switches]`) with host/group variables, and a playbook defining ordered plays and tasks. Modules such as `cisco.ios.ios_interfaces` or `cisco.ios.ios_vlans` abstract raw IOS syntax into structured key-value parameters.',
            'Ansible modules are designed to be idempotent: running the same playbook twice leaves the switch in the identical desired state. On the first run, modified tasks report `changed`; on the second run, Ansible detects the setting already matches and reports `ok` with zero unnecessary writes.',
          ],
          sequence: [
            {
              label: '1. Load Inventory & Variables',
              detail: 'Read target hostnames/IPs, group assignments, `ansible_network_os: cisco.ios.ios`, and vaulted SSH credentials.',
            },
            {
              label: '2. Parse YAML Playbook Tasks',
              detail: 'Validate task indentation and load platform collections (such as `cisco.ios`) on the Linux control node.',
            },
            {
              label: '3. Connect Agentless (Push)',
              detail: 'Open SSH (`TCP 22`), NETCONF, or HTTPAPI sessions from the control node directly to each device in parallel.',
            },
            {
              label: '4. Compare & Report Idempotent Status',
              detail: 'Query live config, push only missing deltas, and summarize `ok`, `changed`, `unreachable`, or `failed` per host.',
            },
          ],
          keyTakeaways: [
            'Ansible is agentless and push-based, managing Cisco devices over SSH/NETCONF/RESTCONF from a Linux control node.',
            'Inventories group target hosts and variables; YAML playbooks execute structured tasks using modules like `cisco.ios.ios_interfaces`.',
            'Idempotent modules safely repeat without causing unnecessary changes (`changed` once, then `ok`).',
          ],
        },
        {
          id: 'ccna-rest-apis-json-automation-s4-l2',
          heading: 'Terraform: Declarative HCL & State-Driven IaC',
          summary: 'Understand Infrastructure as Code (IaC), HashiCorp Configuration Language (HCL), `terraform.tfstate`, drift detection, and the core workflow.',
          content: [
            'Terraform is an open-source Infrastructure as Code (IaC) orchestrator built for provisioning and lifecycle management across cloud VPCs, firewalls, Catalyst Center, Meraki, and IOS-XE devices. Operators declare the exact desired end state using HashiCorp Configuration Language (HCL), and provider plugins (such as `CiscoDevNet/iosxe`) translate HCL blocks into API calls.',
            'Unlike pure task runners, Terraform maintains a stateful record in `terraform.tfstate` mapping every declared HCL resource to the real-world object ID currently deployed. Comparing HCL against `terraform.tfstate` and live API reads lets Terraform calculate exact create, update, or destroy diffs and automatically detect out-of-band configuration drift.',
            'Every Terraform workflow follows four deterministic stages: `terraform init` downloads providers, `terraform plan` previews changes safely without touching devices, `terraform apply` executes the approved diff and updates state, and `terraform destroy` tears down managed resources cleanly.',
          ],
          sequence: [
            {
              label: '1. terraform init',
              detail: 'Initialize the working directory, configure remote state backend storage, and download required provider plugins (for example `ciscodevnet/iosxe`).',
            },
            {
              label: '2. terraform plan',
              detail: 'Refresh live state via API reads, compare against desired HCL, and display a dry-run diff (`+` create, `~` modify, `-` destroy).',
            },
            {
              label: '3. terraform apply',
              detail: 'Execute API calls in dependency order to match desired state and commit the updated `terraform.tfstate` snapshot.',
            },
            {
              label: '4. Drift Check / terraform destroy',
              detail: 'Subsequent `plan` runs flag manual CLI edits for reconciliation; `destroy` removes tracked resources at end of lifecycle.',
            },
          ],
          keyTakeaways: [
            'Terraform uses declarative HCL and provider plugins to orchestrate cloud and network infrastructure via APIs.',
            '`terraform.tfstate` tracks managed resources so Terraform computes minimal diffs and detects out-of-band drift.',
            'Always run `terraform plan` before `terraform apply` to inspect `+`/`~`/`-` changes prior to modifying live devices.',
          ],
        },
        {
          id: 'ccna-rest-apis-json-automation-s4-l3',
          heading: 'Comparing Ansible, Terraform, Puppet & Chef',
          summary: 'Contrast agentless push (Ansible, Terraform) with agent-based pull (Puppet, Chef) across language, architecture, and best-fit roles.',
          content: [
            'Although tools overlap, teams pick each based on architecture and lifecycle role. Ansible excels at ongoing day-2 configuration management, procedural runbooks, OS upgrades, and agentless device CLI/API tasks. Terraform excels at declarative day-0/day-1 infrastructure provisioning backed by explicit state tracking (`tfstate`).',
            'Legacy and server-centric configuration tools—Puppet and Chef—historically follow a pull model requiring a local agent installed on managed endpoints (such as Linux servers or select programmable network appliances). Agents periodically check in with a central master/server to pull desired state manifests or cookbooks.',
            'Puppet uses a declarative Ruby-like DSL organized into manifests (default TCP port `8140`), while Chef uses procedural Ruby recipes grouped into cookbooks (HTTPS TCP `443`). Because standard campus switches restrict arbitrary agent installs, agentless Ansible and API-driven Terraform dominate modern Cisco campus automation.',
          ],
          comparisonTable: {
            headers: ['Tool', 'Architecture & Model', 'Agent Required?', 'Language & Artifact', 'Primary Strength'],
            rows: [
              ['Ansible', 'Push (SSH `22` / NETCONF / API)', 'No (Agentless)', 'YAML Playbooks & Inventory', 'Day-2 config mgmt, patching, multi-vendor network CLI/API'],
              ['Terraform', 'Push via API Provider Plugins', 'No (Agentless)', 'HCL (`.tf`) + `terraform.tfstate`', 'Declarative IaC provisioning, full lifecycle & drift tracking'],
              ['Puppet', 'Pull (TCP `8140` typically)', 'Yes (Agent on node)', 'Declarative Puppet DSL Manifests', 'Continuous drift enforcement on large server fleets'],
              ['Chef', 'Pull (HTTPS `443`)', 'Yes (Agent on node)', 'Procedural Ruby Recipes / Cookbooks', 'Developer-centric custom logic & complex server builds'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Pair Terraform and Ansible Together',
            body: 'Many production teams use Terraform to build and track foundational infrastructure (cloud VPCs, subnets, firewalls, controller objects), then invoke Ansible for day-2 software validation, OS updates, and granular operational checks.',
          },
          keyTakeaways: [
            'Ansible and Terraform are agentless; Puppet (manifests, DSL) and Chef (cookbooks, Ruby) traditionally use pull-based agents.',
            'Ansible focuses on YAML-based day-2 config and orchestration; Terraform focuses on HCL state-driven IaC provisioning.',
            'On Cisco IOS-XE, agentless SSH/NETCONF/RESTCONF makes Ansible and Terraform far simpler to adopt than agent-based tools.',
          ],
        },
      ],
      keyTakeaways: [
        'Ansible uses agentless SSH/NETCONF/RESTCONF, inventories, and idempotent YAML playbooks for repeatable day-2 operations.',
        'Terraform uses declarative HCL, provider plugins, and `terraform.tfstate` to provision infrastructure and detect drift via `init`/`plan`/`apply`.',
        'Puppet (pull, DSL manifests) and Chef (pull, Ruby cookbooks) rely on agents, limiting native use on closed campus switch OSes.',
      ],
    },
    {
      id: 'ccna-rest-apis-json-automation-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Diagnose HTTP errors with `curl`, validate JSON/YAML syntax and Ansible/Terraform diffs, and resolve five classic REST and IaC failure modes.',
      content: [
        'Automation bugs fail fast when you know how to read raw HTTP status codes, media-type headers, JSON/YAML validators, and Terraform state diffs. This final part covers structured RESTCONF and IaC diagnostics alongside five common failure modes tied directly to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-rest-apis-json-automation-s5-l1',
          heading: 'Diagnosing REST API Failures With HTTP Codes & curl',
          summary: 'Isolate TLS, header, auth, and YANG daemon issues by inspecting verbose HTTP responses and IOS-XE status.',
          content: [
            'Before debugging Python code, reproduce the failing call using `curl -i -v` so you see exact HTTP request lines, outgoing `Accept`/`Content-Type` headers, returned status codes, and raw server error payloads. Server responses often embed the exact offending YANG leaf name or missing header inside a JSON error object.',
            'Split investigation cleanly at the status code. Codes in `401`–`403` point to credentials, expired tokens, or RBAC roles; `404` indicates an incorrect URI path or percent-encoding typo; `406`/`415` flag wrong media-type headers; and `500`/`503` require inspecting the controller or IOS-XE device directly.',
            'On Cisco IOS-XE, confirm RESTCONF is enabled (`restconf` and `ip http secure-server`), list loaded schemas with `show restconf yang-models`, and verify daemon health with `show platform software yang-management process`.',
          ],
          comparisonTable: {
            headers: ['Failure Symptom', 'Likely Layer', 'First Diagnostic Action'],
            rows: [
              ['TCP connection refused on `443`', 'Transport / Service', 'Check `ip http secure-server`, `restconf`, firewall, and `yang-management process`'],
              ['HTTP `400 Bad Request`', 'Payload / Schema', 'Validate JSON syntax with `jq` and confirm YANG container/leaf names'],
              ['HTTP `401` vs. `403`', 'Auth vs. RBAC', '`401`: refresh expired token/Basic auth; `403`: inspect user privilege/role'],
              ['HTTP `406` or `415`', 'Media-Type Header', 'Set `Accept` and `Content-Type` to `application/yang-data+json` on RESTCONF'],
              ['HTTP `404 Not Found`', 'URI / Encoding', 'Verify API version path and percent-encode `/` inside interface names'],
            ],
          },
          keyTakeaways: [
            'Reproduce failing scripts with `curl -i -v` to read exact headers, status codes, and server error bodies.',
            'Check `show restconf yang-models` and `show platform software yang-management process` whenever IOS-XE returns `404` or `503`.',
            'Never skip status-code checks in scripts; read `4xx`/`5xx` bodies before calling a JSON parser.',
          ],
        },
        {
          id: 'ccna-rest-apis-json-automation-s5-l2',
          heading: 'Debugging JSON, YAML, Ansible & Terraform Drift',
          summary: 'Catch syntax errors early with `jq`, `--syntax-check`, `--check` dry runs, and `terraform plan` state comparisons.',
          content: [
            'Formatting errors account for a large share of lab and production automation failures. Pipe JSON payloads through `jq .` to catch trailing commas, missing quotes, or unbalanced braces before sending an HTTP request. Run `ansible-playbook --syntax-check` and `--check --diff` to catch YAML tab indentation errors and preview changes safely.',
            'When Ansible tasks fail during SSH execution, run with increased verbosity (`-vvv`) to see whether authentication, privilege level (`15`), host-key checking, or a mismatched `ansible_network_os` caused the error. Remember that Ansible requires `paramiko`/`libssh` or `netconf` dependencies matching the chosen connection plugin.',
            'For Terraform, always inspect `terraform plan` output before applying. If an engineer manually edited a switch CLI setting outside Terraform, `plan` surfaces unexpected `~` modify lines showing drift from `terraform.tfstate`. Decide intentionally whether to revert the switch to HCL truth or update HCL to match the approved change.',
          ],
          sequence: [
            {
              label: '1. Lint Encoding Before Sending',
              detail: 'Validate JSON via `jq . payload.json` and check YAML playbooks with `ansible-playbook --syntax-check site.yml`.',
            },
            {
              label: '2. Dry-Run Playbooks & Plans',
              detail: 'Execute `ansible-playbook --check --diff` or `terraform plan` to inspect exact intended deltas without altering live state.',
            },
            {
              label: '3. Confirm Auth & Transport Plugins',
              detail: 'Verify privilege-15 credentials, fresh API tokens, SSH port `22`/HTTPS port `443` reachability, and `cisco.ios` collection versions.',
            },
            {
              label: '4. Reconcile State Drift Cleanly',
              detail: 'Coordinate with ops teams to prevent parallel manual CLI edits, lock remote `terraform.tfstate`, and re-run `plan` to confirm zero unintended changes.',
            },
          ],
          keyTakeaways: [
            'Use `jq` for JSON checks, `ansible-playbook --syntax-check --check` for YAML safety, and `-vvv` for SSH/plugin traces.',
            'Use `terraform plan` regularly to surface drift caused by out-of-band CLI edits against `terraform.tfstate`.',
            'Enforce remote state locking and code-review workflows so multiple engineers never corrupt shared Terraform state.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Malformed JSON Payload Triggers HTTP 400 Bad Request',
          triggerCondition: 'Sending a `POST`, `PUT`, or `PATCH` body containing a trailing comma, single-quoted keys, inline comments, or a boolean quoted as `"true"`.',
          behavior: 'The API parser rejects the payload before executing business logic and returns HTTP `400 Bad Request` (see Parts 2 and 3), halting automated provisioning.',
          remediation: 'Validate payloads with `jq .` or `python3 -m json.tool`, enforce double quotes on keys/strings, remove trailing commas and comments, and keep numbers/booleans/`null` unquoted.',
          relatedProtocol: 'JSON / HTTP 400 (Part 3)',
        },
        {
          title: 'Expired Token or Missing RBAC Returns HTTP 401 vs. 403',
          triggerCondition: 'Reusing an expired Catalyst Center `X-Auth-Token` / Bearer JWT, or calling a write (`POST`/`PATCH`/`DELETE`) endpoint with a read-only auditor account.',
          behavior: 'Missing or expired identity proofs return `401 Unauthorized`, while valid credentials lacking role privileges return `403 Forbidden` (see Part 2)—often confused by scripts that lump all errors together.',
          remediation: 'Handle `401` by re-authenticating and refreshing the token dynamically; handle `403` by auditing RBAC role assignments or IOS-XE user privilege level `15`.',
          relatedProtocol: 'REST Auth / RBAC (Part 2)',
        },
        {
          title: 'Wrong Content-Type or Accept Header Causes HTTP 415 or 406 on RESTCONF',
          triggerCondition: 'Sending `Content-Type: application/json` or `Accept: application/json` to a Cisco IOS-XE `/restconf/data/...` endpoint.',
          behavior: 'Because RFC 8040 RESTCONF strictly distinguishes YANG-encoded payloads from generic JSON (see Parts 1 and 2), IOS-XE rejects the request with HTTP `415 Unsupported Media Type` or `406 Not Acceptable`.',
          remediation: 'Set both `Accept: application/yang-data+json` and `Content-Type: application/yang-data+json` on RESTCONF JSON calls (or `+xml` for XML payloads).',
          relatedProtocol: 'RESTCONF Headers (Parts 1 & 2)',
        },
        {
          title: 'YAML Tab Indentation Breaks Ansible Playbook Parsing',
          triggerCondition: 'Pressing the Tab key or misaligning list hyphens (`-`) by one space inside an Ansible playbook or inventory YAML file.',
          behavior: 'Because YAML relies strictly on space-based hierarchy (see Parts 3 and 4), Ansible aborts immediately with a syntax error before connecting to any managed router or switch.',
          remediation: 'Configure editors to insert 2 spaces per indent level, never tabs, and run `ansible-playbook --syntax-check` (or `yamllint`) in CI pipelines prior to execution.',
          relatedProtocol: 'YAML / Ansible (Parts 3 & 4)',
        },
        {
          title: 'Unmanaged Out-of-Band CLI Changes Cause Terraform State Drift',
          triggerCondition: 'An engineer manually modifies an interface description or IP address via SSH CLI on a router whose resource is managed inside `terraform.tfstate`.',
          behavior: 'The next `terraform plan` detects divergence between live device configuration, `terraform.tfstate`, and HCL code (see Part 4); running `apply` blindly overwrites the manual emergency fix.',
          remediation: 'Treat HCL in Git as the single source of truth, restrict direct manual CLI edits on managed resources, and run `terraform plan` regularly—updating HCL when emergency changes should persist.',
          relatedProtocol: 'Terraform State / Drift (Part 4)',
        },
      ],
      keyTakeaways: [
        'Use `curl -i -v`, `jq`, `show restconf yang-models`, and `ansible-playbook --syntax-check` to catch failures before production push.',
        'Always align RESTCONF headers (`application/yang-data+json`), token refresh flows (`401` vs. `403`), and space-only YAML indentation.',
        'Prevent Terraform drift by locking remote state, running `plan` before `apply`, and channeling approved changes through HCL.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-rest-curl-get-restconf',
      title: 'RESTCONF GET Interface Config (curl)',
      mode: 'Privileged EXEC',
      syntax: 'curl -k -X GET https://<router>/restconf/data/ietf-interfaces:interfaces/interface=<name> -u <user>:<pass> -H "Accept: application/yang-data+json"',
      purpose:
        'Execute an idempotent read-only HTTPS GET request from an automation client against a Cisco IOS-XE RESTCONF endpoint to retrieve structured JSON interface configuration.',
      exampleConfig: `# Run from Linux automation workstation
curl -k -i -X GET \\
  "https://10.255.0.11/restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet2" \\
  -u "netops:LabPass" \\
  -H "Accept: application/yang-data+json"`,
      sampleOutput: `HTTP/1.1 200 OK
Content-Type: application/yang-data+json

{
  "ietf-interfaces:interface": {
    "name": "GigabitEthernet2",
    "description": "WAN_UPLINK",
    "type": "iana-if-type:ethernetCsmacd",
    "enabled": true,
    "ietf-ip:ipv4": {
      "address": [
        {
          "ip": "192.0.2.1",
          "netmask": "255.255.255.252"
        }
      ]
    }
  }
}`,
      annotations: [
        {
          token: '-X GET',
          explanation: 'Selects the read-only HTTP GET verb (safe and idempotent, no request body).',
        },
        {
          token: 'ietf-interfaces:interfaces/interface=GigabitEthernet2',
          explanation: 'YANG-modeled RESTCONF resource path selecting one keyed list entry.',
        },
        {
          token: 'Accept: application/yang-data+json',
          explanation: 'Required RFC 8040 media-type header asking IOS-XE to return JSON-encoded YANG data.',
        },
      ],
    },
    {
      id: 'cmd-rest-curl-patch-restconf',
      title: 'RESTCONF PATCH Interface Update (curl)',
      mode: 'Privileged EXEC',
      syntax: 'curl -k -X PATCH https://<router>/restconf/data/... -H "Content-Type: application/yang-data+json" -d \'<json>\'',
      purpose:
        'Perform a partial update modifying only an interface’s description and administrative state without erasing existing IPv4 address settings (unlike full-replace PUT).',
      exampleConfig: `# Run from Linux automation workstation
curl -k -i -X PATCH \\
  "https://10.255.0.11/restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet2" \\
  -u "netops:LabPass" \\
  -H "Accept: application/yang-data+json" \\
  -H "Content-Type: application/yang-data+json" \\
  -d '{
    "ietf-interfaces:interface": {
      "name": "GigabitEthernet2",
      "description": "Automated_Core_Link",
      "enabled": true
    }
  }'`,
      sampleOutput: `HTTP/1.1 204 No Content
Server: openresty
Cache-Control: private, no-cache, must-revalidate`,
      annotations: [
        {
          token: '-X PATCH',
          explanation: 'Merges only the listed YANG leaves without wiping omitted attributes like `ietf-ip:ipv4`.',
        },
        {
          token: 'Content-Type: application/yang-data+json',
          explanation: 'Tells IOS-XE the outbound JSON body conforms to YANG RESTCONF encoding (avoids HTTP 415).',
        },
        {
          token: '204 No Content',
          explanation: 'Standard RESTCONF success status confirming the update committed with an intentionally empty body.',
        },
      ],
    },
    {
      id: 'cmd-rest-ansible-ios-playbook',
      title: 'Ansible cisco.ios Interface Playbook (YAML)',
      mode: 'Global Config',
      syntax: 'ansible-playbook -i inventory.ini configure_interfaces.yml [--check --diff]',
      purpose:
        'Agentlessly push idempotent interface descriptions and admin states across Cisco IOS-XE devices using YAML playbooks and the official `cisco.ios` collection.',
      exampleConfig: `---
- name: Configure campus uplink interfaces
  hosts: campus_routers
  gather_facts: false
  connection: ansible.netcommon.network_cli
  tasks:
    - name: Set GigabitEthernet2 description and admin state
      cisco.ios.ios_interfaces:
        config:
          - name: GigabitEthernet2
            description: Automated_Core_Link
            enabled: true
        state: merged`,
      sampleOutput: `PLAY [Configure campus uplink interfaces] ***********************
TASK [Set GigabitEthernet2 description and admin state] *********
changed: [R1]
ok: [R2]

PLAY RECAP ******************************************************
R1 : ok=1  changed=1  unreachable=0  failed=0
R2 : ok=1  changed=0  unreachable=0  failed=0`,
      annotations: [
        {
          token: 'connection: ansible.netcommon.network_cli',
          explanation: 'Runs agentlessly over SSH (TCP 22) without installing software on the Cisco device.',
        },
        {
          token: 'cisco.ios.ios_interfaces',
          explanation: 'Idempotent resource module translating structured YAML attributes into IOS-XE CLI deltas.',
        },
        {
          token: 'state: merged',
          explanation: 'Updates only declared attributes while leaving untouched interface parameters intact.',
        },
      ],
    },
    {
      id: 'cmd-rest-terraform-iosxe-hcl',
      title: 'Terraform IOS-XE Provider & Resource (HCL)',
      mode: 'Global Config',
      syntax: 'terraform init && terraform plan && terraform apply',
      purpose:
        'Declare desired router interface state in HashiCorp Configuration Language (HCL) using the `CiscoDevNet/iosxe` provider backed by `terraform.tfstate` drift tracking.',
      exampleConfig: `terraform {
  required_providers {
    iosxe = {
      source  = "CiscoDevNet/iosxe"
      version = "~> 0.5"
    }
  }
}

provider "iosxe" {
  username = var.iosxe_user
  password = var.iosxe_pass
  url      = "https://10.255.0.11"
}

resource "iosxe_interface_ethernet" "uplink_gi2" {
  type        = "GigabitEthernet"
  name        = "2"
  description = "Automated_Core_Link"
  shutdown    = false
}`,
      sampleOutput: `Terraform will perform the following actions:

  # iosxe_interface_ethernet.uplink_gi2 will be updated in-place
  ~ resource "iosxe_interface_ethernet" "uplink_gi2" {
      ~ description = "WAN_UPLINK" -> "Automated_Core_Link"
        name        = "2"
        shutdown    = false
        type        = "GigabitEthernet"
    }

Plan: 0 to add, 1 to change, 0 to destroy.`,
      annotations: [
        {
          token: 'provider "iosxe"',
          explanation: 'Connects Terraform to the IOS-XE RESTCONF HTTPS API using credentials injected via variables.',
        },
        {
          token: 'resource "iosxe_interface_ethernet"',
          explanation: 'Declares desired end state for `GigabitEthernet2`; tracked inside `terraform.tfstate`.',
        },
        {
          token: '~ description',
          explanation: 'Tilde indicates an in-place update diff calculated during `terraform plan` before modifying hardware.',
        },
      ],
    },
    {
      id: 'cmd-rest-verify-iosxe-restconf',
      title: 'Verify IOS-XE RESTCONF Service & YANG Models',
      mode: 'Privileged EXEC',
      syntax: 'show restconf yang-models | show platform software yang-management process',
      purpose:
        'Confirm available YANG data models (such as `ietf-interfaces` and `Cisco-IOS-XE-native`) and verify core RESTCONF daemons are running on the device.',
      exampleConfig: `R1# show restconf yang-models
R1# show platform software yang-management process`,
      sampleOutput: `Module Name                    Revision
ietf-interfaces                2018-02-20
ietf-ip                        2018-02-22
Cisco-IOS-XE-native            2023-11-01

confd            : Running
nesd             : Running
syncfd           : Running
nginx            : Running
ndbmand          : Running`,
      annotations: [
        {
          token: 'ietf-interfaces',
          explanation: 'Vendor-neutral YANG module backing `/restconf/data/ietf-interfaces:interfaces`.',
        },
        {
          token: 'Cisco-IOS-XE-native',
          explanation: 'Cisco-specific YANG module exposing full native IOS-XE CLI hierarchy via RESTCONF/NETCONF.',
        },
        {
          token: 'nginx : Running',
          explanation: 'Confirms the HTTPS frontend serving RESTCONF TCP 443 calls is active on IOS-XE.',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-sdn-controller-architectures',
      targetTitle: 'Controller-Based SDN, Cisco Catalyst Center & AI Ops (v1.1)',
      relationship: 'depends-on',
      explanation:
        'Northbound Catalyst Center Intent APIs and southbound RESTCONF/NETCONF interfaces run directly on the SDN architecture introduced in topic 6.1.',
      examScenario:
        'A controller receives a REST `GET` request northbound, parses JSON parameters, and pushes YANG-modeled changes southbound via NETCONF over TCP `830`.',
    },
    {
      targetTopicId: 'ccna-security-threats-aaa-vpn',
      targetTitle: 'Security Threats, AAA & VPNs',
      relationship: 'secures',
      explanation:
        'TLS/HTTPS, SSHv2, RBAC privilege levels, OAuth 2.0 Bearer tokens, and secret vaults protect automation pipelines from credential theft and unauthorized API writes.',
      examScenario:
        'Sending Basic Auth over plain `http://` exposes Base64-encoded admin credentials to packet sniffing; HTTPS/TLS plus scoped tokens close that exposure.',
    },
    {
      targetTopicId: 'ccna-snmp-syslog-qos-mgmt',
      targetTitle: 'SNMP, Syslog, QoS & Network Management',
      relationship: 'monitors',
      explanation:
        'RESTCONF `GET` polling and automated Ansible compliance checks complement SNMP, Syslog, and SSH management by returning structured JSON state.',
      examScenario:
        'A monitoring dashboard replaces fragile SNMP OID walks with structured `GET /restconf/data/ietf-interfaces:interfaces-state` JSON reads.',
    },
  ],
  labGuide: {
    title: 'Automating IOS-XE Interfaces With RESTCONF, Ansible & Terraform',
    estimatedMinutes: 30,
    difficulty: 'Intermediate',
    topologyPresetId: 'ccna-rest-automation-lab',
    objectives: [
      'Query and partially update an IOS-XE interface via RESTCONF (`GET` and `PATCH`) using strict JSON payloads.',
      'Execute an idempotent Ansible `cisco.ios` YAML playbook across two routers and observe `changed` vs `ok`.',
      'Preview and detect configuration drift using Terraform HCL and `terraform plan`.',
    ],
    devices: [
      {
        name: 'Auto-Host',
        role: 'Linux Automation Control Node',
        platform: 'Ubuntu with curl, jq, Ansible, Terraform',
        interfaces: ['eth0 (10.255.0.50/24)'],
      },
      {
        name: 'R1',
        role: 'Managed IOS-XE Router 1',
        platform: 'Catalyst 8000v / CSR1000v (IOS-XE 17)',
        interfaces: ['Gi1 (10.255.0.11/24)', 'Gi2 (192.0.2.1/30)'],
      },
      {
        name: 'R2',
        role: 'Managed IOS-XE Router 2',
        platform: 'Catalyst 8000v / CSR1000v (IOS-XE 17)',
        interfaces: ['Gi1 (10.255.0.12/24)', 'Gi2 (192.0.2.5/30)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Read Interface JSON Over RESTCONF',
        instruction:
          'Verify RESTCONF is running on R1, then issue a `curl -X GET` call requesting `ietf-interfaces:interfaces/interface=GigabitEthernet2` piped through `jq`.',
        cliHint: 'curl -k -X GET https://10.255.0.11/restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet2 -u netops:LabPass -H "Accept: application/yang-data+json" | jq .',
        verificationCommand: 'show restconf yang-models | include ietf-interfaces',
        expectedResult:
          'HTTP `200 OK` returns valid JSON describing `GigabitEthernet2`, including `name`, `description`, `enabled`, and `ietf-ip:ipv4`.',
      },
      {
        stepNumber: 2,
        title: 'Apply Partial Update With PATCH',
        instruction:
          'Send a `PATCH` request containing only `name`, `description`, and `enabled` using `Content-Type: application/yang-data+json`, then verify the IPv4 address remained untouched.',
        cliHint: 'curl -k -i -X PATCH ... -H "Content-Type: application/yang-data+json" -d \'{"ietf-interfaces:interface":{"name":"GigabitEthernet2","description":"RESTCONF_Managed","enabled":true}}\'',
        verificationCommand: 'show running-config interface GigabitEthernet2',
        expectedResult:
          'HTTP `204 No Content` is returned; R1 updates the description while preserving `192.0.2.1 255.255.255.252`.',
      },
      {
        stepNumber: 3,
        title: 'Test Ansible Idempotency',
        instruction:
          'Run `ansible-playbook --syntax-check` followed by two consecutive runs of `configure_interfaces.yml` targeting R1 and R2.',
        cliHint: 'ansible-playbook -i inventory.ini configure_interfaces.yml',
        verificationCommand: 'ansible-playbook -i inventory.ini configure_interfaces.yml --check --diff',
        expectedResult:
          'First run reports `changed=1` on devices requiring updates; second run reports `ok=1 changed=0` across both routers.',
      },
      {
        stepNumber: 4,
        title: 'Observe Terraform Drift Detection',
        instruction:
          'Run `terraform init` and `terraform apply` for `iosxe_interface_ethernet.uplink_gi2`, manually alter the description via CLI on R1, and re-run `terraform plan`.',
        cliHint: 'R1(config-if)# description MANUAL_CHANGE -> Auto-Host$ terraform plan',
        verificationCommand: 'terraform plan',
        expectedResult:
          '`terraform plan` flags `~ description = "MANUAL_CHANGE" -> "Automated_Core_Link"`, proving drift against `terraform.tfstate`.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          'A `curl -X PATCH` call to IOS-XE RESTCONF returns `HTTP/1.1 415 Unsupported Media Type` even though the JSON body passes `jq .`.',
        rootCause:
          'The request sent `Content-Type: application/json` instead of the RFC 8040 YANG media type required by IOS-XE.',
        fix: 'Update both `Accept` and `Content-Type` headers to `application/yang-data+json`.',
      },
      {
        symptom:
          'A Python script authenticating to Catalyst Center works initially but fails an hour later with `HTTP 401 Unauthorized`.',
        rootCause:
          'The script hardcoded or cached an expired `X-Auth-Token` instead of requesting a fresh token when expired.',
        fix: 'Add token-refresh handling that catches HTTP `401` and re-authenticates via `POST /dna/system/api/v1/auth/token`.',
      },
      {
        symptom:
          'Running `ansible-playbook` aborts immediately with `YAML syntax error` referencing an unexpected tab or mapping indent.',
        rootCause:
          'Tabs were mixed with spaces or a task block under `- name:` was misaligned by one space.',
        fix: 'Replace tabs with 2-space indentation throughout the playbook and verify with `ansible-playbook --syntax-check`.',
      },
    ],
  },
};
