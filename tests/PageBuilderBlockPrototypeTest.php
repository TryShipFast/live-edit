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
}
