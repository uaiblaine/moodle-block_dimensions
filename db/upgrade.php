<?php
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
 * Upgrade steps for block_dimensions.
 *
 * @package    block_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Upgrade the block.
 *
 * @param int $oldversion The version being upgraded from.
 * @return bool
 */
function xmldb_block_dimensions_upgrade($oldversion) {
    if ($oldversion < 2026100518) {
        // How a tag filter is drawn follows from its number of options: the choice is no setting any more.
        foreach (['plan', 'competency'] as $type) {
            foreach (['tag1', 'tag2'] as $tag) {
                unset_config("{$type}_{$tag}_displaymode", 'block_dimensions');
            }
        }

        upgrade_block_savepoint(true, 2026100518, 'dimensions');
    }

    return true;
}
