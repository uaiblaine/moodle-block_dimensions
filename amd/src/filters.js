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
 * Each section, plans and competencies, has a filter line of its own
 * (templates/filter_line.mustache, folded and searched by block_dimensions/filter_line): the
 * status pills (plans only), its own search, its own favourites star and a Filters panel holding
 * its tag filters. This module fills the parts that depend on the dataset and filters the cards.
 *
 * @module     block_dimensions/filters
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/* eslint-disable jsdoc/require-jsdoc, jsdoc/require-param, jsdoc/check-param-names, max-len */

define(['core/ajax', 'core/templates', 'core_user/repository', 'block_dimensions/filter_tabs_nav',
        'block_dimensions/state', 'block_dimensions/filter_line'],
    function(Ajax, Templates, UserRepository, FilterTabsNav, State, FilterLine) {
    const BATCH_SIZE = 24;

    const normalizeText = State.normalizeText;
    const createState = State.createState;
    const resetSession = State.resetSession;
    const applySharedMetadata = State.applySharedMetadata;
    const applyFilters = State.applyFilters;
    const activeTagCount = State.activeTagCount;
    const countWith = State.countWith;
    const updateFavouriteCounts = State.updateFavouriteCounts;

    /** The card types, which are also the block's two sections, in the order they are drawn. */
    const TYPES = ['plan', 'competency'];

    /**
     * Each block's two filter lines (block_dimensions/filter_line instances), keyed by its container.
     * Kept outside the state, which a retry rebuilds; the lines are the page's and outlive a session.
     */
    const LINES = new WeakMap();

    /**
     * The toolbar of one section's filter line.
     *
     * @param {HTMLElement} container Block container.
     * @param {string} type 'plan' or 'competency'.
     * @return {HTMLElement|null}
     */
    function lineToolbar(container, type) {
        return container.querySelector('[data-region="dims-line-toolbar"][data-line-type="' + type + '"]');
    }

    /**
     * One part of a section's filter line.
     *
     * @param {HTMLElement} container Block container.
     * @param {string} type 'plan' or 'competency'.
     * @param {string} selector The part, inside the toolbar.
     * @return {HTMLElement|null}
     */
    function linePart(container, type, selector) {
        const toolbar = lineToolbar(container, type);
        return toolbar ? toolbar.querySelector(selector) : null;
    }

    /**
     * The search field of one section, or null where the search is off.
     *
     * @param {HTMLElement} container Block container.
     * @param {string} type 'plan' or 'competency'.
     * @return {HTMLInputElement|null}
     */
    function searchField(container, type) {
        return container.querySelector('.dims-line-input[data-search-type="' + type + '"]');
    }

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
     * so the Active pill is drawn whenever the learner has an active plan (hasactiveplans).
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
     * Push the plan status pills, the scope of the plans' line: Active, In review, Completed.
     *
     * Every bucket is written, so the line measures its widest scope whatever the counts (the
     * contract's folding rule); a bucket that is not a choice is written hidden. A single bucket is
     * not a choice, so the scope is drawn only where two qualify.
     *
     * The count is the number of plan cards the bucket shows. An active plan whose template shows
     * competency cards adds none, so the Active pill is drawn without a number when its count is 0:
     * "Active 0" above a list of competency cards would be wrong.
     *
     * @param {Array} html Markup accumulator, appended in place.
     * @param {Object} state Application state.
     * @param {Object} labels Localized labels.
     * @return {boolean} Whether the scope is a choice, and so drawn.
     */
    function renderStatusPills(html, state, labels) {
        const buckets = [
            {key: 'active', label: labels.statusactive},
            {key: 'review', label: labels.statusreview},
            {key: 'complete', label: labels.statuscomplete}
        ];
        const offered = buckets.filter((bucket) => bucketOffered(state, bucket.key));

        html.push('<div class="dims-filter-tabs-wrapper" data-filter-group="planstatus">');
        html.push('<div class="dims-filter-tabs" role="radiogroup" aria-label="'
            + escapeHtml(labels.statusfilter || labels.filterbyplan || '') + '">');
        buckets.forEach((bucket) => {
            const isSelected = state.planStatus === bucket.key;
            const isBusy = state.statusLoading === bucket.key;
            const count = state.planCounts[bucket.key] || 0;
            let suffix = '';
            if (isBusy) {
                suffix = ' <i class="fa fa-spinner fa-spin dims-status-spinner" aria-hidden="true"></i>';
            } else if (count > 0) {
                suffix = ' <span class="dims-filter-count">' + count + '</span>';
            }
            html.push('<button type="button" class="dims-filter-tab dims-status-filter-btn'
                + (isSelected ? ' active' : '') + '" role="radio" aria-checked="'
                + (isSelected ? 'true' : 'false') + '" tabindex="' + (isSelected ? '0' : '-1')
                + '" aria-busy="' + (isBusy ? 'true' : 'false')
                + '" data-status-filter="' + bucket.key + '"'
                + (offered.indexOf(bucket) < 0 ? ' hidden' : '') + '>'
                + escapeHtml(bucket.label || bucket.key)
                + suffix
                + '</button>');
        });
        html.push('</div></div>');

        return offered.length >= 2;
    }

    /**
     * The accessible name of one tag group of a section, and the group's words on its chips.
     *
     * The admin-configured custom-field name ("Year") when there is one, so each radiogroup or
     * select has a unique, meaningful name (WCAG 2.4.6, 4.1.2); the section's own filter label
     * otherwise.
     *
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     * @param {string} tag 'tag1' or 'tag2'.
     * @param {Object} labels Localized labels.
     * @return {string}
     */
    function tagLabel(state, type, tag, labels) {
        const settings = state.filterSettings[type] || {};
        const groupLabel = type === 'plan'
            ? (labels.filterbyplan || labels.filterall)
            : (labels.filterbycompetency || labels.filterall);
        return settings[tag + 'label'] || groupLabel;
    }

    /**
     * The tag groups a section offers: each enabled tag with at least one value among its cards.
     *
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     * @param {Array} cards The section's cards.
     * @return {Array} Entries of {tag, field, mode, values}.
     */
    function tagGroups(state, type, cards) {
        const settings = state.filterSettings[type] || {};
        return ['tag1', 'tag2'].filter((tag) => settings[tag + 'enabled']).map((tag) => ({
            tag: tag,
            field: type + '_' + tag,
            mode: settings[tag + 'displaymode'] === 'dropdown' ? 'dropdown' : 'tabs',
            values: getUniqueTagValues(cards, tag)
        })).filter((group) => group.values.length > 0);
    }

    /**
     * Build the dataset's part of one section's filter line: the status pills of its scope (plans
     * only) and the tag groups of its Filters panel.
     *
     * The line itself is the server's (templates/filter_line.mustache); this is the only definition
     * of the pills and the groups. Every pill set is a radiogroup of radio buttons carrying
     * aria-checked, not a tablist, which would need a tabpanel for each tab. A tag group in
     * dropdown mode is a native select. Each option carries a count, filled by
     * syncFilterActiveState(), and an option that would leave nothing is hidden unless chosen.
     *
     * @param {HTMLElement} container Block container.
     * @param {string} type 'plan' or 'competency'.
     * @param {Array} cards The type's cards, whose tag values become the tag filter options.
     * @param {Object} state Application state.
     * @param {Object} labels Localized labels.
     */
    function renderFilterControls(container, type, cards, state, labels) {
        const scope = linePart(container, type, '[data-region="dims-line-scope"]');
        if (scope) {
            const pills = [];
            const offered = renderStatusPills(pills, state, labels);
            FilterTabsNav.destroyAll(scope);
            scope.innerHTML = pills.join('');
            scope.hidden = !offered;
            FilterTabsNav.initAll(scope, {labels: labels});
        }

        const host = container.querySelector('.dims-filters-host[data-filters-type="' + type + '"]');
        if (!host) {
            return;
        }
        const html = [];
        tagGroups(state, type, cards).forEach((group) => {
            const selectedValue = state.activeFilters[group.field] || '';
            const fieldLabel = tagLabel(state, type, group.tag, labels);
            const labelid = host.closest('[data-region="dims-line-panel"]').id + '-' + group.tag;
            html.push('<div class="dims-line-group" data-filter-group="' + group.field + '">');
            html.push('<span class="dims-line-grouplabel" id="' + labelid + '">' + escapeHtml(fieldLabel) + '</span>');
            if (group.mode === 'tabs') {
                html.push('<div class="dims-filter-tabs-wrapper">');
                html.push('<div class="dims-filter-tabs" role="radiogroup" aria-labelledby="' + labelid + '">');
                html.push('<button type="button" class="dims-filter-tab dims-tag-filter-btn' + (selectedValue === '' ? ' active' : '')
                    + '" role="radio" aria-checked="' + (selectedValue === '' ? 'true' : 'false')
                    + '" tabindex="' + (selectedValue === '' ? '0' : '-1')
                    + '" data-filter-field="' + group.field + '" data-filter-value="">' + escapeHtml(labels.filterall)
                    + ' <span class="dims-filter-count" data-filter-count></span></button>');
                group.values.forEach((value) => {
                    const isSelected = selectedValue === value;
                    html.push('<button type="button" class="dims-filter-tab dims-tag-filter-btn' + (isSelected ? ' active' : '')
                        + '" role="radio" aria-checked="' + (isSelected ? 'true' : 'false')
                        + '" tabindex="' + (isSelected ? '0' : '-1')
                        + '" data-filter-field="' + group.field + '" data-filter-value="' + escapeHtml(value) + '">'
                        + escapeHtml(value) + ' <span class="dims-filter-count" data-filter-count></span></button>');
                });
                html.push('</div></div>');
            } else {
                html.push('<select class="dims-filter-select" data-filter-field="' + group.field
                    + '" aria-labelledby="' + labelid + '">');
                html.push('<option value=""' + (selectedValue === '' ? ' selected' : '') + ' data-label="'
                    + escapeHtml(labels.filterall) + '">' + escapeHtml(labels.filterall) + '</option>');
                group.values.forEach((value) => {
                    const isSelected = selectedValue === value;
                    html.push('<option value="' + escapeHtml(value) + '"' + (isSelected ? ' selected' : '') + ' data-label="'
                        + escapeHtml(value) + '">' + escapeHtml(value) + '</option>');
                });
                html.push('</select>');
            }
            html.push('</div>');
        });

        FilterTabsNav.destroyAll(host);
        host.innerHTML = html.join('');
        // Initialize horizontal-scrolling tab navigation. Pass labels so
        // paddle aria-labels can be localized (WCAG 3.1.2).
        FilterTabsNav.initAll(host, {labels: labels});
        const slot = linePart(container, type, '[data-region="dims-line-filters"]');
        if (slot) {
            slot.hidden = html.length === 0;
        }
    }

    /**
     * Bring one section's star in line with the state: drawn while favourites are on and the section
     * holds a favourite, and for the plans only in the active bucket, whose cards alone carry a star;
     * pressed while the section shows its favourites alone.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     */
    function syncStar(container, state, type) {
        const star = linePart(container, type, '[data-region="dims-line-star"]');
        if (!star) {
            return;
        }
        const favCount = type === 'plan' ? state.favouriteCountPlan : state.favouriteCountCompetency;
        star.hidden = !state.favouritesEnabled || favCount <= 0 || (type === 'plan' && state.planStatus !== 'active');
        const pressed = !!state.favouriteFilterActive[type];
        star.setAttribute('aria-pressed', pressed ? 'true' : 'false');
        const icon = star.querySelector('i');
        if (icon) {
            icon.className = 'fa ' + (pressed ? 'fa-star' : 'fa-star-o');
        }
        const count = star.querySelector('[data-fav-count]');
        if (count) {
            count.textContent = String(favCount);
        }
    }

    function syncFilterActiveState(container, state) {
        // Tag-value radios. Each radiogroup keeps a single tab stop: the
        // currently checked radio gets tabindex="0", the others tabindex="-1"
        // (roving tabindex pattern, WCAG 2.1.1 + 2.4.3). Each carries the count
        // of the section's cards it would show, the section's search applied,
        // and one that would show none is hidden unless it is the chosen one.
        container.querySelectorAll('.dims-filter-tab.dims-tag-filter-btn').forEach(function(tab) {
            var field = tab.dataset.filterField;
            var value = tab.dataset.filterValue || '';
            var isActive = (state.activeFilters[field] || '') === value;
            var type = field.split('_')[0];
            var changes = {};
            changes[field] = value;
            var count = countWith(state, type, changes, true);
            tab.classList.toggle('active', isActive);
            tab.setAttribute('aria-checked', isActive ? 'true' : 'false');
            tab.setAttribute('tabindex', isActive ? '0' : '-1');
            tab.hidden = value !== '' && count === 0 && !isActive;
            var badge = tab.querySelector('[data-filter-count]');
            if (badge) {
                badge.textContent = String(count);
            }
        });

        container.querySelectorAll('.dims-filter-select').forEach(function(select) {
            var field = select.dataset.filterField;
            var type = field.split('_')[0];
            select.value = state.activeFilters[field] || '';
            Array.prototype.forEach.call(select.options, function(option) {
                var changes = {};
                changes[field] = option.value;
                var count = countWith(state, type, changes, true);
                option.textContent = (option.dataset.label || option.value) + ' (' + count + ')';
                option.hidden = option.value !== '' && count === 0 && !option.selected;
            });
        });

        TYPES.forEach(function(type) {
            syncStar(container, state, type);
            var badge = linePart(container, type, '[data-region="dims-line-badge"]');
            if (badge) {
                var count = activeTagCount(state, type);
                badge.textContent = String(count);
                badge.hidden = count === 0;
            }
        });

        // Update the animated indicator position in all tab nav instances.
        FilterTabsNav.updateAll(container);
    }

    /**
     * Show or hide the "Clear filters" button of each section's panel: shown while a tag filter of
     * that section is in force.
     */
    function updateClearFilterButtons(container, state) {
        container.querySelectorAll('.dims-clear-filters-btn').forEach(function(btn) {
            var clearType = btn.dataset.clearType;
            btn.style.display = activeTagCount(state, clearType) > 0 ? '' : 'none';
        });
    }

    /**
     * Show each section's filter line once it has something to filter, and bring it in line with
     * the list just applied (block_dimensions/filter_line repaint()).
     *
     * The plans' line shows while its scope is a choice, a bucket is loading or the bucket on
     * screen holds plan cards; the competencies' line while there are competency cards. Nothing
     * shows before the session's first dataset.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     */
    function syncLines(container, state) {
        const lines = LINES.get(container) || {};
        TYPES.forEach((type) => {
            const toolbar = lineToolbar(container, type);
            if (!toolbar) {
                return;
            }
            let has;
            if (type === 'plan') {
                const scope = toolbar.querySelector('[data-region="dims-line-scope"]');
                has = (!!scope && !scope.hidden) || !!state.statusLoading || state.rawDataset.plancards.length > 0;
            } else {
                has = state.rawDataset.competencycards.length > 0;
            }
            toolbar.hidden = !state.datasetReady || !has;
            if (toolbar.hidden && lines[type]) {
                lines[type].closePanel(false);
                lines[type].closeSearch(false);
            }
            if (lines[type]) {
                lines[type].repaint();
            }
        });
    }

    /**
     * Bring every control of the two lines in line with the state, without drawing the cards again.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     */
    function syncControls(container, state) {
        syncFilterActiveState(container, state);
        updateClearFilterButtons(container, state);
        syncLines(container, state);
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
     * Whether a section may say that no card matched.
     *
     * Not before the session's first dataset, nor while its status bucket is loading, a ghost card
     * offers more of its items, or a load on its way can still add cards (see
     * groupLoadCanAddCards()); nor while it has no card at all and is known to miss some, which is
     * where a load of the rest that failed leaves it. The visible lines and the results announcement all ask here, so they
     * cannot disagree.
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
        const misses = !state.fullDatasetLoaded[type] && (type === 'plan'
            ? state.hasnonfavouriteplans && state.planStatus === 'active' : state.hasnonfavouritecompetencies);
        if (misses && cardsOf(state.rawDataset, type).length === 0) {
            return false;
        }
        return !groupLoadCanAddCards(state, type);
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
     * The pending results announcement of each block, keyed by its container, so that two blocks
     * on one page do not cancel each other's.
     */
    const resultsAnnounceTimers = new WeakMap();

    /**
     * Announce the filtered results count to assistive technology via the
     * aria-live region in summary.mustache (WCAG 4.1.3). Debounced so rapid
     * input (typing in search) doesn't spam the screen reader.
     */
    function announceResults(container, state, labels) {
        const region = container.querySelector('[data-results-status]');
        if (!region) {
            return;
        }
        clearTimeout(resultsAnnounceTimers.get(container));
        resultsAnnounceTimers.set(container, setTimeout(function() {
            // The grid of a bucket still loading counts no plan: the render that follows the response
            // announces the real count. Before the first dataset both counts are zero; see canClaimNoResult().
            if (state.statusLoading) {
                return;
            }
            const planCount = state.filteredDataset.plancards.length;
            const compCount = state.filteredDataset.competencycards.length;
            let message;
            if (planCount === 0 && compCount === 0) {
                // The announcement speaks for the whole block, so both sections must have a result.
                if (!TYPES.every((type) => canClaimNoResult(container, state, type))) {
                    return;
                }
                message = labels.resultsnonefound || '';
            } else {
                message = (labels.resultsfound || '')
                    .replace('{$a->plans}', String(planCount))
                    .replace('{$a->competencies}', String(compCount));
            }
            // Clear then set on next frame so identical messages still fire.
            region.textContent = '';
            requestAnimationFrame(function() {
                region.textContent = message;
            });
        }, 600));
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
     * Escape a data attribute value for a double-quoted attribute selector.
     *
     * Tag filter values are the options of an admin-defined custom field, so they can hold a quote
     * or a backslash, which would make querySelector() throw.
     *
     * @param {string} value Attribute value as read from the dataset.
     * @return {string}
     */
    const selectorValue = (value) => CSS.escape(String(value));

    /**
     * Capture an identifier for the currently focused element inside the block
     * so focus can be restored after a DOM rebuild (WCAG 2.4.3).
     * @return {Object|null}
     */
    function captureFocusKey(container) {
        const active = document.activeElement;
        if (!active || !container.contains(active)) {
            return null;
        }
        if (active.matches('.dims-status-filter-btn[data-status-filter]')) {
            /* Focus goes to the pill the rebuilt group checks, the group's one tab stop, rather
               than to the pill that had it: that one stays unchecked when it was clicked while
               another bucket was loading, or when its bucket failed to load. */
            return {selector: '.dims-status-filter-btn[aria-checked="true"]'};
        }
        if (active.matches('.dims-filter-tab[data-filter-field]')) {
            const field = selectorValue(active.dataset.filterField);
            const value = selectorValue(active.dataset.filterValue || '');
            return {selector: '.dims-filter-tab[data-filter-field="' + field + '"][data-filter-value="' + value + '"]'};
        }
        if (active.matches('.dims-clear-filters-btn[data-clear-type]')) {
            return {selector: '.dims-clear-filters-btn[data-clear-type="' + selectorValue(active.dataset.clearType) + '"]'};
        }
        if (active.matches('.dims-filter-select[data-filter-field]')) {
            return {selector: '.dims-filter-select[data-filter-field="' + selectorValue(active.dataset.filterField) + '"]'};
        }
        return null;
    }

    function restoreFocus(container, focusKey, fallbackSelector) {
        if (!focusKey) {
            return;
        }
        const target = container.querySelector(focusKey.selector);
        if (target) {
            target.focus({preventScroll: true});
            return;
        }
        if (fallbackSelector) {
            const fallback = container.querySelector(fallbackSelector);
            if (fallback) {
                fallback.focus({preventScroll: true});
            }
        }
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
     * Empty a section that shows no result: its line's own "Clear all", which also takes the focus to
     * the search, since the button pressed goes with the message it sits in.
     *
     * @param {HTMLElement} container Block container.
     * @param {string} type 'plan' or 'competency'.
     */
    function clearSection(container, type) {
        const sectionLine = (LINES.get(container) || {})[type];
        if (sectionLine) {
            sectionLine.clearAll();
        }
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
     * favourites; with none left, to the section's own star, else to the block.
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
        const lineStar = container.querySelector('[data-fav-star="' + type + '"]');
        if (item) {
            item.querySelector('.dims-fav-btn').focus({preventScroll: true});
        } else if (lineStar && !lineStar.hidden) {
            lineStar.focus({preventScroll: true});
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

            // The line's star is updated in place, never rebuilt, so the focus stays on the card's
            // star the user just activated (WCAG 2.4.3).
            updateFavouriteCounts(state);
            syncStar(container, state, itemtype);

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

        // If the filter bar is about to be rebuilt, capture the focused
        // element so we can restore focus after innerHTML replacement
        // (WCAG 2.4.3 — Focus Order).
        const focusKey = !state.filtersRendered ? captureFocusKey(container) : null;

        if (!state.filtersRendered) {
            renderFilterControls(container, 'plan', state.rawDataset.plancards, state, options.labels);
            renderFilterControls(container, 'competency', state.rawDataset.competencycards, state, options.labels);
            state.filtersRendered = true;
        }

        syncFilterActiveState(container, state);
        updateClearFilterButtons(container, state);

        if (focusKey) {
            restoreFocus(container, focusKey, '.dims-line-input');
        }
        syncLines(container, state);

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

            // Announce filtered results count via aria-live (WCAG 4.1.3).
            announceResults(container, state, options.labels);
            // The cards are drawn now, so the suggestions can offer them.
            syncLines(container, state);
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
     * empty block that looks broken. It draws as many cards as the bucket's pill counts, up to three.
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
     * the star up it would sit beside a count the grid does not hold, with nothing to load the
     * missing plans. Three cases leave the filter off, and the rest of the list is fetched instead
     * (see loadWhatFavouritesLeftOut()): a search, which runs over every card; favourites being
     * disabled, when neither the star nor its ghost card is drawn; and a learner with no favourite
     * plan, whose load of the rest failed.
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
     * exception is a kept active list still missing plans that nothing on screen would offer, under
     * a search or with favourites disabled: those plans are fetched; see showBucketCards().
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
        state.filtersRendered = false;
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
           new pill: any render in between (a competency load, a search) would otherwise draw them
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
            state.filtersRendered = false;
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
               favourites filter also stays off when a response disabled favourites meanwhile; see
               state.applySharedMetadata(), and when the last favourite plan was released meanwhile:
               no star would be drawn to leave the filter by. */
            const searched = state.normalizedSearch.plan !== '' && state.normalizedSearch.plan !== previousSearch;
            const filters = searched ? {favourite: false, tag1: '', tag2: ''} : previousFilters;
            state.favouriteFilterActive.plan = filters.favourite && state.favouritesEnabled && state.favouriteCountPlan > 0;
            /* eslint-disable camelcase */
            state.activeFilters.plan_tag1 = filters.tag1;
            state.activeFilters.plan_tag2 = filters.tag2;
            /* eslint-enable camelcase */
            state.filtersRendered = false;
            state.cardsRendered.plan = false;
            rerender(container, state, options);
            // This error is the bucket's own: a load of the rest that lands does not take it away.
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
     * the grid alone. A response that disables favourites makes this fetch next whatever list is
     * still missing cards, and the returned promise waits for that too; see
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
                state.filtersRendered = false;
                rerender(container, state, options);
                if (state.restFailed && !leftOut(state).plans && !leftOut(state).competencies) {
                    // What an earlier load could not bring is here now, and so its error is no longer true.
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
     * A section under its star has its ghost card for that. The star is up, with cards still missing,
     * under a search, which runs over every card; once a response disables favourites, when
     * state.applySharedMetadata() drops both stars and no ghost card is drawn; and after a load of the
     * rest that failed. Only the active bucket can miss plans, so while favourites are on they wait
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

        state.filtersRendered = false;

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
        syncControls(container, state);
    }

    /**
     * Read each section's search field into the state; a section without a field searches nothing.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     */
    function readSearch(container, state) {
        TYPES.forEach((type) => {
            const field = searchField(container, type);
            state.searchTerm[type] = field ? field.value.trim() : '';
            state.normalizedSearch[type] = normalizeText(state.searchTerm[type]);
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
        readSearch(container, state);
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
                readSearch(container, state);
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
        syncFilterActiveState(container, state);
        applyVisibility(container, favType,
            favType === 'plan' ? state.filteredDataset.plancards : state.filteredDataset.competencycards);
        updateClearFilterButtons(container, state);
        renderGhostCards(container, state, options.labels);
        updateEmptyState(container, state, options.labels);
        syncLines(container, state);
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
        if (!bucket || bucket === state.planStatus || state.statusLoading) {
            return;
        }
        options.openstatus = bucket;
        // A choice that could not be kept is still made: it holds for this page.
        UserRepository.setUserPreference('block_dimensions_planstatus', bucket).catch(() => null);
        pickStatus(container, state, options, bucket);
    }

    /**
     * Release every tag filter of a section: the panel's "Clear filters", "Clear all" and the chips.
     *
     * @param {Object} state Application state.
     * @param {string} type 'plan' or 'competency'.
     */
    function clearTags(state, type) {
        state.activeFilters[type + '_tag1'] = '';
        state.activeFilters[type + '_tag2'] = '';
    }

    /**
     * Arm the filter line of each section (block_dimensions/filter_line), with the hooks it applies
     * filters through.
     *
     * Every count a suggestion offers is taken without the section's typed text, since choosing it
     * empties the field first; a bucket offers the server's count of its plan cards. A filter in
     * force, or one that would leave nothing, is not offered.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state.
     * @param {Object} options Init options.
     */
    function armLines(container, state, options) {
        const lines = {};
        TYPES.forEach((type) => {
            const toolbar = lineToolbar(container, type);
            if (!toolbar) {
                return;
            }
            const labels = options.labels || {};
            const cards = (filtered) => {
                const dataset = filtered ? state.filteredDataset : state.rawDataset;
                return type === 'plan' ? dataset.plancards : dataset.competencycards;
            };
            lines[type] = FilterLine.create(toolbar, {
                filters: () => {
                    const found = [];
                    toolbar.querySelectorAll('.dims-status-filter-btn[data-status-filter]').forEach((pill) => {
                        if (!pill.hidden && pill.getAttribute('aria-checked') !== 'true' && !state.statusLoading) {
                            const count = state.planCounts[pill.dataset.statusFilter] || 0;
                            found.push({
                                label: labels['status' + pill.dataset.statusFilter] || pill.textContent.trim(),
                                group: labels.statusfilter || '',
                                count: count > 0 ? count : null,
                                apply: () => chooseStatus(container, state, options, pill.dataset.statusFilter)
                            });
                        }
                    });
                    const star = toolbar.querySelector('[data-region="dims-line-star"]');
                    if (star && !star.hidden && star.getAttribute('aria-pressed') !== 'true') {
                        const count = countWith(state, type, {favourite: true}, false);
                        if (count > 0) {
                            found.push({label: star.title, group: '', count: count, apply: () => star.click()});
                        }
                    }
                    tagGroups(state, type, cards(false)).forEach((group) => {
                        const words = tagLabel(state, type, group.tag, labels);
                        group.values.forEach((value) => {
                            if (state.activeFilters[group.field] === value) {
                                return;
                            }
                            const changes = {};
                            changes[group.field] = value;
                            const count = countWith(state, type, changes, false);
                            if (count > 0) {
                                found.push({label: value, group: words, count: count, apply: () => {
                                    state.activeFilters[group.field] = value;
                                    rerender(container, state, options);
                                }});
                            }
                        });
                    });
                    return found;
                },
                chips: () => tagGroups(state, type, cards(false))
                    .filter((group) => !!state.activeFilters[group.field])
                    .map((group) => ({
                        key: group.field,
                        label: state.activeFilters[group.field],
                        release: () => {
                            state.activeFilters[group.field] = '';
                            rerender(container, state, options);
                        }
                    })),
                items: () => {
                    const list = container.querySelector('[data-cards-type="' + type + '"]');
                    return cards(true).map((card) => ({
                        label: card.name || '',
                        element: list ? list.querySelector('li[data-card-id="' + selectorValue(String(card.id)) + '"]') : null
                    })).filter((item) => !!item.element);
                },
                openItem: (element) => {
                    const link = cardLink(element);
                    if (link) {
                        link.focus();
                    }
                    element.scrollIntoView({block: 'nearest'});
                },
                dropTerm: () => {
                    clearTimeout(searchTimers.get(container));
                    runSearch(container, state, options);
                },
                clearAll: () => {
                    clearTags(state, type);
                    rerender(container, state, options);
                },
                shown: () => cards(true).length
            });
        });
        LINES.set(container, lines);
    }

    /** Each block's pending search, keyed by its container: both fields share one debounce. */
    const searchTimers = new WeakMap();

    function bindEvents(container, state, options) {
        // Both sections' fields share one debounce, so a text typed in each at once is one fetch.
        TYPES.forEach((type) => {
            const field = searchField(container, type);
            if (!field) {
                return;
            }
            field.addEventListener('input', () => {
                clearTimeout(searchTimers.get(container));
                searchTimers.set(container, setTimeout(() => runSearch(container, state, options), 120));
            });
        });

        // One delegated click handler for the cards and the filter lines.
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

            // Handle a status pill click: swap the plan grid to that bucket.
            const statusBtn = e.target.closest('.dims-status-filter-btn');
            if (statusBtn) {
                e.preventDefault();
                chooseStatus(container, state, options, statusBtn.dataset.statusFilter);
                return;
            }

            // Handle "Clear filters" in a section's panel: its tag filters, not its star.
            const clearBtn = e.target.closest('.dims-clear-filters-btn');
            if (clearBtn) {
                e.preventDefault();
                clearTags(state, clearBtn.dataset.clearType);
                state.filtersRendered = false;
                rerender(container, state, options);
                return;
            }

            // Handle "Clear filters" under a section with no result.
            const sectionClear = e.target.closest('[data-empty-clear]');
            if (sectionClear) {
                e.preventDefault();
                clearSection(container, sectionClear.dataset.emptyClear);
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

            // Handle a section's favourites star.
            const star = e.target.closest('[data-fav-star]');
            if (star) {
                e.preventDefault();
                pressStar(container, state, options, star.dataset.favStar);
                return;
            }

            // Handle tag filter tab clicks.
            const tab = e.target.closest('.dims-filter-tab.dims-tag-filter-btn');
            if (!tab) {
                return;
            }

            state.activeFilters[tab.dataset.filterField] = tab.dataset.filterValue || '';
            rerender(container, state, options);
        });

        container.addEventListener('change', (e) => {
            const select = e.target.closest('.dims-filter-select');
            if (!select) {
                return;
            }

            state.activeFilters[select.dataset.filterField] = select.value || '';
            rerender(container, state, options);
        });

        const retryButton = container.querySelector('.dims-error-retry');
        if (retryButton) {
            retryButton.addEventListener('click', () => {
                // The retry hides the error box the button sits in, which would drop focus to the
                // document body (WCAG 2.4.3).
                if (document.activeElement === retryButton) {
                    focusBlock(container);
                }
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
        state.filtersRendered = false;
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
     * Bumping the render token stops a card list still being rendered in batches. The status pills
     * and the panels' tag groups go with the dataset they were built from, and the lines are hidden
     * until the new dataset lands, so nothing left on screen can start a request for the session
     * being replaced.
     *
     * @param {HTMLElement} container Block container.
     * @param {Object} state Application state, already reset by resetSession().
     * @param {Object} labels Localized labels.
     */
    function resetView(container, state, labels) {
        container.dataset.renderToken = String(++state.renderToken);
        container.querySelectorAll('.dims-filters-host, [data-region="dims-line-scope"]').forEach((host) => {
            FilterTabsNav.destroyAll(host);
            host.innerHTML = '';
        });
        syncLines(container, state);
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
     * is read from the input, which may hold one on a retry or when the browser put a value back.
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

        readSearch(container, state);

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
        armLines(container, state, safeOptions);
        loadData(container, state, safeOptions);
    }

    return {init: init};
});
