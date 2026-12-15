<?php

namespace ShipFast\LiveEdit\Tests;

use ShipFast\LiveEdit\Mapper\MarkupScanner;

/**
 * A copied product sold where it stands is a product of its own.
 *
 * The Photographer's prints are each sold on the prints page (Add to bag, no page of
 * their own). A print the owner duplicated kept the first one's data-kit-product, so its
 * Add to bag put the first print in the bag at the first print's price, and the shop
 * priced it the same way (owner walk, 7 Nov 2026). The Kit contract (LIVE-EDIT-STRUCTURE.md): "a copied product
 * card keeps its own product association".
 *
 * A card that opens a product's page (commerce.product) is that product however many
 * times it is shown, so its copy keeps the product.
 */
class ACopiedProductIsAProductOfItsOwnTest extends TestCase
{
    private function render(string $item, array $order, array $words = []): string
    {
        return (new MarkupScanner)->applyOverrides('<div data-edit-list="prints">'.$item.'</div>', [
            'prints' => json_encode($order),
            ...$words,
        ]);
    }

    public function test_a_copy_sold_in_place_has_its_own_product(): void
    {
        $out = $this->render(
            '<article data-edit-item="t1" data-print="blue-hour" data-kit-product="blue-hour"><h3 data-kit-name data-edit="setting:p.t1.name">Blue Hour</h3>'
            .'<p data-kit-price data-edit="setting:p.t1.price">From ₦60,000</p>'
            .'<button data-kit-action="commerce.add-to-bag" data-kit-product="blue-hour">Add to cart</button></article>',
            ['t1', 'n1_t1'],
        );

        $this->assertSame(2, substr_count($out, 'data-kit-product="blue-hour"'), 'the design\'s own print changed');
        $this->assertSame(2, substr_count($out, 'data-kit-product="blue-hour--n1_t1"'), 'the copy and its Add to bag are not a product of their own');
    }

    public function test_a_copied_card_that_opens_a_product_page_is_still_that_product(): void
    {
        $out = $this->render(
            '<article data-edit-item="t1" data-kit-product="arc"><a href="/products/arc/" data-kit-action="commerce.product">Arc</a>'
            .'<button data-kit-action="commerce.add-to-bag" data-kit-product="arc">Add to bag</button></article>',
            ['t1', 'n1_t1'],
        );

        $this->assertSame(4, substr_count($out, 'data-kit-product="arc"'));
        $this->assertStringNotContainsString('arc--', $out);
    }

    public function test_a_copy_of_something_not_sold_is_left_alone(): void
    {
        $out = $this->render('<article data-edit-item="t1" data-kit-product="tag"><h3>Words</h3></article>', ['t1', 'n1_t1']);

        $this->assertSame(2, substr_count($out, 'data-kit-product="tag"'));
    }

    /**
     * Ann's Kitchen, 14 Dec 2026: a dish copied with "+ Add a dish" opened the original's product form, and its Delete
     * product deleted the original. The editor marks a page's products as their records' (data-kit-record, with their
     * word keys kept in data-kit-record-edit and data-kit-record-href) before the copies are made, so a copy must take
     * its own record id and its own keys.
     */
    public function test_a_copy_of_a_marked_card_is_its_own_record_with_its_own_words(): void
    {
        $out = $this->render(
            '<article data-edit-item="t1" data-kit-product="jollof-rice">'
            .'<h3 data-kit-name data-kit-record="jollof-rice" data-kit-record-edit="setting:menu.t1.name">Jollof Rice</h3>'
            .'<a data-kit-record="jollof-rice" data-kit-record-href="menu.t1.link" href="#">More</a>'
            .'<button data-kit-action="commerce.add-to-bag" data-kit-product="jollof-rice">Add</button></article>',
            ['t1', 'n1_t1'],
        );

        $this->assertSame(2, substr_count($out, 'data-kit-record="jollof-rice"'), 'the original dish lost its record');
        $this->assertSame(2, substr_count($out, 'data-kit-record="jollof-rice--n1_t1"'), 'the copy still opens the original dish');
        $this->assertSame(1, substr_count($out, 'data-kit-record-edit="setting:menu.t1.name"'), 'the copy saves its name over the original\'s');
        $this->assertSame(1, substr_count($out, 'data-kit-record-href="menu.t1.link"'), 'the copy\'s link is saved over the original\'s');
    }

    public function test_a_copy_of_a_card_that_opens_a_product_page_keeps_its_record(): void
    {
        $out = $this->render(
            '<article data-edit-item="t1" data-kit-product="arc"><a href="/products/arc/" data-kit-action="commerce.product" data-kit-record="arc">Arc</a></article>',
            ['t1', 'n1_t1'],
        );

        $this->assertSame(2, substr_count($out, 'data-kit-record="arc"'));
    }

    public function test_a_copy_of_a_marked_card_shows_its_own_saved_words(): void
    {
        // Ann's Kitchen (14 Dec 2026): a dish added from the Shop tab is saved under the copy's keys, and showed the
        // name of the dish it was copied from while editing
        $out = $this->render(
            '<article data-edit-item="t1" data-kit-product="jollof-rice">'
            .'<h3 data-kit-name data-kit-record="jollof-rice" data-kit-record-edit="setting:menu.t1.name">Jollof Rice</h3>'
            .'<p data-kit-price data-kit-record="jollof-rice" data-kit-record-edit="setting:menu.t1.price">₦14,000</p>'
            .'<button data-kit-action="commerce.add-to-bag" data-kit-product="jollof-rice">Add</button></article>',
            ['t1', 'n1_t1'],
            ['menu.t1.name@n1_t1' => 'Coconut Rice', 'menu.t1.price@n1_t1' => '₦15,000'],
        );

        $this->assertMatchesRegularExpression('/data-kit-record="jollof-rice"[^>]*>Jollof Rice</', $out, 'the original dish took the copy\'s name');
        $this->assertMatchesRegularExpression('/data-kit-record="jollof-rice--n1_t1"[^>]*>Coconut Rice</', $out, 'the copy shows the name it was copied with');
        $this->assertStringContainsString('>₦15,000<', $out);
        $this->assertStringContainsString('>₦14,000<', $out);
    }
}
