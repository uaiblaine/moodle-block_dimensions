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
 * The filter bar of one section: the kit's bar (js/esm/src/kit.ts) over the element the server drew.
 *
 * The bar draws what it is given and calls back; filters.js keeps what is in force and filters the cards. The kit is
 * fetched on its own, so the cards never wait for it, and a kit that cannot be fetched costs the bar alone. Until the
 * bar is drawn the element holds the server's skeleton.
 *
 * @module     block_dimensions/filter_bar
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define(['core/pending'], function(Pending) {

    /** @type {String} The attribute the kit reads the bar's first data from. */
    const PROPS = 'data-block-dimensions-kit-props';

    /**
     * Fetch the kit.
     *
     * @return {Promise} The kit's module.
     */
    const fetchKit = () => new Promise((resolve, reject) => {
        require(['core/esm!@moodle/lms/block_dimensions/bundle'], resolve, reject);
    });

    /**
     * Arm the bar of one section.
     *
     * @param {HTMLElement} element The element the bar is drawn in.
     * @param {Object} callbacks What the page does with each press; see the kit's mount().
     * @return {Object} draw(data) and hide().
     */
    const create = (element, callbacks) => {
        let kit = null;
        let handle = null;
        let data = null;

        /**
         * Draw the bar with the data there is, once there are both a kit and data.
         *
         * @return {void}
         */
        const paint = () => {
            if (!kit || !data) {
                return;
            }
            element.hidden = false;
            if (handle) {
                handle.update(data);
            } else {
                element.setAttribute(PROPS, JSON.stringify(data));
                handle = kit.mount(element, callbacks);
                element.removeAttribute(PROPS);
            }
        };

        /**
         * Take the bar, or the skeleton, off the page.
         *
         * @return {void}
         */
        const hide = () => {
            data = null;
            element.hidden = true;
            if (handle) {
                handle.unmount();
                handle = null;
            }
        };

        const pending = new Pending('block_dimensions/filter_bar:kit');
        fetchKit().then((module) => {
            kit = module;
            paint();
            return null;
        }).catch(() => hide()).then(() => pending.resolve()).catch(() => null);

        return {
            /**
             * Draw the bar with this data.
             *
             * @param {Object} fresh The bar's whole data.
             * @return {void}
             */
            draw: (fresh) => {
                data = fresh;
                paint();
            },
            hide,
        };
    };

    return {create};
});
