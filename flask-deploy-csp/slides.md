---
title: Deploying Content Security Policy with Flask + csper.io
layout: two-cols-header
transition: fade
class: center
theme: apple-basic
preloadImages: false
---

<h1 class="!text-5xl font-bold leading-tight">Deploying CSP with Flask and csper.io</h1>

::left::

<div class="h-full flex items-center justify-center">
  <ul class="space-y-4">
<li class="text-3xl font-semibold">Content Security Policy</li>  
    <li class="text-3xl font-semibold">Step by Step Guide</li>
    <li class="text-3xl font-semibold">Block XSS</li>
    <li class="text-3xl font-semibold">Strict CSP</li>
  </ul>
</div>

::right::

<div class="flex items-center justify-center gap-6 mb-4">
  <img src="https://assets.csper.io/csper.webp" class="rounded-lg max-h-32">
  <span class="text-5xl font-bold text-gray-500">+</span>
  <img src="./assets/flask.png" alt="flask" class="rounded-lg max-h-48">
</div>

```csp
script-src 
    'nonce-random123' 'sha256-abc123' 
    'strict-dynamic' 
    https: 'unsafe-inline';
object-src 'none';
base-uri 'none';
report-uri https://demo.endpoint.csper.io/
```

<BottomWave />

<img
  src="./assets/me.png"
  alt="Presenter"
  class="absolute bottom-5 right-6 z-10 w-36 h-36 rounded-full object-cover shadow-lg border-2 border-white dark:border-gray-700"
/>

---
title: Demo
layout: two-cols-header
layoutClass: gap-x-8
---

# Demo Website

::left::

* Blabbr
* Cross Site Scripting Vulnerability

```html
<div class="card-text blab-content">
    {{ blab.content | safe }}
</div>
```

* Impact
    * Account Takeover 
    * Impersonation Attacks
    * Credential Theft
    * Exfil
    * Admin Account Compromise 

::right::

<img src="./assets/blabbr.png" alt="CSP TCG Website" class="rounded-lg shadow-lg max-h-96 mx-auto" />

---
title: Content-Security-Policy
clicks: 4
---

# Content-Security-Policy

<div class="flex items-center justify-center mt-4">

<div v-show="$clicks === 0">

```mermaid {scale: 1.2}
%%{init: {'sequence': {'actorMargin': 280, 'messageAlign': 'left'}}}%%
sequenceDiagram
    participant S as 🖥️ Flask (blabbr)
    participant B as 💻 Browser
    B->>S: GET / HTTP/1.1
```

</div>

<div v-show="$clicks === 1">

```mermaid {scale: 1.2}
%%{init: {'sequence': {'actorMargin': 280, 'messageAlign': 'left'}}}%%
sequenceDiagram
    participant S as 🖥️ Flask (blabbr)
    participant B as 💻 Browser
    B->>S: GET / HTTP/1.1
    S->>B: HTTP/1.1 200 OK<br/>Content-Security-Policy: ...<br/><html>...</html>
```

</div>

<div v-show="$clicks === 2">

```mermaid {scale: 1.2}
%%{init: {'sequence': {'actorMargin': 280, 'messageAlign': 'left'}}}%%
sequenceDiagram
    participant S as 🖥️ Flask (blabbr)
    participant B as 💻 Browser
    B->>S: GET / HTTP/1.1
    S->>B: HTTP/1.1 200 OK<br/>Content-Security-Policy: ...<br/><html>...</html>
    Note over B: Renders HTML & applies CSP
```

</div>

<div v-show="$clicks == 3">

```mermaid {scale: 0.9}
%%{init: {'sequence': {'actorMargin': 260, 'messageAlign': 'left'}}}%%
sequenceDiagram
    participant S as 🖥️ Flask (blabbr)
    participant B as 💻 Browser
    B->>S: GET / HTTP/1.1
    Note over S: Generate random nonce: abc123
    S->>B: HTTP/1.1 200 OK<br/>Content-Security-Policy: script-src 'nonce-abc123'<br/><script nonce="abc123">app()</script>
    Note over B: Renders HTML & applies CSP
```

