---
title: Strict CSP vs allowlist
transition: fade
theme: apple-basic
---

<div class="h-full flex flex-col justify-center">

<h1 class="text-center !text-5xl font-extrabold tracking-tight !mb-8">
  Content Security Policy
</h1>

<div class="grid grid-cols-[1fr_auto_1fr] items-stretch gap-5 thumbnail-csp">

<div class="flex flex-col items-center">
<div class="w-full flex-1 flex">

```csp
script-src
  'self' 'https://cdn.com'
  'https://api.weather.com/client.js';
object-src 'none';
base-uri 'none';
```

</div>
<div class="mt-4 text-3xl font-bold text-gray-700 dark:text-gray-200">Allowlist</div>
</div>

<div class="flex items-center justify-center pb-12">
  <span class="w-14 h-14 flex items-center justify-center rounded-full border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-2xl font-black tracking-wider">
    VS
  </span>
</div>

<div class="flex flex-col items-center">
<div class="w-full flex-1 flex">

```csp
script-src
  'nonce-random123' 'sha256-abc123'
  'strict-dynamic'
  https: 'unsafe-inline';
object-src 'none';
base-uri 'none';
```

</div>
<div class="mt-4 text-3xl font-bold text-gray-700 dark:text-gray-200">Strict CSP ✅</div>
</div>

</div>

</div>

<img
  src="./image.png"
  alt="Presenter"
  class="absolute bottom-5 right-6 w-36 h-36 rounded-full object-cover shadow-lg border-2 border-white dark:border-gray-700"
/>

<style>
.thumbnail-csp :deep(.slidev-code-wrapper) {
  width: 100%;
  display: flex;
}
.thumbnail-csp :deep(pre.shiki) {
  width: 100%;
  font-size: 1.05rem !important;
  line-height: 1.65 !important;
  padding: 1.15rem 1.25rem !important;
  border-radius: 0.75rem;
  border: 1px solid rgba(128, 128, 128, 0.2);
}
</style>


---
title: History
layout: two-cols-header
hide: true
---

# History

::left::

<v-clicks>

* 2011: Early browser support
    * X-Content-Security-Policy, X-Webkit-CSP
