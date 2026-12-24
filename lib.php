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
 * Library callbacks for block_dimensions.
 *
 * @package    block_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

use block_dimensions\local\dataset_provider;

/**
 * The preferences the block keeps, which core lets only their owner change.
 *
 * @return array Preference name => definition.
 */
function block_dimensions_user_preferences(): array {
    return [
        'block_dimensions_planstatus' => [
            'type' => PARAM_ALPHA,
            'null' => NULL_NOT_ALLOWED,
            'default' => dataset_provider::BUCKET_ACTIVE,
            'choices' => [
                dataset_provider::BUCKET_ACTIVE,
                dataset_provider::BUCKET_REVIEW,
                dataset_provider::BUCKET_COMPLETE,
            ],
            'permissioncallback' => [\core_user::class, 'is_current_user'],
        ],
    ];
}

/**
 * The icons of the filter bars that core has no glyph for, mapped to Font Awesome.
 *
 * @return array Icon name => Font Awesome class.
 */
function block_dimensions_get_fontawesome_icon_map(): array {
    return \block_dimensions\local\dimensionskit\assets::icon_map();
}
