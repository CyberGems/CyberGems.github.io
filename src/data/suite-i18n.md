# Suite i18n status

Single place for where each CyberGems app stands on UI languages. The per-app
`AGENTS.md` files point here instead of repeating a status that drifts.

The suite target is six languages: English, Spanish, German, French, Italian and
Portuguese (Brazil). English is the reference locale and the fallback.

## Status

| App | Stack | Languages today | Guard in CI | Notes |
|---|---|---|---|---|
| CyberPaste | Tauri + React | 6 | `check-i18n.cjs` | Reference implementation. Registry `frontend/src/i18n/languages.json` read by TS, Node and Rust. 1113 leaves in `frontend/src/i18n/locales/en.json` (896 reached by a literal `t()` scan; the guard checks 910 referenced keys once the Settings search index and tab labels are included), no dead key left. Its unused-key scan parses the source (`scripts/lib/key-reachability.cjs`) rather than grepping a concatenated corpus: backticks used to pair across file boundaries, and the suffix rule it used to compensate with kept every `*.title` key alive. A key now matches a wildcard pattern derived from a real template (`settings.achievement.${id}.title`) or a literal argument, `labelKey` table, helper-returned template or plural base. `scripts/unused-keys.json` is the allow list and currently does not exist because nothing needed it. Pinned by `scripts/check-i18n.checks.mjs`. The guard fails a per-language table that misses a shipped language, counting each entry against the registry codes; a typed declaration is read through its annotation, a nested table through its braces. `emojiKeywords.ts` is skipped by name with the reason, because its de/fr/it/pt terms are search data searched alongside the English row. Native-speaker review remains pending for de, fr, it and pt. Pinned by `scripts/check-i18n.checks.mjs`. |
| CyberViewer | Electron + vanilla JS | 6 | `check-i18n.js`, `check-installer-langs.js` | Reference implementation for HTML markup. Messages live in the markup via `data-i18n-*`. Both guards print the shared summary block. The tray's suite flyout reads `app.desc`, so both `SUITE_SHORT_DESCS` in `main.js` and every `tagline` in `assets/suite/suite.json` carry all six languages. The guard also fails a per-language table that misses a shipped language, checking each entry separately so a partial revert cannot hide behind another entry. The bundled `suite.json` is a copy of `_Website/public/suite.json`; `_Website`'s `suite:check` compares every copy and names the field that drifted, and `suite:sync` rewrites them. |
| CyberSnap | WPF | 6 | `Test-Localization.ps1`, `Test-UntranslatedValues.ps1`, `Test-HardcodedUiText.ps1`, `Test-MissingXamlText.ps1` | Reference implementation for WPF. No `package.json`, so its guards are PowerShell scripts, not `npm run i18n:check`. Its `Test-HardcodedUiText` idea was ported to the other two. |
| CyberFeeds | Electron + React | 6 | `check-i18n.mjs`, `check-installer-langs.mjs` | Registry `src/shared/languages.json` read by TS and Node. 860 keys in `src/shared/locales/*.json`, assembled by `translations.ts`. Six `installerLanguages` plus a translated `CF_LANGDLL_INFO` LangString in `build/installer.nsh` for the language dialog. Its unused-key scan parses the source (`scripts/lib/key-reachability.mjs`) instead of grepping it, because this app reaches the catalog through six different idioms: `useTranslation()`, `const t = catalog.mainProcess.tray`, `pluralFamily(t.onboarding, 'add')`, `t.about.statuses[status]`, `getTranslations(lang).feedErrors`, and a parameter typed `TranslationCatalog`. It walks the whole `src` tree, not `tsconfig.web.json`, which omits the tray and notifier windows. A dot-suffix match is no longer enough to keep a key alive. Pinned by `tests/key-reachability.checks.mjs`. The guard fails a per-language table that misses a shipped language, counting each entry against the registry codes; a typed declaration is read through its annotation, a nested table through its braces. Pinned by `tests/check-i18n.checks.mjs`. |
| CyberNotes | Electron + React | 6 | `check-i18n.cjs` | Registry `src/languages.json` read by TS and Node. 1361 keys in `src/locales/*.json`, assembled by `languages.ts`. Seeded example notes have their own `shared/factoryNotes.<locale>.json` catalog, also guarded. The character map names all 297 glyphs in every language through `characterMap.names`, keyed by code point; the component keeps only the codepoint list. Unicode loanwords (eszett, schwa, esh, ezh, eng) stay untranslated in French, Italian and Portuguese on purpose, which is why 21-23 entries there match English. The guard fails a per-language table that misses a shipped language, counting each entry against the registry codes; a typed declaration is read through its annotation, a nested table through its braces. Pinned by `tests/inline-language-tables.test.ts`. |
| CyberClock | Tauri + vanilla JS | 6 | `check-i18n.mjs` | Registry `src/shared/languages.json` with a `languages.js` runtime mirror (classic scripts, no modules). 1059 keys in `src/shared/locales/*.json`, concatenated into `locales.generated.js` by `npm run i18n:sync` because every window loads classic scripts. UI mostly lives in `data-i18n` markup; `dates.js` derives weekday and month names from `Intl`. Six NSIS languages and six `CC_STARTUP_CHECKBOX` LangStrings, plus a per-language `nsisLcid` in the registry. The language dialog uses a fixed `CyberClock` title and six two-line `CC_LANGDLL_INFO` strings, and `MUI_LANGDLL_ALWAYSSHOW` keeps it visible on every run. The Rust notification strings are generated from the catalogs by `build.rs`. On CLI 2.13 the startup checkbox comes from `NSIS_HOOK_PREFINISHPAGE` in `installer.nsh`, so the project no longer vendors an NSIS template, and 2.13's corrected `German.nsh` removed the need for the local `older`/`unknown` patch. The guard compiles `installer.nsh` and requires CLI 2.13. `src/shared/suite-data.js` is generated from `src/assets/suite/suite.json` by `npm run i18n:sync`, because the about and tray windows need it synchronously and cannot fetch. The tray's one-line label is CyberClock's own copy and lives in the catalogs as `suiteAppShort.<slug>`, so no suite text is maintained twice. The guard fails when the artifact drifts, when a tagline misses a language, or when a slug has no label. |
| CyberFiles | Tauri + React | 6 | `check-i18n.cjs` | Registry `src/locales/languages.json` read by TS and Node; `scripts/sync-languages.mjs` generates `src-tauri/src/languages.rs`, so the backend resolves the system locale from the same list. English, Spanish, German, French, Italian and Portuguese ship, matching the suite. 1705 keys in `src/locales/*.json` (1574 reached by the source scan), assembled by `translations.ts`. Six NSIS installer languages with translated language-dialog strings; the guard fails if `displayLanguageSelector` is off, when a key nothing reaches is left in the catalogs, and when an installer string misses a language or is never shown. It follows both one-step and two-step catalog bindings, and no longer excuses a key by its bare leaf segment. The full pre-parse resolver is not ported here: the repo pins `typescript` 7, the native port, which exposes no `createSourceFile`, so a parser-based scan would need `typescript@5` as an extra dependency. The guard fails a per-language table that misses a shipped language, counting each entry against the registry codes; a typed declaration is read through its annotation, a nested table through its braces. Pinned by `scripts/check-i18n.test.mjs`. |
| CyberLauncher | Electron + React | 6 | `check-i18n.mjs`, `check-installer-langs.mjs`, `check-packaged-i18n.mjs` | Registry `shared/i18n/languages.json`; 1208 keys per JSON catalog. English fallback; configuration/backup and native-window tests cover all six locales. CI builds NSIS and checks actual native/renderer catalogs in `app.asar`. Technical migration implemented; complete six-language visual review, installed/portable startup and native-speaker review of German, French, Italian and Portuguese remain pending. Integrated audit: `CyberLauncher/docs/i18n-migration-plan.md`, stage 6. |
| CyberTray | Electron + React | 6 | `check-i18n.mjs`, `check-installer-langs.mjs` | Registry `src/shared/languages.json` read by TS and Node. 634 keys in `src/shared/locales/*.json`; six `installerLanguages`, no custom NSIS strings. Its native-dialog table lives in `electron/main.ts` and the tray menu and watcher windows carry their own. The guard fails a per-language table that misses a shipped language, counting each entry against the registry codes; a typed declaration is read through its annotation and a sibling entry does not mask a partial revert. Native reviewer pending for de, fr, it and pt: no native reviewer on record. Pinned by `tests/inline-language-tables.test.ts`. |
| CyberGo | Electron + React | 6 | `check-i18n.mjs`, `check-installer-langs.mjs` | Registry `shared/languages.json` read by TS and Node. 583 keys in `src/i18n/locales/*.json`. Guard runs in `localization.yml` and `release.yml`. It also fails a per-language table that misses a shipped language. `UpdateNotice` falls back to English for the release notes on purpose: the GitHub release template only publishes an English body and a Spanish block. German, French, Italian and Portuguese (Brazil) have no native reviewer. |
| CyberWords | Tauri + React | 6 | `check-i18n.cjs` | Registry `frontend/src/i18n/languages.json` read by TS and Node; `scripts/sync-languages.mjs` generates `src-tauri/src/languages.rs` so Rust resolves the system locale and builds the native tray menu from the same registry. 173 keys in `frontend/src/i18n/locales/*.json`, 149 of them referenced by the interface. Guard runs in `ci.yml` and `release.yml`. It also fails a per-language table that misses a shipped language, counting each entry against the registry codes. Pinned by `tests/check-i18n.checks.mjs`. |
| CyberManager | WPF | 6 | `scripts/check-i18n.ps1`, `StringsTests.cs` | Registry `src/CyberManager.Common/I18n/Languages.cs` is the single source of codes, cultures, LCIDs and Inno names. 464 keys in `src/CyberManager.Common/I18n/Locales/*.json` (including `pt-BR.json`), all referenced by the sources; the four `GitHubStar<Result>` keys are built by interpolation, so the guard accepts that prefix instead of a literal. XAML reads the catalog through the `Loc` indexer (`{Binding [Key], Source={x:Static i18n:Loc.Instance}}`), so a language change refreshes every window without restarting. Settings store the language code and keep reading the legacy `0`/`1` value. Six `[Languages]` and five `[CustomMessages]` per language in `CyberManager.iss`, with `ShowLanguageDialog=yes` so the selector is always offered. The guard checks catalog parity, placeholders, dead keys, XAML literals and installer coverage; `StringsTests.cs` repeats the parity and placeholder rules from xUnit. German, French, Italian and Portuguese have no native reviewer yet. |
| CyberWall | WPF | 6 | `scripts/check-i18n.ps1`, `StringsTests.cs` | Registry `src/CyberWall.Common/I18n/Languages.cs` is the single source of codes, cultures, LCIDs and Inno names. 670 keys in `src/CyberWall.Common/I18n/Locales/*.json` (including `pt-BR.json`), all referenced by the sources. XAML reads the catalog through the `Loc` indexer (`{Binding [Key], Source={x:Static i18n:Loc.Instance}}`), so a language change refreshes every window without restarting; no literal `Text`, `Content`, `Header` or `ToolTip` values remain outside the allow-list of numbers, glyphs and brand names. Country names come from `RegionInfo` under the target culture, not from a per-language table. Six `[Languages]` and seven `[CustomMessages]` per language in `CyberWall.iss`. The guard checks catalog parity, placeholders, dead keys, XAML literals and installer coverage; `StringsTests.cs` repeats the same rules from xUnit. German, French, Italian and Portuguese have no native reviewer yet. |
| CyberPDF | WinForms | 6 | `scripts/check-i18n.ps1` | Registry `src/CyberPDF.Common/I18n/Languages.cs` is the single source of codes, cultures, LCIDs and Inno names. 294 keys in `src/CyberPDF.Common/I18n/Locales/*.json` (including `pt-BR.json`), all referenced by the sources. UI is built in C#, so no XAML conversion is needed. The guard checks catalog parity, placeholders, dead keys and the five `[CustomMessages]` per language in `CyberPDF.iss`; two of those reach the user through `CustomMessage(...)` in the installer's Pascal Script, not through `{cm:...}`. |
| CyberTrade | Python | none | n/a | No UI catalog yet. |
| CyberWave | — | none | n/a | No code yet. |

