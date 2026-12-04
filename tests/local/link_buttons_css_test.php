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

namespace block_dimensions\local;

/**
 * The block's link buttons carry no underline, at rest or hovered, in either colour mode (D175, D176).
 *
 * The block draws one: the chips row's "Clear all", a plain button that reads in the ink at rest and in the brand's
 * ink under the pointer. Being no .btn-link, neither core's dark-mode underline of a region's links nor Bootstrap's
 * .btn-link:hover reaches it; the scan fails on the first .btn-link the block draws, which would need the weights of
 * the Design System's "Link button".
 *
 * Test metadata stays in docblocks while 405 is supported (moodle-cs cannot see attributes there).
 *
 * @package    block_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 *
 * @coversNothing
 */
final class link_buttons_css_test extends \advanced_testcase {
    /** @var string The class of the chips row's "Clear all". */
    private const CLEARALL = '.block_dimensions .dims-line-clearall';

    /**
     * The stylesheet's rules, comments blanked, as [selector list, body] pairs.
     *
     * @return array The rules, each [array of selectors, body].
     */
    private function rules(): array {
        $css = (string) file_get_contents(dirname(__DIR__, 2) . '/styles.css');
        $css = (string) preg_replace('~/\*.*?\*/~s', '', $css);
        preg_match_all('~([^{}]+)\{([^{}]*)\}~', $css, $matches, PREG_SET_ORDER);
        return array_map(
            static fn(array $rule): array => [array_map('trim', explode(',', $rule[1])), $rule[2]],
            $matches
        );
    }

    /**
     * The block draws no .btn-link, and the template and the module both name "Clear all".
     *
     * @return void
     */
    public function test_the_block_draws_no_btn_link_and_one_clear_all(): void {
        $root = dirname(__DIR__, 2);
        $btnlinks = [];
        $clearall = [];
        foreach (['templates', 'amd/src', 'js/esm/src', 'classes'] as $dir) {
            if (!is_dir("{$root}/{$dir}")) {
                continue;
            }
            $files = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator("{$root}/{$dir}"));
            foreach ($files as $file) {
                if (!$file->isFile() || !preg_match('~\.(mustache|js|ts|tsx|php)$~', $file->getFilename())) {
                    continue;
                }
                $where = substr($file->getPathname(), strlen($root) + 1);
                $text = (string) file_get_contents($file->getPathname());
                if (preg_match('~\bbtn-link\b~', $text)) {
                    $btnlinks[] = $where;
                }
                if (preg_match('~dims-line-clearall|dims-clear-all~', $text)) {
                    $clearall[] = $where;
                }
            }
        }
        $this->assertSame([], $btnlinks, 'A .btn-link needs the weights of the Design System\'s "Link button".');
        sort($clearall);
        $this->assertSame(['amd/src/filter_line.js', 'templates/filter_line.mustache'], $clearall);
    }

    /**
     * "Clear all" reads in the ink at rest and in the brand's ink hovered, and no rule underlines it.
     *
     * @return void
     */
    public function test_clear_all_has_no_underline_and_changes_its_ink(): void {
        $own = [];
        $hover = [];
        $named = '';
        foreach ($this->rules() as [$selectors, $body]) {
            if ($selectors === [self::CLEARALL]) {
                $own[] = $body;
            }
            if ($selectors === [self::CLEARALL . ':hover']) {
                $hover[] = $body;
            }
            if (str_contains(implode(',', $selectors), 'dims-line-clearall')) {
                $named .= $body;
            }
        }
        $this->assertCount(1, $own, 'Precondition: the base rule of "Clear all" stands alone.');
        $this->assertStringContainsString('color: var(--block-dimensions-ink);', $own[0]);
        $this->assertStringContainsString('text-decoration: none;', $own[0]);
        $this->assertCount(1, $hover, 'Precondition: one hover rule of "Clear all".');
        $this->assertStringContainsString('color: var(--block-dimensions-brand-ink);', $hover[0]);
        $this->assertStringContainsString('text-decoration: none;', $hover[0]);
        $this->assertStringNotContainsString('underline', $named, 'No rule underlines "Clear all".');
    }
}
