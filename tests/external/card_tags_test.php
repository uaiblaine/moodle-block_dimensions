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

namespace block_dimensions\external;

use advanced_testcase;
use block_dimensions\plan_cards;
use core_competency\plan;
use core_external\external_api;
use local_dimensions\constants;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * The tag values on the cards: the text of a select option, formatted as plain text.
 *
 * local_dimensions' caches hand over the option as it is stored. The web service declares the values
 * PARAM_TEXT, whose check refuses a value holding a tag, and filters.js builds its options from the
 * same card values it matches against, so the value is formatted once, on the server.
 *
 * @package    block_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\block_dimensions\local\dataset_provider::class)]
#[CoversClass(\block_dimensions\external\get_block_dataset::class)]
#[CoversClass(plan_cards::class)]
final class card_tags_test extends advanced_testcase {
    /** @var string An option the multilang filter reduces to "Beginner" in English. */
    private const MULTILANG = '<span lang="en" class="multilang">Beginner</span>'
        . '<span lang="de" class="multilang">Anfänger</span>';

    /**
     * Seed a learner with a plan card and a competency card whose tag fields both select one option.
     *
     * The option is written to the field definition directly: a definition can reach the database by
     * routes that do not clean it as core's field form does.
     *
     * @param string $tag1 Stored text of the option tag1 selects.
     * @param string $tag2 Stored text of the option tag2 selects.
     * @return \stdClass The learner.
     */
    private function seed(string $tag1, string $tag2): \stdClass {
        global $DB;

        set_config('enabled', 1, 'core_competency');
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_LP);
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        $options = [constants::CFIELD_TAG1 => $tag1, constants::CFIELD_TAG2 => $tag2];
        foreach ($options as $shortname => $option) {
            foreach ($DB->get_records('customfield_field', ['shortname' => $shortname]) as $field) {
                $configdata = json_decode($field->configdata, true);
                $configdata['options'] = $option . "\nUnused";
                $DB->set_field('customfield_field', 'configdata', json_encode($configdata), ['id' => $field->id]);
            }
        }
        $selected = [
            'customfield_' . constants::CFIELD_TAG1 => 1,
            'customfield_' . constants::CFIELD_TAG2 => 1,
        ];

        $generator = $this->getDataGenerator();
        $lp = $generator->get_plugin_generator('core_competency');
        $user = $generator->create_user();
        $framework = $lp->create_framework();

        $plantemplate = $lp->create_template();
        \local_dimensions\customfield\lp_handler::create()->instance_form_save((object) ($selected + [
            'id' => $plantemplate->get('id'),
            'customfield_' . constants::CFIELD_DISPLAYMODE => constants::DISPLAYMODE_PLAN,
        ]), true);
        $lp->create_plan([
            'userid' => $user->id,
            'templateid' => $plantemplate->get('id'),
            'status' => plan::STATUS_ACTIVE,
        ]);

        // A competency card is drawn only for a competency linked to a course.
        $competency = $lp->create_competency(['competencyframeworkid' => $framework->get('id')]);
        \local_dimensions\customfield\competency_handler::create()->instance_form_save(
            (object) ($selected + ['id' => $competency->get('id')]),
            true
        );
        $course = $generator->create_course();
        $lp->create_course_competency(['courseid' => $course->id, 'competencyid' => $competency->get('id')]);
        $comptemplate = $lp->create_template();
        $lp->create_template_competency([
            'templateid' => $comptemplate->get('id'),
            'competencyid' => $competency->get('id'),
        ]);
        \local_dimensions\customfield\lp_handler::create()->instance_form_save((object) [
            'id' => $comptemplate->get('id'),
            'customfield_' . constants::CFIELD_DISPLAYMODE => constants::DISPLAYMODE_COMPETENCIES,
        ], true);
        $lp->create_plan([
            'userid' => $user->id,
            'templateid' => $comptemplate->get('id'),
            'status' => plan::STATUS_ACTIVE,
        ]);

        // Precondition: the sibling's caches hand over the stored text, so the formatting under test is the block's.
        $metadata = \local_dimensions\template_metadata_cache::get_metadata_for_many([(int) $plantemplate->get('id')]);
        $this->assertSame($tag1, $metadata[(int) $plantemplate->get('id')]['tag1']);
        $metadata = \local_dimensions\competency_metadata_cache::get_many([(int) $competency->get('id')]);
        $this->assertSame($tag2, $metadata[(int) $competency->get('id')]['tag2']);