Counts were verified against the repositories on 2026-12-03, not estimated.

## Rules that apply to every app

- One language list, in one place. Never repeat the codes in a component, a
  script, an installer manifest and a backend file.
- Never branch on a language code (`lang === 'es'`, `startsWith('es')`). Add a
  catalog key and read it.
- Every user-facing string, label, tooltip, `aria-label` and error message goes
  into all shipped locales in the same task. English fallback is not a shipped
  state.
- Plural categories follow the target language. Derive them from
  `Intl.PluralRules`, never from a hand-written table.
- A guard that no workflow invokes is not a guard. Wire it into CI in the same
  task that adds it.
- The NSIS language dialog's window title stays a fixed literal, usually the
  product name. NSIS resolves a `$(LangString)` once when the installer starts
  and caches it, so a translated title keeps the launch language even after the
  user picks another one in that dialog. The body text may stay translated,
  because it names a purpose rather than the product. Guards reject a title
  built from `$(` or `${`.
- Name the guard after its runtime, not after a wish. Node apps expose
  `npm run i18n:check`; the .NET apps run `scripts/Test-*.ps1`. A WPF repo has
  no `package.json` and inventing one just to match the command would be a
  second, fake entry point. Align the summary format instead, so the same
  reviewer reads both.

### The shared failure summary