* 2012: [CSPv1](https://www.w3.org/TR/2012/CR-CSP-20121115/) 
    * allowlist
* 2016: [CSPv2](https://www.w3.org/TR/CSP2/) 
    * nonces/hashes
* 2016: CSP Is Dead, Long Live CSP [1]
* 2018: [CSPv3](https://www.w3.org/TR/CSP3/) 
    * 'strict-dynamic'

</v-clicks>

::right::

<div class="flex flex-col gap-4">

<div v-click="2">

```csp
script-src
    'self'
    https://cdn.com
    https://api.weather.com
```

</div>

<div v-click="3">

```csp
script-src
    'nonce-random123'
    'sha256-abc123'
```    

</div>

<div v-click="5">

```csp
script-src
    'nonce-random123'
    'strict-dynamic'
```    

</div>

</div>


<div class="absolute bottom-4 left-8 text-sm">
[1] https://dl.acm.org/doi/pdf/10.1145/2976749.2978363
</div>

---
title: Goals
---

# Goals

* If you will be setting up CSP in the future, I hope to convince you to use Strict CSP
* If you already have CSP, I hope this provides enough information to make an informed decision on if you should switch over
* If you're just curious, I hope it's an enjoyable presentation and you learn something new!

---
title: Content-Security-Policy
clicks: 2
---

# Content Security Policy

<div class="flex items-center justify-center mt-8">

<div v-show="$clicks === 0">

```mermaid {scale: 1.2}
%%{init: {'sequence': {'actorMargin': 280, 'messageAlign': 'left'}}}%%
sequenceDiagram
    participant S as 🖥️ Server (acme.com)
    participant B as 💻 Browser
    B->>S: GET / HTTP/1.1
```

</div>

<div v-show="$clicks === 1">

```mermaid {scale: 1.2}
%%{init: {'sequence': {'actorMargin': 280, 'messageAlign': 'left'}}}%%
sequenceDiagram
    participant S as 🖥️ Server (acme.com)
    participant B as 💻 Browser
    B->>S: GET / HTTP/1.1
    S->>B: HTTP/1.1 200 OK<br/>Content-Security-Policy: ...<br/><html>...</html>
```

</div>

<div v-show="$clicks >= 2">

```mermaid {scale: 1.2}
%%{init: {'sequence': {'actorMargin': 280, 'messageAlign': 'left'}}}%%
sequenceDiagram
    participant S as 🖥️ Server (acme.com)
    participant B as 💻 Browser
    B->>S: GET / HTTP/1.1
    S->>B: HTTP/1.1 200 OK<br/>Content-Security-Policy: ...<br/><html>...</html>
    Note over B: Renders HTML & applies CSP
```

</div>

</div>




---
title: Allowlist Background
---

# Allowlist

## Content-Security-Policy

```csp
script-src
    'self'
    https://cdn.com
    https://api.weather.com/libs/client.min.js
```    

<div class="h-4"></div>

## Browser Result

| Script | Result |
| --- | --- |
| <span v-click>`<script src='/script.js' />`</span> | <span v-click>✅</span> |
| <span v-click>`<script src='https://cdn.com/script.js' />`</span> | <span v-click>✅</span> |
| <span v-click>`<srcipt src='https://evil.com/evil.js' />`</span> | <span v-click>❌</span> |
| <span v-click> `<script>doThing()</script>` </span> | <span v-click> ❌</span> |

---
title: Allowlist Issues Outline
layout: two-cols-header
---
 
# Allowlist Issues

::left::

## Bypasses
 
* Lax Origins
* Content Hosting
* JSONP
* Redirect Attacks
* Relative Path Overwrite

::right::

## Dynamic Sub-Scripts

* Google Tag Manager
* Fourth Party Scripts

## Maintenance  

* Two sources of truth

---
title: CSP Bypass Scenario
---

# Bypass Scenario


<div class="justify-center">

```mermaid {scale: 0.78}
%%{init: {'sequence': {'actorMargin': 110, 'messageAlign': 'left'}}}%%
sequenceDiagram
    participant A as 😈 Attacker
    participant S as 🖥️ Server (acme.com)
    participant B as 💻 Browser
    A->>S: POST /comment<br/><script>doEvil()</script>
    B->>S: GET / HTTP/1.1<br/>Host: acme.com
    S->>B: HTTP/1.1 200 OK<br/>Content-Security-Policy: ...<br/>HTML + <script>doEvil()</script>
    Note over B: Renders HTML & applies CSP
```

</div>

* They need to bypass the CSP to execute their evil javascript



---
title: Allowlist Issues -  Lax Origin Bypass
---

# Allowlist Issues: Lax Origin Bypass

## Policy

```csp
script-src
    'self'
    https://cdn.com
    https://api.weather.com/libs/client.min.js
```    


## Description
* Allowing a CDN allows an attacker to load any script on that CDN
* Some libraries have 'side-effects' when loaded that lead to arbitrary execution


## Example [1]
```html
<ng-app ng-csp ng-click=$event.view.alert(1337)>
<script src=//cdn.com/angularjs/1.0.8/angular.js></script>
```


<div class="absolute bottom-4 left-8 text-sm">
[1] https://github.com/cure53/XSSChallengeWiki/wiki/H5SC-Minichallenge-3:-%22Sh*t,-it's-CSP!%22
</div>


---
title: Allowlist Issues -  Content Hosting
---

# Allowlist Issues: Content Hosting

## CDN Upload
* Some CDNs will host arbitrary content, so just upload evil.js
   * e.g. jsDelivr will host any github repo

```html
<script src=//cdn.com/github/evil/evil.js></script>
```

<div v-click>

## User Content Upload

* Some services allow uploaded content (profile pictures, attachments, etc)
    * Usually some restrictions depending on content-type

```html
<script src=/user-uploads/my-profile-pic.png.js></script>
```

</div>

---
title: Allowlist Issues -  JSONP
---

# Allowlist Issues: JSONP

* JSONP allows you to reflect content, creating arbitrary scripts on the origin

## Normal usage:

```
https://api.weather.com/get_data.php?jsonp=process_data
```

```javascript
process_data({"weather_data": [1,2,3]})
```

<br/>

## Attacker Usage

```
https://api.weather.com/get_data.php?jsonp=alert(1);process_data
```

```javascript
alert(1);process_data({"weather_data": [1,2,3]})
```


---
title: Allowlist Issues -  Redirects
---

# Allowlist Issues: Redirects

```csp
script-src
    https://cdn.com/jquery.js
    https://api.weather.com
```    

* Redirects only check host (not path) rules, due to privacy leaking concerns
    * You could potentially use to leak if someone is logged into another service

## Attacker Usage

* Attacker finds an open redirect on an allowed sources, uses that to bypass any other path restriction

```
https://api.weather.com/?redirect=https://cdn.com/old_vulnerable_angular.js
```

<div class="absolute bottom-4 left-8 text-sm">
https://www.w3.org/TR/CSP3/#source-list-paths-and-redirects
</div>

---
title: Allowlist Issues -  RPO
---

# Allowlist Issues: Relative Path Overwrite

```csp
script-src
    https://cdn.com/scripts/react/
    https://api.weather.com
```    

* Parser differential attack
* Depends on browser/server


## Attacker Usage

```html
<script src="https://cdn.com/scripts/react/..%2fangular%2fangular-old-vuln.js"></script>
```

* Browser reads `..%2fangular%2fangular-old-vuln.js` as a single file
* Server reads `../angular/angular-old-vuln.js`


---
title: Allowlist Issues -  Dynamic Loaders
---

# Allowlist Issues: Dynamic Loads

* Scripts such as Google Tag Manager will load other remote scripts
    * https://www.googletagmanager.com/gtm.js
        * https://another-domain.com/tracking.js
        * https://yet-another-domain.com/pixel_12_05_2026.js
            * https://abc123-another-domain.com/track2.js

* Some marketing scripts will also load arbitrary scripts from their own unique hosts. 
* Each host/path needs to be allowed

---
title: Allowlist Issues -  Maintance
---

# Allowlist Issues: Maintenance

* It's too easy to add a new `<script>` and forget to add it to CSP
* Nothing that indicates that the script is allowed by CSP
* CSP is also sometimes pinned on a load balancer or security proxy, missing context
* Something breaks in prod, people will quickly add `https:` or `*` or `unsafe-inline`

---
title: Allowlist Issues
class: text-center
layout: center
---

# Allowlist of origins is brittle

---
title: Strict CSP
layout: two-cols-header
layoutClass: gap-x-8
---

# Strict CSP

::left::

## Content-Security-Policy:

```csp {all|2|3|4|5|6|7|all}
  script-src 
    'nonce-random123' 'sha256-abc123' 
    'strict-dynamic' 
    https: 'unsafe-inline';
  object-src 'none';
  base-uri 'none';
  report-uri /csp
```

::right::

<ul class="mt-8">
  <li v-click="1">Nonces/Hashes to bootstrap trust</li>
  <li v-click="2">'strict-dynamic' for fourth party resources</li>
  <li v-click="3">Backwards compatibility (CSPv3 2018)</li>
  <li v-click="4">object-src legacy plugin attacks</li>
  <li v-click="5">base-uri base tag hijacking</li>
  <li v-click="6">report-uri for observability</li>
</ul>


<div class="absolute bottom-4 left-8 text-sm">
https://dl.acm.org/doi/pdf/10.1145/2976749.2978363
</div>

---
title: Nonces Diagram
---

# CSP Nonces

<div class="justify-center">

```mermaid {scale: 0.78}
%%{init: {'sequence': {'actorMargin': 110, 'messageAlign': 'left'}}}%%
sequenceDiagram
    participant A as 😈 Attacker
    participant S as 🖥️ Server (acme.com)
    participant B as 💻 Browser
    A->>S: POST /comment<br/><script>doEvil()</script>
    B->>S: GET / HTTP/1.1<br/>Host: acme.com
    Note over S: Generate random nonce: abc123
    S->>B: HTTP/1.1 200 OK<br/>Content-Security-Policy: script-src 'nonce-abc123'<br/><script nonce="abc123">app()</script><br/><script>doEvil()</script>
    Note over B: app() allowed ✅<br/>doEvil() blocked ❌ (no nonce)
```

</div>

---
title: CSP Nonces
---

# CSP Nonces

## Policy

```csp
script-src
    'nonce-abc123'
```

## HTML

```html
<script nonce="abc123" src='https://cdn.com/jquery.js'></script>
<script nonce="abc123">doTheThing();</script>
```

* On each request we generate a new random nonce, and then put it in both our policy and HTML
* If an attacker wants to inject some javascript, they need to guess that token
* Operationally nice that updates only happen in one place
* Requires being able to generate this unique token per request and insert it into index.html

---
title: CSP Hashes
---

# CSP Hashes

## Content-Security-Policy

```csp
script-src:
    'sha256-dwslK8pasPR/cJoYG9rDIA3TDRETKmlYr1+Pt1xGmLQ='
```

## HTML
```html
<script>doTheThing()</script> <!-- 'sha256-dwslK8pasPR/cJoYG9rDIA3TDRETKmlYr1+Pt1xGmLQ=' -->
```

* If you can't do nonces, you can use hashes (SPAs/static content)
* Hash the raw string contents and include it in the policy
* Exact hash in javascript developer console
* `echo -n 'your-inline-code-here' | openssl dgst -sha256 -binary | openssl base64`
* Online tools: https://csper.io/hasher
* You can also hash event handlers (onclick) with 'unsafe-hashes'

---
title: Dynamic Loading - Nonce Propagation
---

# Dynamic Loading

## Nonce Propagation

* What about Google Tag Manager?

`"Tag Manager will then propagate the nonce to any scripts that it adds to the page."` _Google Docs_ [1]

```js
function loadScript(src) {
  const script = document.createElement('script');
  script.src = src;

  // Read the active nonce from an existing script on the page
  const nonce = document.querySelector('script[nonce]')?.nonce;
  if (nonce) {
    script.nonce = nonce;
  }

  document.head.appendChild(script);
}
```

<div class="absolute bottom-4 left-8 text-sm">
[1] https://developers.google.com/tag-platform/security/guides/csp
</div>

---
title: Dynamic Loading - 'strict-dynamic'
---

# 'strict-dynamic'

<div class="grid grid-cols-2 gap-4 items-center mb-0 pb-0" >
<div>

* What about hashes / external scripts without nonce propagation?
    * (Monkey-patch `createElement`...)
* 'strict-dynamic' propagates trust through the scripts it loads
    * `document.createElement`, not `document.write` nor `innerHTML`
    
</div>
<div class="flex justify-center">

```mermaid {scale: 0.75}
flowchart LR
  T["tag.js (nonce) ✅"] -->|createElement| V1["//tracking2/vendor1.js ✅"]
  T -->|createElement| V2["//tracking3/vendor2.js ✅"]
  E["evil.js (no nonce)"] -.-> B["Blocked ❌"]
```

</div>
</div>

<div v-click class="-mt-4">

| Allowed | Script | Reason |
| --- | --- | --- |
| ✅ | `<script nonce='abc123' src='//vendor/tag.js'>` | nonce |
| ✅ | `tag.js -> createElement('https://tracking2/vendor1.js')` | strict-dynamic |
| ❌ | `<script src='/evil.js'>` | Blocked |

</div>


---
title: "strict-dynamic hashes"
---

# 'strict-dynamic' + hash sources

## Content-Security-Policy

```csp
script-src
    'sha256-QHqBD7EeGHWdJVb4mP0Ok/cZHMQWrnUR9eZOs02axME='
    'strict-dynamic'
```

## HTML (Inline Script Loader)

```html
<script>
  const scripts = [
    '/static/app.js', 'https://cdn.com/vendor.js', 'https://analytics.com/tag.js',
  ];

  for (const src of scripts) {
    const s = document.createElement('script');
    s.src = src;
    s.async = false; // preserve execution order
    document.head.appendChild(s);
  }
</script> <!-- 'sha256-QHqBD7EeGHWdJVb4mP0Ok/cZHMQWrnUR9eZOs02axME=' -->
```

* Great for static sites / SPAs where you can't generate per-request nonces
* Hash only the inline loader, `'strict-dynamic'` propagates trust to every script it loads

---
title: Strict CSP Backwards Compatibility
---

# Strict CSP Backwards Compatibility

## Content-Security-Policy
```csp {all|3|4|all}
  script-src 
    'nonce-abc123' 'unsafe-inline' 
    'strict-dynamic' https:;
  object-src 'none';
  base-uri 'none';
  report-uri /csp
```

* Hashes and Nonces (CSPv2) disable 'unsafe-inline' (CSPv1)
* 'strict-dynamic' (CSPv3) disables source allowlists (including: self, *, https:) (CSPv1)
* All modern browsers support strict-dynamic/nonces/hashes (CSPv3 2018)
    * If you don't want garbage report-uri reports, you can include the backwards compatibility 


---
title: Strict CSP Issues
---

# Strict CSP Issues

* 'strict-dynamic' requires using `document.createElement`, not legacy `document.write` / `innerHTML`
* Dynamic loader exploitation [1]
    * `loadScript("http://cdn.com/script?v=" + window.location.search.version)`
    * `page?version=../../evil.js`
* DOM XSS possible, for example if the page already includes bootstrap 3 (via jQuery)
    * `<div data-toggle="tooltip" title="<script>evil()</script>">`
* 'strict-dynamic' does not propagate to other resources (img-src)

<div class="absolute bottom-4 left-8 text-sm">
https://www.slcyber.io/research/a-jpeg-a-race-and-a-ghost-breaking-discourses-image-pipeline
</div>


---
title: Both
hide: true
---

# Why not both?

```csp
Content-Security-Policy:
  script-src 'nonce-abc123' 'strict-dynamic' https: 'unsafe-inline';
Content-Security-Policy:
  script-src 'self' https://cdn.com/script.js
```

* When multiple policies are specified (through separate headers or comma), checks must pass all policies
* So javascript will only be executed if it both has a nonce/strict-dynamic, and is either from self or cdn&#46;com/script.js.


---
title: Conclusion
---

# Conclusion

<v-clicks>

* **Allowlists are brittle** — CDNs, JSONP, redirects, and dynamic loaders make them hard to secure and maintain
* **Use Strict CSP where possible**
  * Server-rendered apps → **Nonces** + `'strict-dynamic'`
  * Static apps / SPAs → **Hashes** + `'strict-dynamic'` (or edge-injected nonces)
* Questions/Comments/Concerns? stuart@csper.io

</v-clicks>

<div v-click class="mt-16 flex items-center justify-center gap-5 p-5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-100/60 dark:bg-gray-800/60">
  <img src="https://assets.csper.io/csper.webp" alt="Csper.io" class="h-16 w-auto" />
  <div class="text-left">
    <div class="text-xl font-bold">CSP Tools & Reporting: <span class="text-[#0d6efd]">csper.io</span></div>
    <div class="text-sm opacity-75">Monitoring, report analysis, and setup tools</div>
  </div>
</div>
