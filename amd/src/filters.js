// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Client-side state-driven rendering for block_dimensions.
 *
 * Supports two-phase loading: with favourites enabled, only favourite cards are
 * loaded first for a fast initial render, and the rest of a card type is fetched
 * on demand (for example by a search, the favourites star released or the ghost card).
 * Plan cards are also scoped to a status bucket; see pickStatus().
 *
 * Each section, plans and competencies, has a filter bar of its own (block_dimensions/filter_bar, over
 * the family's kit): the plan status (plans only), its own search, its own favourites star and a Filters
 * panel holding its tag filters. This module gives each bar its data and filters the cards.
 *
 * @module     block_dimensions/filters
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/* eslint-disable jsdoc/require-jsdoc, jsdoc/require-param, jsdoc/check-param-names, max-len */

define(['core/ajax', 'core/templates', 'core_user/repository', 'block_dimensions/state', 'block_dimensions/filter_bar'],
    function(Ajax, Templates, UserRepository, State, FilterBar) {
    const BATCH_SIZE = 24;

    const normalizeText = State.normalizeText;
    const createState = State.createState;
    const resetSession = State.resetSession;
    const applySharedMetadata = State.applySharedMetadata;
    const applyFilters = State.applyFilters;
    const cardsWith = State.cardsWith;
    const countWith = State.countWith;
    const updateFavouriteCounts = State.updateFavouriteCounts;
    const setUserPreference = UserRepository.setUserPreference;

    /** The card types, which are also the block's two sections, in the order they are drawn. */
    const TYPES = ['plan', 'competency'];

    /**
     * Each block's two filter bars (block_dimensions/filter_bar), keyed by its container. Kept outside the
     * state, which a retry rebuilds; the bars are the page's and outlive a session.
     */
    const BARS = new WeakMap();

    const escapeHtml = (value) => String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    function fetchDataset(methodname, args) {
        return Ajax.call([{methodname: methodname, args: args || {}}])[0];
    }

    function getUniqueTagValues(cards, tag) {
        const values = {};
        cards.forEach((card) => {
            if (card[tag]) {
                values[card[tag]] = true;
            }
        });
        return Object.keys(values).sort((a, b) => a.localeCompare(b));
    }

    /**
     * Append a count to a label, e.g. "Show all" + 15 → "Show all (15)".
     */
    function labelWithCount(label, count) {
        return label + ' (' + count + ')';
    }

    /**
     * Whether a status bucket is a choice the scope offers.
     *
     * A bucket with no plans is not drawn unless it is the one on screen: an empty "In review"
     * would read as "you have none", while on most sites it means "you cannot see them" - the
     * review statuses are core's draft statuses and need moodle/competency:planviewowndraft, which
     * no archetype holds. An active plan whose template shows competency cards adds no plan card,
     * so Active is drawn whenever the learner has an active plan (hasactiveplans).
     *
     * @param {Object} state Application state.
     * @param {string} key 'active', 'review' or 'complete'.
     * @return {boolean}
     */
    function bucketOffered(state, key) {
        return (state.planCounts[key] || 0) > 0
            || key === state.planStatus
            || (key === 'active' && state.rawDataset.hasactiveplans);
    }

    /**
     * The scope of the plans' bar: the status buckets that are a choice, Active, In review and Completed.
     *
     * The count is the number of plan cards the bucket shows. An active plan whose template shows
     * competency cards adds none, so Active goes without a number when its count is 0: "Active 0"
     * above a list of competency cards would be wrong, and the bar leaves out a cell that counts zero.
     *
     * @param {Object} state Application state.
     * @param {Object} labels Localized labels.
     * @return {Array} The cells: value, label and, over zero, count.
     */
    function statusCells(state, labels) {
        return [
            {value: 'active', label: labels.statusactive},
            {value: 'review', label: labels.statusreview},
            {value: 'complete', label: labels.statuscomplete}
        ].filter((cell) => bucketOffered(state, cell.value)).map((cell) => {
            const count = state.planCounts[cell.value] || 0;
            return count > 0 ? Object.assign({count: count}, cell) : cell;
        });
    }

    /**
     * The name of one tag group of a section: in the Filters panel and on its chips.
     *
     * The admin-configured custom-field name ("Year") when there is one, so each group has a unique,
     * meaningful name (WCAG 2.4.6, 4.1.2); the section's own filter label otherwise.
     *
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     * @param {string} tag 'tag1' or 'tag2'.
     * @param {Object} labels Localized labels.
     * @return {string}
     */
    function tagLabel(state, type, tag, labels) {
        const settings = state.filterSettings[type] || {};
        return settings[tag + 'label'] || (type === 'plan' ? labels.filterbyplan : labels.filterbycompetency);
    }

    /**
     * The tag groups a section offers: each enabled tag with at least one value among its cards.
     *
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     * @param {Array} cards The section's cards.
     * @return {Array} Entries of {tag, field, values}.
     */
    function tagGroups(state, type, cards) {
        const settings = state.filterSettings[type] || {};
        return ['tag1', 'tag2'].filter((tag) => settings[tag + 'enabled']).map((tag) => ({
            tag: tag,
            field: type + '_' + tag,
            values: getUniqueTagValues(cards, tag)
        })).filter((group) => group.values.length > 0);
    }

    /**
     * Whether a section's star is drawn: while favourites are on and the section holds one, and for the
     * plans only in the active bucket, whose cards alone carry a star.
     *
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     * @return {boolean}
     */
    function starOffered(state, type) {
        const count = type === 'plan' ? state.favouriteCountPlan : state.favouriteCountCompetency;
        return state.favouritesEnabled && count > 0 && (type !== 'plan' || state.planStatus === 'active');
    }

    /**
     * What a section's open search may offer: the filters not in force, then the cards on screen.
     *
     * Every count is taken without the section's typed text, since choosing a filter empties the field
     * first; a bucket has the server's count of its plan cards. The cards leave the text out too: the bar
     * matches them as it is typed. A card not drawn yet is not offered, for it could not take the focus.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     * @param {Array} groups The section's tag groups.
     * @param {Object} options Init options.
     * @return {Object} filters and items, each a list of {key, label}, a filter with its group and count.
     */
    function suggestions(container, state, type, groups, options) {
        const labels = options.labels;
        const filters = [];
        const cells = type === 'plan' && !state.statusLoading ? statusCells(state, labels) : [];
        cells.filter((cell) => cell.value !== state.planStatus).forEach((cell) => {
            filters.push({key: 'status:' + cell.value, label: cell.label, group: labels.statusfilter, count: cell.count});
        });
        if (starOffered(state, type) && !state.favouriteFilterActive[type]) {
            filters.push({key: 'star:', label: options.assets.strings.favourites, count: countWith(state, type, {favourite: true}, false)});
        }
        groups.forEach((group) => {
            group.values.filter((value) => state.activeFilters[group.field] !== value).forEach((value) => {
                filters.push({
                    key: group.field + ':' + value,
                    label: value,
                    group: tagLabel(state, type, group.tag, labels),
                    count: countWith(state, type, {[group.field]: value}, false)
                });
            });
        });
        const drawn = new Set(Array.from(container.querySelectorAll('[data-cards-type="' + type + '"] > li[data-card-id]'),
            (item) => item.dataset.cardId));
        const items = cardsWith(state, type, {}, false).filter((card) => drawn.has(String(card.id)))
            .map((card) => ({key: String(card.id), label: card.name || ''}));
        return {filters: filters, items: items};
    }

    /**
     * Everything one section's bar draws, from the state as it is now.
     *
     * The count is what the grid shows; it is left out while a load on its way may still turn a zero into
     * something else, and while every card of the section is known to be missing. Each tag option counts the cards it would show, the section's search applied.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     * @param {Object} options Init options.
     * @return {Object} The data of the kit's bar.
     */
    function barData(container, state, type, options) {
        const labels = options.labels;
        const words = options.bars[type];
        const groups = tagGroups(state, type, cardsOf(state.rawDataset, type));
        const cells = type === 'plan' ? statusCells(state, labels) : [];
        const shown = cardsOf(state.filteredDataset, type).length;
        const unsettled = (type === 'plan' && !!state.statusLoading) || (shown === 0 && groupLoadCanAddCards(state, type))
            || missesEveryCard(state, type);
        const values = {};
        groups.filter((group) => state.activeFilters[group.field]).forEach((group) => {
            values[group.field] = [state.activeFilters[group.field]];
        });
        const offered = suggestions(container, state, type, groups, options);
        return {
            id: words.id,
            label: words.label,
            assets: options.assets,
            words: {things: words.things, thingsOne: words.thingsone},
            count: {total: unsettled ? null : shown},
            // One bucket is not a choice.
            scope: cells.length < 2 ? null : {label: labels.statusfilter, value: state.planStatus, cells: cells},
            favourites: !starOffered(state, type) ? null : {
                pressed: state.favouriteFilterActive[type],
                count: type === 'plan' ? state.favouriteCountPlan : state.favouriteCountCompetency
            },
            facets: groups.map((group) => ({
                key: group.field,
                label: tagLabel(state, type, group.tag, labels),
                kind: 'single',
                options: group.values.map((value) => ({
                    value: value,
                    label: value,
                    count: countWith(state, type, {[group.field]: value}, true)
                }))
            })),
            values: values,
            search: !options.searchenabled ? null : {
                value: state.searchTerm[type],
                min: 1,
                placeholder: words.search,
                'short': words.searchshort,
                suggestions: {filters: offered.filters, items: offered.items, itemsLabel: words.items}
            }
        };
    }

    /**
     * Draw each section's bar while it has something to filter, and take it off the page when it has not.
     *
     * The plans' bar shows while its scope is a choice, a bucket is loading or the bucket on screen holds
     * plan cards; the competencies' bar while there are competency cards. Before the session's first
     * dataset nothing is known, and each place keeps what the page or the last session left in it.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     */
    function drawBars(container, state, options) {
        if (!state.datasetReady) {
            return;
        }
        const bars = BARS.get(container);
        TYPES.forEach((type) => {
            const has = cardsOf(state.rawDataset, type).length > 0
                || (type === 'plan' && (!!state.statusLoading || statusCells(state, options.labels).length > 1));
            if (has) {
                bars[type].draw(barData(container, state, type, options));
            } else {
                bars[type].hide();
            }
        });
    }

    /**
     * Take both bars off the page.
     *
     * @param {HTMLElement} container Block container.
     */
    function hideBars(container) {
        TYPES.forEach((type) => BARS.get(container)[type].hide());
    }

    function renderCardItem(type, card) {
        const templatename = type === 'plan' ? 'block_dimensions/plan_card' : 'block_dimensions/competency_card';

        return Templates.render(templatename, card).then((html, js) => {
            const li = document.createElement('li');
            li.dataset.cardId = String(card.id);

            if (type === 'plan') {
                li.className = 'dims-plan-item mb-3 dims-card-item ' +
                    (card.ishorizontal ? 'dims-plan-item-horizontal col-12 col-lg-6 col-xl-4' : 'dims-plan-item-vertical col-12 col-sm-6 col-lg-4');
                li.dataset.planTag1 = card.tag1 || '';
                li.dataset.planTag2 = card.tag2 || '';
            } else {
                li.className = 'mb-3 dims-card-item dims-competency-item';
                li.dataset.competencyTag1 = card.tag1 || '';
                li.dataset.competencyTag2 = card.tag2 || '';
            }

            li.innerHTML = html;
            if (js && typeof Templates.runTemplateJS === 'function') {
                Templates.runTemplateJS(js);
            }
            return li;
        });
    }

    function renderCardListIncremental(container, type, cards, token) {
        const list = container.querySelector('[data-cards-type="' + type + '"]');
        if (!list) {
            return Promise.resolve();
        }

        list.innerHTML = '';
        if (!cards.length) {
            return Promise.resolve();
        }

        return new Promise((resolve, reject) => {
            const renderBatch = (start) => {
                if (token !== container.dataset.renderToken) {
                    resolve();
                    return;
                }

                const batch = cards.slice(start, start + BATCH_SIZE);
                if (!batch.length) {
                    resolve();
                    return;
                }

                Promise.all(batch.map((card) => renderCardItem(type, card)))
                    .then((nodes) => {
                        if (token !== container.dataset.renderToken) {
                            resolve();
                            return null;
                        }

                        const fragment = document.createDocumentFragment();
                        nodes.forEach((node) => fragment.appendChild(node));
                        list.appendChild(fragment);

                        globalThis.requestAnimationFrame(() => renderBatch(start + BATCH_SIZE));
                        return null;
                    })
                    .catch(reject);
            };

            renderBatch(0);
        });
    }

    function ensureCardsRendered(container, state, type, token) {
        if (state.cardsRendered[type]) {
            return Promise.resolve();
        }
        // While a status bucket is on its way the plan list holds its skeleton; see pickStatus().
        if (type === 'plan' && state.statusLoading) {
            return Promise.resolve();
        }

        const cards = type === 'plan' ? state.rawDataset.plancards : state.rawDataset.competencycards;
        return renderCardListIncremental(container, type, cards, token).then(() => {
            if (token === container.dataset.renderToken) {
                state.cardsRendered[type] = true;
            }
            return null;
        });
    }

    /**
     * Render or remove ghost cards that invite the user to load all items.
     * One ghost card per card type (plan/competency), each with its own count.
     */
    function renderGhostCards(container, state, labels) {
        // A ghost card drawn again keeps the focus it had.
        const held = document.activeElement && document.activeElement.closest('.dims-ghost-card');
        const heldType = held && container.contains(held) ? held.dataset.ghostType : null;
        container.querySelectorAll('.dims-ghost-card').forEach(el => el.remove());

        if (!state.favouritesEnabled) {
            return;
        }

        TYPES.forEach((type) => {
            const list = container.querySelector('[data-cards-type="' + type + '"]');
            if (!list || !state.favouriteFilterActive[type]) {
                return;
            }
            // Counted from the favourites, never from the cards loaded: a card whose star was released is
            // still loaded, and the ghost card brings it back too.
            const remaining = type === 'plan'
                ? state.totalplans - state.favouriteCountPlan
                : state.totalcompetencies - state.favouriteCountCompetency;
            if (remaining > 0) {
                appendGhostCardTo(list, remaining, labels, type);
                if (heldType === type) {
                    list.querySelector('.dims-ghost-card button').focus({preventScroll: true});
                }
            }
        });
    }

    function appendGhostCardTo(list, remainingCount, labels, type) {
        const ghostLabel = labelWithCount(labels.ghostcardtitle, remainingCount);
        const li = document.createElement('li');
        li.className = 'col-12 col-sm-6 col-lg-4 mb-3 dims-card-item dims-ghost-card';
        li.dataset.ghostType = type;
        li.innerHTML = '<button type="button" class="dims-ghost-card-inner" aria-label="'
            + escapeHtml(ghostLabel) + '">'
            + '<span class="dims-ghost-icon-circle" aria-hidden="true">'
            + '<i class="fa fa-plus"></i>'
            + '</span>'
            + '<span class="dims-ghost-card-title">'
            + escapeHtml(ghostLabel)
            + '</span>'
            + '<span class="dims-ghost-card-subtitle">'
            + escapeHtml(labels.ghostcardsubtitle || '')
            + '</span>'
            + '</button>';
        list.appendChild(li);
    }

    function applyVisibility(container, type, filteredCards) {
        const list = container.querySelector('[data-cards-type="' + type + '"]');
        if (!list) {
            return;
        }

        const visibleIds = {};
        filteredCards.forEach((card) => {
            visibleIds[String(card.id)] = true;
        });

        list.querySelectorAll('.dims-card-item:not(.dims-ghost-card):not(.dims-skeleton-card)').forEach((item) => {
            const visible = !!visibleIds[item.dataset.cardId || ''];
            item.classList.toggle('dims-card-hidden', !visible);
            item.style.display = visible ? '' : 'none';
        });
    }

    /**
     * Whether a group load on its way can still add cards to a section's grid.
     *
     * Competency cards are shown whichever bucket is on screen. The plan cards a group load fetches
     * are the active bucket's (see loadGroupDataset()), so they reach the grid only while it shows
     * that bucket. Until such a load lands, an empty grid is not a result: the loading line is up,
     * and the render that follows the response says what was found.
     *
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     * @return {boolean}
     */
    function groupLoadCanAddCards(state, type) {
        return !!state.groupRequests[type] && (type !== 'plan' || state.planStatus === 'active');
    }

    /**
     * Whether a section holds no card while some are known to be missing, which is where a load of the
     * rest that failed leaves it.
     *
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     * @return {boolean}
     */
    function missesEveryCard(state, type) {
        const missing = type === 'plan'
            ? state.hasnonfavouriteplans && state.planStatus === 'active' : state.hasnonfavouritecompetencies;
        return missing && cardsOf(state.rawDataset, type).length === 0;
    }

    /**
     * Whether a section may say that no card matched.
     *
     * Not before the session's first dataset, nor while its status bucket is loading, a ghost card
     * offers more of its items, a load on its way can still add cards (see groupLoadCanAddCards()) or
     * every card of it is known to be missing (see missesEveryCard()).
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     * @return {boolean}
     */
    function canClaimNoResult(container, state, type) {
        if (!state.datasetReady || (type === 'plan' && state.statusLoading)) {
            return false;
        }
        if (container.querySelector('.dims-ghost-card[data-ghost-type="' + type + '"]')) {
            return false;
        }
        return !groupLoadCanAddCards(state, type) && !missesEveryCard(state, type);
    }

    /**
     * The cards of one section in a dataset.
     *
     * @param {Object} dataset state.rawDataset or state.filteredDataset.
     * @param {string} type 'plan' or 'competency'.
     * @return {Array}
     */
    function cardsOf(dataset, type) {
        return type === 'plan' ? dataset.plancards : dataset.competencycards;
    }

    /**
     * Say why there is nothing to see: a section whose search or tags hide every card says so under
     * its own heading, with the way out; a block with no card at all says so once.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} labels Localized labels.
     */
    function updateEmptyState(container, state, labels) {
        TYPES.forEach((type) => {
            const line = container.querySelector('[data-section-empty="' + type + '"]');
            if (line) {
                const none = cardsOf(state.rawDataset, type).length > 0
                    && cardsOf(state.filteredDataset, type).length === 0
                    && canClaimNoResult(container, state, type);
                line.style.display = none ? '' : 'none';
            }
        });

        const empty = container.querySelector('.dims-empty-state');
        if (!empty) {
            return;
        }

        empty.style.display = 'none';

        // Nothing is known before the session's first dataset arrives: the loading line stands in until then.
        if (!state.datasetReady) {
            return;
        }

        if (state.planStatus === 'active' && !state.rawDataset.hasactiveplans) {
            empty.textContent = labels.noactiveplans;
            empty.style.display = '';
            return;
        }

        if (TYPES.every((type) => !cardsOf(state.rawDataset, type).length && canClaimNoResult(container, state, type))) {
            empty.textContent = labels.nocompetencies;
            empty.style.display = '';
        }
    }

    /**
     * The label key that words the loading line while each status bucket is fetched alone.
     *
     * A label missing from the payload leaves the line with the page's own loading text.
     */
    const BUCKET_LOADING_LABELS = {
        active: 'statusloadingactive',
        review: 'statusloadingreview',
        complete: 'statusloadingcomplete'
    };

    /**
     * Show, word or hide the loading line from what is still on its way.
     *
     * Two kinds of load share the line: group loads, counted in state.groupLoads, and the status
     * bucket being fetched, state.statusLoading. Either can end while the other is pending, so the
     * line is derived from both whenever either changes, never switched off by the one that ended.
     * A group load in flight shows the page's own text, which is true of everything pending; a
     * bucket loading alone names the plans it is loading.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} labels Localized labels.
     */
    function syncLoadingLine(container, state, labels) {
        const loading = container.querySelector('.dims-loading-state');
        if (!loading) {
            return;
        }
        if (typeof loading.dataset.defaultText === 'undefined') {
            loading.dataset.defaultText = loading.textContent;
        }

        let message = null;
        if (state.groupLoads > 0) {
            message = loading.dataset.defaultText;
        } else if (state.statusLoading) {
            message = labels[BUCKET_LOADING_LABELS[state.statusLoading]] || loading.dataset.defaultText;
        }

        // The line is a polite live region: rewriting the same text would announce it again.
        const text = message === null ? loading.dataset.defaultText : message;
        if (loading.textContent !== text) {
            loading.textContent = text;
        }
        loading.style.display = message === null ? 'none' : '';
    }

    /**
     * Count a group load in on the loading line.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} labels Localized labels.
     */
    function startGroupLoad(container, state, labels) {
        state.groupLoads++;
        syncLoadingLine(container, state, labels);
    }

    /**
     * Count a group load out, once per load, and only for a response of the current session:
     * resetSession() puts the count back to zero, so a load of the previous session must not
     * take one off the count of the new one.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} labels Localized labels.
     */
    function endGroupLoad(container, state, labels) {
        state.groupLoads--;
        syncLoadingLine(container, state, labels);
    }

    function clearError(container) {
        const errorBox = container.querySelector('.dims-error-message');
        if (errorBox) {
            errorBox.style.display = 'none';
        }
    }

    function showError(container, message) {
        const errorBox = container.querySelector('.dims-error-message');
        if (!errorBox) {
            return;
        }
        const text = errorBox.querySelector('.dims-error-text');
        // For an element with role="alert" that lives in the DOM but is hidden
        // via display:none, several screen readers do not announce content
        // changes until the element becomes visible. Order matters here
        // (WCAG 4.1.3): clear the text, make the element visible, then write
        // the message in the next frame so the alert role fires reliably.
        if (text) {
            text.textContent = '';
        }
        errorBox.style.display = '';
        if (text) {
            requestAnimationFrame(function() {
                text.textContent = message;
            });
        }
    }

    /**
     * Announce a transient favourite-toggle error via the assertive aria-live
     * region (WCAG 3.3.1, 4.1.3). Auto-clears after 5s so the message doesn't
     * linger in the AT cursor.
     */
    function announceFavouriteError(container, message) {
        const region = container.querySelector('[data-fav-status]');
        if (!region) {
            return;
        }
        region.textContent = '';
        requestAnimationFrame(function() {
            region.textContent = message;
        });
        setTimeout(function() {
            if (region.textContent === message) {
                region.textContent = '';
            }
        }, 5000);
    }

    /**
     * The cards of a section on screen, without the ghost card and the skeleton.
     *
     * @param {HTMLElement} container Block container.
     * @param {string} type 'plan' or 'competency'.
     * @return {Array<HTMLElement>}
     */
    function visibleItems(container, type) {
        return Array.from(container.querySelectorAll('[data-cards-type="' + type + '"] > li[data-card-id]'))
            .filter((item) => item.style.display !== 'none');
    }

    /**
     * The link a card opens with.
     *
     * @param {HTMLElement} item The card's list item.
     * @return {HTMLElement|null}
     */
    function cardLink(item) {
        return item.querySelector('.plan-card-link, .competency-card-link') || item.querySelector('a[href]');
    }

    /**
     * Take the focus off a star whose card has just left the favourites view (WCAG 2.4.3).
     *
     * To the star of the next card on screen, else of the one before, so a reader can go on removing
     * favourites; with none left, to the block.
     *
     * @param {HTMLElement} container Block container.
     * @param {HTMLElement} btn The star that was pressed, its card now hidden.
     * @param {string} type 'plan' or 'competency'.
     */
    function focusNeighbourStar(container, btn, type) {
        const gone = btn.closest('li[data-card-id]');
        const siblings = Array.from(gone.parentNode.children);
        const items = visibleItems(container, type).filter((item) => item.querySelector('.dims-fav-btn'));
        const next = items.find((item) => siblings.indexOf(item) > siblings.indexOf(gone));
        const item = next || items[items.length - 1];
        if (item) {
            item.querySelector('.dims-fav-btn').focus({preventScroll: true});
        } else {
            focusBlock(container);
        }
    }

    /**
     * Give the focus back once the list that took its control away is drawn (WCAG 2.4.3).
     *
     * state.focusRequest names the section and either the card whose star had the focus or the
     * cards that were on screen when the ghost card was pressed, in which case the first card it
     * brought takes the focus. It waits for the section's load, and is dropped when the reader has
     * moved the focus elsewhere meanwhile or still holds it.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     */
    function settleFocusRequest(container, state) {
        const request = state.focusRequest;
        if (!request || state.groupRequests[request.type]) {
            return;
        }
        state.focusRequest = null;
        if (document.activeElement && document.activeElement !== document.body) {
            return;
        }
        const items = visibleItems(container, request.type);
        let target = null;
        if (request.star) {
            const item = items.find((candidate) => candidate.dataset.cardId === request.star);
            target = item ? item.querySelector('.dims-fav-btn') : null;
        }
        if (!target && items.length) {
            target = cardLink(items.find((item) => !(request.known || []).includes(item.dataset.cardId)) || items[0]);
        }
        if (target) {
            target.focus({preventScroll: true});
        } else {
            focusBlock(container);
        }
    }

    /**
     * Toggle favourite state for a card via AJAX.
     *
     * @param {HTMLElement} btn The favourite button that was clicked.
     * @param {HTMLElement} container Block container element.
     * @param {Object} state Application state.
     * @param {Object} options Init options with labels.
     */
    function toggleFavourite(btn, container, state, options) {
        const itemtype = btn.dataset.favType;
        const itemid = parseInt(btn.dataset.favId, 10);

        if (!itemtype || isNaN(itemid)) {
            return;
        }

        // Prevent double-click.
        if (btn.dataset.favPending) {
            return;
        }
        btn.dataset.favPending = '1';

        Ajax.call([{
            methodname: 'block_dimensions_toggle_favourite',
            args: {itemtype: itemtype, itemid: itemid}
        }])[0].then(function(result) {
            delete btn.dataset.favPending;

            const nowFav = !!result.isfavourite;

            // Its card may have been drawn again while the answer was on its way, by a change of bucket and back.
            const shown = container.querySelector('.dims-fav-btn[data-fav-type="' + itemtype + '"][data-fav-id="' + itemid + '"]')
                || btn;

            // Update the icon.
            const icon = shown.querySelector('i');
            if (icon) {
                if (nowFav) {
                    icon.className = 'fa fa-star dims-fav-icon-filled';
                } else {
                    icon.className = 'fa fa-star-o dims-fav-icon-empty';
                }
            }

            // The accessible name holds the card's name and stays; aria-pressed says the state, and the
            // title what a press does next (WCAG 4.1.2).
            const title = nowFav ? options.labels.removefromfavourites : options.labels.addtofavourites;
            shown.setAttribute('aria-pressed', nowFav ? 'true' : 'false');
            shown.setAttribute('title', title);

            // Update the card data too: a card redrawn from it later (a bucket round trip) must carry its
            // state and the title that matches it. The plans with a star are the active ones, which are kept
            // apart while another bucket is on screen.
            const kept = itemtype === 'plan' ? state.statusCards.active : state.rawDataset.competencycards;
            (kept || []).filter((card) => card.id === itemid).forEach((card) => {
                card.isfavourite = nowFav;
                card.favouritetitle = title;
            });

            updateFavouriteCounts(state);
            drawBars(container, state, options);

            // If favourite filter is active and count dropped to 0, deactivate and load all.
            const typeFavCount = itemtype === 'plan' ? state.favouriteCountPlan : state.favouriteCountCompetency;
            const typeHasNonFavs = itemtype === 'plan' ? state.hasnonfavouriteplans : state.hasnonfavouritecompetencies;
            if (state.favouriteFilterActive[itemtype] && typeFavCount === 0) {
                state.favouriteFilterActive[itemtype] = false;
                if (!state.fullDatasetLoaded[itemtype] && typeHasNonFavs) {
                    if (document.activeElement === shown) {
                        // The whole list is drawn again, this star with it.
                        state.focusRequest = {type: itemtype, star: String(itemid)};
                    }
                    loadGroupDataset(container, state, options, itemtype);
                    return null;
                }
            }

            // If favourite filter is active, re-apply visibility.
            if (state.favouriteFilterActive[itemtype]) {
                const focused = document.activeElement === shown;
                applyFilters(state);
                applyVisibility(container, itemtype, cardsOf(state.filteredDataset, itemtype));
                updateEmptyState(container, state, options.labels);
                if (focused && !visibleItems(container, itemtype).some((item) => item.contains(shown))) {
                    focusNeighbourStar(container, shown, itemtype);
                }
            }

            rerender(container, state, options);
            return null;
        }).catch(function() {
            delete btn.dataset.favPending;
            announceFavouriteError(container, options.labels.favouriteerror);
        });
    }

    function rerender(container, state, options) {
        applyFilters(state);

        drawBars(container, state, options);

        const token = String(++state.renderToken);
        container.dataset.renderToken = token;

        Promise.all([
            ensureCardsRendered(container, state, 'plan', token),
            ensureCardsRendered(container, state, 'competency', token)
        ]).then(() => {
            // A later render, or a new session, has taken the lists over and finishes them itself.
            if (token !== container.dataset.renderToken) {
                return null;
            }
            applyVisibility(container, 'plan', state.filteredDataset.plancards);
            applyVisibility(container, 'competency', state.filteredDataset.competencycards);
            renderGhostCards(container, state, options.labels);
            updateEmptyState(container, state, options.labels);

            // Show section headers based on raw dataset (not filtered).
            // Headers stay visible even when filters yield zero cards.
            container.querySelectorAll('.dims-section-header').forEach(function(header) {
                var sectionType = header.dataset.sectionHeader;
                var hasCards = sectionType === 'plan'
                    ? state.rawDataset.hasplancards
                    : state.rawDataset.hascompetencies;
                header.style.display = hasCards ? '' : 'none';
            });

            // The cards are drawn now, so the suggestions can offer them.
            drawBars(container, state, options);
            settleFocusRequest(container, state);
            return null;
        }).catch(() => {
            showError(container, options.labels.loaderror);
        });
    }

    /**
     * Draw placeholder cards while a status bucket is on its way.
     *
     * The grid keeps its shape and the learner sees where the cards will land, instead of an
     * empty block that looks broken. It draws as many cards as the bucket's cell counts, up to three.
     * Call it once state.statusLoading names the bucket: the loading line is worded from it.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} labels Localized labels.
     */
    function renderStatusSkeleton(container, state, labels) {
        const list = container.querySelector('[data-cards-type="plan"]');
        const wanted = Math.min(3, Math.max(1, state.planCounts[state.planStatus] || 1));
        const items = [];

        for (let i = 0; i < wanted; i++) {
            items.push('<li class="col-12 col-sm-6 col-lg-4 mb-3 dims-card-item dims-skeleton-card" aria-hidden="true">'
                + '<div class="dims-skeleton-media"></div>'
                + '<div class="dims-skeleton-body">'
                + '<span class="dims-skeleton-line dims-skeleton-line-sm"></span>'
                + '<span class="dims-skeleton-line"></span>'
                + '<span class="dims-skeleton-line dims-skeleton-line-md"></span>'
                + '</div></li>');
        }

        if (list) {
            list.innerHTML = items.join('');
            list.setAttribute('aria-busy', 'true');
        }

        syncLoadingLine(container, state, labels);
    }

    /**
     * Clear the grid's busy flag and bring the loading line back in step, once state.statusLoading
     * no longer names a bucket.
     *
     * The skeleton cards stay until the plan list is next rendered, which empties it first. The
     * loading line stays up while a group load is still pending; see syncLoadingLine().
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} labels Localized labels.
     */
    function clearStatusSkeleton(container, state, labels) {
        const list = container.querySelector('[data-cards-type="plan"]');

        if (list) {
            list.removeAttribute('aria-busy');
        }
        syncLoadingLine(container, state, labels);
    }

    /**
     * Put a status bucket's kept plan cards back in the dataset the grid renders from.
     *
     * The active bucket can still hold only the favourite plans of the favourites-only first
     * request. Such a list is shown under the pressed star, whose ghost card offers the rest: with
     * the star released it would sit beside a count the grid does not hold, with nothing to load the
     * missing plans. Three cases leave the filter off, and the rest of the list is fetched instead
     * (see loadWhatFavouritesLeftOut()): a search, which runs over every card; favourites being
     * disabled, when neither the star nor its ghost card is drawn; and no favourite plan to show, for
     * a learner who had none, whose load of the rest failed, or released the last one meanwhile.
     *
     * @param {Object} state Application state.
     * @param {string} bucket 'active', 'review' or 'complete'.
     */
    function showBucketCards(state, bucket) {
        state.rawDataset.plancards = state.statusCards[bucket] || [];
        state.rawDataset.hasplancards = state.rawDataset.plancards.length > 0;
        updateFavouriteCounts(state);
        state.favouriteFilterActive.plan = bucket === 'active'
            && state.favouritesEnabled
            && !state.normalizedSearch.plan
            && state.favouriteCountPlan > 0
            && !state.fullDatasetLoaded.plan
            && state.hasnonfavouriteplans;
    }

    /**
     * Whether a search must fetch plans before it can run over the plan grid.
     *
     * Only the active bucket can be missing plans: it may still hold the favourite plans alone,
     * from the favourites-only first request, while every other bucket arrives whole.
     *
     * @param {Object} state Application state.
     * @return {boolean}
     */
    function searchNeedsPlans(state) {
        return state.planStatus === 'active' && !state.fullDatasetLoaded.plan && state.hasnonfavouriteplans;
    }

    /**
     * Switch the plan grid to another status bucket, fetching it the first time.
     *
     * Only the bucket the block opens on arrives with the first request; every other bucket is
     * built when it is asked for and kept afterwards, so a second visit costs no request. The one
     * exception is a kept active list still missing plans that nothing on screen would offer: those
     * plans are fetched; see showBucketCards().
     * Competency cards are untouched: they are about work in progress and belong to the active
     * plans alone. When the fetch fails the grid goes back to the bucket it left, with the plan
     * filters it had, so the failed bucket can be picked again; a search typed while the bucket
     * loaded lifts those filters instead, as it does outside a switch. The bucket gone back to is
     * then treated as a kept one: what it is missing and nothing on screen offers is fetched.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     * @param {string} bucket 'active', 'review' or 'complete'.
     * @return {Promise}
     */
    function pickStatus(container, state, options, bucket) {
        if (!bucket || bucket === state.planStatus || state.statusLoading) {
            return Promise.resolve();
        }

        // Leaving a bucket keeps its cards, so coming back needs no request. Its plan filters are
        // kept only for the failure path, which returns to it as it was left.
        const previous = state.planStatus;
        const previousFilters = {
            favourite: state.favouriteFilterActive.plan,
            tag1: state.activeFilters.plan_tag1,
            tag2: state.activeFilters.plan_tag2
        };
        const previousSearch = state.normalizedSearch.plan;
        state.statusCards[previous] = state.rawDataset.plancards;
        state.planStatus = bucket;
        state.favouriteFilterActive.plan = false;
        /* eslint-disable camelcase */
        state.activeFilters.plan_tag1 = '';
        state.activeFilters.plan_tag2 = '';
        /* eslint-enable camelcase */
        state.cardsRendered.plan = false;
        clearError(container);

        if (state.statusCards[bucket]) {
            showBucketCards(state, bucket);
            rerender(container, state, options);
            /* The kept active list can still miss plans that nothing on screen offers; see
               showBucketCards(). Plans already on their way are not asked for again; see
               loadGroupDataset(). */
            loadWhatFavouritesLeftOut(container, state, options);
            return Promise.resolve();
        }

        /* Until the response lands, nothing may show the cards of the bucket being left under the
           new bucket: any render in between (a competency load, a search) would otherwise draw them
           over the skeleton, and the rebuilt bar would offer their tag values. They are kept in
           statusCards, where the failure path finds them. */
        state.statusLoading = bucket;
        state.rawDataset.plancards = [];
        renderStatusSkeleton(container, state, options.labels);
        rerender(container, state, options);

        const session = state.session;
        return fetchDataset(options.endpointmethod, {
            favouritesonly: false,
            loadgroup: 'plan',
            planstatus: bucket
        }).then((dataset) => {
            if (session !== state.session) {
                return null;
            }
            state.statusLoading = null;
            clearStatusSkeleton(container, state, options.labels);
            applySharedMetadata(state, dataset);
            state.statusCards[bucket] = dataset.plancards || [];
            if (bucket === 'active') {
                // Fetched without the favourites-only cut, so this is the whole active list.
                state.totalplans = dataset.totalplans || 0;
                state.hasnonfavouriteplans = false;
                state.fullDatasetLoaded.plan = true;
            }
            showBucketCards(state, bucket);
            state.cardsRendered.plan = false;
            rerender(container, state, options);
            loadWhatFavouritesLeftOut(container, state, options);
            return null;
        }).catch(() => {
            if (session !== state.session) {
                return;
            }
            state.statusLoading = null;
            clearStatusSkeleton(container, state, options.labels);
            state.planStatus = previous;
            showBucketCards(state, previous);
            /* The same cards as before the switch, so the learner's filters over them still hold,
               unless a search was typed while the bucket loaded. The search handler lifts the plan
               filters, and would have lifted these had the grid stayed; it fetches only the plans
               of the bucket on screen, so the plans this bucket is missing are fetched below. The
               favourites filter also stays off when a response disabled favourites meanwhile (see
               state.applySharedMetadata()), and when the last favourite plan was released meanwhile:
               no star would be drawn to leave the filter by. */
            const searched = state.normalizedSearch.plan !== '' && state.normalizedSearch.plan !== previousSearch;
            const filters = searched ? {favourite: false, tag1: '', tag2: ''} : previousFilters;
            state.favouriteFilterActive.plan = filters.favourite && state.favouritesEnabled && state.favouriteCountPlan > 0;
            /* eslint-disable camelcase */
            state.activeFilters.plan_tag1 = filters.tag1;
            state.activeFilters.plan_tag2 = filters.tag2;
            /* eslint-enable camelcase */
            state.cardsRendered.plan = false;
            rerender(container, state, options);
            // This error is the bucket's own, which no load of the rest makes good.
            state.restFailed = false;
            showError(container, options.labels.loaderror);
            /* Fetch what the bucket gone back to is missing and nothing on screen offers, as the
               cached path above does and for the reasons given there. A response that disabled
               favourites during the switch, followed by a failed fetch of what they left out,
               would otherwise leave the active list at its favourite plans, with no star and no
               ghost card to reach the rest. */
            loadWhatFavouritesLeftOut(container, state, options);
        });
    }

    /**
     * The loadgroup value of a request for the plan cards, the competency cards, or both.
     *
     * @param {boolean} plans Whether the plan cards are wanted.
     * @param {boolean} competencies Whether the competency cards are wanted.
     * @return {string} 'plan', 'competency', or '' for both.
     */
    function loadGroupFor(plans, competencies) {
        if (!plans) {
            return 'competency';
        }
        return competencies ? '' : 'plan';
    }

    /**
     * Load the rest of a card type that the favourites-only first request left out (Phase 2).
     *
     * Only a group whose list is not yet whole is fetched. Both groups are fetched from the active
     * bucket: competency cards are built from the active plans alone, and every other bucket
     * arrives with all its plan cards, so only the active plan list can be missing some. Plan
     * cards that arrive while another bucket is on screen are kept for the active bucket and leave
     * the grid alone. A response that lands makes this fetch next whatever list still misses cards
     * that nothing on screen offers, and the returned promise waits for that too; see
     * loadWhatFavouritesLeftOut().
     *
     * A card type already on its way is not asked for again, whichever caller sent it: the
     * returned promise waits for that load as well, whose response renders its cards. Only the
     * types not yet on their way are fetched, if any.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     * @param {string} group 'plan', 'competency', or '' for both.
     * @return {Promise}
     */
    function loadGroupDataset(container, state, options, group) {
        const wantPlans = group !== 'competency' && !state.fullDatasetLoaded.plan;
        const wantCompetencies = group !== 'plan' && !state.fullDatasetLoaded.competency;
        const pending = [];
        if (wantPlans && state.groupRequests.plan) {
            pending.push(state.groupRequests.plan);
        }
        if (wantCompetencies && state.groupRequests.competency) {
            pending.push(state.groupRequests.competency);
        }
        const loadPlans = wantPlans && !state.groupRequests.plan;
        const loadCompetencies = wantCompetencies && !state.groupRequests.competency;
        if (!loadPlans && !loadCompetencies) {
            return Promise.all(pending);
        }

        startGroupLoad(container, state, options.labels);

        /* The bucket is always named: leaving it out asks the server to pick the bucket to open on
           again, and a competency request for any other bucket comes back empty. */
        const session = state.session;
        const request = fetchDataset(options.endpointmethod, {
            favouritesonly: false,
            loadgroup: loadGroupFor(loadPlans, loadCompetencies),
            planstatus: 'active'
        })
            .then((dataset) => {
                if (session !== state.session) {
                    return null;
                }
                forgetGroupRequest(state, loadPlans, loadCompetencies);
                applySharedMetadata(state, dataset);

                // Merge: only update the group(s) that were loaded.
                if (loadPlans) {
                    state.statusCards.active = dataset.plancards || [];
                    state.totalplans = dataset.totalplans || state.totalplans;
                    state.hasnonfavouriteplans = false;
                    state.fullDatasetLoaded.plan = true;
                    if (state.planStatus === 'active') {
                        state.rawDataset.plancards = state.statusCards.active;
                        state.rawDataset.hasplancards = !!dataset.hasplancards;
                        state.cardsRendered.plan = false;
                    }
                }
                if (loadCompetencies) {
                    state.rawDataset.competencycards = dataset.competencycards || [];
                    state.rawDataset.hascompetencies = !!dataset.hascompetencies;
                    state.totalcompetencies = dataset.totalcompetencies || state.totalcompetencies;
                    state.hasnonfavouritecompetencies = false;
                    state.fullDatasetLoaded.competency = true;
                    state.cardsRendered.competency = false;
                }

                updateFavouriteCounts(state);
                rerender(container, state, options);
                if (state.restFailed && !leftOut(state).plans && !leftOut(state).competencies) {
                    // Nothing on screen misses what an earlier load could not bring: its error has been made good. Plans
                    // still missing under another bucket are asked for on the way back to Active.
                    state.restFailed = false;
                    if (document.activeElement && document.activeElement.closest('.dims-error-message')
                            && container.contains(document.activeElement)) {
                        // The reader was on Retry, which goes with the error (WCAG 2.4.3).
                        focusBlock(container);
                    }
                    clearError(container);
                }
                // A follow-up load counts in before this one counts out, so the loading line stays up.
                const next = loadWhatFavouritesLeftOut(container, state, options);
                endGroupLoad(container, state, options.labels);
                return next;
            })
            .catch(() => {
                if (session !== state.session) {
                    return;
                }
                forgetGroupRequest(state, loadPlans, loadCompetencies);
                endGroupLoad(container, state, options.labels);
                state.restFailed = true;
                showError(container, options.labels.loaderror);
                if (!TYPES.some((type) => state.cardsRendered[type])) {
                    // The cards of the first dataset waited for this load to be drawn with its own.
                    rerender(container, state, options);
                    return;
                }
                // No render follows a failure: the empty-state line held for this load is settled here.
                updateEmptyState(container, state, options.labels);
                settleFocusRequest(container, state);
                drawBars(container, state, options);
            });

        if (loadPlans) {
            state.groupRequests.plan = request;
        }
        if (loadCompetencies) {
            state.groupRequests.competency = request;
        }
        return pending.length ? Promise.all(pending.concat(request)) : request;
    }

    /**
     * Clear the record of a group load once its response, or its failure, has landed.
     *
     * @param {Object} state Application state.
     * @param {boolean} plans Whether the load fetched the plan cards.
     * @param {boolean} competencies Whether it fetched the competency cards.
     */
    function forgetGroupRequest(state, plans, competencies) {
        if (plans) {
            state.groupRequests.plan = null;
        }
        if (competencies) {
            state.groupRequests.competency = null;
        }
    }

    /**
     * Which card lists still hold only the favourites of the first request and have nothing on screen
     * to offer the rest.
     *
     * A section under its pressed star has its ghost card for that. The star is released, with cards
     * still missing, under a search, which runs over every card; once a response disables favourites,
     * when state.applySharedMetadata() drops both stars and no ghost card is drawn; after a load of the
     * rest that failed; and once the last favourite is released while another bucket is on screen. Only the active bucket can miss plans, so while favourites are on they wait
     * until it is the one on screen.
     *
     * @param {Object} state Application state.
     * @return {Object} plans and competencies, each a boolean.
     */
    function leftOut(state) {
        const unoffered = (type) => !state.fullDatasetLoaded[type] && !state.favouriteFilterActive[type];
        return {
            plans: unoffered('plan') && state.hasnonfavouriteplans
                && (state.planStatus === 'active' || !state.favouritesEnabled),
            competencies: unoffered('competency') && state.hasnonfavouritecompetencies
        };
    }

    /**
     * Fetch whole every card list that leftOut() names.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     * @return {Promise}
     */
    function loadWhatFavouritesLeftOut(container, state, options) {
        const missing = leftOut(state);
        if (!missing.plans && !missing.competencies) {
            return Promise.resolve();
        }
        return loadGroupDataset(container, state, options, loadGroupFor(missing.plans, missing.competencies));
    }

    /**
     * Trigger dataset load for a group and switch to showing all items.
     * @param {string|null} type If null, deactivate fav filter for all types.
     */
    function showAllItems(container, state, options, type) {
        if (type) {
            state.favouriteFilterActive[type] = false;
        } else {
            state.favouriteFilterActive.plan = false;
            state.favouriteFilterActive.competency = false;
        }


        // Determine which group(s) still need loading.
        const groupToLoad = type || '';
        let needsLoad = false;
        if (groupToLoad === '' || groupToLoad === 'plan') {
            needsLoad = needsLoad || (!state.fullDatasetLoaded.plan && state.hasnonfavouriteplans);
        }
        if (groupToLoad === '' || groupToLoad === 'competency') {
            needsLoad = needsLoad || (!state.fullDatasetLoaded.competency && state.hasnonfavouritecompetencies);
        }

        if (!needsLoad) {
            rerender(container, state, options);
            return;
        }

        loadGroupDataset(container, state, options, groupToLoad);
        // The press shows at once; the cards follow with the response.
        drawBars(container, state, options);
    }

    /**
     * Take what each section's search holds as the text its cards are matched with.
     *
     * @param {Object} state Application state.
     */
    function readSearch(state) {
        TYPES.forEach((type) => {
            state.normalizedSearch[type] = normalizeText(state.searchTerm[type].trim());
        });
    }

    /**
     * Apply what the two search fields hold: each section's search runs over that section's cards.
     *
     * A section whose search changed to a text drops its favourites filter, so the search reaches
     * every card of the section (the two-phase load's rule), and whatever of those the
     * favourites-only first request left out is fetched first. Only the active bucket can be missing
     * plans; the competency cards can be missing some whichever bucket is on screen. A bucket switch
     * that fails applies the same rule to the bucket it returns to; see pickStatus().
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     * @return {Promise|null}
     */
    function runSearch(container, state, options) {
        const before = Object.assign({}, state.normalizedSearch);
        readSearch(state);
        TYPES.forEach((type) => {
            if (state.normalizedSearch[type] && state.normalizedSearch[type] !== before[type]) {
                state.favouriteFilterActive[type] = false;
            }
        });

        const needPlans = !!state.normalizedSearch.plan && searchNeedsPlans(state);
        const needCompetencies = !!state.normalizedSearch.competency
            && !state.fullDatasetLoaded.competency && state.hasnonfavouritecompetencies;
        if (needPlans || needCompetencies) {
            const group = loadGroupFor(needPlans, needCompetencies);
            return loadGroupDataset(container, state, options, group).then(() => {
                readSearch(state);
                rerender(container, state, options);
                return null;
            });
        }
        rerender(container, state, options);
        return null;
    }

    /**
     * Press a section's favourites star: show its favourites alone, or every card again.
     *
     * Releasing it while the favourites-only first request left cards out fetches them; otherwise
     * the grid is filtered in place, without a full render.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     * @param {string} favType 'plan' or 'competency'.
     */
    function pressStar(container, state, options, favType) {
        state.favouriteFilterActive[favType] = !state.favouriteFilterActive[favType];

        const favTypeHasNonFavs = favType === 'plan'
            ? state.hasnonfavouriteplans : state.hasnonfavouritecompetencies;
        if (!state.favouriteFilterActive[favType] && !state.fullDatasetLoaded[favType] && favTypeHasNonFavs) {
            // Releasing the star: this group's dataset is needed.
            showAllItems(container, state, options, favType);
            return;
        }

        applyFilters(state);
        applyVisibility(container, favType, cardsOf(state.filteredDataset, favType));
        renderGhostCards(container, state, options.labels);
        updateEmptyState(container, state, options.labels);
        drawBars(container, state, options);
    }

    /** Each block's pending search, keyed by its container: both sections share one debounce. */
    const searchTimers = new WeakMap();

    /**
     * Release everything in force in a section: its text, its tags and its star.
     *
     * Releasing the star while the favourites-only first request left cards out fetches them.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     * @param {string} type 'plan' or 'competency'.
     */
    function clearSection(container, state, options, type) {
        clearTimeout(searchTimers.get(container));
        state.searchTerm[type] = '';
        state.activeFilters[type + '_tag1'] = '';
        state.activeFilters[type + '_tag2'] = '';
        const starred = state.favouriteFilterActive[type];
        // Both sections share the debounce just cleared, so a text waiting in the other one runs here too.
        runSearch(container, state, options);
        if (starred) {
            showAllItems(container, state, options, type);
        }
    }

    /**
     * Switch the plan grid to the bucket the reader chose, and remember it for their next visit.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     * @param {string} bucket 'active', 'review' or 'complete'.
     */
    function chooseStatus(container, state, options, bucket) {
        if (bucket === state.planStatus || state.statusLoading) {
            return;
        }
        options.openstatus = bucket;
        // A choice that could not be kept is still made: it holds for this page.
        setUserPreference('block_dimensions_planstatus', bucket).catch(() => null);
        pickStatus(container, state, options, bucket);
    }

    /**
     * Put a suggested filter in force. The bar has emptied the section's text just before.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     * @param {string} type 'plan' or 'competency'.
     * @param {string} key The suggestion's key: status, star or a tag field, a colon and the value.
     */
    function applySuggestion(container, state, options, type, key) {
        const at = key.indexOf(':');
        const field = key.slice(0, at);
        const value = key.slice(at + 1);
        clearTimeout(searchTimers.get(container));
        runSearch(container, state, options);
        if (field === 'status') {
            chooseStatus(container, state, options, value);
        } else if (field === 'star') {
            pressStar(container, state, options, type);
        } else {
            state.activeFilters[field] = value;
            rerender(container, state, options);
        }
    }

    /**
     * Arm the bar of each section, with what each of its presses does.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     */
    function armBars(container, state, options) {
        const bars = {};
        TYPES.forEach((type) => {
            bars[type] = FilterBar.create(container.querySelector('[data-bar-type="' + type + '"]'), {
                onScope: (bucket) => chooseStatus(container, state, options, bucket),
                onFavourites: () => pressStar(container, state, options, type),
                onFacets: (values) => {
                    ['tag1', 'tag2'].map((tag) => type + '_' + tag).forEach((field) => {
                        state.activeFilters[field] = (values[field] || [''])[0];
                    });
                    rerender(container, state, options);
                },
                onClearAll: () => clearSection(container, state, options, type),
                onSearch: (text) => {
                    // The field shows what is typed at once; the cards follow when the typing rests.
                    state.searchTerm[type] = text;
                    drawBars(container, state, options);
                    clearTimeout(searchTimers.get(container));
                    searchTimers.set(container, setTimeout(() => runSearch(container, state, options), 120));
                },
                onSuggestedFilter: (key) => applySuggestion(container, state, options, type, key),
                onSuggestedItem: (id) => {
                    const item = visibleItems(container, type).find((candidate) => candidate.dataset.cardId === id);
                    const link = item ? cardLink(item) : null;
                    if (link) {
                        link.focus();
                        item.scrollIntoView({block: 'nearest'});
                    }
                }
            });
        });
        BARS.set(container, bars);
    }

    function bindEvents(container, state, options) {
        // One delegated click handler for the cards.
        container.addEventListener('click', (e) => {
            // Trail items are real links, so the keyboard reaches and follows them natively
            // (WCAG 2.1.1). A link carrying a plan id is intercepted only to call the
            // set_return_context web service before navigating.
            const trailLink = e.target.closest('a.trail-item-link');
            if (trailLink) {
                const planid = parseInt(trailLink.dataset.trailPlanid, 10);
                if (planid) {
                    const request = {
                        methodname: 'block_dimensions_set_return_context',
                        args: {planid: planid, courseid: 0}
                    };
                    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
                        // The reader asked for a new tab, a new window or a download: that stays the browser's.
                        Ajax.call([request])[0].catch(() => null);
                        return;
                    }
                    e.preventDefault();
                    e.stopPropagation();
                    const href = trailLink.href;
                    let navigated = false;
                    const navigate = () => {
                        if (!navigated) {
                            navigated = true;
                            window.location.href = href;
                        }
                    };
                    Ajax.call([request])[0].then(navigate).catch(navigate);
                    // Fallback: navigate after 1.5s even if WS is slow.
                    setTimeout(navigate, 1500);
                }
                // Otherwise let the browser navigate the link natively.
                return;
            }

            // Handle "Clear filters" under a section with no result. The button goes with its message.
            const sectionClear = e.target.closest('[data-empty-clear]');
            if (sectionClear) {
                e.preventDefault();
                focusBlock(container);
                clearSection(container, state, options, sectionClear.dataset.emptyClear);
                return;
            }

            // Handle favourite toggle button clicks.
            const favBtn = e.target.closest('.dims-fav-btn');
            if (favBtn && state.favouritesEnabled) {
                e.preventDefault();
                e.stopPropagation();
                toggleFavourite(favBtn, container, state, options);
                return;
            }

            // Handle ghost card click — load all items for that block's type.
            const ghostCard = e.target.closest('.dims-ghost-card');
            if (ghostCard) {
                e.preventDefault();
                const ghostType = ghostCard.dataset.ghostType || null;
                if (ghostType && ghostCard.contains(document.activeElement)) {
                    // The render that follows takes the ghost card away.
                    state.focusRequest = {
                        type: ghostType,
                        known: visibleItems(container, ghostType).map((item) => item.dataset.cardId)
                    };
                }
                showAllItems(container, state, options, ghostType);
                return;
            }

        });

        const retryButton = container.querySelector('.dims-error-retry');
        if (retryButton) {
            retryButton.addEventListener('click', () => {
                // The retry hides the error box the button sits in, which would drop focus to the
                // document body (WCAG 2.4.3).
                if (document.activeElement === retryButton) {
                    focusBlock(container);
                }
                hideBars(container);
                loadData(container, state, options);
            });
        }
    }

    /**
     * Move focus to the block itself, for as long as it holds it.
     *
     * For a focused control that is about to be hidden. The block is a named region, so a screen
     * reader says where focus went. The tabindex that lets it take focus goes as soon as focus
     * leaves it, so the block never becomes a tab stop of its own.
     *
     * @param {HTMLElement} container Block container.
     */
    function focusBlock(container) {
        if (!container.hasAttribute('tabindex')) {
            container.setAttribute('tabindex', '-1');
            container.addEventListener('blur', () => container.removeAttribute('tabindex'), {once: true});
        }
        container.focus({preventScroll: true});
    }

    function resetRenderedState(container, state) {
        state.cardsRendered.plan = false;
        state.cardsRendered.competency = false;

        const planList = container.querySelector('[data-cards-type="plan"]');
        if (planList) {
            planList.innerHTML = '';
        }
        const competencyList = container.querySelector('[data-cards-type="competency"]');
        if (competencyList) {
            competencyList.innerHTML = '';
        }
    }

    /**
     * Put the block's markup back to the shell the page served, for a new session.
     *
     * Bumping the render token stops a card list still being rendered in batches. The bars go until the
     * new dataset lands, so nothing left on screen can start a request for the session being replaced.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state, already reset by resetSession().
     * @param {Object} labels Localized labels.
     */
    function resetView(container, state, labels) {
        container.dataset.renderToken = String(++state.renderToken);
        clearStatusSkeleton(container, state, labels);
        resetRenderedState(container, state);
        container.querySelectorAll('.dims-section-header, .dims-section-empty, .dims-empty-state').forEach((element) => {
            element.style.display = 'none';
        });
    }

    /**
     * Fetch the dataset and render the block from it: on init, and again from the Retry button.
     *
     * Either way it starts from the state the block opens in (resetSession(), resetView()), so
     * every branch below fetches the groups it needs and renders both card lists. The search term
     * is kept from before a retry.
     *
     * A reader who last chose another bucket is taken there once the first dataset says it holds plans. The
     * first request still asks for the active one: the competency cards are built from its plans alone.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     * @return {Promise}
     */
    function loadData(container, state, options) {
        resetSession(state);
        resetView(container, state, options.labels);
        clearError(container);

        readSearch(state);

        // Phase 1: if favourites are enabled, load only favourites first.
        const useFavouritesFirst = state.favouritesEnabled;
        const fetchArgs = useFavouritesFirst ? {favouritesonly: true} : {};
        const session = state.session;
        startGroupLoad(container, state, options.labels);

        return fetchDataset(options.endpointmethod, fetchArgs)
            // The phase-1/phase-2 favourites branching is over eslint's complexity limit.
            // eslint-disable-next-line complexity
            .then((dataset) => {
                if (session !== state.session) {
                    return null;
                }
                state.rawDataset = {
                    hasplancards: !!dataset.hasplancards,
                    hascompetencies: !!dataset.hascompetencies,
                    plancards: dataset.plancards || [],
                    competencycards: dataset.competencycards || []
                };
                applySharedMetadata(state, dataset);
                state.datasetReady = true;
                // Both lists are rebuilt from this dataset, whatever a render drew while it was on
                // its way: a search typed meanwhile renders them empty and marks them done.
                resetRenderedState(container, state);

                state.planStatus = dataset.planstatus || 'active';
                state.statusCards[state.planStatus] = state.rawDataset.plancards;

                // Store totals and per-group non-favourite flags.
                state.totalplans = dataset.totalplans || 0;
                state.totalcompetencies = dataset.totalcompetencies || 0;
                state.hasnonfavouriteplans = !!dataset.hasnonfavouriteplans;
                state.hasnonfavouritecompetencies = !!dataset.hasnonfavouritecompetencies;
                updateFavouriteCounts(state);

                const hasAnyNonFavourites = state.hasnonfavouriteplans || state.hasnonfavouritecompetencies;
                const favCards = state.rawDataset.plancards.length + state.rawDataset.competencycards.length;

                // The group whose full list is fetched next ('plan', 'competency', '' for both), or
                // null when this dataset is all there is to show for now.
                let group = null;
                const planSearch = !!state.normalizedSearch.plan;
                const competencySearch = !!state.normalizedSearch.competency;
                if (useFavouritesFirst && hasAnyNonFavourites && (planSearch || competencySearch)) {
                    /* A search reaches every card of its section, as in the search handler: that
                       section's favourites filter stays off, and whatever the favourites-only
                       request left out of it - of the plan bucket on screen, or of the competency
                       cards - is fetched. A section with no search keeps the favourites-first view
                       of the branch below. */
                    const needPlans = planSearch
                        ? state.planStatus === 'active' && state.hasnonfavouriteplans
                        : state.totalplans > 0 && state.favouriteCountPlan === 0 && state.hasnonfavouriteplans;
                    const needCompetencies = competencySearch
                        ? state.hasnonfavouritecompetencies
                        : state.totalcompetencies > 0 && state.favouriteCountCompetency === 0
                            && state.hasnonfavouritecompetencies;
                    state.favouriteFilterActive.plan = !planSearch && state.favouriteCountPlan > 0 && state.hasnonfavouriteplans;
                    state.favouriteFilterActive.competency = !competencySearch && state.favouriteCountCompetency > 0
                        && state.hasnonfavouritecompetencies;
                    if (needPlans || needCompetencies) {
                        group = loadGroupFor(needPlans, needCompetencies);
                    }
                } else if (useFavouritesFirst && hasAnyNonFavourites && favCards > 0) {
                    // Check per-group: which groups have items but zero favourites.
                    const planHasItemsNoFavs = state.totalplans > 0 && state.favouriteCountPlan === 0;
                    const compHasItemsNoFavs = state.totalcompetencies > 0 && state.favouriteCountCompetency === 0;

                    // Pre-set fav filter for groups that HAVE favourites.
                    state.favouriteFilterActive.plan = state.favouriteCountPlan > 0 && state.hasnonfavouriteplans;
                    state.favouriteFilterActive.competency = state.favouriteCountCompetency > 0 && state.hasnonfavouritecompetencies;

                    if (planHasItemsNoFavs && compHasItemsNoFavs) {
                        // Neither group has a favourite — load everything.
                        group = '';
                    } else if (planHasItemsNoFavs) {
                        // Only plans need full load — keep competency favs in phase-1.
                        group = 'plan';
                    } else if (compHasItemsNoFavs) {
                        // Only competencies need full load — keep plan favs in phase-1.
                        group = 'competency';
                    }
                    // Otherwise both groups have some favourites: stay in phase-1 mode.
                } else if (useFavouritesFirst && hasAnyNonFavourites && favCards === 0) {
                    // No favourites exist — load full dataset immediately.
                    group = '';
                } else {
                    // Either favourites are disabled, no favourites exist, or
                    // all items are favourites — we already have everything.
                    state.fullDatasetLoaded.plan = true;
                    state.fullDatasetLoaded.competency = true;
                }

                let next = null;
                if (group === null) {
                    rerender(container, state, options);
                } else {
                    next = loadGroupDataset(container, state, options, group);
                }
                if (state.planCounts[options.openstatus] > 0) {
                    pickStatus(container, state, options, options.openstatus);
                }
                // The first request counts out last, so a fetch of the rest keeps the line up.
                endGroupLoad(container, state, options.labels);
                return next;
            })
            .catch(() => {
                if (session !== state.session) {
                    return;
                }
                endGroupLoad(container, state, options.labels);
                hideBars(container);
                showError(container, options.labels.loaderror);
            });
    }

    function init(options) {
        const safeOptions = options || {};
        const container = document.getElementById(safeOptions.containerid);
        if (!container) {
            return;
        }

        const state = createState(safeOptions);
        safeOptions.labels = safeOptions.labels || {};
        bindEvents(container, state, safeOptions);
        armBars(container, state, safeOptions);
        loadData(container, state, safeOptions);
    }

    return {init: init};
});