Every localization guard ends a failed run with one block:

```
Localization: N problem(s) found:
  <category padded to 32>           <count>
```

Categories are sorted most frequent first. The detail lines stay above it, so
the block is a digest, not a replacement. Implementations: CyberPaste's
`printFailureSummary` in `scripts/check-i18n.cjs`, CyberViewer's
`scripts/lib/failure-summary.js` (one module used by both of its guards, pinned
by `test/failure-summary.test.js`), and CyberSnap's `Test-Localization.ps1`
(which adds `-ForegroundColor Red`).

Two deliberate exceptions: CyberViewer's per-problem list keeps its `  - `
prefix, and PowerShell ends lines with CRLF. Neither changes the shape a
reviewer reads.

Why three copies and not one shared package: there is no `@cybergems/*` package
in the suite, `CyberGems/.github` holds reusable workflows only, and each
repository is cloned on its own in CI, so a relative import into a sibling
checkout would not resolve. The icons sync script solves the same problem by
downloading from GitHub, which a guard that must run offline on every PR cannot
do. Inside one app the summary is a single module; across apps it is a written
contract, and this section is the contract.

### A guard must prove it checked something

A check that walks an empty input passes every comparison it makes. That is how
a moved renderer or an unreadable catalog turns into a green run that verified
nothing: CyberPaste printed "covers all 0 referenced keys" six times and exited
0, and CyberViewer accepted an empty `en.json`.

