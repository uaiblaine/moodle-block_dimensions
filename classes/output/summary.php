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
 * Summary renderable.
 *
 * @package    block_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace block_dimensions\output;

use renderable;
use renderer_base;
use stdClass;
use templatable;
use block_dimensions\local\dataset_provider;
use block_dimensions\local\dimensionskit\assets;

/**
 * Summary renderable class.
 *
 * The block's server-rendered shell carries labels and settings only; amd/src/filters.js fetches
 * the cards through block_dimensions_get_block_dataset and renders them client-side.
 *
 * @package    block_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class summary implements renderable, templatable {
    /** @var stdClass The user. */
    protected readonly stdClass $user;

    /**
     * Constructor.
     * @param stdClass|null $user The user, or null for the current user.
     */
    public function __construct($user = null) {
        global $USER;
        if (!$user) {
            $user = $USER;
        }
        $this->user = $user;
    }

    /**
     * Export data for template.
     *
     * @param renderer_base $output
     * @return array
     */
    #[\Override]
    public function export_for_template(renderer_base $output) {
        $uiconfig = dataset_provider::get_ui_config();

        $containerid = 'block-dimensions-' . uniqid();
        // The strings amd/src/filters.js writes into its own markup come only from here; a missing key renders wrong, silently.
        $labels = [
            'noactiveplans' => get_string('noactiveplans', 'block_dimensions'),
            'nocompetencies' => get_string('nocompetencies', 'block_dimensions'),
            'loaderror' => get_string('loaderror', 'block_dimensions'),
            'addtofavourites' => get_string('addtofavourites', 'block_dimensions'),
            'removefromfavourites' => get_string('removefromfavourites', 'block_dimensions'),
            'ghostcardsubtitle' => get_string('ghostcardsubtitle', 'block_dimensions'),
            'ghostcardtitle' => get_string('ghostcardtitle', 'block_dimensions'),
            'favouriteerror' => get_string('favouriteerror', 'block_dimensions'),
            'filterbyplan' => get_string('filterbyplan', 'block_dimensions'),
            'filterbycompetency' => get_string('filterbycompetency', 'block_dimensions'),
            'statusfilter' => get_string('statusfilter', 'block_dimensions'),
            'statusactive' => get_string('statusactive', 'block_dimensions'),
            'statusreview' => get_string('statusreview', 'block_dimensions'),
            'statuscomplete' => get_string('statuscomplete', 'block_dimensions'),
            'statusloadingactive' => get_string('statusloadingactive', 'block_dimensions'),
            'statusloadingreview' => get_string('statusloadingreview', 'block_dimensions'),
            'statusloadingcomplete' => get_string('statusloadingcomplete', 'block_dimensions'),
        ];

        return [
            'containerid' => $containerid,
            'showheading' => $uiconfig['showheading'],
            'searchenabled' => $uiconfig['showsearch'] ? 'true' : 'false',
            'showsectionheaders' => $uiconfig['showsectionheaders'],
            'endpointmethod' => 'block_dimensions_get_block_dataset',
            'filtersettingsjson' => json_encode($uiconfig['filtersettings']),
            'labelsjson' => json_encode($labels),
            'favouritesenabled' => $uiconfig['favouritesenabled'] ? 'true' : 'false',
            'openstatus' => $this->remembered_status(),
            // The icons are HTML, written into a script: no tag of theirs may end it.
            'assetsjson' => json_encode(assets::export(), JSON_HEX_TAG),
            'barsjson' => json_encode(self::bar_words($containerid), JSON_HEX_TAG),
        ];
    }

    /**
     * The nouns of each section's filter bar; the kit has the words every bar shares.
     *
     * @param string $containerid The block's container id, the prefix of every id a bar writes.
     * @return array Section type => words, by the names amd/src/filters.js reads.
     */
    private static function bar_words(string $containerid): array {
        return [
            'plan' => [
                'id' => $containerid . '-plan',
                'label' => get_string('filterbyplan', 'block_dimensions'),
                'things' => get_string('bar_plans', 'block_dimensions'),
                'thingsone' => get_string('bar_plan', 'block_dimensions'),
                'search' => get_string('bar_search_plans', 'block_dimensions'),
                'searchshort' => get_string('bar_search_short', 'block_dimensions'),
                'items' => get_string('landmark_plans', 'block_dimensions'),
            ],
            'competency' => [
                'id' => $containerid . '-competency',
                'label' => get_string('filterbycompetency', 'block_dimensions'),
                'things' => get_string('bar_competencies', 'block_dimensions'),
                'thingsone' => get_string('bar_competency', 'block_dimensions'),
                'search' => get_string('bar_search_competencies', 'block_dimensions'),
                'searchshort' => get_string('bar_search_short', 'block_dimensions'),
                'items' => get_string('landmark_competencies', 'block_dimensions'),
            ],
        ];
    }

    /**
     * The status bucket the user last chose in the plans' filter bar.
     *
     * The client opens on it only while it holds plans, and on the active one otherwise.
     *
     * @return string A bucket name; the active one for a user who never chose.
     */
    private function remembered_status(): string {
        $status = (string) get_user_preferences('block_dimensions_planstatus', '', $this->user);
        return dataset_provider::is_bucket($status) ? $status : dataset_provider::BUCKET_ACTIVE;
    }

    /**
     * Whether the block has anything to show: the user holds a plan in one of the status buckets
     * the block renders - active, in review or completed.
     *
     * A plain draft does not count: no bucket shows one, so the block would open empty. The plan
     * list comes from the same provider the web service uses, so this gate and the dataset cannot
     * disagree about the same user.
     *
     * A failure reading the plan list answers true (fails open). The block renders inline with the
     * page and core's block manager catches nothing, so a throw here would replace the whole page
     * with an error; an open gate renders the shell, and the web service reads the plans again and
     * shows its own error with a retry button. Failing closed would hide the block silently for
     * everyone while the failure repeats. The failure is logged with error_log() rather than
     * debugging(): with developer debugging and pretty exceptions, Whoops turns debugging() during
     * a page render into an ErrorException, the very throw this catch prevents.
     *
     * @return bool
     */
    public function has_content() {
        try {
            return $this->create_dataset_provider()->has_displayable_plans();
        } catch (\Throwable $e) {
            // The suggested debugging() throws under Whoops during a page render; see the docblock.
            // phpcs:ignore moodle.PHP.ForbiddenFunctions.FoundWithAlternative
            error_log('block_dimensions: reading the plan list for the block gate failed: ' . $e->getMessage());
            return true;
        }
    }

    /**
     * Build the provider the gate reads the plan list from.
     *
     * Extracted so a test can make the read fail without breaking the database.
     *
     * @return dataset_provider
     */
    protected function create_dataset_provider(): dataset_provider {
        return new dataset_provider((int)$this->user->id);
    }
}
