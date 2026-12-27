"""Mutants of amd/src that the JS harness must catch.

Each mutant undoes one fix the suite pins. runner.py --mutants copies amd/src to a temporary
directory per mutant, replaces `old` with `new` in `file` and runs the suite over the copy. A mutant
passes only when at least one check of a family it names in `reddens` fails; a mutant the suite
survives is the finding. `old` must occur exactly once in the file as it is today, so a mutant
whose code has changed fails loudly instead of testing nothing: port it to the new code, or drop it
when the code it guarded is gone.

Four guards have no mutant, because removing them changes nothing the page shows:

- The render token check at the start of rerender()'s final pass. A render overtaken by a later one
  would finish with the same shared state the later render finishes with, and one overtaken by a
  retry meets the datasetReady guards of the new session.
- The datasetReady guard of canClaimNoResult(). updateEmptyState() returns before it asks for the
  block's line, and before the first dataset no section holds a card.
- The datasetReady guard of drawBars(). The state of a new session holds nothing to filter, so
  without the guard the bars are hidden, which they are already.
- The favouritesEnabled condition of showBucketCards(). The kept list it would filter holds
  favourites alone, no star is drawn to read, and the response that brings the other plans drops
  the filter.

Development tooling only: excluded from the release zip through .gitattributes.
"""


def lines(*text):
    """Join source lines, each ending in a newline."""
    return ''.join(line + '\n' for line in text)


def mutant(id, file, reddens, why, old, new):
    """One text substitution in amd/src/<file>, and the check families it must redden."""
    return {'id': id, 'file': file, 'reddens': reddens, 'why': why, 'old': old, 'new': new}


