# Browser support: fetched sources

| URL | Fetched | HTTP | Quoted line(s) | Used for | Verdict |
|---|---|---|---|---|---|
| https://unpkg.com/@mdn/browser-compat-data@8.1.14/data.json | 2026-12-27 | 200 (302 from the unversioned address) | `safari_ios` `version_added`: `AbortSignal.timeout_static` "16"; `AbortController` "11.3"; `Crypto.randomUUID`, `LockManager`, `BroadcastChannel`, `HTMLDialogElement.showModal`, `Array.at`, `Object.hasOwn`, `:has()` "15.4" | Request timeouts use `AbortController`; the game itself needs iOS 15.4 | SAYS IT |
