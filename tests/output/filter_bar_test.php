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

namespace block_dimensions\output;

use advanced_testcase;
use block_dimensions\local\dimensionskit\assets;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * What the server hands the two filter bars: their places, their words, the search switch and the remembered plan status.
 *
 * The bar itself is the kit's, tested there. What filters.js does with the data is the harness's (tests/jsharness).
 *
 * @package    block_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(summary::class)]
#[CoversClass(renderer::class)]
final class filter_bar_test extends advanced_testcase {
    /**
     * The shell's data for a user.
     *
     * @param \stdClass|null $user The user; a new one when absent.
     * @return array
     */
    private function export(?\stdClass $user = null): array {
        global $PAGE;
        $PAGE->set_url('/my/');
        $user ??= $this->getDataGenerator()->create_user();
        return (new summary($user))->export_for_template($PAGE->get_renderer('block_dimensions'));
    }

    /**
     * The marks of the shell, in document order: headings, bars and grids.
     *
     * @return array
     */
    private function order(): array {
        global $PAGE;
        $html = $PAGE->get_renderer('block_dimensions')->render_from_template('block_dimensions/summary', $this->export());
        preg_match_all('/data-(section-header|bar-type|cards-type)="(\w+)"/', $html, $marks, PREG_SET_ORDER);
        return array_map(static fn(array $mark): string => $mark[1] . ' ' . $mark[2], $marks);
    }

    /**
     * Each section has one bar, between its heading and its grid.
     *
     * @return void
     */
    public function test_each_bar_sits_between_its_heading_and_its_grid(): void {
        $this->resetAfterTest();
        set_config('enable_section_headers', 1, 'block_dimensions');
        $this->assertSame([
            'section-header plan', 'bar-type plan', 'cards-type plan',
            'section-header competency', 'bar-type competency', 'cards-type competency',
        ], $this->order());

        set_config('enable_section_headers', 0, 'block_dimensions');
        $this->assertSame(
            ['bar-type plan', 'cards-type plan', 'bar-type competency', 'cards-type competency'],
            $this->order()
        );
    }

    /**
     * The two bars never share an id or a name, on one block or on two, and each speaks of its own things.
     *
     * @return void
     */
    public function test_the_bars_are_told_apart(): void {
        $this->resetAfterTest();
        $first = json_decode($this->export()['barsjson'], true);
        $second = json_decode($this->export()['barsjson'], true);
        $this->assertSame(['plan', 'competency'], array_keys($first));
        $ids = array_column([...array_values($first), ...array_values($second)], 'id');
        $this->assertCount(4, array_unique($ids));
        foreach (['label', 'things', 'thingsone', 'search', 'items'] as $word) {
            $this->assertNotSame('', $first['plan'][$word]);
            $this->assertNotSame($first['plan'][$word], $first['competency'][$word], $word);
        }
    }

    /**
     * The kit's words and icons reach the client whole, and no tag of an icon can end the script they are written in.
     *
     * @return void
     */
    public function test_the_kits_assets_are_safe_in_a_script(): void {
        $this->resetAfterTest();
        $json = $this->export()['assetsjson'];
        $this->assertStringNotContainsString('<', $json);
        $this->assertSame(assets::export(), json_decode($json, true));
        // Control: there is markup in there to escape.
        $this->assertStringContainsString('<i ', assets::export()['icons']['filter']);
    }

    /**
     * The search is the site's to turn off.
     *
     * @return void
     */
    public function test_the_search_follows_its_setting(): void {
        $this->resetAfterTest();
        set_config('enable_search', 1, 'block_dimensions');
        $this->assertSame('true', $this->export()['searchenabled']);
        set_config('enable_search', 0, 'block_dimensions');
        $this->assertSame('false', $this->export()['searchenabled']);
    }

    /**
     * The block opens on the plan status its own user last chose, and on the active plans for anything else.
     *
     * @param string|null $stored What the preference holds.
     * @param string $expected The bucket.
     * @return void
     */
    #[DataProvider('status_provider')]
    public function test_the_last_plan_status_is_remembered(?string $stored, string $expected): void {
        $this->resetAfterTest();
        $user = $this->getDataGenerator()->create_user();
        $viewer = $this->getDataGenerator()->create_user();
        $this->setUser($viewer);
        set_user_preference('block_dimensions_planstatus', 'review', $viewer);
        if ($stored !== null) {
            set_user_preference('block_dimensions_planstatus', $stored, $user);
        }
        $this->assertSame($expected, $this->export($user)['openstatus']);
        $this->assertSame('review', $this->export($viewer)['openstatus']);
    }

    /**
     * Stored preferences.
     *
     * @return array Name => [stored, bucket].
     */
    public static function status_provider(): array {
        return [
            'never chosen' => [null, 'active'],
            'completed' => ['complete', 'complete'],
            'no bucket' => ["x'); alert(1); ('", 'active'],
        ];
    }

    /**
     * The committed builds were made from the committed sources.
     *
     * @return void
     */
    public function test_the_builds_are_current(): void {
        $root = dirname(__DIR__, 2);
        foreach (['filter_bar', 'filters', 'state'] as $module) {
            $map = json_decode((string) file_get_contents("$root/amd/build/$module.min.js.map"), true);
            $this->assertSame(file_get_contents("$root/amd/src/$module.js"), $map['sourcesContent'][0] ?? null, $module);
        }
        $manifest = json_decode((string) file_get_contents("$root/js/esm/build/bundle.manifest.json"), true);
        $this->assertArrayHasKey('src/kit.ts', $manifest['sources']);
        foreach ($manifest['sources'] as $path => $sha1) {
            $this->assertSame($sha1, sha1_file("$root/js/esm/$path"), $path);
        }
    }

    /**
     * No theme may wrap or replace a module of the kit: a wrapped one would load the bar twice.
     *
     * @return void
     */
    public function test_no_theme_may_wrap_the_kit(): void {
        $swizzle = json_decode((string) file_get_contents(dirname(__DIR__, 2) . '/js/esm/src/swizzle.json'), true);
        $this->assertArrayHasKey('dimensionskit/FilterBar', $swizzle);
        foreach ($swizzle as $module => $safety) {
            $this->assertEquals(['eject' => 'prohibited', 'wrap' => 'prohibited'], $safety, $module);
        }
    }
}
