# Security Scan — SobatSiklus (sistem-monitoring)

Scan of the SobatSiklus application (static HTML/JS frontend + minimal PHP backend
talking to an Apache Jena Fuseki triplestore). The source was previously only
committed as `SobatSiklus.zip` on the `lala2305-patch-1` branch; it has been
extracted into version control so it can be reviewed and maintained.

Legend: **[Fixed]** addressed in this PR · **[Reported]** needs a larger change / your decision.

## Critical / High

### 1. DOM-based XSS in the daily-diary history — **[Fixed]**
`kalender.js` `renderHistory()` built each history card with
`item.innerHTML = ... ${entry.note} ... ${entry.mood} ...`. `note`/`mood` come
straight from user input stored in `localStorage`, so a note such as
`<img src=x onerror=alert(document.cookie)>` executed as HTML on every render.
Rewrote it to build DOM nodes with `textContent`/`dataset`, so user content is
never interpreted as markup.

### 2. XSS in the article modal — **[Fixed]**
`artikel.js` `openModal()` assigned article fields (title, author, summary, …) via
`innerHTML`. The data is dummy today, but the file comment says it will be loaded
"from PHP" (i.e. from the triplestore), which would make it attacker-influenced.
Switched to `textContent`.

### 3. No real authentication — **[Reported]**
`script.js` login accepts any input and just does `alert("Login berhasil!")` +
redirect to `dashboard.html`. There is no server-side auth, no session, and every
page (`dashboard.html`, `kalender.html`, `profile.html`, `setting.html`) is a
static file reachable directly with no access check. Fixing this requires a real
backend auth flow (server-side session/token + per-request checks) — a design
change beyond this scan, so it is flagged rather than silently rewritten.

### 4. Plaintext passwords in the browser — **[Reported]**
`register.html` stores accounts including the raw password in
`localStorage` (`users.push({ ..., password })`). `localStorage` is readable by any
script on the origin (and by XSS). Passwords must never be stored client-side;
registration should POST to the backend, which hashes with
`password_hash()` (already used in `php/register.php`).

## Medium

### 5. SPARQL injection risk in the backend — **[Fixed (mitigation added)]**
`php/fuseki.php` sends raw SPARQL strings to the Fuseki query/update endpoints with
no parameterization. Any future code that concatenates user input into a query is
injectable. Added `escapeSparqlLiteral()` to `php/helper.php` so user values can be
safely embedded in string literals. `php/register.php` is currently incomplete (it
stops after `new Fuseki()`); when completed, wrap every user value with this helper.

### 6. Exposed debug endpoint — **[Reported]**
`php/testConnection.php` runs an unauthenticated `SELECT ?s ?p ?o … LIMIT 5` and
`print_r`s the triplestore contents to anyone who requests it — information
disclosure. Remove it from any deployment or guard it behind auth / a dev-only flag.

### 7. Third-party scripts loaded without integrity — **[Fixed for chart.js]**
`dashboard.html` loaded `https://cdn.jsdelivr.net/npm/chart.js` (unpinned "latest",
no Subresource Integrity) — a supply-chain risk (a compromised/changed CDN build
runs with full page privileges). Pinned to `chart.js@4.4.1` and added an
`integrity` (SRI) hash + `crossorigin`. The Font Awesome CSS `<link>`s on several
pages are likewise unpinned/no-SRI (lower risk for CSS); consider pinning + SRI too.

## Low / Hygiene

- **`php/register.php`** uses `require_once "../fuseki.php"` (wrong path; the file is
  in the same `php/` dir) and reads `$data['nama']` etc. with no null/format
  validation — will error or misbehave on malformed input. Validate server-side.
- **Bundled `.venv/`** (pip vendored into the repo/zip) was committed. Removed from
  tracking and added a `.gitignore`; dependencies should be installed, not vendored.
- **CORS**: no explicit CORS headers were found in the PHP; if the frontend and
  Fuseki/PHP are served from different origins, configure a strict allow-list rather
  than a wildcard when you add them.
- No hardcoded API keys / secrets / tokens were found in the application code.

## Fixed in this PR
- `SobatSiklus/kalender.js` — safe DOM construction in `renderHistory()` (#1)
- `SobatSiklus/artikel.js` — `textContent` in `openModal()` (#2)
- `SobatSiklus/php/helper.php` — added `escapeSparqlLiteral()` (#5)
- `SobatSiklus/dashboard.html` — pinned chart.js + SRI (#7)
- `.gitignore` — stop tracking `.venv/` and archives