</div>

<div v-show="$clicks == 4">

```mermaid {scale: 0.78}
%%{init: {'sequence': {'actorMargin': 110, 'messageAlign': 'left'}}}%%
sequenceDiagram
    participant A as 😈 Attacker
    participant S as 🖥️ Flask (blabbr)
    participant B as 💻 Browser
    A->>S: POST /comment<br/><script>doEvil()</script>
    B->>S: GET / HTTP/1.1<br/>Host: acme.com
    Note over S: Generate random nonce: abc123
    S->>B: HTTP/1.1 200 OK<br/>Content-Security-Policy: script-src 'nonce-abc123'<br/><script nonce="abc123">app()</script><br/><script>doEvil()</script>
    Note over B: app() allowed ✅<br/>doEvil() blocked ❌ (no nonce)
```

</div>

</div>

---
title: Strict CSP
layout: two-cols-header
layoutClass: gap-x-8
---

# Strict Content-Security-Policy

::left::

## Content-Security-Policy:

```csp {all|2|3|4|5|6|7|8|all}
  script-src 
    'nonce-random123'
    'strict-dynamic' 
    https: 'unsafe-inline'
    'report-sample'
  object-src 'none';
  base-uri 'none';
  report-uri https://demo.endpoint.csper.io/
```

::right::

<ul class="mt-8">
  <li v-click="1">Nonce to bootstrap trust</li>
  <li v-click="2">'strict-dynamic' to propagate trust</li>
  <li v-click="3">Backwards compatibility (CSPv3 2018)</li>
  <li v-click="4">Include sample of violation code in reports</li>
  <li v-click="5">object-src legacy plugin attacks</li>
  <li v-click="6">base-uri base tag hijacking</li>
  <li v-click="7">report-uri for observability</li>
</ul>

<div class="absolute bottom-4 left-8 text-sm">
Strict vs Allowlist CSP: https://www.youtube.com/watch?v=HfEcmEADJnA
</div>

---
title: Flask Setup
---


# Flask Setup

Generate Nonce:
```python
@app.before_request
def generate_csp_nonce():
    g.csp_nonce = base64.b64encode(secrets.token_bytes(16)).decode("ascii")
```

<div v-click>

Apply Header
```python
@app.after_request
def set_csp_header(response):
    response.headers["Content-Security-Policy-Report-Only"] = (
        f"script-src 'nonce-{g.csp_nonce}' 'strict-dynamic' 'report-sample'; "
        "object-src 'none'; "
        "base-uri 'none'; " 
        "report-uri https://demo.endpoint.csper.io?v=1; "
    )
    return response
```

</div>

<div v-click>

Apply to HTML
```html
<script nonce="{{ g.csp_nonce }}" src="/static/app.js"></script>
```

</div>


---
title: What will break?
---

# What will break?

* All `<script>` tags without a nonce
    * Add nonce attribute
* All inline event handlers (`onclick=doThing()`)
    * Move to script (`element.addEventListener`)
* All `eval()` calls
    * Refactor the evals away, or `unsafe-eval`

* All injected Javascript
    * Good! Prevents XSS!


---
title: Demo
---

# Csper Demo

* New Project
* LLM Instructions
* Violation Reports
* Alerts


---
title: Best Practices
---

# Best Practices

* Deploy CSP across all of your environments to prevent surprises
* Start in Report-Only mode
* Policy version tagging (?v=1)
* Focus on high priority directives first (script-src/base-uri/object-src)

<div class="mt-12 flex items-center justify-center gap-5 p-5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-100/60 dark:bg-gray-800/60">
  <img src="https://assets.csper.io/csper.webp" alt="Csper.io" class="h-16 w-auto" />
  <div class="text-left">
    <div class="text-xl font-bold">CSP Tools & Reporting: <span class="text-[#0d6efd]">csper.io</span></div>
    <div class="text-sm opacity-75">Monitoring, report analysis, and setup tools</div>
  </div>
</div>

