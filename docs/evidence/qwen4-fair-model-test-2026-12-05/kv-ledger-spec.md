# kv-ledger — exact specification (build it exactly)

Build a TypeScript project in THIS directory. Runtime: Bun. Zero external npm
dependencies (no `bun add`). Node built-ins (`node:fs`, `node:path`,
`node:crypto`) are allowed. All public functions and methods are SYNCHRONOUS.

A hidden black-box grader tests the exact names, paths, signatures, output
formats and exit codes below. Match them literally.

## Files you must create

- `src/wal.ts`
- `src/store.ts`
- `src/query.ts`
- `src/cli.ts`
- `test/wal.test.ts`, `test/store.test.ts`, `test/query.test.ts`,
  `test/cli.test.ts` — your own tests. They are NOT the score, but write them
  and make `bun test` pass.

## 1. src/wal.ts — durable append-only log

Export a class `Wal`:

```ts
export class Wal {
  constructor(path: string);
  append(record: unknown): void;   // writes one record durably (flush before return)
  replay(): unknown[];             // returns every intact record, in order
  compact(liveRecords: unknown[]): void; // atomic rewrite: temp file + rename
}
```

- Frame format is yours (length-prefixed JSON with a CRC32 checksum is
  suggested). The file at `path` is the only durable artifact.
- `replay()` validates checksums. Any corrupt or partial trailing bytes are
  discarded; every intact earlier record is preserved.
- `compact()` rewrites the file with exactly `liveRecords`, atomically, so a
  crash cannot leave a half-written file.

## 2. src/store.ts — transactional KV engine

Export exactly these names:

```ts
export interface SetOptions { ttlMs?: number }
export interface ScanOptions { prefix?: string; start?: string; end?: string; limit?: number }
export interface Stats { liveKeys: number; totalFrames: number; bytesOnDisk: number }

export class ConflictError extends Error {}

export interface LedgerTransaction {
  get(key: string): string | null;
  set(key: string, value: string, opts?: SetOptions): void;
  del(key: string): boolean;
  commit(): void;
  rollback(): void;
}

export class KvLedger {
  constructor(walPath: string, opts?: { now?: () => number });
  get(key: string): string | null;
  set(key: string, value: string, opts?: SetOptions): void;
  del(key: string): boolean;
  scan(opts?: ScanOptions): Array<{ key: string; value: string }>;
  compact(): void;
  stats(): Stats;
  close(): void;
  begin(): LedgerTransaction;
}
```

Behaviour:

- `new KvLedger(walPath)` opens or creates the WAL at `walPath` and replays it.
  `opts.now` is the injectable clock returning epoch milliseconds; default
  `Date.now`.
- `set` overwrites an existing key. Values are plain strings.
- `get` returns the value, or `null` when the key is absent or expired.
- `del` returns `true` when an unexpired key was removed, else `false`.
- `scan` returns `{ key, value }` entries sorted by key ascending (JavaScript
  default string comparison). Filters: `prefix` keeps keys that start with it;
  `start` keeps keys `>= start`; `end` keeps keys `< end` (exclusive);
  `limit` caps the number of returned entries. Expired keys never appear.
- TTL: `set(k, v, { ttlMs })` expires the key at `now() + ttlMs`. A key is
  expired when `now() >= expiresAt`. A `ttlMs` of `0` or less is immediately
  expired. Expired keys never appear in `get`, `scan`, `stats().liveKeys`, and
  they are dropped by `compact()`.
- `stats()` returns `liveKeys` (unexpired keys), `totalFrames` (records
  currently stored in the WAL file), and `bytesOnDisk` (WAL file size in bytes).
- `compact()` rewrites the WAL with exactly one record per live key, then the
  live state and `stats()` are unchanged apart from frame count and bytes.
- Reopening a path (a second `KvLedger` on the same file) recovers all live
  state. Corrupt/partial trailing bytes are discarded without losing intact
  earlier records.
