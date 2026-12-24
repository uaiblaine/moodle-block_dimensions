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

use PHPUnit\Framework\Attributes\CoversNothing;

/**
 * The block draws no .btn-link.
 *
 * Core underlines a region's links in its dark mode, and Bootstrap a .btn-link under the pointer; an action drawn as a
 * link takes the weights of the Design System's "Link button" instead, as the kit's "Clear all" does.
 *
 * @package    block_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class link_buttons_css_test extends \basic_testcase {
    /**
     * No template, script or class names the class.
     *
     * @return void
     */
    public function test_the_block_draws_no_btn_link(): void {
        $root = dirname(__DIR__, 2);
        $btnlinks = [];
        $read = 0;
        foreach (['templates', 'amd/src', 'js/esm/src', 'classes'] as $dir) {
            foreach (new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator("$root/$dir")) as $file) {
                if (!$file->isFile() || !preg_match('~\.(mustache|js|ts|tsx|php)$~', $file->getFilename())) {
                    continue;
                }
                $read++;
                if (preg_match('~\bbtn-link\b~', file_get_contents($file->getPathname()))) {
                    $btnlinks[] = substr($file->getPathname(), strlen($root) + 1);
                }
            }
        }
        $this->assertGreaterThan(20, $read);
        $this->assertSame([], $btnlinks);
    }
}
