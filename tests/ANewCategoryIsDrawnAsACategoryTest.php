<?php

namespace ShipFast\LiveEdit\Tests;

use ShipFast\LiveEdit\Mapper\MarkupScanner;

/**
 * A category made in the Shop tab after every one of the design's categories was deleted is drawn as a category, and
 * never as a copy of the section above them (owner, 16 Dec 2026, on Ann's Kitchen: "why is new category not adding";
 * the search box "Jollof, egusi, suya / Find / All" showed once per new category). The browser draws the same
 * (tests/js/a-new-categorys-dishes-show-at-once.test.js).
 */
class ANewCategoryIsDrawnAsACategoryTest extends TestCase
{
    private const MENU = '<main data-edit-list="page:menu/sections" data-edit-list-kind="sections">'
        .'<section data-edit-item="find"><input placeholder="Jollof, egusi, suya"></section>'
        .'<section data-edit-item="c1" data-kit-collection="course"><h2 data-edit="setting:title">Rice meals</h2></section>'
        .'<section data-edit-item="c2" data-kit-collection="course"><h2 data-edit="setting:title">Grills</h2></section>'
        .'<section data-edit-item="allergens"><p>Allergens</p></section>'
        .'</main>';

    /** @param array<string, string> $more */
    private function render(array $order, array $more = []): string
    {
        return (new MarkupScanner)->applyOverrides(self::MENU, ['page:menu/sections' => json_encode($order)] + $more);
    }

    public function test_a_category_that_names_the_one_it_was_copied_from(): void
    {
        $out = $this->render(['find', 'nsoups_c1', 'allergens'], ['title@nsoups_c1' => 'Soups']);

        $this->assertSame(1, substr_count($out, 'Jollof, egusi, suya'));
        $this->assertStringContainsString('Soups', $out);
    }

    public function test_a_category_made_before_its_id_named_anything(): void
    {
        $out = $this->render(['find', 'nsoups', 'npepper', 'allergens'], ['title@nsoups' => 'Soups', 'title@npepper' => 'Peppersoup']);

        $this->assertSame(1, substr_count($out, 'Jollof, egusi, suya'));
        $this->assertStringContainsString('Soups', $out);
        $this->assertStringContainsString('Peppersoup', $out);
    }

    public function test_a_copied_section_that_is_not_a_category_stays_what_it_copied(): void
    {
        foreach ([['find', 'c1', 'allergens', 'ncopy'], ['find', 'allergens', 'ncopy']] as $order) {
            $out = $this->render($order);

            $this->assertSame(2, substr_count($out, '<p>Allergens</p>'), implode(' ', $order));
        }
    }
}
