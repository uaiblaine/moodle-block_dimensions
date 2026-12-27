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
 * Block Dimensions language strings.
 *
 * @package    block_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$string['accesscard'] = 'Access';
$string['accesscardaria'] = 'Access {$a}';
$string['addtofavourites'] = 'Add to favourites';
$string['cardtags'] = 'Card tags';
$string['clearfilters'] = 'Clear filters';
$string['competency_count_suffix'] = 'competencies';
$string['competency_tag1_displaymode'] = 'Competency filter display mode: Tag 1';
$string['competency_tag1_displaymode_desc'] = 'How the filter for the competency field "Tag 1" is shown: as a dropdown select or as pill-style tabs.';
$string['competency_tag2_displaymode'] = 'Competency filter display mode: Tag 2';
$string['competency_tag2_displaymode_desc'] = 'How the filter for the competency field "Tag 2" is shown: as a dropdown select or as pill-style tabs.';
$string['competencyfiltersheading'] = 'Competency filters';
$string['competencyfiltersheading_desc'] = 'Enable and configure filters based on competency custom fields ("Tag 1" and "Tag 2"). These filters allow users to filter competency cards within the block.';
$string['competencytrail'] = 'Competency progress trail';
$string['continuecard'] = 'Continue';
$string['continuecardaria'] = 'Continue {$a}';
$string['dimensions:addinstance'] = 'Add a new dimensions block';
$string['dimensions:myaddinstance'] = 'Add a new dimensions block to Dashboard';
$string['displayheading'] = 'Display settings';
$string['displayheading_desc'] = 'Control visibility of block elements such as the heading and card titles.';
$string['displaymode_dropdown'] = 'Dropdown';
$string['displaymode_tabs'] = 'Tabs (pills)';
$string['enable_competency_tag1_filter'] = 'Enable the competency filter: Tag 1';
$string['enable_competency_tag1_filter_desc'] = 'When enabled, a filter for the competency field "Tag 1" appears above the competency cards, under the name the field has on your site.';
$string['enable_competency_tag2_filter'] = 'Enable the competency filter: Tag 2';
$string['enable_competency_tag2_filter_desc'] = 'When enabled, a filter for the competency field "Tag 2" appears above the competency cards, under the name the field has on your site.';
$string['enable_favourites'] = 'Enable favourites';
$string['enable_favourites_desc'] = 'When enabled, users can mark learning plans and competencies as favourites using a star icon on the cards. A favourites star appears in the filter line of each section.';
$string['enable_page'] = 'Enable the Dimensions page';
$string['enable_page_desc'] = 'Serve the block\'s content on a page of its own, /blocks/dimensions/index.php, with only the theme\'s navigation bar and footer around it - no block regions, no other blocks. While enabled, "Dimensions" is offered as a choice for "Start page for users" (Site administration > Appearance > Navigation) and, when that setting leaves the choice to users, in each user\'s own preferences. Off, or while competencies are disabled, the page redirects to the Dashboard.';
$string['enable_plan_tag1_filter'] = 'Enable the plan filter: Tag 1';
$string['enable_plan_tag1_filter_desc'] = 'When enabled, a filter for the learning plan template field "Tag 1" appears above the plan cards, under the name the field has on your site.';
$string['enable_plan_tag2_filter'] = 'Enable the plan filter: Tag 2';
$string['enable_plan_tag2_filter_desc'] = 'When enabled, a filter for the learning plan template field "Tag 2" appears above the plan cards, under the name the field has on your site.';
$string['enable_search'] = 'Enable search';
$string['enable_search_desc'] = 'When enabled, a search field is displayed in the filter line of each section to filter its cards by title.';
$string['enable_section_headers'] = 'Show section headers';
$string['enable_section_headers_desc'] = 'When enabled, a heading is displayed above each card group (plans and competencies). The heading text can be customised via the language string customisation in Site Administration > Language > Language customisation.';
$string['enable_trail_links'] = 'Enable clickable trail competencies';
$string['enable_trail_links_desc'] = 'When enabled, each competency in the plan card trail becomes a clickable link to its detail page.';
$string['favouriteerror'] = 'Could not update favourites. Please try again.';
$string['favouritename'] = 'Favourite: {$a}';
$string['favouritesdisabled'] = 'Favourites feature is currently disabled.';
$string['filterall'] = 'All';
$string['filterbycompetency'] = 'Filter competencies';
$string['filterbyplan'] = 'Filter learning plans';
$string['ghostcardsubtitle'] = 'Explore beyond favourites.';
$string['ghostcardtitle'] = 'View more items';
$string['hide_block_title'] = 'Hide block title';
$string['hide_block_title_desc'] = 'When enabled, the block title bar ("Dimensions") is hidden.';
$string['javascriptrequired'] = 'JavaScript is required to load your competency cards in this block.';
$string['landmark_competencies'] = 'Competencies';
$string['landmark_plans'] = 'Learning plans';
$string['line_clear_all'] = 'Clear all';
$string['line_clear_text'] = 'Clear text';
$string['line_close_search'] = 'Close search';
$string['line_favourites'] = 'Favourites';
$string['line_filters'] = 'Filters';
$string['line_remove_filter'] = 'Remove filter';
$string['line_search_competencies'] = 'Search competencies';
$string['line_search_competencies_placeholder'] = 'Search competencies…';
$string['line_search_plans'] = 'Search plans';
$string['line_search_plans_placeholder'] = 'Search plans…';
$string['line_show'] = 'Show';
$string['line_suggest_filters'] = 'Filters';
$string['line_suggest_start'] = 'Start with a filter';
$string['loaderror'] = 'Unable to load competency cards right now. Please try again.';
$string['mycompetencies'] = 'My competencies';
$string['noactiveplans'] = 'No active plans at the moment.';
$string['nocompetencies'] = 'No competencies in your plans.';
$string['paddleleft'] = 'Scroll filters left';
$string['paddleright'] = 'Scroll filters right';
$string['plan_tag1_displaymode'] = 'Plan filter display mode: Tag 1';
$string['plan_tag1_displaymode_desc'] = 'How the filter for the learning plan template field "Tag 1" is shown: as a dropdown select or as pill-style tabs.';
$string['plan_tag2_displaymode'] = 'Plan filter display mode: Tag 2';
$string['plan_tag2_displaymode_desc'] = 'How the filter for the learning plan template field "Tag 2" is shown: as a dropdown select or as pill-style tabs.';
$string['plancard_layout'] = 'Plan card layout';
$string['plancard_layout_desc'] = 'Choose the layout for plan cards: Vertical Card (image on top, trail below) or Horizontal Card (image on left, content on right with vertical trail).';
$string['plancard_layout_horizontal'] = 'Horizontal card';
$string['plancard_layout_vertical'] = 'Vertical card';
$string['plancardlayoutheading'] = 'Plan card layout';
$string['plancardlayoutheading_desc'] = 'Configure the visual layout of learning plan cards.';
$string['planfiltersheading'] = 'Learning plan filters';
$string['planfiltersheading_desc'] = 'Enable and configure filters based on learning plan template custom fields ("Tag 1" and "Tag 2"). These filters allow users to filter plan cards within the block.';
$string['planstatuscompleted'] = 'Completed on {$a}';
$string['planstatusdraft'] = 'Draft';
$string['planstatusinreview'] = 'In review';
$string['planstatuswaitingreview'] = 'Waiting for review';
$string['pluginname'] = 'Dimensions';
$string['privacy:metadata'] = 'The Dimensions block stores the plans and competencies a user marks as favourites, via the Favourites subsystem, and the plan status they last chose, as a user preference.';
$string['privacy:metadata:favourites'] = 'Stores which plans and competencies the user has marked as favourites.';
$string['privacy:metadata:preference:planstatus'] = 'The plan status (active, in review or completed) the user last chose, which the block opens on.';
$string['removefromfavourites'] = 'Remove from favourites';
$string['resultsfound'] = '{$a->plans} learning plans and {$a->competencies} competencies found.';
$string['resultsnonefound'] = 'No results found.';
$string['retry'] = 'Retry';
$string['sectionheader_competency'] = 'Find courses for each competency';
$string['sectionheader_plan'] = 'Advance in your learning plans';
$string['show_heading'] = 'Show block heading';
$string['show_heading_desc'] = 'When enabled, the heading "My Competencies" is displayed at the top of the block.';
$string['status_completed'] = 'completed';
$string['status_pending'] = 'pending';
$string['statusactive'] = 'Active';
$string['statuscomplete'] = 'Completed';
$string['statusfilter'] = 'Plan status';
$string['statusloadingactive'] = 'Loading active plans...';
$string['statusloadingcomplete'] = 'Loading completed plans...';
$string['statusloadingreview'] = 'Loading plans in review...';
$string['statusreview'] = 'In review';
$string['viewmore'] = 'View more...';
$string['viewotherplans'] = 'View other plans...';
$string['viewplancard'] = 'View plan';
$string['viewplancardaria'] = 'View plan {$a}';
