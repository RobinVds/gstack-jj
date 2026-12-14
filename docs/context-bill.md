# Per-skill context bill

Per-skill token cost for every shipped top-level Claude-host gstack skill (non-Claude-host-only skills such as `/claude-code` have no top-level `SKILL.md` here): passive frontmatter loaded at session start, entry-file invoked body (`SKILL.md` plus forced `sections/preamble.md` and eager references), **Full run** (entry payload plus all remaining `sections/**/*.md` and transitively referenced in-skill `.md` files read during execution, deduplicated), entry-file cumulative cached re-read tokens over 10-turn and 25-turn sessions, and counted public head-to-head results against plain Claude Opus.

Generated deterministically by `bun --no-env-file --config=/dev/null bin/gstack-context-bill --write docs/context-bill.md` and verified in CI by `bun --no-env-file --config=/dev/null bin/gstack-context-bill --check docs/context-bill.md`.

**Token mode:** Offline estimate (calibrated bytes/token per content class; 7.4% mean per-file error, <0.5% bias, up to ±40% worst single file). Run `bin/gstack-context-bill --exact --markdown` for exact Anthropic `count_tokens` counts. Bytes are exact.

**Pack classification source:** `packs/skill-packs.json` · **Measured delta ledger:** [docs/context-bill-measured.json](context-bill-measured.json).

## Summary totals

| Pack | Skills | Passive frontmatter | Invoked body sum | Median invoked body | Heaviest invoked body | Full run sum | Heaviest full run |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Core (`core`)** | 10 | 8.6 KB (~2,207 tok) | 92.4 KB (~22,716 tok) | ~2,852 tok | ~2,882 tok (`/office-hours`) | 1.2 MB (~316,709 tok) | ~95,089 tok (`/gstack-ship` (`ship`)) |
| **Opt-in (`opt-in`)** | 55 | 26.2 KB (~6,736 tok) | 1.1 MB (~287,665 tok) | ~4,543 tok | ~18,978 tok (`/design-review`) | 1.8 MB (~453,472 tok) | ~30,558 tok (`/plan-devex-review`) |
| **Total shipped top-level catalog** | 65 | 34.8 KB (~8,943 tok) | 1.2 MB (~310,381 tok) | ~3,611 tok | ~18,978 tok (`/design-review`) | 3.0 MB (~770,181 tok) | ~95,089 tok (`/gstack-ship` (`ship`)) |

Default `./setup` installs the Core pack (10 skills) plus always-enabled `/gstack-upgrade` (11 top-level skills; 54 opt-in skills omitted), cutting passive session-start frontmatter by ~6,662 tok (74%) vs all 65 shipped top-level skills (pack membership alone: 10 core vs 65 total is ~6,736 tok, 75%).

Root router `SKILL.md` (`/gstack`, installed as `_gstack-command`): 409 B (~103 tok) passive, 16.0 KB (~3,903 tok) body (tracked separately from the 65 top-level skills).

## Top 10 heaviest invoked bodies