Both now fail on that case: CyberPaste when the `t()` scan returns no key,
CyberViewer with an `Empty catalog` problem. A new guard needs the same
invariant, an assertion that it loaded something, before it can be trusted.

CyberSnap is the exception that proves the rule: its report mode is not a guard.
Run without `-Strict` it prints the audit and exits 0 even with a destroyed
catalog, which is intentional, since it is also used to inspect wording before a
release. Every CI and local entry point passes `-Strict`, and that mode exits 1
on the same input. When reviewing a .ps1 guard, check the invocation, not just
the script.

## Reference implementations

To start a migration, read these in this order:

1. `CyberPaste/frontend/src/i18n/languages.json` and `languages.ts` — the registry.
2. `CyberPaste/frontend/src/i18n/config.ts` — catalogs derived from the registry.
3. `CyberPaste/scripts/check-i18n.cjs` — the guard: missing and orphaned keys,
   empty values, placeholder parity, plural categories from `Intl.PluralRules`,
   inline user-facing attributes, and error-code parity with Rust.
4. `CyberViewer/scripts/check-i18n.js` and `build/installer.nsh` — the HTML and
   NSIS side.

## Known gap

Most guards still miss visible text written straight into a node
(`<span>Save</span>`) and strings inside JavaScript that never reach `t()`.
The attribute scan covers `title`, `aria-label`, `placeholder` and `alt` only.

CyberClock's `check-i18n.mjs` now scans every markup text node for prose that
has no `data-i18n` hook and fails on it, exempting window titles, brand names,
units, shortcut chips and node ids a script fills at runtime. It also fails
when `t("key")` names a key that does not exist, which is how
`voice.sectionTitle` rendered as the raw key in all six languages. Its inline
exemption list is explicit, so a new literal fails instead of shipping.

CyberViewer and CyberPaste ported the same check in their own idiom. CyberViewer
scans the markup text nodes of `CyberViewer.html` and `tray-menu.html` with the
same regex and id exemptions. CyberPaste renders from JSX, where a regex cannot
tell a text node from a TypeScript generic, so its guard parses each `.tsx`
with the TypeScript compiler and inspects the `JsxText` nodes. All three fail
on a literal that merely happens to match a catalog value, since that string is
still untranslated until it is wired to its key.

The remaining apps still carry the gap.

CyberLauncher was re-audited on 2026-12-04. Its six-language count describes the implemented catalogs and installer, not native-speaker approval, complete visual QA or a newly published release. Other app rows retain their existing verification dates.