        $this->setUser($user);

        return $user;
    }

    /**
     * Assert what one card says about its two tags.
     *
     * @param string|null $tag1 Expected tag1, null for none.
     * @param string|null $tag2 Expected tag2, null for none.
     * @param array $card The card.
     * @return void
     */
    private function assert_tags(?string $tag1, ?string $tag2, array $card): void {
        $this->assertSame($tag1, $card['tag1'] ?? null);
        $this->assertSame($tag1 !== null, $card['hastag1']);
        $this->assertSame($tag2, $card['tag2'] ?? null);
        $this->assertSame($tag2 !== null, $card['hastag2']);
        $values = array_values(array_filter([$tag1, $tag2], fn($value) => $value !== null));
        $this->assertSame($values, array_column($card['tags'], 'value'));
        $this->assertSame($values !== [], $card['hastags']);
    }

    /**
     * Stored option texts and the plain text a client receives for each.
     *
     * @return array
     */
    public static function options_provider(): array {
        return [
            'markup' => ['<b>Nível</b> 1', 'Nível 1', '<i>Turno</i> noturno', 'Turno noturno'],
            'bare less-than before a digit' => ['Nível <3', 'Nível', 'Ano 2026', 'Ano 2026'],
            'spaced less-than' => ['Nota < 5', 'Nota < 5', 'Nota > 7', 'Nota > 7'],
            'ampersand and quote, not escaped' => ['R&D "Core"', 'R&D "Core"', 'Q&A', 'Q&A'],
            'nothing left once stripped' => ['<img src="x.png">', null, 'Ano 2026', 'Ano 2026'],
        ];
    }

    /**
     * Both kinds of card come through the web service's return check with plain tag values.
     *
     * @param string $tag1 Stored option of tag1.
     * @param string|null $expected1 What the client receives for it, null for no tag.
     * @param string $tag2 Stored option of tag2.
     * @param string|null $expected2 What the client receives for it.
     */
    #[DataProvider('options_provider')]
    public function test_tag_values_are_plain_in_the_dataset(
        string $tag1,
        ?string $expected1,
        string $tag2,
        ?string $expected2
    ): void {
        $this->resetAfterTest();
        $this->seed($tag1, $tag2);

        $clean = external_api::clean_returnvalue(
            get_block_dataset::execute_returns(),
            get_block_dataset::execute(false)
        );

        $this->assertCount(1, $clean['plancards']);
        $this->assertCount(1, $clean['competencycards']);
        $this->assert_tags($expected1, $expected2, $clean['plancards'][0]);
        $this->assert_tags($expected1, $expected2, $clean['competencycards'][0]);
    }

    /**
     * A multilang option, which core's field form stores unchanged, is filtered like core filters it.
     *
     * PARAM_TEXT allows multilang spans, so the return check says nothing here: unformatted, the card
     * draws both spans as text.
     */
    public function test_multilang_tag_values_are_filtered(): void {
        $this->resetAfterTest();
        $this->assertSame(self::MULTILANG, clean_param(self::MULTILANG, PARAM_TEXT));
        set_config('filterall', 1);
        filter_set_global_state('multilang', TEXTFILTER_ON);
        filter_set_applies_to_strings('multilang', true);
        \filter_manager::reset_caches();
        $this->seed(self::MULTILANG, self::MULTILANG);

        $clean = external_api::clean_returnvalue(
            get_block_dataset::execute_returns(),
            get_block_dataset::execute(false)
        );

        $this->assert_tags('Beginner', 'Beginner', $clean['plancards'][0]);
        $this->assert_tags('Beginner', 'Beginner', $clean['competencycards'][0]);
    }

    /**
     * The cards plan_cards hands to other plugins carry the same plain values, with no return check in between.
     */
    public function test_plan_cards_for_user_gives_plain_tag_values(): void {
        $this->resetAfterTest();
        $user = $this->seed('<b>Nível</b> 1', 'R&D');

        $cards = array_values(plan_cards::for_user((int) $user->id));

        // Both plans: for_user() draws a plan card whatever the template's display mode.
        $this->assertCount(2, $cards);
        $tagged = array_values(array_filter($cards, fn($card) => $card['hastags']));
        $this->assertCount(1, $tagged);
        $this->assert_tags('Nível 1', 'R&D', $tagged[0]);
    }
}