| Rank | Skill | Pack | `SKILL.md` | Forced preamble & refs | Invoked body | Full run | 10-turn re-read | 25-turn re-read |
|---:|---|---|---:|---:|---:|---:|---:|---:|
| 1 | `/design-review` | opt-in | 76.1 KB (~18,498 tok) | 1.8 KB (~480 tok) | 77.9 KB (~18,978 tok) | 118.4 KB (~29,625 tok) | ~189,780 tok | ~474,450 tok |
| 2 | `/devex-review` | opt-in | 52.5 KB (~12,780 tok) | 1.8 KB (~480 tok) | 54.4 KB (~13,261 tok) | 54.4 KB (~13,261 tok) | ~132,610 tok | ~331,525 tok |
| 3 | `/retro` | opt-in | 48.0 KB (~11,663 tok) | 1.8 KB (~480 tok) | 49.8 KB (~12,143 tok) | 57.1 KB (~14,055 tok) | ~121,430 tok | ~303,575 tok |
| 4 | `/plan-design-review` | opt-in | 47.5 KB (~11,560 tok) | 1.8 KB (~480 tok) | 49.4 KB (~12,040 tok) | 98.8 KB (~25,024 tok) | ~120,400 tok | ~301,000 tok |
| 5 | `/plan-devex-review` | opt-in | 38.9 KB (~9,451 tok) | 1.8 KB (~480 tok) | 40.7 KB (~9,932 tok) | 119.2 KB (~30,558 tok) | ~99,320 tok | ~248,300 tok |
| 6 | `/sync-gbrain` | opt-in | 35.4 KB (~8,600 tok) | 1.8 KB (~480 tok) | 37.2 KB (~9,080 tok) | 37.2 KB (~9,080 tok) | ~90,800 tok | ~227,000 tok |
| 7 | `/design-consultation` | opt-in | 35.0 KB (~8,515 tok) | 1.8 KB (~480 tok) | 36.8 KB (~8,995 tok) | 79.2 KB (~20,123 tok) | ~89,950 tok | ~224,875 tok |
| 8 | `/setup-gbrain` | opt-in | 34.9 KB (~8,482 tok) | 1.8 KB (~480 tok) | 36.7 KB (~8,962 tok) | 84.8 KB (~21,602 tok) | ~89,620 tok | ~224,050 tok |
| 9 | `/design-shotgun` | opt-in | 32.8 KB (~7,968 tok) | 1.8 KB (~480 tok) | 34.6 KB (~8,448 tok) | 49.2 KB (~12,274 tok) | ~84,480 tok | ~211,200 tok |
| 10 | `/plan-tune` | opt-in | 31.4 KB (~7,635 tok) | 1.8 KB (~480 tok) | 33.2 KB (~8,115 tok) | 33.2 KB (~8,115 tok) | ~81,150 tok | ~202,875 tok |

## Top 10 heaviest full runs

