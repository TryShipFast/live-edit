<?php

namespace ShipFast\LiveEdit\Tests;

use ShipFast\LiveEdit\Mapper\MarkupScanner;

class PageBuilderBlockPrototypeTest extends TestCase
{
    public function test_an_added_page_builder_block_uses_its_named_prototype(): void
    {
        $html = '<section><div data-edit-list="blocks">'
            .'<div data-edit-item="block1"><h2 data-edit="setting:base.heading">Add a heading</h2></div>'
            .'<template data-kit-block-prototype="card"><div data-item="block-card">'
            .'<article class="kit-layout__card"><h3 data-edit="setting:card.title">Card title</h3>'
            .'<p data-edit="setting:card.body">Card body</p></article>'
            .'</div></template>'
            .'</div></section>';

        $addedId = 'nabc123_block-card';
        $rendered = (new MarkupScanner)->applyOverrides($html, [
            'blocks' => json_encode(['block1', $addedId]),
            'card.title@'.$addedId => 'A new card',
        ]);

        $this->assertStringContainsString('class="kit-layout__card"', $rendered);
        $this->assertStringContainsString('data-edit-item="'.$addedId.'"', $rendered);
        $this->assertStringContainsString('A new card', $rendered);
        $doc = new \DOMDocument;
        $doc->loadHTML($rendered);
        $xpath = new \DOMXPath($doc);
        $added = $xpath->query('//*[@data-edit-item="'.$addedId.'"]')->item(0);
        $this->assertNotNull($added);
        $this->assertSame(1, $xpath->query('.//article[@class="kit-layout__card"]', $added)->length, 'the selected Card prototype must be under its added list item');
        $this->assertSame(1, substr_count($rendered, 'Add a heading'), 'a card block must not copy the column’s heading');
    }

    public function test_an_added_form_block_gets_a_distinct_component_instance(): void
    {
        $html = '<section><div data-edit-list="blocks"><div data-edit-item="block1">Text</div>'
            .'<template data-kit-block-prototype="form"><div data-item="block-form">'
            .'<section data-component="form.contact" data-instance="form-prototype"><form><input name="email"></form></section>'
            .'</div></template></div></section>';
        $addedId = 'nabc123_block-form';

        $rendered = (new MarkupScanner)->applyOverrides($html, ['blocks' => json_encode(['block1', $addedId])]);
        $doc = new \DOMDocument;
        $doc->loadHTML($rendered);
        $xpath = new \DOMXPath($doc);
        $form = $xpath->query('//*[@data-edit-item="'.$addedId.'"]//*[@data-component="form.contact"]')->item(0);

        $this->assertNotNull($form);
        $this->assertSame('form-prototype.'.$addedId, $form->getAttribute('data-instance'));
    }

    public function test_nested_items_in_an_added_block_are_rebuilt_with_separate_keys(): void
    {
        $html = '<section><div data-edit-list="blocks"><div data-edit-item="block1">Text</div>'
            .'<template data-kit-block-prototype="gallery"><div data-item="block-gallery">'
            .'<div class="gallery" data-edit-list="tpl:61c7f1208b4d" data-edit-list-label="Photos">'
            .'<figure data-edit-item="photo-1"><img data-edit-img="setting:photo.one" src="one.jpg"></figure>'
            .'<figure data-edit-item="photo-2"><img data-edit-img="setting:photo.two" src="two.jpg"></figure>'
            .'</div></div></template></div></section>';
        $blockId = 'nabc123_block-gallery';
        $photoId = 'nxyz789';
        $listKey = 'tpl:61c7f1208b4d@'.$blockId;

        $rendered = (new MarkupScanner)->applyOverrides($html, [
            'blocks' => json_encode(['block1', $blockId]),
            $listKey => json_encode(['photo-1', 'photo-2', $photoId]),
        ]);
        $doc = new \DOMDocument;
        $doc->loadHTML($rendered);
        $xpath = new \DOMXPath($doc);
        $gallery = $xpath->query('//*[@data-edit-item="'.$blockId.'"]//*[@class="gallery"]')->item(0);

        $this->assertNotNull($gallery);
        $this->assertSame($listKey, $gallery->getAttribute('data-edit-list'));
        $this->assertSame(3, $xpath->query('./*[@data-edit-item]', $gallery)->length);
        $this->assertSame('setting:photo.two@'.$blockId.'@'.$photoId,
            $xpath->query('./*[@data-edit-item="'.$photoId.'"]//img', $gallery)->item(0)->getAttribute('data-edit-img'));
        $this->assertStringNotContainsString('data-le-internal-order-processed', $rendered);
    }
}
