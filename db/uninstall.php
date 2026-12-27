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
 * Uninstall hook for block_dimensions.
 *
 * @package    block_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Remove data this plugin stored outside its own tables.
 *
 * Favourites live in the core 'favourite' table under this plugin's
 * component name, and the last plan status chosen in 'user_preferences';
 * core's uninstall_plugin() purges neither.
 *
 * @return bool
 */
function xmldb_block_dimensions_uninstall() {
    global $DB;

    $DB->delete_records('favourite', ['component' => 'block_dimensions']);
    $DB->delete_records('user_preferences', ['name' => 'block_dimensions_planstatus']);

    return true;
}