Ranked by full-run tokens descending: entry-file invoked body plus all remaining `sections/**/*.md` and transitively referenced in-skill `.md` files (deduplicated; see [Methodology](#methodology)).

| Rank | Skill | Pack | Invoked body | Additional sections & refs | Full run |
|---:|---|---|---:|---:|---:|
| 1 | `/gstack-ship` (`ship`) | core | 11.6 KB (~2,850 tok) | 351.3 KB (~92,239 tok) (20 files) | 362.9 KB (~95,089 tok) |
| 2 | `/review` | core | 11.6 KB (~2,854 tok) | 223.5 KB (~58,536 tok) (21 files) | 235.0 KB (~61,390 tok) |
| 3 | `/plan-ceo-review` | core | 11.4 KB (~2,814 tok) | 125.6 KB (~32,974 tok) (2 files) | 137.0 KB (~35,788 tok) |
| 4 | `/office-hours` | core | 11.7 KB (~2,882 tok) | 117.3 KB (~30,810 tok) (11 files) | 129.0 KB (~33,692 tok) |
| 5 | `/plan-eng-review` | core | 11.6 KB (~2,861 tok) | 115.6 KB (~30,363 tok) (2 files) | 127.3 KB (~33,224 tok) |
| 6 | `/autoplan` | core | 11.7 KB (~2,877 tok) | 108.5 KB (~28,495 tok) (11 files) | 120.2 KB (~31,372 tok) |
| 7 | `/plan-devex-review` | opt-in | 40.7 KB (~9,932 tok) | 78.6 KB (~20,626 tok) (3 files) | 119.2 KB (~30,558 tok) |
| 8 | `/design-review` | opt-in | 77.9 KB (~18,978 tok) | 40.5 KB (~10,647 tok) (5 files) | 118.4 KB (~29,625 tok) |
| 9 | `/plan-design-review` | opt-in | 49.4 KB (~12,040 tok) | 49.5 KB (~12,984 tok) (2 files) | 98.8 KB (~25,024 tok) |
| 10 | `/qa` | core | 11.6 KB (~2,855 tok) | 78.9 KB (~20,576 tok) (13 files) | 90.5 KB (~23,431 tok) |

## All shipped top-level skills

Sorted by invoked body tokens descending (tie-broken by invoked bytes descending, then skill folder name). `Invoked body` measures the entry payload (`SKILL.md` + forced `sections/preamble.md` + eager `references/*.md`). `Full run` adds every remaining `sections/**/*.md` in the skill folder plus every other in-skill `.md` file transitively referenced outside fenced code blocks (excluding `test/` fixtures and foreign host files, deduplicated by real path). Cumulative re-read columns apply `invoked_tokens × 10` and `invoked_tokens × 25` to the entry-file invoked body only.

| Skill | Pack | Passive frontmatter | Invoked body | Full run | 10-turn re-read | 25-turn re-read | Measured delta vs plain Opus |
|---|---|---:|---:|---:|---:|---:|---|
| `/design-review` | opt-in | 494 B (~124 tok) | 77.9 KB (~18,978 tok); +1.8 KB preamble | 118.4 KB (~29,625 tok); +5 sections | ~189,780 tok | ~474,450 tok | pending counted run |
| `/devex-review` | opt-in | 405 B (~102 tok) | 54.4 KB (~13,261 tok); +1.8 KB preamble | 54.4 KB (~13,261 tok) | ~132,610 tok | ~331,525 tok | pending counted run |
| `/retro` | opt-in | 1.0 KB (~259 tok) | 49.8 KB (~12,143 tok); +1.8 KB preamble | 57.1 KB (~14,055 tok); +1 section | ~121,430 tok | ~303,575 tok | pending counted run |
| `/plan-design-review` | opt-in | 439 B (~110 tok) | 49.4 KB (~12,040 tok); +1.8 KB preamble | 98.8 KB (~25,024 tok); +2 sections | ~120,400 tok | ~301,000 tok | pending counted run |
| `/plan-devex-review` | opt-in | 432 B (~108 tok) | 40.7 KB (~9,932 tok); +1.8 KB preamble | 119.2 KB (~30,558 tok); +2 sections, +1 ref | ~99,320 tok | ~248,300 tok | pending counted run |
| `/sync-gbrain` | opt-in | 459 B (~115 tok) | 37.2 KB (~9,080 tok); +1.8 KB preamble | 37.2 KB (~9,080 tok) | ~90,800 tok | ~227,000 tok | pending counted run |
| `/design-consultation` | opt-in | 1.1 KB (~284 tok) | 36.8 KB (~8,995 tok); +1.8 KB preamble | 79.2 KB (~20,123 tok); +1 section | ~89,950 tok | ~224,875 tok | pending counted run |
| `/setup-gbrain` | opt-in | 484 B (~121 tok) | 36.7 KB (~8,962 tok); +1.8 KB preamble | 84.8 KB (~21,602 tok); +5 sections, +1 ref | ~89,620 tok | ~224,050 tok | pending counted run |
| `/design-shotgun` | opt-in | 1.1 KB (~277 tok) | 34.6 KB (~8,448 tok); +1.8 KB preamble | 49.2 KB (~12,274 tok); +2 sections | ~84,480 tok | ~211,200 tok | pending counted run |
| `/plan-tune` | opt-in | 529 B (~133 tok) | 33.2 KB (~8,115 tok); +1.8 KB preamble | 33.2 KB (~8,115 tok) | ~81,150 tok | ~202,875 tok | pending counted run |
| `/codex` | opt-in | 392 B (~98 tok) | 32.0 KB (~7,812 tok); +1.8 KB preamble | 69.2 KB (~17,574 tok); +3 sections | ~78,120 tok | ~195,300 tok | pending counted run |
| `/spec` | opt-in | 487 B (~122 tok) | 31.8 KB (~7,780 tok); +1.8 KB preamble | 65.3 KB (~16,567 tok); +1 section | ~77,800 tok | ~194,500 tok | pending counted run |
| `/design-html` | opt-in | 449 B (~113 tok) | 30.5 KB (~7,465 tok); +1.8 KB preamble | 54.5 KB (~13,742 tok); +4 sections | ~74,650 tok | ~186,625 tok | pending counted run |
| `/browse` | opt-in | 411 B (~103 tok) | 29.9 KB (~7,283 tok) | 48.8 KB (~12,224 tok); +1 section | ~72,830 tok | ~182,075 tok | pending counted run |
| `/eval-plan` | opt-in | 487 B (~122 tok) | 29.6 KB (~7,232 tok); +1.8 KB preamble | 29.6 KB (~7,232 tok) | ~72,320 tok | ~180,800 tok | pending counted run |
| `/captain` | opt-in | 513 B (~129 tok) | 28.5 KB (~6,962 tok); +1.8 KB preamble | 72.0 KB (~18,377 tok); +14 refs | ~69,620 tok | ~174,050 tok | pending counted run |
| `/land-and-deploy` | opt-in | 403 B (~101 tok) | 27.9 KB (~6,811 tok); +1.8 KB preamble | 90.0 KB (~23,127 tok); +4 sections | ~68,110 tok | ~170,275 tok | pending counted run |
| `/canary` | opt-in | 368 B (~92 tok) | 27.4 KB (~6,692 tok); +1.8 KB preamble | 27.4 KB (~6,692 tok) | ~66,920 tok | ~167,300 tok | pending counted run |
| `/benchmark` | opt-in | 402 B (~101 tok) | 26.4 KB (~6,422 tok) | 30.1 KB (~7,383 tok); +1 section | ~64,220 tok | ~160,550 tok | pending counted run |
| `/gstack-upgrade` | opt-in | 294 B (~74 tok) | 23.5 KB (~5,724 tok) | 23.5 KB (~5,724 tok) | ~57,240 tok | ~143,100 tok | pending counted run |
| `/scrape` | opt-in | 429 B (~108 tok) | 23.2 KB (~5,638 tok) | 23.2 KB (~5,638 tok) | ~56,380 tok | ~140,950 tok | pending counted run |
| `/document-generate` | opt-in | 554 B (~139 tok) | 20.5 KB (~5,026 tok); +1.8 KB preamble | 20.5 KB (~5,026 tok) | ~50,260 tok | ~125,650 tok | pending counted run |
| `/skillify` | opt-in | 435 B (~109 tok) | 20.4 KB (~4,988 tok); +1.8 KB preamble | 20.4 KB (~4,988 tok) | ~49,880 tok | ~124,700 tok | pending counted run |
| `/setup-deploy` | opt-in | 404 B (~101 tok) | 20.2 KB (~4,938 tok); +1.8 KB preamble | 20.2 KB (~4,938 tok) | ~49,380 tok | ~123,450 tok | pending counted run |
| `/health` | opt-in | 448 B (~112 tok) | 19.4 KB (~4,753 tok); +1.8 KB preamble | 19.4 KB (~4,753 tok) | ~47,530 tok | ~118,825 tok | pending counted run |
| `/qa-only` | opt-in | 420 B (~105 tok) | 19.0 KB (~4,659 tok); +1.8 KB preamble | 32.2 KB (~8,121 tok); +2 sections | ~46,590 tok | ~116,475 tok | pending counted run |
| `/ios-qa` | opt-in | 453 B (~114 tok) | 18.7 KB (~4,586 tok); +1.8 KB preamble | 24.0 KB (~5,965 tok); +1 ref | ~45,860 tok | ~114,650 tok | pending counted run |
| `/pair-agent` | opt-in | 359 B (~90 tok) | 18.5 KB (~4,543 tok); +1.8 KB preamble | 18.5 KB (~4,543 tok) | ~45,430 tok | ~113,575 tok | pending counted run |
| `/test-audit` | opt-in | 458 B (~115 tok) | 17.3 KB (~4,233 tok); +1.8 KB preamble | 17.3 KB (~4,233 tok) | ~42,330 tok | ~105,825 tok | pending counted run |
| `/design-motion` | opt-in | 479 B (~120 tok) | 16.0 KB (~3,931 tok); +1.8 KB preamble | 38.9 KB (~9,952 tok); +4 sections | ~39,310 tok | ~98,275 tok | pending counted run |
| `/make-pdf` | opt-in | 391 B (~98 tok) | 15.6 KB (~3,801 tok) | 15.6 KB (~3,801 tok) | ~38,010 tok | ~95,025 tok | pending counted run |
| `/ubicloud` | opt-in | 403 B (~101 tok) | 15.3 KB (~3,763 tok); +1.8 KB preamble | 15.3 KB (~3,763 tok) | ~37,630 tok | ~94,075 tok | pending counted run |
| `/document-release` | opt-in | 402 B (~101 tok) | 14.7 KB (~3,611 tok); +1.8 KB preamble | 61.4 KB (~15,860 tok); +2 sections | ~36,110 tok | ~90,275 tok | pending counted run |
| `/open-gstack-browser` | opt-in | 410 B (~103 tok) | 13.5 KB (~3,292 tok) | 13.5 KB (~3,292 tok) | ~32,920 tok | ~82,300 tok | pending counted run |
| `/modernize` | opt-in | 481 B (~121 tok) | 13.0 KB (~3,196 tok); +1.8 KB preamble | 13.0 KB (~3,196 tok) | ~31,960 tok | ~79,900 tok | pending counted run |
| `/deslop-shared-libs` | opt-in | 320 B (~80 tok) | 13.0 KB (~3,161 tok) | 13.0 KB (~3,161 tok) | ~31,610 tok | ~79,025 tok | pending counted run |
| `/office-hours` | core | 1.2 KB (~320 tok) | 11.7 KB (~2,882 tok); +1.8 KB preamble | 129.0 KB (~33,692 tok); +11 sections | ~28,820 tok | ~72,050 tok | pending counted run |
| `/autoplan` | core | 1.6 KB (~401 tok) | 11.7 KB (~2,877 tok); +1.8 KB preamble | 120.2 KB (~31,372 tok); +10 sections, +1 ref | ~28,770 tok | ~71,925 tok | pending counted run ([gstack-evals#364](https://github.com/garrytan/gstack-evals/pull/364); [note 1](#measured-eval-notes)) |
| `/landing-report` | opt-in | 396 B (~99 tok) | 11.6 KB (~2,866 tok); +1.8 KB preamble | 11.6 KB (~2,866 tok) | ~28,660 tok | ~71,650 tok | pending counted run |
| `/plan-eng-review` | core | 494 B (~124 tok) | 11.6 KB (~2,861 tok); +1.8 KB preamble | 127.3 KB (~33,224 tok); +2 sections | ~28,610 tok | ~71,525 tok | pending counted run ([gstack-evals#364](https://github.com/garrytan/gstack-evals/pull/364); [note 2](#measured-eval-notes)) |
| `/qa` | core | 456 B (~114 tok) | 11.6 KB (~2,855 tok); +1.8 KB preamble | 90.5 KB (~23,431 tok); +9 sections, +4 refs | ~28,550 tok | ~71,375 tok | pending counted run |
| `/review` | core | 1.1 KB (~270 tok) | 11.6 KB (~2,854 tok); +1.8 KB preamble | 235.0 KB (~61,390 tok); +5 sections, +16 refs | ~28,540 tok | ~71,350 tok | +33.33pp [+16.67, +50.00] Recall@minP>=0.5 (33.33% [10/30] vs 0.00% [0/30] two-pass plain Opus none-2x, sign-flip p=0.00199, McNemar p=0.00195), F1 +31.33pp [+16.67, +46.89] (31.33% vs 0.00%, p=0.00097; $2.95 vs $1.17/PR metered API cost, $1.26/PR ledger-committed); vs intact #5002 (n=29): 34.48% vs 13.79% (+20.69pp [-3.45, +41.38], NI p=0.00236), F1 32.41% vs 13.79% (+18.62pp [-1.84, +38.62], NI p=0.00140), -19.5% API cost/PR ($2.92 vs $3.63, p=0.00178), -70.7% $/grader-matched blocker ($7.70 vs $26.30), -36.0% specialists (110 vs 172) ([gstack-evals#535 @ fe84a7ba84aa](https://github.com/garrytan/gstack-evals/blob/fe84a7ba84aa23536609fe30ac16c8a4c0ba2889/wiki/board/2026-12-05-review-5088-heldout-confirmation-results/README.md); [note 3](#measured-eval-notes)) |
| `/gstack-ship` (`ship`) | core | 457 B (~115 tok) | 11.6 KB (~2,850 tok); +1.8 KB preamble | 362.9 KB (~95,089 tok); +19 sections, +1 ref | ~28,500 tok | ~71,250 tok | pending counted run |
| `/plan-ceo-review` | core | 1.3 KB (~341 tok) | 11.4 KB (~2,814 tok); +1.8 KB preamble | 137.0 KB (~35,788 tok); +2 sections | ~28,140 tok | ~70,350 tok | +0.0pp [-7.3, +7.2] (34.3% vs 34.3%); GPT-6.1 Sol +0.0pp [-6.0, +6.0] ([gstack-evals#273](https://github.com/garrytan/gstack-evals/pull/273); [note 4](#measured-eval-notes)) |
| `/runaway-stopper` | opt-in | 423 B (~106 tok) | 11.4 KB (~2,780 tok) | 14.0 KB (~3,447 tok); +2 refs | ~27,800 tok | ~69,500 tok | pending counted run |
| `/diagram` | opt-in | 484 B (~121 tok) | 11.3 KB (~2,741 tok) | 11.3 KB (~2,741 tok) | ~27,410 tok | ~68,525 tok | pending counted run |
| `/benchmark-models` | opt-in | 427 B (~107 tok) | 11.1 KB (~2,689 tok) | 11.1 KB (~2,689 tok) | ~26,890 tok | ~67,225 tok | pending counted run |
| `/design-taste` | opt-in | 452 B (~113 tok) | 10.0 KB (~2,423 tok) | 10.0 KB (~2,423 tok) | ~24,230 tok | ~60,575 tok | pending counted run |
| `/port` | opt-in | 465 B (~117 tok) | 9.4 KB (~2,291 tok) | 17.5 KB (~4,281 tok); +1 ref | ~22,910 tok | ~57,275 tok | pending counted run |
| `/digital-twin` | opt-in | 522 B (~131 tok) | 9.3 KB (~2,272 tok) | 19.2 KB (~4,697 tok); +2 refs | ~22,720 tok | ~56,800 tok | pending counted run |
| `/setup-browser-cookies` | opt-in | 429 B (~108 tok) | 9.0 KB (~2,192 tok) | 9.0 KB (~2,192 tok) | ~21,920 tok | ~54,800 tok | pending counted run |
| `/ios-design-review` | opt-in | 425 B (~107 tok) | 8.2 KB (~2,040 tok); +1.8 KB preamble | 8.2 KB (~2,040 tok) | ~20,400 tok | ~51,000 tok | pending counted run |
| `/context-restore` | opt-in | 388 B (~97 tok) | 8.3 KB (~2,026 tok) | 15.0 KB (~3,766 tok); +1 section | ~20,260 tok | ~50,650 tok | pending counted run |
| `/ios-sync` | opt-in | 482 B (~121 tok) | 7.7 KB (~1,914 tok); +1.8 KB preamble | 7.7 KB (~1,914 tok) | ~19,140 tok | ~47,850 tok | pending counted run |
| `/ci-audit` | opt-in | 445 B (~112 tok) | 7.8 KB (~1,903 tok) | 7.8 KB (~1,903 tok) | ~19,030 tok | ~47,575 tok | pending counted run |
| `/ios-clean` | opt-in | 457 B (~115 tok) | 7.6 KB (~1,886 tok); +1.8 KB preamble | 7.6 KB (~1,886 tok) | ~18,860 tok | ~47,150 tok | pending counted run |
| `/learn` | opt-in | 393 B (~98 tok) | 7.4 KB (~1,840 tok); +1.8 KB preamble | 18.3 KB (~4,697 tok); +1 section | ~18,400 tok | ~46,000 tok | pending counted run |
| `/build-check` | opt-in | 472 B (~118 tok) | 7.6 KB (~1,838 tok) | 7.6 KB (~1,838 tok) | ~18,380 tok | ~45,950 tok | pending counted run |
| `/write-skill` | opt-in | 487 B (~122 tok) | 7.3 KB (~1,823 tok); +1.8 KB preamble | 10.6 KB (~2,618 tok); +1 ref | ~18,230 tok | ~45,575 tok | pending counted run |
| `/ios-fix` | opt-in | 384 B (~96 tok) | 7.1 KB (~1,759 tok); +1.8 KB preamble | 7.1 KB (~1,759 tok) | ~17,590 tok | ~43,975 tok | pending counted run |
| `/careful` | core | 781 B (~196 tok) | 5.3 KB (~1,282 tok) | 5.3 KB (~1,282 tok) | ~12,820 tok | ~32,050 tok | pending counted run |
| `/context-save` | opt-in | 327 B (~82 tok) | 4.9 KB (~1,196 tok) | 4.9 KB (~1,196 tok) | ~11,960 tok | ~29,900 tok | pending counted run |
| `/freeze` | core | 991 B (~248 tok) | 4.3 KB (~1,057 tok) | 4.3 KB (~1,057 tok) | ~10,570 tok | ~26,425 tok | pending counted run |
| `/guard` | opt-in | 1.4 KB (~361 tok) | 3.8 KB (~930 tok) | 3.8 KB (~930 tok) | ~9,300 tok | ~23,250 tok | pending counted run |
| `/unfreeze` | core | 312 B (~78 tok) | 1.6 KB (~384 tok) | 1.6 KB (~384 tok) | ~3,840 tok | ~9,600 tok | pending counted run |

## Measured eval notes

1. **`/autoplan`** ([gstack-evals#364](https://github.com/garrytan/gstack-evals/pull/364)): pending counted run — plain Opus hit 100% ceiling on gstack-evals#364 (FIX-METHOD).
2. **`/plan-eng-review`** ([gstack-evals#364](https://github.com/garrytan/gstack-evals/pull/364)): pending counted run — plain Opus hit 100% ceiling on gstack-evals#364 (FIX-METHOD).
3. **`/review`** ([gstack-evals#535 @ fe84a7ba84aa](https://github.com/garrytan/gstack-evals/blob/fe84a7ba84aa23536609fe30ac16c8a4c0ba2889/wiki/board/2026-12-05-review-5088-heldout-confirmation-results/README.md), baseline `claude-opus-5-5`, sealed held-out confirmation on 30 fresh garrytan/gstack PRs (review-units-r2-heldout, 30 blockers, 15 <=300L / 15 >300L, deterministic review-units-grader-v2 +/-25L; tested gstack@679b8829215f [#5069+#5088], preregistered verdict: Row 1 KEEP AND PUBLISH CONTEXT-BILL)): +33.33pp [+16.67, +50.00] Recall@minP>=0.5 (33.33% [10/30] vs 0.00% [0/30] two-pass plain Opus none-2x, sign-flip p=0.00199, McNemar p=0.00195), F1 +31.33pp [+16.67, +46.89] (31.33% vs 0.00%, p=0.00097; $2.95 vs $1.17/PR metered API cost, $1.26/PR ledger-committed); vs intact #5002 (n=29): 34.48% vs 13.79% (+20.69pp [-3.45, +41.38], NI p=0.00236), F1 32.41% vs 13.79% (+18.62pp [-1.84, +38.62], NI p=0.00140), -19.5% API cost/PR ($2.92 vs $3.63, p=0.00178), -70.7% $/grader-matched blocker ($7.70 vs $26.30), -36.0% specialists (110 vs 172). Caveats: (1) Automated false blockers/PR rose to 0.63/PR (19 unmatched of 30 emitted blockers; Kuhn micro precision 36.7%, FBR 63.3%) vs 0.20/PR (#5002, 6/10, 40.0% precision; 0.21/PR scored, paired n=29 +0.41/PR p=0.0467) and 0.03/PR (none-2x, 1 unmatched of 1 emitted, 0 true hits), with 30/30 (100.0%) pointing to real files/lines on disk (0 invalid-anchor speculative FPs; 3 duplicates within +/-25L of a matched blocker, 6 in the GT file outside +/-25L, 10 valid-anchor findings in other files; deterministic severity, file-path, and +/-25L grading rather than semantic human verification). (2) Structural self-host bundle overlap on garrytan/gstack PRs (24/30 touched paths, 19/30 blocker files, 11/30 zero blocker-file overlap, 1/19 differential post-fix only in candidate); 100% parent+subagent transcript audit across all 4,815 tool calls in all 120 counted sessions found 0 unauthorized reads and 0 repo instruction loads; candidate scored higher on the 11/30 zero-overlap subset (36.36% vs 31.58% ITT Recall@minP>=0.5), and excluding the 1/19 differential PR changes zero decision-table rows.
4. **`/plan-ceo-review`** ([gstack-evals#273](https://github.com/garrytan/gstack-evals/pull/273), baseline `claude-opus-5-5`, CEO plan review counted head-to-head): +0.0pp [-7.3, +7.2] (34.3% vs 34.3%). Secondary model arm: GPT-6.1 Sol +0.0pp [-6.0, +6.0]. Caveats: Checked against model labels only (not human labels).

### Pack-level and historical context (not attributed to individual active skills)

- **Skill-pack head-to-head (pack-level only)** ([gstack-evals#352](https://github.com/garrytan/gstack-evals/pull/352)): 58/100 vs 61/99 fixes, with 0/150 bug/security skill invocations — pack-level result only; not attributed to any individual active skill.
- **Removed /cso** ([gstack-evals#462](https://github.com/garrytan/gstack-evals/pull/462)): Claude Opus 5.5 -7.8pp [-19.6, +2.0] against a plain security audit prompt; skill removed in gstack#4833 (see [cut-skills.md](cut-skills.md)).
- **Removed test-first B2** ([gstack-evals#426](https://github.com/garrytan/gstack-evals/pull/426)): -1.5pp [-3.8, +0.9] pass-rate delta; removed in gstack#4707. Earlier retired/renamed names (/investigate removed; /verify renamed to /build-check) are excluded from the active-skill rows above.

## Methodology

- **Passive frontmatter:** exact UTF-8 byte length of each skill's YAML `--- ... ---` frontmatter block loaded into the host skill scanner at session start. Excludes each host's own per-skill XML/JSON wrapper, which varies by client.
- **Invoked body:** exact UTF-8 bytes of `SKILL.md` plus any forced `sections/preamble.md` (when `SKILL.md` invokes `gstack-skill-load preamble` or instructs reading `sections/preamble.md`) plus any eager `references/*.md` marked `for every invocation`. Measures the entry-file payload only; deferred workflow files appear in the `Full run` column.
- **Full run:** deterministic in-skill ceiling computed as `unique(SKILL.md ∪ forced_preamble ∪ eager_refs ∪ sections/**/*.md ∪ transitive_in_skill_refs)`. Starts from the entry payload, adds every remaining `sections/**/*.md` file inside the skill directory, and then transitively includes every other in-skill `.md` file whose skill-relative path appears outside fenced code blocks in any already-included file (such as `review/checklist.md`, `review/specialists/*.md`, `ship/DRIVER.md`, `qa/templates/*.md`, and `digital-twin/references/*.md`). Deduplicates by canonical real path so `sections/preamble.md` and eager references are never double-counted, and excludes `test/`/`tests/` fixture folders and root foreign-host files (`AGENTS.md`, etc.). Conditional branches may load a subset in a given session; cross-skill reads (for example `/gstack-ship` loading `review/checklist.md` and `review/specialists/*.md`, or `/autoplan` invoking phase skills) and the opt-in shared `references/preamble-full.md` stay under their owning skill or shared doc rather than double-counting across rows.
- **Token estimation & error band:** offline estimates divide exact bytes by calibrated per-content-class divisors (`frontmatter` /3.99, `skillmd` /4.21, `reference` /4.15, `artifact` /3.67, `legacy` /3.47, fallback /3.9; binary units `1 KB = 1,024 B`). Across the 219-file calibration corpus, offline estimates have 7.4% mean per-file error, <0.5% systematic bias, and up to ±40% worst-case single-file error (dense path/table files). Token sub-components sum before rounding, so displayed sub-columns may differ from their total by ±1 tok under offline estimates. Passing `--exact` replaces estimates with live Anthropic `count_tokens` counts and drops the `~` prefix.
- **Cumulative multi-turn re-read cost:** `10-turn re-read = invoked_tokens × 10` and `25-turn re-read = invoked_tokens × 25` (computed from each row's rounded entry-file invoked token count). Once a skill loads into conversation context, every later turn re-sends that entry body as cached input tokens until compaction or session end — so a ~15,000-token invoked skill becomes ~150,000 cached input tokens across 10 follow-up turns and ~375,000 across 25 turns. These projections cover the entry-file invoked body only, not full-conversation cost after workflow sections load; real session spend also includes any `sections/*.md` and `references/*.md` read during execution (conditional or required once a workflow begins) and varies with cache hit rates and compaction timing.
- **Pack classification:** reads `packs/skill-packs.json` when present; otherwise falls back to the Core-10 list (`/office-hours`, `/autoplan`, `/plan-ceo-review`, `/plan-eng-review`, `/review`, `/qa`, `/gstack-ship` (`ship`), `/careful`, `/freeze`, `/unfreeze`). All other shipped top-level skills are labeled `opt-in`. Directory symlink aliases pointing to another shipped skill are deduplicated to their canonical folder.
- **Measured delta vs plain Opus:** sourced exclusively from [docs/context-bill-measured.json](context-bill-measured.json), which records only counted public head-to-head runs against plain Claude Opus with public links and full suite caveats (exploratory quick-looks and uncounted runs are excluded). Every unmeasured active skill defaults to `pending counted run`. Safety guardrails (`/careful`, `/freeze`, `/unfreeze`, `/guard`) are kept as safety guards per [inventory.md](inventory.md) and have no counted head-to-head Opus delta.

### Regenerating and checking

```bash
bun --no-env-file --config=/dev/null bin/gstack-context-bill --markdown                     # print table to stdout
bun --no-env-file --config=/dev/null bin/gstack-context-bill --write docs/context-bill.md   # regenerate docs/context-bill.md
bun --no-env-file --config=/dev/null bin/gstack-context-bill --check docs/context-bill.md   # exit 1 if docs/context-bill.md drifted
bun --no-env-file --config=/dev/null bin/gstack-context-bill --exact --markdown             # opt-in live Anthropic count_tokens
```
