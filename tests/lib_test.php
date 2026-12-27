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

namespace block_dimensions;

use advanced_testcase;

/**
 * The preference the block keeps, as core lets it be written.
 *
 * @package    block_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     ::block_dimensions_user_preferences
 */
final class lib_test extends advanced_testcase {
    /** @var string The preference. */
    private const PREFERENCE = 'block_dimensions_planstatus';

    /**
     * Only its owner may change it, through core's own service, and only to a plan status.
     *
     * @return void
     */
    public function test_the_plan_status_is_its_owners_to_change(): void {
        $this->resetAfterTest();
        $owner = $this->getDataGenerator()->create_user();
        $other = $this->getDataGenerator()->create_user();
        $save = function (\stdClass $user, string $value): array {
            $_POST['sesskey'] = sesskey();
            return \core_external\external_api::call_external_function('core_user_set_user_preferences', [
                'preferences' => [['name' => self::PREFERENCE, 'value' => $value, 'userid' => $user->id]],
            ]);
        };

        $this->setUser($owner);
        $this->assertCount(1, $save($owner, 'complete')['data']['saved']);
        $this->assertSame('complete', get_user_preferences(self::PREFERENCE, null, $owner->id));

        // A value that is no status is stored as the default.
        $save($owner, 'elsewhere');
        $this->assertSame('active', get_user_preferences(self::PREFERENCE, null, $owner->id));

        // An administrator may write a preference of other people whose definition allows it; not this one.
        $save($owner, 'review');
        $this->setAdminUser();
        $answer = $save($owner, 'complete');
        $this->assertSame([], $answer['data']['saved'] ?? []);
        $this->setUser($other);
        $answer = $save($owner, 'complete');
        $this->assertSame([], $answer['data']['saved'] ?? []);
        $this->assertSame('review', get_user_preferences(self::PREFERENCE, null, $owner->id));
    }
}