MUTANTS = [
    # The status filter.
    mutant(
        'active-pill-needs-a-count', 'filters.js', ['active pill'],
        'The Active pill disappears once the grid leaves it while its count is 0.',
        lines(
            "            || key === state.planStatus",
            "            || (key === 'active' && state.rawDataset.hasactiveplans);",
        ),
        lines(
            "            || key === state.planStatus;",
        ),
    ),
    mutant(
        'active-pill-shows-zero', 'filters.js', ['active pill'],
        'A bucket pill with no plan card reads "Active 0".',
        lines(
            "            return count > 0 ? Object.assign({count: count}, cell) : cell;",
        ),
        lines(
            "            return Object.assign({count: count}, cell);",
        ),
    ),
    mutant(
        'competency-load-asks-the-bucket-on-screen', 'filters.js', ['competency load bucket'],
        'A group load asks for the bucket on screen, and the server builds competency cards for Active only.',
        lines(
            "            planstatus: 'active'",
            "        })",
            "            .then((dataset) => {",
        ),
        lines(
            "            planstatus: state.planStatus",
            "        })",
            "            .then((dataset) => {",
        ),
    ),
    mutant(
        'kept-active-list-under-show-all', 'filters.js', ['kept active list'],
        'The kept favourites-only Active list comes back under "Show all", with no way to load the rest.',
        lines(
            "        state.favouriteFilterActive.plan = bucket === 'active'",
            "            && state.favouritesEnabled",
            "            && !state.normalizedSearch.plan",
            "            && state.favouriteCountPlan > 0",
            "            && !state.fullDatasetLoaded.plan",
            "            && state.hasnonfavouriteplans;",
        ),
        lines(
            "        state.favouriteFilterActive.plan = false;",
        ),
    ),
    mutant(
        'failed-switch-stays-on-the-failed-bucket', 'filters.js', ['bucket loading'],
        'A failed bucket switch leaves the grid on the bucket that failed, so it cannot be picked again.',
        lines(
            "            state.planStatus = previous;",
            "            showBucketCards(state, previous);",
        ),
        '',
    ),
    mutant(
        'no-result-reads-as-no-cards', 'filters.js', ['no-result wording', 'section result'],
        'A section whose search hides every card says nothing.',
        lines(
            "                line.style.display = none ? '' : 'none';",
        ),
        lines(
            "                line.style.display = 'none';",
        ),
    ),

    # Retry, and what may happen while a bucket is on its way.
    mutant(
        'retry-keeps-the-old-session', 'filters.js', ['retry'],
        'A retry keeps the state of the session it replaces, and applies its responses.',
        lines(
            "        resetSession(state);",
            "        resetView(container, state, options.labels);",
        ),
        lines(
            "        resetView(container, state, options.labels);",
        ),
    ),
    mutant(
        'first-response-keeps-what-a-render-drew', 'filters.js', ['retry'],
        'The first response does not rebuild the lists a render drew while it was on its way.',
        lines(
            "                // its way: a search typed meanwhile renders them empty and marks them done.",
            "                resetRenderedState(container, state);",
        ),
        lines(
            "                // its way: a search typed meanwhile renders them empty and marks them done.",
        ),
    ),
    mutant(
        'plan-list-renders-while-a-bucket-loads', 'filters.js', ['bucket loading'],
        'A render while a bucket loads draws plan cards over its skeleton.',
        lines(
            "        if (type === 'plan' && state.statusLoading) {",
            "            return Promise.resolve();",
            "        }",
        ),
        '',
    ),
    mutant(
        'bucket-left-stays-in-the-dataset', 'filters.js', ['bucket loading'],
        'The cards of the bucket left stay in the dataset while the new one loads.',
        lines(
            "        state.statusLoading = bucket;",
            "        state.rawDataset.plancards = [];",
        ),
        lines(
            "        state.statusLoading = bucket;",
        ),
    ),
    mutant(
        'skeleton-hidden-by-a-render', 'filters.js', ['bucket loading'],
        'A render while a bucket loads hides its skeleton cards.',
        lines(
            "        list.querySelectorAll('.dims-card-item:not(.dims-ghost-card):not(.dims-skeleton-card)')"
            ".forEach((item) => {",
        ),
        lines(
            "        list.querySelectorAll('.dims-card-item:not(.dims-ghost-card)').forEach((item) => {",
        ),
    ),
    mutant(
        'empty-line-while-a-bucket-loads', 'filters.js', ['bucket loading'],
        'A bucket still loading is spoken for as if it had arrived.',
        lines(
            "        if (!state.datasetReady || (type === 'plan' && state.statusLoading)) {",
        ),
        lines(
            "        if (!state.datasetReady) {",
        ),
    ),
    mutant(
        'stale-bucket-response-applied', 'filters.js', ['retry'],
        'A bucket response of the session a retry replaced is applied.',
        lines(
            "            if (session !== state.session) {",
            "                return null;",
            "            }",
            "            state.statusLoading = null;",
        ),
        lines(
            "            state.statusLoading = null;",
        ),
    ),
    mutant(
        'stale-group-response-applied', 'filters.js', ['retry'],
        'A group response of the session a retry replaced is applied.',
        lines(
            "                if (session !== state.session) {",
            "                    return null;",
            "                }",
            "                forgetGroupRequest(state, loadPlans, loadCompetencies);",
        ),
        lines(
            "                forgetGroupRequest(state, loadPlans, loadCompetencies);",
        ),
    ),

    # The loading line.
    mutant(
        'group-load-end-hides-the-line', 'filters.js', ['loading line'],
        'A group load ending hides the loading line while a bucket is still on its way.',
        lines(
            "        state.groupLoads--;",
            "        syncLoadingLine(container, state, labels);",
        ),
        lines(
            "        state.groupLoads--;",
            "        container.querySelector('.dims-loading-state').style.display = 'none';",
        ),
    ),
    mutant(
        'bucket-text-over-a-group-load', 'filters.js', ['loading line'],
        'A bucket loading beside a group load names the bucket, as if it were all that is pending.',
        lines(
            "        if (state.groupLoads > 0) {",
            "            message = loading.dataset.defaultText;",
            "        } else if (state.statusLoading) {",
            "            message = labels[BUCKET_LOADING_LABELS[state.statusLoading]] || loading.dataset.defaultText;",
            "        }",
        ),
        lines(
            "        if (state.statusLoading) {",
            "            message = labels[BUCKET_LOADING_LABELS[state.statusLoading]] || loading.dataset.defaultText;",
            "        } else if (state.groupLoads > 0) {",
            "            message = loading.dataset.defaultText;",
            "        }",
        ),
    ),
    mutant(
        'skeleton-leaves-the-line-alone', 'filters.js', ['loading line'],
        'Drawing the bucket skeleton does not bring the loading line up.',
        lines(
            "            list.setAttribute('aria-busy', 'true');",
            "        }",
            "",
            "        syncLoadingLine(container, state, labels);",
        ),
        lines(
            "            list.setAttribute('aria-busy', 'true');",
            "        }",
        ),
    ),
    mutant(
        'active-loading-reads-the-review-text', 'filters.js', ['loading line'],
        'The Active bucket loading reads the In review text.',
        lines(
            "            message = labels[BUCKET_LOADING_LABELS[state.statusLoading]] || loading.dataset.defaultText;",
        ),
        lines(
            "            message = (state.statusLoading === 'complete' ? labels.statusloadingcomplete : "
            "labels.statusloadingreview)",
            "                || loading.dataset.defaultText;",
        ),
    ),

    # A search the first load finds.
    mutant(
        'search-at-load-keeps-favourites-first', 'filters.js', ['search at load'],
        'A first load under a search stays favourites-only, so the search misses the other cards.',
        lines(
            "                if (useFavouritesFirst && hasAnyNonFavourites && (planSearch || competencySearch)) {",
        ),
        lines(
            "                if (useFavouritesFirst && hasAnyNonFavourites && (planSearch || competencySearch) && false) {",
        ),
    ),
    mutant(
        'load-ignores-the-input-value', 'filters.js', ['search at load'],
        'A load does not read the text the bars still hold.',
        lines(
            "        readSearch(state);",
            "",
            "        // Phase 1: if favourites are enabled, load only favourites first.",
        ),
        lines(
            "        // Phase 1: if favourites are enabled, load only favourites first.",
        ),
    ),
    mutant(
        'empty-line-before-the-first-dataset', 'filters.js', ['before the first dataset'],
        'A search typed before the first dataset shows the empty-state line.',
        lines(
            "        // Nothing is known before the session's first dataset arrives: the loading line stands in until then.",
            "        if (!state.datasetReady) {",
            "            return;",
            "        }",
        ),
        lines(
            "        // Nothing is known before the session's first dataset arrives: the loading line stands in until then.",
        ),
    ),

    # Focus on retry.
    mutant(
        'retry-drops-focus', 'filters.js', ['retry focus'],
        'The retry hides its own button with focus on it, which drops focus to the page.',
        lines(
            "                if (document.activeElement === retryButton) {",
            "                    focusBlock(container);",
            "                }",
        ),
        lines(
            "                if (document.activeElement === retryButton) {",
            "                }",
        ),
    ),
    mutant(
        'retry-always-takes-focus', 'filters.js', ['retry focus'],
        'A retry started while focus is elsewhere moves focus anyway.',
        lines(
            "                if (document.activeElement === retryButton) {",
            "                    focusBlock(container);",
            "                }",
        ),
        lines(
            "                focusBlock(container);",
        ),
    ),
    mutant(
        'block-keeps-its-tabindex', 'filters.js', ['retry focus'],
        'The block stays a tab stop after focus leaves it.',
        lines(
            "            container.addEventListener('blur', () => container.removeAttribute('tabindex'), {once: true});",
        ),
        '',
    ),

    # A failed bucket switch.
    mutant(
        'failed-switch-drops-the-filters', 'filters.js', ['failed switch keeps filters'],
        'A failed switch returns to the bucket left without the filters it had.',
        lines(
            "            state.favouriteFilterActive.plan = filters.favourite && state.favouritesEnabled && state.favouriteCountPlan > 0;",
            "            /* eslint-disable camelcase */",
            "            state.activeFilters.plan_tag1 = filters.tag1;",
            "            state.activeFilters.plan_tag2 = filters.tag2;",
            "            /* eslint-enable camelcase */",
        ),
        '',
    ),
    mutant(
        'failed-switch-drops-the-favourites-filter', 'filters.js', ['failed switch keeps filters'],
        'A failed switch restores the tag filters of the bucket left but not its favourites filter.',
        lines(
            "            state.favouriteFilterActive.plan = filters.favourite && state.favouritesEnabled && state.favouriteCountPlan > 0;",
        ),
        '',
    ),
    mutant(
        'any-search-lifts-the-filters', 'filters.js', ['failed switch under a search'],
        'A search set before the switch lifts the filters the learner picked over it.',
        lines(
            "            const searched = state.normalizedSearch.plan !== '' && state.normalizedSearch.plan !== previousSearch;",
        ),
        lines(
            "            const searched = state.normalizedSearch.plan !== '';",
        ),
    ),
    mutant(
        'failed-switch-keeps-filters-under-a-search', 'filters.js', ['failed switch under a search'],
        'A search typed while the bucket loaded does not lift the filters of the bucket gone back to.',
        lines(
            "            const filters = searched ? {favourite: false, tag1: '', tag2: ''} : previousFilters;",
        ),
        lines(
            "            const filters = previousFilters;",
        ),
    ),
    mutant(
        'failed-switch-fetches-nothing-under-a-search', 'filters.js', ['failed switch under a search'],
        'A failed switch leaves the Active list at its favourites, so a search typed meanwhile misses plans.',
        lines(
            "               ghost card to reach the rest. */",
            "            loadWhatFavouritesLeftOut(container, state, options);",
        ),
        lines(
            "               ghost card to reach the rest. */",
        ),
    ),

    # Every response goes through applySharedMetadata().
    mutant(
        'bucket-response-skips-shared-metadata', 'filters.js', ['shared metadata'],
        'A bucket response leaves hasactiveplans, the counts and the filter settings stale.',
        lines(
            "            clearStatusSkeleton(container, state, options.labels);",
            "            applySharedMetadata(state, dataset);",
        ),
        lines(
            "            clearStatusSkeleton(container, state, options.labels);",
        ),
    ),
    mutant(
        'group-response-skips-shared-metadata', 'filters.js', ['shared metadata'],
        'A group response leaves hasactiveplans, the counts and the filter settings stale.',
        lines(
            "                forgetGroupRequest(state, loadPlans, loadCompetencies);",
            "                applySharedMetadata(state, dataset);",
        ),
        lines(
            "                forgetGroupRequest(state, loadPlans, loadCompetencies);",
        ),
    ),
    mutant(
        'first-response-skips-shared-metadata', 'filters.js', ['shared metadata'],
        'The first response leaves hasactiveplans, the counts and the filter settings stale.',
        lines(
            "                applySharedMetadata(state, dataset);",
            "                state.datasetReady = true;",
        ),
        lines(
            "                state.datasetReady = true;",
        ),
    ),
    mutant(
        'shared-metadata-skips-hasactiveplans', 'state.js', ['shared metadata'],
        'applySharedMetadata() stores everything but hasactiveplans.',
        lines(
            "        state.rawDataset.hasactiveplans = !!dataset.hasactiveplans;",
        ),
        '',
    ),

    # Back on Active under a search.
    mutant(
        'search-keeps-the-favourites-filter-on-active', 'filters.js', ['back on active under a search'],
        'The kept favourites-only Active list comes back under its filter although a search is set.',
        lines(
            "            && state.favouritesEnabled",
            "            && !state.normalizedSearch.plan",
        ),
        lines(
            "            && state.favouritesEnabled",
        ),
    ),
    mutant(
        'back-on-active-fetches-nothing-under-a-search', 'filters.js', ['back on active under a search'],
        'Back on the kept Active list under a search, the plans it is missing are not fetched.',
        lines(
            "               loadGroupDataset(). */",
            "            loadWhatFavouritesLeftOut(container, state, options);",
        ),
        lines(
            "               loadGroupDataset(). */",
        ),
    ),
    mutant(
        'any-search-fetches-the-active-plans', 'filters.js', ['back on active under a search'],
        'Back on Active under a search, the plans are fetched even when the list is already whole.',
        lines(
            "            plans: unoffered('plan') && state.hasnonfavouriteplans",
        ),
        lines(
            "            plans: unoffered('plan')",
        ),
    ),

    # Favourites disabled by a response in the middle of a session.
    mutant(
        'disabled-favourites-keep-their-filters', 'state.js', ['favourites disabled'],
        'A response disabling favourites leaves the favourites filters on, with no star to undo them.',
        lines(
            "        if (!state.favouritesEnabled) {",
            "            state.favouriteFilterActive.plan = false;",
            "            state.favouriteFilterActive.competency = false;",
            "        }",
        ),
        '',
    ),
    mutant(
        'bucket-response-leaves-the-rest-unfetched', 'filters.js', ['favourites disabled'],
        'A bucket response disabling favourites does not fetch what they left out.',
        lines(
            "            rerender(container, state, options);",
            "            loadWhatFavouritesLeftOut(container, state, options);",
            "            return null;",
        ),
        lines(
            "            rerender(container, state, options);",
            "            return null;",
        ),
    ),
    mutant(
        'group-response-leaves-the-rest-unfetched', 'filters.js', ['favourites disabled'],
        'A group response disabling favourites does not fetch what they left out.',
        lines(
            "                const next = loadWhatFavouritesLeftOut(container, state, options);",
        ),
        lines(
            "                const next = null;",
        ),
    ),
    mutant(
        'failed-switch-restores-a-disabled-favourites-filter', 'filters.js', ['favourites disabled'],
        'A failed switch restores the favourites filter a response disabled during it.',
        lines(
            "            state.favouriteFilterActive.plan = filters.favourite && state.favouritesEnabled && state.favouriteCountPlan > 0;",
        ),
        lines(
            "            state.favouriteFilterActive.plan = filters.favourite && state.favouriteCountPlan > 0;",
        ),
    ),
    mutant(
        'back-on-active-leaves-the-rest-unfetched', 'filters.js', ['favourites disabled'],
        'With favourites disabled, the plans they left out are not fetched while another bucket is on screen.',
        lines(
            "                && (state.planStatus === 'active' || !state.favouritesEnabled),",
        ),
        lines(
            "                && state.planStatus === 'active',",
        ),
    ),
    mutant(
        'rest-fetched-only-with-favourites-disabled', 'filters.js',
        ['failed switch under a search', 'back on active under a search', 'rest nobody offers'],
        'What is missing is fetched only once favourites are disabled.',
        lines(
            "        if (!missing.plans && !missing.competencies) {",
        ),
        lines(
            "        if (state.favouritesEnabled || (!missing.plans && !missing.competencies)) {",
        ),
    ),
    mutant(
        'rest-fetched-under-a-star', 'filters.js', ['favourites disabled'],
        'What the favourites-only request left out is fetched even under a star, whose ghost card offers it.',
        lines(
            "        const unoffered = (type) => !state.fullDatasetLoaded[type] && !state.favouriteFilterActive[type];",
        ),
        lines(
            "        const unoffered = (type) => !state.fullDatasetLoaded[type];",
        ),
    ),

    # No "no result" while a pending load can still add cards.
    mutant(
        'empty-line-ignores-pending-loads', 'filters.js', ['pending load holds no-result'],
        'A section says no result while a load on its way can still add its cards.',
        lines(
            "                    && canClaimNoResult(container, state, type);",
            "                line.style.display = none ? '' : 'none';",
        ),
        lines(
            "                    && (canClaimNoResult(container, state, type) || groupLoadCanAddCards(state, type));",
            "                line.style.display = none ? '' : 'none';",
        ),
    ),
    mutant(
        'pending-plans-hold-every-bucket', 'filters.js', ['pending load holds no-result'],
        'Active plans on their way hold the no-result line of a bucket they cannot reach.',
        lines(
            "        return !!state.groupRequests[type] && (type !== 'plan' || state.planStatus === 'active');",
        ),
        lines(
            "        return !!state.groupRequests[type];",
        ),
    ),
    mutant(
        'pending-competencies-hold-nothing', 'filters.js', ['pending load holds no-result'],
        'Competency cards on their way do not hold the no-result line.',
        lines(
            "        return !!state.groupRequests[type] && (type !== 'plan' || state.planStatus === 'active');",
        ),
        lines(
            "        return !!state.groupRequests[type] && type === 'plan' && state.planStatus === 'active';",
        ),
    ),
    mutant(
        'failed-load-leaves-the-empty-line-unsettled', 'filters.js', ['pending load holds no-result'],
        'A group load failing leaves the empty-state line it held unsettled, since no render follows.',
        lines(
            "                // No render follows a failure: the empty-state line held for this load is settled here.",
            "                updateEmptyState(container, state, options.labels);",
        ),
        '',
    ),

    # One load per card type.
    mutant(
        'card-type-on-its-way-asked-again', 'filters.js', ['one load per card type'],
        'A card type already on its way is requested again.',
        lines(
            "        const loadPlans = wantPlans && !state.groupRequests.plan;",
            "        const loadCompetencies = wantCompetencies && !state.groupRequests.competency;",
        ),
        lines(
            "        const loadPlans = wantPlans;",
            "        const loadCompetencies = wantCompetencies;",
        ),
    ),
    mutant(
        'any-pending-load-holds-both-types', 'filters.js', ['one load per card type'],
        'Plans on their way hold back a load of the competency cards, and the other way round.',
        lines(
            "        const loadPlans = wantPlans && !state.groupRequests.plan;",
            "        const loadCompetencies = wantCompetencies && !state.groupRequests.competency;",
        ),
        lines(
            "        const busy = !!state.groupRequests.plan || !!state.groupRequests.competency;",
            "        const loadPlans = wantPlans && !busy;",
            "        const loadCompetencies = wantCompetencies && !busy;",
        ),
    ),
    mutant(
        'reused-load-not-waited-for', 'filters.js', ['one load per card type'],
        'A caller reusing a load on its way does not wait for it, so it renders before the cards land.',
        lines(
            "            return Promise.all(pending);",
        ),
        lines(
            "            return Promise.resolve();",
        ),
    ),
    mutant(
        'landed-load-stays-recorded', 'filters.js', ['pending load holds no-result'],
        'A group load that landed stays recorded as on its way, so no result can ever be claimed.',
        lines(
            "                forgetGroupRequest(state, loadPlans, loadCompetencies);",
            "                applySharedMetadata(state, dataset);",
        ),
        lines(
            "                applySharedMetadata(state, dataset);",
        ),
    ),
    mutant(
        'failed-load-stays-recorded', 'filters.js', ['favourites disabled', 'pending load holds no-result'],
        'A group load that failed stays recorded as on its way, so it is never asked for again.',
        lines(
            "                forgetGroupRequest(state, loadPlans, loadCompetencies);",
            "                endGroupLoad(container, state, options.labels);",
        ),
        lines(
            "                endGroupLoad(container, state, options.labels);",
        ),
    ),
    mutant(
        'new-session-keeps-old-loads', 'state.js', ['one load per card type'],
        'A retry keeps the loads of the replaced session recorded, and waits for responses it drops.',
        lines(
            "        fresh.session = state.session + 1;",
        ),
        lines(
            "        fresh.session = state.session + 1;",
            "        fresh.groupRequests = state.groupRequests;",
        ),
    ),

    # No "no result" while a ghost card offers more.
    mutant(
        'no-result-claimed-under-a-ghost-card', 'filters.js', ['ghost card holds no-result'],
        'canClaimNoResult() ignores a ghost card offering more items.',
        lines(
            "        if (container.querySelector('.dims-ghost-card[data-ghost-type=\"' + type + '\"]')) {",
            "            return false;",
            "        }",
        ),
        '',
    ),
    mutant(
        'empty-line-ignores-the-ghost-card', 'filters.js', ['ghost card holds no-result'],
        'A section says no result while its ghost card offers more items.',
        lines(
            "                    && canClaimNoResult(container, state, type);",
        ),
        lines(
            "                    && !groupLoadCanAddCards(state, type);",
        ),
    ),


    # Two blocks on one page.
    mutant(
        'one-debounce-for-every-block', 'filters.js', ['two blocks'],
        'Two blocks on one page share one debounce, and a search in one cancels the other\'s.',
        lines(
            "                    clearTimeout(searchTimers.get(container));",
            "                    searchTimers.set(container, setTimeout(() => runSearch(container, state, options), 120));",
        ),
        lines(
            "                    clearTimeout(searchTimers.get(searchTimers));",
            "                    searchTimers.set(searchTimers, setTimeout(() => runSearch(container, state, options), 120));",
        ),
    ),

    # The bar of each section.
    mutant(
        'one-search-for-both-sections', 'state.js', ['section line'],
        'Every card is searched with the plans\' text, so a plan search empties the competencies.',
        lines(
            "        const term = state.normalizedSearch[type];",
        ),
        lines(
            "        const term = state.normalizedSearch.plan || state.normalizedSearch.competency;",
        ),
    ),
    mutant(
        'a-search-releases-every-star', 'filters.js', ['section line'],
        'A text typed in one section releases the other section\'s star too.',
        lines(
            "            if (state.normalizedSearch[type] && state.normalizedSearch[type] !== before[type]) {",
            "                state.favouriteFilterActive[type] = false;",
        ),
        lines(
            "            if (state.normalizedSearch[type] && state.normalizedSearch[type] !== before[type]) {",
            "                state.favouriteFilterActive.plan = false;",
            "                state.favouriteFilterActive.competency = false;",
        ),
    ),

    mutant(
        'tag-group-loses-its-name', 'filters.js', ['section line'],
        'A tag group ignores the name the site gave its field.',
        lines(
            "        return settings[tag + 'label'] || (type === 'plan' ? labels.filterbyplan : labels.filterbycompetency);",
        ),
        lines(
            "        return type === 'plan' ? labels.filterbyplan : labels.filterbycompetency;",
        ),
    ),
    mutant(
        'one-bucket-as-a-choice', 'filters.js', ['bars and the error'],
        'A scope of one bucket is drawn.',
        lines(
            "            scope: cells.length < 2 ? null : {label: labels.statusfilter, value: state.planStatus, cells: cells},",
        ),
        lines(
            "            scope: cells.length < 1 ? null : {label: labels.statusfilter, value: state.planStatus, cells: cells},",
        ),
    ),
    mutant(
        'search-drawn-where-it-is-off', 'filters.js', ['bars and the error'],
        'The bars have a search on a site that turned it off.',
        lines("            search: !options.searchenabled ? null : {"),
        lines("            search: {"),
    ),
    mutant(
        'bar-of-a-section-without-cards', 'filters.js', ['bars and the error'],
        'A section with nothing to filter keeps its place on the page.',
        lines(
            "            } else {",
            "                bars[type].hide();",
            "            }",
        ),
        lines(
            "            }",
        ),
    ),
    mutant(
        'bucket-on-its-way-counted', 'filters.js', ['bucket loading'],
        'The plans\' bar counts zero while its bucket is on its way.',
        lines(
            "        const unsettled = (type === 'plan' && !!state.statusLoading) || (shown === 0 && groupLoadCanAddCards(state, type))",
        ),
        lines(
            "        const unsettled = (shown === 0 && groupLoadCanAddCards(state, type))",
        ),
    ),
    mutant(
        'zero-counted-while-cards-are-on-their-way', 'filters.js', ['pending load holds no-result'],
        'A bar counts zero while a load on its way can still add cards.',
        lines(
            "        const unsettled = (type === 'plan' && !!state.statusLoading) || (shown === 0 && groupLoadCanAddCards(state, type))",
        ),
        lines(
            "        const unsettled = (type === 'plan' && !!state.statusLoading)",
        ),
    ),
    mutant(
        'facet-count-without-the-text', 'filters.js', ['counts and the text'],
        'A tag option counts cards the search hides.',
        lines(
            "                    count: countWith(state, type, {[group.field]: value}, true)",
        ),
        lines(
            "                    count: countWith(state, type, {[group.field]: value}, false)",
        ),
    ),
    mutant(
        'suggestion-count-with-the-text', 'filters.js', ['counts and the text'],
        'A suggested filter counts with the text it is about to drop.',
        lines(
            "                    count: countWith(state, type, {[group.field]: value}, false)",
        ),
        lines(
            "                    count: countWith(state, type, {[group.field]: value}, true)",
        ),
    ),
    mutant(
        'facets-release-the-other-section', 'filters.js', ['bars share nothing'],
        'A tag chosen in one bar releases the tags of the other.',
        lines(
            "                    ['tag1', 'tag2'].map((tag) => type + '_' + tag).forEach((field) => {",
        ),
        lines(
            "                    ['plan_tag1', 'plan_tag2', 'competency_tag1', 'competency_tag2'].forEach((field) => {",
        ),
    ),
    mutant(
        'groups-of-the-other-section', 'filters.js', ['bars share nothing', 'section line'],
        'The competencies\' bar takes its groups from the plan cards.',
        lines(
            "        const groups = tagGroups(state, type, cardsOf(state.rawDataset, type));",
        ),
        lines(
            "        const groups = tagGroups(state, 'plan', cardsOf(state.rawDataset, 'plan'));",
        ),
    ),

    # The bucket the reader chose last.
    mutant(
        'remembered-bucket-not-opened', 'filters.js', ['remembered bucket'],
        'The block opens on Active whatever the reader chose last.',
        lines(
            "                if (state.planCounts[options.openstatus] > 0) {",
            "                    pickStatus(container, state, options, options.openstatus);",
            "                }",
        ),
        '',
    ),
    mutant(
        'remembered-bucket-opened-late', 'filters.js', ['remembered bucket'],
        'The active cards are drawn before the remembered bucket takes over.',
        lines(
            "                    pickStatus(container, state, options, options.openstatus);",
        ),
        lines(
            "                    setTimeout(() => pickStatus(container, state, options, options.openstatus), 10);",
        ),
    ),
    mutant(
        'remembered-bucket-opened-empty', 'filters.js', ['remembered bucket'],
        'The block opens on a remembered bucket that holds no plan.',
        lines(
            "                if (state.planCounts[options.openstatus] > 0) {",
        ),
        lines(
            "                if (options.openstatus) {",
        ),
    ),
    mutant(
        'remembered-bucket-saved-again', 'filters.js', ['remembered bucket'],
        'Opening on the remembered bucket saves it as if it had been pressed.',
        lines(
            "                    pickStatus(container, state, options, options.openstatus);",
        ),
        lines(
            "                    chooseStatus(container, state, options, options.openstatus);",
        ),
    ),
    mutant(
        'retry-forgets-the-bucket-pressed', 'filters.js', ['remembered bucket'],
        'A retry opens on the bucket the page was served with, not on the one pressed since.',
        lines("        options.openstatus = bucket;"),
        '',
    ),
    mutant(
        'bucket-pressed-not-saved', 'filters.js', ['status preference'],
        'The bucket chosen is not remembered.',
        lines("        setUserPreference('block_dimensions_planstatus', bucket).catch(() => null);"),
        '',
    ),
    mutant(
        'refused-preference-unhandled', 'filters.js', ['status preference'],
        'A preference that cannot be kept raises an unhandled rejection.',
        lines("        setUserPreference('block_dimensions_planstatus', bucket).catch(() => null);"),
        lines("        setUserPreference('block_dimensions_planstatus', bucket);"),
    ),
    mutant(
        'ignored-press-saved', 'filters.js', ['status preference'],
        'A bucket pressed while another loads is saved although it is never opened.',
        lines("        if (bucket === state.planStatus || state.statusLoading) {"),
        lines("        if (bucket === state.planStatus) {"),
    ),
    mutant(
        'bucket-on-screen-saved', 'filters.js', ['status preference'],
        'A press on the bucket on screen saves it again.',
        lines("        if (bucket === state.planStatus || state.statusLoading) {"),
        lines("        if (state.statusLoading) {"),
    ),

    # "Clear all" and the suggestions.
    mutant(
        'clear-all-keeps-the-text', 'filters.js', ['clear all', 'section result'],
        '"Clear all" leaves the text in force.',
        lines(
            "        state.searchTerm[type] = '';",
        ),
        '',
    ),
    mutant(
        'clear-all-keeps-the-tags', 'filters.js', ['clear all'],
        '"Clear all" leaves the tags in force.',
        lines(
            "        state.activeFilters[type + '_tag1'] = '';",
        ),
        '',
    ),
    mutant(
        'clear-all-keeps-the-star', 'filters.js', ['clear all'],
        '"Clear all" leaves the star pressed, and what it left out unfetched.',
        lines(
            "            showAllItems(container, state, options, type);",
        ),
        lines(
            "            rerender(container, state, options);",
        ),
    ),
    mutant(
        'suggested-filter-under-the-text', 'filters.js', ['suggested filter'],
        'A suggested filter applies with the text still in force.',
        lines(
            "        clearTimeout(searchTimers.get(container));",
            "        runSearch(container, state, options);",
        ),
        lines(
            "        clearTimeout(searchTimers.get(container));",
        ),
    ),
    mutant(
        'suggested-value-cut-at-its-colon', 'filters.js', ['suggested filter'],
        'A tag value holding a colon is cut there.',
        lines("        const at = key.indexOf(':');"),
        lines("        const at = key.lastIndexOf(':');"),
    ),
    mutant(
        'suggested-bucket-not-saved', 'filters.js', ['suggested filter'],
        'A bucket chosen among the suggestions is not remembered.',
        lines("            chooseStatus(container, state, options, value);"),
        lines("            pickStatus(container, state, options, value);"),
    ),
    mutant(
        'buckets-suggested-while-one-loads', 'filters.js', ['suggested filter'],
        'The suggestions offer a bucket that a press would ignore.',
        lines("        const cells = type === 'plan' && !state.statusLoading ? statusCells(state, labels) : [];"),
        lines("        const cells = type === 'plan' ? statusCells(state, labels) : [];"),
    ),
    mutant(
        'filter-in-force-suggested', 'filters.js', ['suggested filter'],
        'The suggestions offer a tag already in force.',
        lines("            group.values.filter((value) => state.activeFilters[group.field] !== value).forEach((value) => {"),
        lines("            group.values.forEach((value) => {"),
    ),
    mutant(
        'suggested-item-keeps-the-focus', 'filters.js', ['suggested item'],
        'An item chosen among the suggestions scrolls to its card without focusing it.',
        lines("                        link.focus();"),
        '',
    ),
    mutant(
        'suggested-items-under-the-text', 'filters.js', ['suggested item'],
        'The items offered are cut by the text of the last search, not the one being typed.',
        lines("        const items = cardsWith(state, type, {}, false).filter((card) => drawn.has(String(card.id)))"),
        lines("        const items = cardsWith(state, type, {}, true).filter((card) => drawn.has(String(card.id)))"),
    ),

    # The bars, an error and the kit.
    mutant(
        'failed-first-load-leaves-the-skeletons', 'filters.js', ['bars and the error'],
        'A failed first load leaves the skeletons of the bars on screen.',
        lines(
            "                hideBars(container);",
            "                showError(container, options.labels.loaderror);",
        ),
        lines(
            "                showError(container, options.labels.loaderror);",
        ),
    ),
    mutant(
        'retry-leaves-the-bars', 'filters.js', ['bars and the error'],
        'The bars of the session a retry replaces stay on screen while it loads.',
        lines(
            "                hideBars(container);",
            "                loadData(container, state, options);",
        ),
        lines(
            "                loadData(container, state, options);",
        ),
    ),
    mutant(
        'hidden-bar-stays-mounted', 'filter_bar.js', ['bars and the error'],
        'A bar taken off the page keeps its content.',
        lines(
            "                handle.unmount();",
        ),
        '',
    ),
    mutant(
        'bar-stays-hidden', 'filter_bar.js', ['bars and the error'],
        'A bar hidden once is never shown again.',
        lines("            element.hidden = false;"),
        '',
    ),
    mutant(
        'late-kit-draws-nothing', 'filter_bar.js', ['kit late'],
        'The data given before the kit arrived is never drawn.',
        lines(
            "            kit = module;",
            "            paint();",
        ),
        lines(
            "            kit = module;",
        ),
    ),
    mutant(
        'late-kit-draws-the-first-data', 'filter_bar.js', ['kit late'],
        'A late kit draws the first data it was given, not what is on screen.',
        lines("                data = fresh;"),
        lines("                data = data || fresh;"),
    ),
    mutant(
        'late-kit-after-a-failed-load', 'filter_bar.js', ['kit late'],
        'A bar taken off the page before the kit arrived is drawn by it.',
        lines("            if (!kit || !data) {"),
        lines(
            "            data = data || {id: '', label: '', count: {total: null}, facets: [], values: {}};",
            "            if (!kit) {",
        ),
    ),
    mutant(
        'bar-mounted-at-each-drawing', 'filter_bar.js', ['kit late'],
        'Every drawing mounts the bar anew, and the reader loses their place in it.',
        lines(
            "            if (handle) {",
            "                handle.update(data);",
        ),
        lines(
            "            if (false) {",
            "                handle.update(data);",
        ),
    ),
    mutant(
        'missing-kit-leaves-the-skeletons', 'filter_bar.js', ['kit missing'],
        'A kit that cannot be fetched leaves the skeletons on screen.',
        lines("        }).catch(() => hide()).then(() => pending.resolve()).catch(() => null);"),
        lines("        }).catch(() => null).then(() => pending.resolve()).catch(() => null);"),
    ),

    # The line of a section with no result, and its way out.
    mutant(
        'section-line-answers-for-the-block', 'filters.js', ['section result'],
        'A section says nothing while the other one still shows cards.',
        lines(
            "                const none = cardsOf(state.rawDataset, type).length > 0",
            "                    && cardsOf(state.filteredDataset, type).length === 0",
        ),
        lines(
            "                const none = cardsOf(state.rawDataset, type).length > 0",
            "                    && TYPES.every((other) => cardsOf(state.filteredDataset, other).length === 0)",
        ),
    ),
    mutant(
        'section-line-without-cards', 'filters.js', ['no-result wording'],
        'A dataset with no card at all reads as a search that matched nothing.',
        lines(
            "                const none = cardsOf(state.rawDataset, type).length > 0",
            "                    && cardsOf(state.filteredDataset, type).length === 0",
        ),
        lines(
            "                const none = cardsOf(state.filteredDataset, type).length === 0",
        ),
    ),
    mutant(
        'section-clear-does-nothing', 'filters.js', ['section result'],
        '"Clear filters" under a section with no result clears nothing.',
        lines(
            "                clearSection(container, state, options, sectionClear.dataset.emptyClear);",
        ),
        '',
    ),
    mutant(
        'section-line-outlives-a-retry', 'filters.js', ['section result'],
        'A retry leaves the line of the session it replaces on screen.',
        lines(
            "        container.querySelectorAll('.dims-section-header, .dims-section-empty, .dims-empty-state').forEach((element) => {",
        ),
        lines(
            "        container.querySelectorAll('.dims-section-header, .dims-empty-state').forEach((element) => {",
        ),
    ),

    # Where the focus goes when its control leaves.
    mutant(
        'star-of-a-card-that-left', 'filters.js', ['favourite focus'],
        'Removing a favourite under the favourites star drops the focus with the card.',
        lines(
            "                    focusNeighbourStar(container, shown, itemtype);",
        ),
        lines(
            "                    // Nowhere.",
        ),
    ),
    mutant(
        'star-focus-without-the-focus', 'filters.js', ['favourite focus'],
        'A press that did not hold the focus moves it.',
        lines(
            "                const focused = document.activeElement === shown;",
        ),
        lines(
            "                const focused = true;",
        ),
    ),
    mutant(
        'released-star-drawn-pressed', 'filters.js', ['bar follows the state'],
        'A press that starts a fetch shows on the bar only once the cards land.',
        lines(
            "        // The press shows at once; the cards follow with the response.",
            "        drawBars(container, state, options);",
        ),
        lines(
            "        // The press shows at once; the cards follow with the response.",
        ),
    ),
    mutant(
        'failed-load-leaves-no-count', 'filters.js', ['pending load holds no-result'],
        'After a failed group load the bar never says how many cards it shows.',
        lines(
            "                settleFocusRequest(container, state);",
            "                drawBars(container, state, options);",
        ),
        lines(
            "                settleFocusRequest(container, state);",
        ),
    ),
    mutant(
        'clear-all-swallows-the-other-text', 'filters.js', ['pending text of the other section'],
        'Clear all with the star on drops the text waiting in the other section.',
        lines(
            "        runSearch(container, state, options);",
            "        if (starred) {",
        ),
        lines(
            "        readSearch(state);",
            "        if (starred) {",
        ),
    ),
    mutant(
        'star-focus-forgets-the-one-before', 'filters.js', ['favourite focus'],
        'From the last card, the focus does not go to the one before.',
        lines(
            "        const item = next || items[items.length - 1];",
        ),
        lines(
            "        const item = next;",
        ),
    ),
    mutant(
        'last-favourite-drops-the-focus', 'filters.js', ['favourite focus'],
        'Removing the last favourite redraws the list and drops the focus.',
        lines(
            "                        state.focusRequest = {type: itemtype, star: String(itemid)};",
        ),
        lines(
            "                        state.focusRequest = null;",
        ),
    ),
    mutant(
        'ghost-count-from-the-loaded-plans', 'filters.js', ['ghost count'],
        'The plan ghost card counts the plans not loaded, so a released star is left out.',
        lines("                ? state.totalplans - state.favouriteCountPlan"),
        lines("                ? state.totalplans - state.rawDataset.plancards.length"),
    ),
    mutant(
        'ghost-count-from-the-loaded-competencies', 'filters.js', ['ghost count'],
        'The competency ghost card counts the cards not loaded, so a released star is left out.',
        lines("                : state.totalcompetencies - state.favouriteCountCompetency;"),
        lines("                : state.totalcompetencies - state.rawDataset.competencycards.length;"),
    ),
    mutant(
        'ghost-card-redrawn-drops-the-focus', 'filters.js', ['ghost count'],
        'A ghost card drawn again loses the focus it had.',
        lines("                if (heldType === type) {"),
        lines("                if (heldType === null) {"),
    ),
    mutant(
        'ghost-card-drops-the-focus', 'filters.js', ['ghost focus'],
        'The ghost card goes and takes the focus with it.',
        lines(
            "            drawBars(container, state, options);",
            "            settleFocusRequest(container, state);",
        ),
        lines(
            "            drawBars(container, state, options);",
        ),
    ),
    mutant(
        'ghost-focus-on-a-known-card', 'filters.js', ['ghost focus'],
        'The focus goes to a card that was already on screen, not to the first one brought.',
        lines(
            "                        known: visibleItems(container, ghostType).map((item) => item.dataset.cardId)",
        ),
        lines(
            "                        known: []",
        ),
    ),
    mutant(
        'ghost-focus-taken-from-the-reader', 'filters.js', ['ghost focus'],
        'A reader who moved on while the cards loaded has the focus taken away.',
        lines(
            "        if (document.activeElement && document.activeElement !== document.body) {",
            "            return;",
            "        }",
        ),
        '',
    ),
    mutant(
        'failed-load-keeps-the-focus-request', 'filters.js', ['ghost focus'],
        'After a failed load, a later render moves a focus nobody asked for.',
        lines(
            "                updateEmptyState(container, state, options.labels);",
            "                settleFocusRequest(container, state);",
        ),
        lines(
            "                updateEmptyState(container, state, options.labels);",
        ),
    ),

    # The star's name, and a trail link pressed with a key.
    mutant(
        'star-name-follows-the-state', 'filters.js', ['favourite name'],
        'The star is renamed with its state, losing the name of its card.',
        lines(
            "            shown.setAttribute('title', title);",
        ),
        lines(
            "            shown.setAttribute('title', title);",
            "            shown.setAttribute('aria-label', title);",
        ),
    ),
    mutant(
        'star-title-lost-on-a-redraw', 'filters.js', ['favourite name'],
        'A card drawn again says what a press did before, not what it does now.',
        lines(
            "                card.favouritetitle = title;",
        ),
        lines(
            "                card.favouritetitle = '';",
        ),
    ),
    mutant(
        'trail-link-key-taken-over', 'filters.js', ['trail link'],
        'A trail link pressed with a key navigates this page instead of a new tab.',
        lines(
            "                    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {",
        ),
        lines(
            "                    if (e.ctrlKey && e.metaKey && e.shiftKey && e.altKey) {",
        ),
    ),

    # A load of the rest that failed.
    mutant(
        'plans-fetched-under-another-bucket', 'filters.js', ['rest nobody offers'],
        'The active plans are fetched while another bucket is on screen, where they are not missed.',
        lines(
            "                && (state.planStatus === 'active' || !state.favouritesEnabled),",
        ),
        lines(
            "                && true,",
        ),
    ),
    mutant(
        'failed-first-rest-draws-nothing', 'filters.js', ['failed rest'],
        'The cards of the first dataset are never drawn when the load of the rest fails.',
        lines(
            "                if (!TYPES.some((type) => state.cardsRendered[type])) {",
        ),
        lines(
            "                if (false) {",
        ),
    ),
    mutant(
        'failed-rest-claims-emptiness', 'filters.js', ['failed rest'],
        'A block known to miss every card says there is none after their load failed.',
        lines(
            "        return !groupLoadCanAddCards(state, type) && !missesEveryCard(state, type);",
        ),
        lines(
            "        return !groupLoadCanAddCards(state, type);",
        ),
    ),
    mutant(
        'failed-rest-counted-as-zero', 'filters.js', ['failed rest'],
        'The bar counts zero in a section known to miss every card.',
        lines(
            "            || missesEveryCard(state, type);",
        ),
        lines(
            "            || false;",
        ),
    ),
    mutant(
        'missing-plans-hold-every-bucket', 'filters.js', ['failed rest'],
        'Active plans known to be missing hold the count of a bucket that is whole and empty.',
        lines(
            "            ? state.hasnonfavouriteplans && state.planStatus === 'active' : state.hasnonfavouritecompetencies;",
        ),
        lines(
            "            ? state.hasnonfavouriteplans : state.hasnonfavouritecompetencies;",
        ),
    ),
    mutant(
        'answered-error-stays', 'filters.js', ['rest nobody offers'],
        'The error of a failed load stays over the cards a later one brought.',
        lines(
            "                if (state.restFailed && !leftOut(state).plans && !leftOut(state).competencies) {",
        ),
        lines(
            "                if (false) {",
        ),
    ),
    mutant(
        'half-answered-error-goes', 'filters.js', ['rest nobody offers'],
        'The error of a failed load goes while a list is still missing its cards.',
        lines(
            "                if (state.restFailed && !leftOut(state).plans && !leftOut(state).competencies) {",
        ),
        lines(
            "                if (state.restFailed) {",
        ),
    ),
    mutant(
        'bucket-error-taken-away', 'filters.js', ['kept star'],
        'The error of a failed bucket goes when the load of the rest lands.',
        lines(
            "                if (state.restFailed && !leftOut(state).plans && !leftOut(state).competencies) {",
        ),
        lines(
            "                if (!leftOut(state).plans && !leftOut(state).competencies) {",
        ),
    ),
    mutant(
        'answered-error-takes-the-focus', 'filters.js', ['rest nobody offers'],
        'The error goes by itself and takes the focus of a reader on Retry with it.',
        lines(
            "                        // The reader was on Retry, which goes with the error (WCAG 2.4.3).",
            "                        focusBlock(container);",
        ),
        '',
    ),
    mutant(
        'answered-error-moves-every-reader', 'filters.js', ['rest nobody offers'],
        'The error going by itself takes a reader who was elsewhere to the block.',
        lines(
            "                    if (document.activeElement && document.activeElement.closest('.dims-error-message')",
        ),
        lines(
            "                    if (document.activeElement",
        ),
    ),

    # A star answered after a bucket switch.
    mutant(
        'kept-plan-star-stale', 'filters.js', ['kept star'],
        'A plan starred just before a bucket switch comes back with the star it had.',
        lines(
            "            const kept = itemtype === 'plan' ? state.statusCards.active : state.rawDataset.competencycards;",
        ),
        lines(
            "            const kept = itemtype === 'plan' ? state.rawDataset.plancards : state.rawDataset.competencycards;",
        ),
    ),
    mutant(
        'star-drawn-again-stale', 'filters.js', ['kept star'],
        'A star answered after its card was drawn again changes the one that left the page.',
        lines(
            "            const shown = container.querySelector('.dims-fav-btn[data-fav-type=\"' + itemtype + '\"][data-fav-id=\"' + itemid + '\"]')",
            "                || btn;",
        ),
        lines(
            "            const shown = btn;",
        ),
    ),
    mutant(
        'failed-switch-back-under-no-star', 'filters.js', ['kept star'],
        'Active comes back under a favourites filter with no star to leave it by.',
        lines(
            "            state.favouriteFilterActive.plan = filters.favourite && state.favouritesEnabled && state.favouriteCountPlan > 0;",
        ),
        lines(
            "            state.favouriteFilterActive.plan = filters.favourite && state.favouritesEnabled;",
        ),
    ),
]
