# Browser support: fetched sources

| URL | Fetched | HTTP | Quoted line(s) | Used for | Verdict |
|---|---|---|---|---|---|
| https://unpkg.com/@mdn/browser-compat-data@8.1.14/data.json | 2026-12-27 | 200 (302 from the unversioned address) | `safari_ios` `version_added`: `AbortSignal.timeout_static` "16"; `AbortController` "11.3"; `Crypto.randomUUID`, `LockManager`, `BroadcastChannel`, `HTMLDialogElement.showModal`, `Array.at`, `Object.hasOwn`, `:has()` "15.4" | Request timeouts use `AbortController`; the game itself needs iOS 15.4 | SAYS IT |
| https://www.w3.org/WAI/WCAG21/Understanding/identify-input-purpose.html | 2026-12-27 | 200 | SC 1.3.5 (AA): "The purpose of each input field collecting information about the user can be programmatically determined when: The input field serves a purpose identified in the Input Purposes for user interface components section"; "an input field with autocomplete=\"bday\"" | `server/pages/masuk.html`: the three birth-date fields keep `autocomplete="bday-day"`, `bday-month`, `bday-year` | SAYS IT |
