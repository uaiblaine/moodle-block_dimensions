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
 * External API to get block_dimensions dataset.
 *
 * @package    block_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace block_dimensions\external;

use block_dimensions\local\dataset_provider;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;

/**
 * External API to get block_dimensions dataset.
 *
 * @package    block_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class get_block_dataset extends external_api {
    /**
     * Define input parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters() {
        return new external_function_parameters([
            'favouritesonly' => new external_value(
                PARAM_BOOL,
                'If true and favourites are enabled, only return favourited items',
                VALUE_DEFAULT,
                false
            ),
            'loadgroup' => new external_value(
                PARAM_ALPHA,
                'Limit card building to a single group: "plan", "competency", or empty string for both',
                VALUE_DEFAULT,
                ''
            ),
            'planstatus' => new external_value(
                PARAM_ALPHA,
                'Status bucket to build plan cards for: "active", "review", "complete", or empty'
                    . ' to let the block open on the first bucket that has plans',
                VALUE_DEFAULT,
                ''
            ),
        ]);
    }

    /**
     * Build the plan and competency card dataset for the current user.
     *
     * With competencies disabled site-wide the dataset comes back empty rather than as an error.
     *
     * @param bool $favouritesonly Whether only favourites should be returned; ignored while favourites are disabled.
     * @param string $loadgroup Limit card building: 'plan', 'competency', or '' for both.
     * @param string $planstatus Status bucket to build, or '' to open on the first one with plans.
     * @return array<string, mixed>
     */
    public static function execute(
        bool $favouritesonly = false,
        string $loadgroup = '',
        string $planstatus = ''
    ) {
        global $USER;

        $params = self::validate_parameters(self::execute_parameters(), [
            'favouritesonly' => $favouritesonly,
            'loadgroup' => $loadgroup,
            'planstatus' => $planstatus,
        ]);
        $favouritesonly = (bool) $params['favouritesonly'];
        $loadgroup = $params['loadgroup'];
        $planstatus = $params['planstatus'];

        // Validate loadgroup value.
        if ($loadgroup !== '' && $loadgroup !== 'plan' && $loadgroup !== 'competency') {
            throw new \invalid_parameter_exception('loadgroup must be "", "plan", or "competency"');
        }

        /* Validate the status bucket the same way, rather than silently serving another one.
           The empty string is the block's own first load, where the server picks the bucket. */
        if ($planstatus !== '' && !dataset_provider::is_bucket($planstatus)) {
            throw new \invalid_parameter_exception('planstatus must be "active", "review", "complete" or empty');
        }

        require_login();
        if (isguestuser()) {
            throw new \moodle_exception('noguest');
        }

        $uiconfig = dataset_provider::get_ui_config();

        if (!get_config('core_competency', 'enabled')) {
            return [
                'planstatus' => $planstatus,
                'plancounts' => [
                    'active' => 0,
                    'review' => 0,
                    'complete' => 0,
                ],
                'hasactiveplans' => false,
                'hasplancards' => false,
                'hascompetencies' => false,
                'plancards' => [],
                'competencycards' => [],
                'filtersettings' => $uiconfig['filtersettings'],
                'favouritesenabled' => $uiconfig['favouritesenabled'],
                'totalplans' => 0,
                'totalcompetencies' => 0,
                'hasnonfavouriteplans' => false,
                'hasnonfavouritecompetencies' => false,
            ];
        }

        $usercontext = \context_user::instance($USER->id);
        self::validate_context($usercontext);

        $provider = new dataset_provider((int)$USER->id);
        $dataset = $provider->get_dataset($favouritesonly, $loadgroup, $planstatus);

        return [
            'planstatus' => $dataset['planstatus'],
            'plancounts' => $dataset['plancounts'],
            'hasactiveplans' => $dataset['hasactiveplans'],
            'hasplancards' => $dataset['hasplancards'],
            'hascompetencies' => $dataset['hascompetencies'],
            'plancards' => $dataset['plancards'],
            'competencycards' => $dataset['competencycards'],
            'filtersettings' => $uiconfig['filtersettings'],
            'favouritesenabled' => $uiconfig['favouritesenabled'],
            'totalplans' => $dataset['totalplans'],
            'totalcompetencies' => $dataset['totalcompetencies'],
            'hasnonfavouriteplans' => $dataset['hasnonfavouriteplans'],
            'hasnonfavouritecompetencies' => $dataset['hasnonfavouritecompetencies'],
        ];
    }

    /**
     * Return structure.
     *
     * @return external_single_structure
     */
    public static function execute_returns() {
        $cardtag = new external_single_structure([
            'value' => new external_value(PARAM_TEXT, 'Tag text shown on the card'),
        ]);

        $trailitem = new external_single_structure([
            'id' => new external_value(PARAM_INT, 'Competency id'),
            'planid' => new external_value(PARAM_INT, 'Plan id'),
            'shortname' => new external_value(PARAM_TEXT, 'Competency shortname'),
            'iscompleted' => new external_value(PARAM_BOOL, 'Whether the competency is completed'),
            'index' => new external_value(PARAM_INT, 'Index in the original trail list'),
            'url' => new external_value(PARAM_URL, 'View url'),
            'isfirst' => new external_value(PARAM_BOOL, 'First marker'),
            'islast' => new external_value(PARAM_BOOL, 'Last marker'),
        ]);

        $plancard = new external_single_structure([
            'id' => new external_value(PARAM_INT, 'Plan id'),
            'name' => new external_value(PARAM_TEXT, 'Plan name'),
            'url' => new external_value(PARAM_URL, 'Plan url'),
            'statuslabel' => new external_value(PARAM_TEXT, 'Status chip text, empty for an active plan'),
            'hasstatuslabel' => new external_value(PARAM_BOOL, 'Whether the card shows a status chip'),
            'iscompleteplan' => new external_value(PARAM_BOOL, 'Whether the plan is completed'),
            'isreviewplan' => new external_value(PARAM_BOOL, 'Whether the plan is waiting for or under review'),
            'showfavourite' => new external_value(
                PARAM_BOOL,
                'Whether the card offers the favourite toggle: favourites are enabled and the plan is active'
            ),
            'imageurl' => new external_value(PARAM_URL, 'Image url', VALUE_OPTIONAL),
            'hasimage' => new external_value(PARAM_BOOL, 'Has image'),
            'hastrail' => new external_value(PARAM_BOOL, 'Has trail'),
            'trail' => new external_multiple_structure($trailitem, 'Trail items'),
            'trailclickable' => new external_value(PARAM_BOOL, 'Trail clickable'),
            'competencycounttext' => new external_value(PARAM_TEXT, 'Competency count text'),
            'hasitemsbeforetrail' => new external_value(PARAM_BOOL, 'Has hidden items before trail'),
            'hasitemsaftertrail' => new external_value(PARAM_BOOL, 'Has hidden items after trail'),
            'bgcolor' => new external_value(PARAM_TEXT, 'Background color', VALUE_OPTIONAL),
            'hasbgcolor' => new external_value(PARAM_BOOL, 'Has background color'),
            'textcolor' => new external_value(PARAM_TEXT, 'Text color', VALUE_OPTIONAL),
            'hastextcolor' => new external_value(PARAM_BOOL, 'Has text color'),
            'tag1' => new external_value(PARAM_TEXT, 'Tag 1', VALUE_OPTIONAL),
            'hastag1' => new external_value(PARAM_BOOL, 'Has tag 1'),
            'tag2' => new external_value(PARAM_TEXT, 'Tag 2', VALUE_OPTIONAL),
            'hastag2' => new external_value(PARAM_BOOL, 'Has tag 2'),
            'tags' => new external_multiple_structure($cardtag, 'Tag pills drawn on the card'),
            'hastags' => new external_value(PARAM_BOOL, 'Whether the card draws tag pills'),
            'showcardtitle' => new external_value(PARAM_BOOL, 'Show card title'),
            'buttonlabel' => new external_value(PARAM_TEXT, 'Button label'),
            'buttonarialabel' => new external_value(PARAM_TEXT, 'Button aria label'),
            'ishorizontal' => new external_value(PARAM_BOOL, 'Is horizontal'),
            'isvertical' => new external_value(PARAM_BOOL, 'Is vertical'),
            'isfavourite' => new external_value(PARAM_BOOL, 'Is favourite'),
            'favouritearialabel' => new external_value(
                PARAM_TEXT,
                'Favourite toggle button accessible name: the card name, whatever the state'
            ),
            'favouritetitle' => new external_value(PARAM_TEXT, 'Favourite toggle button tooltip: what a press does next'),
        ]);

        $competencycard = new external_single_structure([
            'id' => new external_value(PARAM_INT, 'Competency id'),
            'name' => new external_value(PARAM_TEXT, 'Competency name'),
            'url' => new external_value(PARAM_URL, 'Competency url'),
            'imageurl' => new external_value(PARAM_URL, 'Image url', VALUE_OPTIONAL),
            'hasimage' => new external_value(PARAM_BOOL, 'Has image'),
            'tag1' => new external_value(PARAM_TEXT, 'Tag 1', VALUE_OPTIONAL),
            'hastag1' => new external_value(PARAM_BOOL, 'Has tag 1'),
            'tag2' => new external_value(PARAM_TEXT, 'Tag 2', VALUE_OPTIONAL),
            'hastag2' => new external_value(PARAM_BOOL, 'Has tag 2'),
            'tags' => new external_multiple_structure($cardtag, 'Tag pills drawn on the card'),
            'hastags' => new external_value(PARAM_BOOL, 'Whether the card draws tag pills'),
            'bgcolor' => new external_value(PARAM_TEXT, 'Background color', VALUE_OPTIONAL),
            'hasbgcolor' => new external_value(PARAM_BOOL, 'Has background color'),
            'textcolor' => new external_value(PARAM_TEXT, 'Text color', VALUE_OPTIONAL),
            'hastextcolor' => new external_value(PARAM_BOOL, 'Has text color'),
            'showcardtitle' => new external_value(PARAM_BOOL, 'Show card title'),
            'buttonlabel' => new external_value(PARAM_TEXT, 'Button label'),
            'buttonarialabel' => new external_value(PARAM_TEXT, 'Button aria label'),
            'showfavourite' => new external_value(
                PARAM_BOOL,
                'Whether the card offers the favourite toggle: favourites are enabled'
            ),
            'isfavourite' => new external_value(PARAM_BOOL, 'Is favourite'),
            'favouritearialabel' => new external_value(
                PARAM_TEXT,
                'Favourite toggle button accessible name: the card name, whatever the state'
            ),
            'favouritetitle' => new external_value(PARAM_TEXT, 'Favourite toggle button tooltip: what a press does next'),
        ]);

        $filtersettings = new external_single_structure([
            'plan' => new external_single_structure([
                'tag1enabled' => new external_value(PARAM_BOOL, 'Plan tag1 enabled'),
                'tag2enabled' => new external_value(PARAM_BOOL, 'Plan tag2 enabled'),
                'tag1displaymode' => new external_value(PARAM_TEXT, 'Plan tag1 display mode'),
                'tag2displaymode' => new external_value(PARAM_TEXT, 'Plan tag2 display mode'),
                'tag1label' => new external_value(
                    PARAM_TEXT,
                    'Custom label for plan tag1 filter (admin-configured custom field name)',
                    VALUE_DEFAULT,
                    null,
                    NULL_ALLOWED
                ),
                'tag2label' => new external_value(
                    PARAM_TEXT,
                    'Custom label for plan tag2 filter (admin-configured custom field name)',
                    VALUE_DEFAULT,
                    null,
                    NULL_ALLOWED
                ),
            ]),
            'competency' => new external_single_structure([
                'tag1enabled' => new external_value(PARAM_BOOL, 'Competency tag1 enabled'),
                'tag2enabled' => new external_value(PARAM_BOOL, 'Competency tag2 enabled'),
                'tag1displaymode' => new external_value(PARAM_TEXT, 'Competency tag1 display mode'),
                'tag2displaymode' => new external_value(PARAM_TEXT, 'Competency tag2 display mode'),
                'tag1label' => new external_value(
                    PARAM_TEXT,
                    'Custom label for competency tag1 filter (admin-configured custom field name)',
                    VALUE_DEFAULT,
                    null,
                    NULL_ALLOWED
                ),
                'tag2label' => new external_value(
                    PARAM_TEXT,
                    'Custom label for competency tag2 filter (admin-configured custom field name)',
                    VALUE_DEFAULT,
                    null,
                    NULL_ALLOWED
                ),
            ]),
        ]);

        return new external_single_structure([
            'planstatus' => new external_value(PARAM_ALPHA, 'The status bucket these plan cards belong to'),
            'plancounts' => new external_single_structure([
                'active' => new external_value(
                    PARAM_INT,
                    'Number of active plan cards; a plan whose template shows competency cards is not counted'
                ),
                'review' => new external_value(PARAM_INT, 'Number of plans waiting for or under review'),
                'complete' => new external_value(PARAM_INT, 'Number of completed plans'),
            ], 'How many plan cards each status bucket shows'),
            'hasactiveplans' => new external_value(
                PARAM_BOOL,
                'Whether the user holds an active plan, whatever its template display mode'
            ),
            'hasplancards' => new external_value(PARAM_BOOL, 'Has plan cards'),
            'hascompetencies' => new external_value(PARAM_BOOL, 'Has competency cards'),
            'plancards' => new external_multiple_structure($plancard, 'Plan cards'),
            'competencycards' => new external_multiple_structure($competencycard, 'Competency cards'),
            'filtersettings' => $filtersettings,
            'favouritesenabled' => new external_value(PARAM_BOOL, 'Whether favourites feature is enabled'),
            'totalplans' => new external_value(PARAM_INT, 'Total number of plan cards (including non-favourites)'),
            'totalcompetencies' => new external_value(
                PARAM_INT,
                'Total number of competency cards (including non-favourites)'
            ),
            'hasnonfavouriteplans' => new external_value(PARAM_BOOL, 'Whether there are non-favourite plans not returned'),
            'hasnonfavouritecompetencies' => new external_value(
                PARAM_BOOL,
                'Whether there are non-favourite competencies not returned'
            ),
        ]);
    }
}
