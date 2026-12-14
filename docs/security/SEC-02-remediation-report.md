# SEC-02 — body-parser remediation report

**Repository:** `Xikingpin/RealPolitiksKE` · **GitHub issue:** SEC-02 (#10) · **Related assessment:** SEC-01 (#2)
**Branch:** `security/sec-02-body-parser-fix`, created locally from `feature/kfc-foundation-m0-m4` at `2537c0a`
**Work performed:** 2026-12-13 12:57 UTC onward (sandbox clock, which is not authoritative)
**Status:** implemented and verified locally. **Nothing was committed, pushed, merged or closed. No pull request was created.**

## 1. Summary

The backend resolved `body-parser@2.3.0`, which is affected by **GHSA-27r3-jxmh-p828** (CVE-2026-111181, high, CVSS 7.5, CWE-248, affected `>=2.0.0 <2.4.0`). It is now resolved to **`body-parser@2.4.0`**, the newest and only patched 2.x release, through a **targeted lockfile-only update**. No manifest changed and the Express major version is unchanged.

| | Before | After |
|---|---|---|
| `body-parser` | 2.3.0 | **2.4.0** |
| `express` | 5.2.1 | 5.2.1 (unchanged) |
| Express's declared range for body-parser | `^2.2.1` | `^2.2.1` (2.4.0 satisfies it) |
| Root declared range for express | `^5.1.0` | `^5.1.0` |
| Backend `npm audit` (all = production; the backend has no devDependencies) | 8 findings (2 critical, 2 high, 4 moderate) | 6 findings (2 critical, 1 high, 3 moderate) |
| GHSA-27r3-jxmh-p828 reported | yes | **no** |
| Backend tests | 78 | **98 pass, 0 fail** (78 existing + 20 new) |

**What "resolved" means here.** The advisory no longer applies to the installed version according to npm's current advisory data and the installed version is at or above the advisory's fixed release. **I did not demonstrate the crash before the change or its absence after it** (see §6): no deterministic reproducer is available, and the earlier 13 probes in SEC-01 did not reproduce it and are not evidence of safety.

## 2. Verification of SEC-01's facts against current state

| SEC-01 statement | Checked against | Result |
|---|---|---|
| Installed body-parser 2.3.0 | lockfile, `npm ls`, `node_modules` | confirmed |
| Advisory GHSA-27r3-jxmh-p828 | fresh `npm audit --json` (2026-12-13) | confirmed; range `>=2.0.0 <2.4.0`, `fixAvailable: true` (non-major) |
| First fixed release 2.4.0 | registry (`npm view body-parser@2 version`, `dist-tags`) | confirmed; 2.4.0 is the highest 2.x and `latest` |
| Express range `^2.2.1` | lockfile and `npm explain body-parser` | confirmed (`body-parser@"^2.2.1" from express@5.2.1`) |
| Compatible fix without changing Express major | resolution after the update | confirmed |

Registry 2.x versions present: 2.0.0, 2.0.1, 2.0.2, 2.1.0, 2.2.0, 2.2.1, 2.2.2, 2.3.0, **2.4.0**. The target was selected from the fresh audit and registry data, not from the 6 December snapshot.

## 3. Fresh pre-change audit (captured before any change)

`npm audit --json` and `npm audit --omit=dev --json` both exit 1 (expected). Both report the same 8 findings, because every backend dependency is a production dependency.

| Severity | Package | Affected range | npm fix |
|---|---|---|---|
| critical | `cross-spawn` | 7.0.0 – 7.1.0 | lockfile refresh |
| critical | `proxy-addr` | 1.1.0 – 2.0.7 | lockfile refresh |
| **high** | **`body-parser`** | **2.0.0 – 2.3.0** | **lockfile refresh** |
| high | `brace-expansion` | 4.0.0 – 5.0.11 | lockfile refresh |
| moderate | `glob` | <=14.0.5 | `node-pg-migrate@9.0.1` (major) |
| moderate | `minimatch` | 7.0.0 – 11.0.7 | `node-pg-migrate@9.0.1` (major) |
| moderate | `node-pg-migrate` | 7.7.0-rc.0 – 9.0.0-alpha.12 | `node-pg-migrate@9.0.1` (major) |
| moderate | `qs` | 2.2.5 – 6.16.0 | lockfile refresh |

## 4. Exact dependency-update method

1. Recorded the initial working-tree state (see §8) and the SHA-256 of `backend/package.json` and `backend/package-lock.json`; copied both to a private rollback location (never needed).
2. Ran exactly one update command:
   ```bash
   cd backend
   npm update body-parser --package-lock-only --ignore-scripts --no-audit --no-fund
   ```
   `--package-lock-only` edits only `package-lock.json`; the command names a single package. `package.json` was verified byte-identical afterwards.
3. Synchronised `node_modules` so the tests ran against the new version: `npm ci --ignore-scripts --no-audit --no-fund`. This installs exactly what the lockfile says; the lockfile hash was verified unchanged by it.

**Not used:** `npm audit fix`, `npm audit fix --force`, a general `npm update`, overrides, a new direct dependency, any manifest edit, or hand-editing of the lockfile.

### Lockfile diff: 3 packages, 12 insertions, 12 deletions

| Package | Before | After | Why |
|---|---|---|---|
| `body-parser` | 2.3.0 | **2.4.0** | the fix |
| `body-parser/node_modules/content-type` (nested) | 2.0.0 | 2.1.0 | body-parser 2.4.0 now declares `content-type ^2.1.0` |
| `qs` | 6.15.3 | 6.17.2 | body-parser 2.4.0 now declares `qs ^6.16.1`; npm resolved the newest version that also satisfies Express's `^6.14.0` |

The updated declarations inside the lockfile's own `body-parser` entry (`content-type ^2.1.0`, `iconv-lite ^0.7.3`, `qs ^6.16.1`) are body-parser 2.4.0's published ranges. `iconv-lite` was already at 0.7.3, so it did not move.

**Scope note for the reviewer.** `content-type` and `qs` are not "unrelated dependencies": body-parser 2.4.0 cannot be installed with `qs 6.15.3`, so the two bumps are necessary consequences of the fix. A side effect is that the `qs` audit finding (GHSA-x5fp-wj9c-mxmx, GHSA-4mjr-xmp4-gh2g, GHSA-6pq8-jhm2-2vcw; all moderate) disappeared. That was not a SEC-02 goal and is reported here so it is not mistaken for scope creep. I did not hand-pin `qs` to its minimum fixed version (6.16.1); npm's default resolution of 6.17.2 is within both parents' ranges.

## 4a. Files modified

| File | Change | Why |
|---|---|---|
| `backend/package-lock.json` | modified (12+/12−, 3 packages) | the dependency update |
| `backend/tests/bodyParser.regression.test.js` | **new** (20 tests) | regression coverage (§5) |
| `docs/security/SEC-02-remediation-report.md` | **new** | this report |

`git status` also lists `docs/security/SEC-01-dependency-vulnerability-assessment.md` as untracked. It **pre-dates SEC-02**, is byte-identical to the previously delivered version, and is not part of this change.

No change to `backend/package.json`, application source, configuration, migrations, seeds, scripts, the frontend, `etl/` or the root manifests.

## 5. Regression tests

**Isolation.** The backend tests never connect to a database: they inject a fake query function, import neither `pg` nor `dotenv`, delete `DATABASE_URL`, and the DB layer refuses any non-`*_test`/`*_ci` target under `NODE_ENV=test`. All runs here used `env -u DATABASE_URL NODE_ENV=test`. No Postgres exists in the sandbox, and nothing listens on the development database port. The new tests run the app in a **throwaway child process** on a loopback ephemeral port with a fake database layer, using a script written to the OS temp directory, so an unexpected process exit fails an assertion instead of taking down the test runner or touching the repository.

**`backend/tests/bodyParser.regression.test.js` (20 tests):**

- **Dependency guard (2):** Express resolves a body-parser `>= 2.4.0` on the 2.x line (resolved from Express's own directory), and Express still declares a `^2.x` range.
- **Normal behaviour retained (5):** JSON body parsed and routed; JSON POST to a read-only route still not served; health envelope; malformed JSON gives 400 with the error envelope; the 1 MB limit still gives 413.
- **Compressed bodies, current behaviour (4):** valid gzip, deflate and Brotli JSON are accepted (inflate is not disabled); an unknown `Content-Encoding` gives 415.
- **Invalid compressed bodies (2):** a corrupt gzip body gives 400, a truncated gzip body gives 4xx, and the server keeps answering.
- **Trailing bytes after a compressed frame (6):** gzip/deflate/Brotli followed by 14 junk bytes or 8 zero bytes; asserts only that a valid HTTP response is returned, the process is still alive and `/health` still answers.
- **Final liveness check (1).**

**These tests are not a reproducer for GHSA-27r3-jxmh-p828, and I do not claim they detect it.** To check this, I ran the new file against the still-installed vulnerable 2.3.0 before upgrading: **19 of 20 passed; only the dependency guard failed** (`new_tests_on_OLD_2.3.0.txt`). So the behavioural tests are regression and robustness coverage that holds for both versions, and the **dependency guard is the only test that distinguishes the patched version**.

## 6. Limitation: no deterministic reproduction

No reliable, deterministic reproduction of the advisory's process crash is available: the upstream text describes a valid compressed frame followed by trailing bytes, but my attempts did not crash the process. The 13 probes in SEC-01 did not reproduce it; they do not prove safety, and I did not repeat them as evidence. Evidence for the fix is therefore (1) the fresh pre/post `npm audit` data, (2) the resolved version being at or above the advisory's fixed release and satisfying Express's range, and (3) the unchanged-behaviour test suite. I did not invent a reproduction. The `inflate: false` workaround was **not** applied.

## 7. Commands executed and results

| Command | Result |
|---|---|
| `git branch --show-current`, `git status --short`, `git log -1 --oneline` | `feature/kfc-foundation-m0-m4`; only `?? docs/security/SEC-01-...md`; `2537c0a` |
| `git ls-remote --heads origin` | remote `feature/kfc-foundation-m0-m4` = `2537c0a` (equals local HEAD); remote `main` = `cca758d` (the initial commit) |
| `git checkout -b security/sec-02-body-parser-fix` | created from `2537c0a`; untracked report preserved |
| `npm ls express body-parser` (pre) | express 5.2.1 → body-parser 2.3.0 |
| `npm explain body-parser` (pre) | `^2.2.1` from express 5.2.1; express `^5.1.0` from root |
| `npm audit --json` / `--omit=dev --json` (pre) | exit 1; 8 findings each |
| `npm view body-parser@2 version`, `npm view body-parser dist-tags` | 2.0.0 … 2.4.0; `latest` = 2.4.0 |
| baseline `npm test` (2.3.0) | 78 pass, 0 fail |
| new tests on 2.3.0 (negative control) | 19 pass, 1 fail (dependency guard) |
| `npm update body-parser --package-lock-only ...` | lockfile only; manifest identical |
| `npm ci --ignore-scripts --no-audit --no-fund` | 119 packages; lockfile hash unchanged |
| `npm ls express body-parser` (post) | express 5.2.1 → **body-parser 2.4.0** |
| `npm explain body-parser` (post) | `^2.2.1` from express 5.2.1 |
| `npm ls --all` | exit 0 (consistent tree) |
| `npm audit --json` / `--omit=dev --json` (post) | exit 1 (expected); 6 findings each |
| `npm test` (post) | **98 pass, 0 fail**; new file 20/20, stable over 3 repeats |
| `git diff --check` | no whitespace errors |

## 8. Post-change audit and remaining findings

GHSA-27r3-jxmh-p828 is **not** reported (neither in the full tree nor with `--omit=dev`); no new finding appeared. Resolved: `body-parser`, and `qs` as a necessary side effect.

**Remaining findings, all outside SEC-02 and reported separately (per SEC-01):**

| Severity | Package | Fix per npm | Note |
|---|---|---|---|
| critical | `cross-spawn` | lockfile refresh | SEC-01: Windows-specific; not loaded by inspected code paths |
| critical | `proxy-addr` | lockfile refresh | SEC-01: needs a configured trusted-proxy subnet in IPv4-mapped IPv6 form; none configured |
| high | `brace-expansion` | lockfile refresh | migration tooling |
| moderate | `glob`, `minimatch`, `node-pg-migrate` | `node-pg-migrate@9.0.1` (major) | migration tooling |

These need their own decisions and issues. This work also did not touch backend host binding, `inflate: false`, security headers, authentication or rate limiting, reverse-proxy configuration, frontend dependencies, `node-pg-migrate`, Vitest, ETL dependencies or database schema.

## 9. Git state at completion

- **Branch:** `security/sec-02-body-parser-fix` at `2537c0a`; **0 commits**, 0 stash entries.
- **Initial working tree:** one untracked path, `docs/security/SEC-01-dependency-vulnerability-assessment.md` (preserved).
- **Final working tree:** `M backend/package-lock.json`; `?? backend/tests/bodyParser.regression.test.js`; `?? docs/security/SEC-02-remediation-report.md`; plus the pre-existing untracked SEC-01 report.
- `git diff --stat`: `backend/package-lock.json | 24 ++++++++++++------------` (12 insertions, 12 deletions).
- `backend/package.json`: no diff (hash identical to the pre-work value).

## 10. Limitations and unmet acceptance criteria

- **Issue #10 and PR #1 could not be read.** The `gh` CLI is not installed here and the GitHub API returned HTTP 403 (rate limited) for unauthenticated requests. The task description was therefore the only copy of the SEC-02 requirements. PR #1's open/closed state is **unverified**. What was verified is that the remote `main` has not advanced past the initial commit, so the feature branch has not been merged into `main` as of this check. The branch was created from the feature branch accordingly; **the owner must confirm the intended PR target.**
- **No CVE-specific regression test** (see §6).
- **Single environment:** Node 22.23.5, npm 10.9.9, Linux. Not run on Windows or other Node versions.
- `npm ci` and the update ran with `--ignore-scripts`; install scripts were not exercised.
- Audit and registry data are dynamic; results are valid as of the run time above.
- No database operation of any kind occurred, and no unrelated application change was made.

## 11. Evidence

Raw evidence (pre/post audits, `npm ls`/`explain` output, test runs, update output, git state) is **not in the repository**. It is in the sandbox scratch directory `/tmp/sec02/` and delivered as `sec02-evidence.zip`.