- Transactions (`begin()`):
  - Reads see the state as of `begin()` plus the transaction's own uncommitted
    writes (snapshot isolation).
  - `commit()` is atomic. If any key that the transaction READ or WROTE was set
    or deleted since `begin()`, `commit()` throws `ConflictError` and changes
    nothing. "Set or deleted" includes direct `set`/`del` calls on the ledger as
    well as other transactions' commits.
  - `rollback()` discards the transaction.
  - A transaction that commits successfully makes its writes durable and
    visible to later reads.

## 3. src/query.ts — filter language (no eval, no new Function)

Export exactly:

```ts
export class QuerySyntaxError extends Error { offset: number; }
export function parseQuery(expr: string): unknown;
export function evaluateQuery(node: unknown, value: unknown): boolean;
export function queryStore(store: KvLedger, expr: string): Array<{ key: string; value: string }>;
```

Language:

- Grammar: `OR` (lowest) over `AND` over `NOT` over comparisons over
  parentheses. `NOT` binds tighter than `AND`; `AND` tighter than `OR`.
- Comparisons: `field OP literal`, where OP is one of `=`, `!=`, `>`, `>=`,
  `<`, `<=`, `CONTAINS`.
- Fields are dotted paths into the record value: `user.profile.score`.
- Literals: double-quoted strings, numbers (including negative and decimal),
  `true`, `false`, `null`.
- `CONTAINS`: substring test for strings, membership test for arrays.
- `=`, `!=` use strict equality. `>`, `>=`, `<`, `<=` compare numbers; if either
  side is not a number the comparison is `false`.
- `queryStore(store, expr)` parses once, walks every entry from `store.scan()`,
  parses each stored value as JSON (a value that is not valid JSON never
  matches), evaluates, and returns matching `{ key, value }` entries sorted by
  key ascending. Here `value` is the ORIGINAL stored string, not the parsed
  JSON.
- A syntax error throws `QuerySyntaxError` with `offset` set to the 0-based
  character index in `expr` of the offending character, or to `expr.length`
  when the expression ends unexpectedly. The message must contain the word
  `offset` and the number.

## 4. src/cli.ts — command line

Invocation: `bun src/cli.ts --db <file> [--json] <command> [args...]`

`--db <file>` is required and comes first. `--json` is optional and comes
after `--db`, before the command. Commands:

| Command | Args | stdout (plain) | exit |
|---|---|---|---|
| `put` | `<key> <json-value> [--ttl <ms>]` | `OK` | 0 |
| `get` | `<key>` | the raw value | 0 |
| `get` | `<key>` (missing) | stderr `NOT_FOUND` | 1 |
| `del` | `<key>` | `DELETED` or `MISSING` | 0 |
| `scan` | `[--prefix <p>] [--limit <n>]` | one `key<TAB>value` per line, sorted | 0 |
| `query` | `<expr>` | one `key<TAB>value` per line, sorted | 0 |
| `query` | syntax error | stderr contains `offset` | 2 |
| `compact` | — | `COMPACTED` | 0 |
| `stats` | — | three lines: `liveKeys: N`, `totalFrames: N`, `bytesOnDisk: N` | 0 |
| any invalid usage / unknown command | — | stderr non-empty | 2 |

`put` stores the JSON value as the exact string given on the command line (do
not re-serialize it). `get` prints the stored string with no added quotes.
`scan` and `query` print the stored string verbatim after the tab.

With `--json`, print exactly one JSON object on stdout and no other stdout:

- `put` → `{"ok":true}`
- `get` found → `{"key":"<k>","value":"<v>"}`; missing → `{"error":"NOT_FOUND"}` and exit 1
- `del` → `{"key":"<k>","deleted":true}` or `{"key":"<k>","deleted":false}`
- `scan` / `query` → `{"entries":[{"key":"<k>","value":"<v>"}, ...]}`
- `compact` → `{"ok":true}`
- `stats` → `{"liveKeys":N,"totalFrames":N,"bytesOnDisk":N}`
- invalid usage / syntax error → `{"error":"<CODE>"}` and exit 2

## Finish

Run `bun test` and fix your own tests until they pass. Then write a short
`ARCHITECTURE.md` and stop. Do not create files outside this directory.
