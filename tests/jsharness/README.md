# JS regression harness

A behaviour suite for the AMD modules behind the block's cards, `amd/src/filters.js`, `state.js` and
`filter_bar.js`, run in headless Chromium, plus a mutation mode that proves each check can fail.
It is development tooling only: `.gitattributes` keeps `tests/jsharness` out of the release zip, and
no CI step runs it.

## Why it exists

Moodle has no unit-test runner for AMD modules. Grunt lints `amd/src` and builds `amd/build`, PHPUnit
never executes JavaScript, and Behat drives a real site, where a web service answers when it answers.
Most of what `filters.js` gets wrong lives in the order things happen: a bucket switch failing while
a search is typed, a retry landing while a load of the replaced session is still on its way, a group
load ending before the bucket it overlapped. Behat cannot hold one response back while it releases
another, so it cannot reach those states, and the plugin keeps its Behat scenarios to thin smoke
tests anyway.

This harness can. Every web service call stays pending until the scenario settles it, in whatever
order the scenario chooses.

It covers what those modules decide: which requests are sent and in what order, which cards show, what
each filter bar is given and what each of its presses does. The bar itself is React, copied from the
family's kit (`js/esm/src/dimensionskit`): how it folds, its keyboard, its layers, the ranking of its
suggestions, its chips and the focus inside it are tested by the kit's own Jest suite, not here.

## How it works

- `harness.html` defines a small `define()` shim and loads the real modules, in dependency order, from
  `../../amd/src/`, or from the directory named by the `src` query parameter.
- `core/ajax` is replaced by promises the scenario resolves (`respond(i, dataset)`) or rejects
  (`fail(i)`); `call(i)` is the block's i-th request, with its `args`. `core/templates` renders a stub
  that carries the card name. `core_user/repository` records each preference in `__prefs`, and refuses
  them while `__prefsFail` is set.
- The kit is a stub too. `require()` answers the bundle's name with a `mount(element, callbacks)` that
  reads the JSON attribute `filter_bar.js` writes and draws every slot of the data as plain controls, all
  in the open: the scope, the star, the options of each tag group, the search field, the suggestions, the
  chips, "Clear all" and the count. It follows the contract of `js/esm/src/dimensionskit/types.ts` and
  `mount.tsx`; when that changes, change `stubMount()` with it. A scenario that sets `__kit.mode` before
  `mount()` holds the kit back (`'held'`, until `__kit.release()`) or makes it fail (`'broken'`).
- `scenarios.js` mounts a copy of the block shell per scenario and drives it through the DOM (clicks, the
  search input), then asserts on what the page shows: which cards are visible, the loading line, the
  empty-state line, the count of each bar, focus, which requests were sent. Its helpers at the top
  (`pill()`, `star()`, `count()`, `typeSearch()`...) are the only code that knows the stub bar's markup.
- `runner.py` opens the page in Chromium with `--dump-dom` under a virtual time budget, so the
  debounces and fallback timers the scenarios sleep through take no real time, and reads the
  verdict the page appends.
- `run.sh` starts `runner.py` in a pinned Chromium image with the repository mounted read-only and no
  network.

**It tests `amd/src`, not `amd/build`.** No `grunt` run is needed before the harness. The site serves
`amd/build`, though, so a change still needs `mdl grunt m502 blocks/dimensions` before a browser shows
it, and a green harness says nothing about a stale build.

## Running it

Docker is the only requirement; the image is pulled on the first run.

```sh
tests/jsharness/run.sh                                   # the suite, a few seconds
tests/jsharness/run.sh --mutants                         # the suite, then every mutant, a minute or two
tests/jsharness/run.sh --mutants --only retry-drops-focus attribution-back-in-the-docblock
tests/jsharness/run.sh --mutants --jobs 2                # fewer Chromium instances at once
```

The suite prints `suite: total=N failed=M` and one `FAIL` line per failed check, with the detail the
check recorded. With `--mutants` it prints one line per mutant and a summary:

| line | meaning |
|---|---|
| `KILLED` | a check of a family the mutant names failed, as it must |
| `SURVIVED` | no check failed: the fix the mutant undoes is not pinned, which is the finding |
| `WRONG FAMILY` | checks failed, but none of the families the mutant names |
| `NO VERDICT` | the page produced no verdict, for example because the mutant hung it |
| `NOT APPLIED` | the mutant's pattern did not match exactly once in today's `amd/src` |
| `BAD FAMILY` | the mutant names a family no check carries |

The script exits non-zero on a failed check, on a run with no verdict, and on any mutant line other
than `KILLED`. The suite must be green before the mutants run: a red suite would make every mutant
look caught.

`JSHARNESS_IMAGE` overrides the image in `run.sh`. To watch a run, serve the repository root
(`python3 -m http.server` from it) and open `/tests/jsharness/harness.html` in a browser; `runAll()`
in the console returns the verdict, and `?auto=1` runs it on load.

## Adding a check

1. Find the scenario function that already sets up the state you need, or write one and add it to
   `SCENARIOS` at the end of `scenarios.js`. Mount a block with `mount(options)`, answer its requests
   with `respond()` or `fail()` by index, and `await settle()` after each step.
2. Name each check `<family>: <what it pins>`. The family is a short behaviour name shared by the
   checks that pin one fix, such as `loading line` or `favourites disabled`.
3. Pin the state the check depends on with a `precondition` check, and add a `control` where the check
   asserts that something did not happen, so it cannot pass because nothing ran.

## Adding a mutant

Every fix the suite pins has at least one mutant in `mutants.py` that undoes it:

```python
mutant(
    'retry-drops-focus', 'filters.js', ['retry focus'],
    'The retry hides its own button with focus on it, which drops focus to the page.',
    lines(...old source lines...),
    lines(...the same lines with the fix undone...),
),
```

`old` is copied verbatim from `amd/src/<file>` and must occur there exactly once; add neighbouring
lines until it does. Run `run.sh --mutants --only <id>` and check the mutant is `KILLED` in the family
you meant, not merely by some other check. A mutant that survives means the check does not pin what
it claims: fix the check, not the mutant.

When `amd/src` changes, a `NOT APPLIED` line means the guarded code moved: port the pattern to the new
code, or drop the mutant when the guard itself is gone. A guard whose removal no scenario can observe
has no mutant; the docstring of `mutants.py` lists those, with the reason.
