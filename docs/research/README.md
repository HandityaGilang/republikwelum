# docs/research: the project's fetched-source store

Every page fetched from the internet for this project is recorded here, so the next session
**reads the record instead of fetching the page again**.

## Before fetching

```bash
grep -rn "<domain or key phrase>" docs/research/      # is the page already on record?
```

A hit gives the fetch date, the HTTP status and the quoted lines. Re-fetch only when the record is
older than the fact's shelf life (a platform API page: when its version changes, or one quarter;
a competitor's site: one quarter) or when the record says UNVERIFIED.

## Layout

One file per topic, `docs/research/<topic>.md`, each holding a **source table** and nothing else:

| URL | Fetched | HTTP | Quoted line(s) | Used for | Verdict |
|---|---|---|---|---|---|

- *Fetched*: the date of the fetch, never "today".
- *HTTP*: the status seen; a redirect names its target; a dead link keeps its row with the
  replacement found (or "none found").
- *Quoted line(s)*: the exact text the claim rests on, short. A paraphrase is not a record.
- *Used for*: the doc section or decision the line supports or contradicts.
- *Verdict*: SAYS IT · PARTLY · DOES NOT SAY IT · DEAD · PAYWALLED · UNVERIFIED (last resort: only
  after the URL with a browser User-Agent, the publisher's other copies and a Wayback `id_` copy
  were all refused; name each attempt and its status; a search snippet is never a verdict).

A source relevant to two topics gets one row in each; the URL is the join key. No index file: the
grep above is the index. Analysis and decisions go in the spec or design document that drew them;
this folder holds sources only.
