<?php

namespace ShipFast\LiveEdit\Tests;

use ShipFast\LiveEdit\Support\ProseHtml;

/**
 * A post reads Markdown on the live site as in the editor (the owner, 12 Dec 2026: "Does the blog post support
 * markdown ... I mean both editor and the live view"). The editor's reading is resources/js/markdown.js; the server's
 * (ProseMarkdown) is compared with it rule for rule in tests/js/markdown.test.js.
 */
class APostReadsMarkdownTest extends TestCase
{
    public function test_a_post_saved_as_markdown_is_drawn_as_the_post_it_says(): void
    {
        $saved = ProseHtml::clean("## Steps\n\nRun `npm i` and read [the guide](https://learning.postman.com).\n\n- one\n- two\n\n```bash\nnewman run api.json\n```");

        $this->assertSame('<h2>Steps</h2><p>Run <code>npm i</code> and read <a href="https://learning.postman.com">the guide</a>.</p>'
            .'<ul><li>one</li><li>two</li></ul><pre data-lang="shell"><code>newman run api.json</code></pre>', $saved);
    }

    public function test_markdown_left_in_a_post_the_editor_wrote_is_made_what_it_says(): void
    {
        $saved = ProseHtml::clean('<p>## A heading</p><p>Some **bold**, <em>kept</em>, and *args and 5 * 3 * 2.</p>'
            .'<p>```python</p><p>def f():<br>    return 1</p><p>```</p><p>After</p>');

        $this->assertSame('<h2>A heading</h2><p>Some <strong>bold</strong>, <em>kept</em>, and *args and 5 * 3 * 2.</p>'
            ."<pre data-lang=\"python\"><code>def f():\n    return 1</code></pre><p>After</p>", $saved);
    }

    public function test_code_and_links_keep_their_words_as_written(): void
    {
        $saved = ProseHtml::clean('<p>See <a href="https://example.com/a_b_c">a_b **c**</a> and <code>**not bold**</code>.</p>');

        $this->assertSame('<p>See <a href="https://example.com/a_b_c">a_b **c**</a> and <code>**not bold**</code>.</p>', $saved);
    }

    public function test_markdown_carries_nothing_a_post_may_not_hold(): void
    {
        $saved = ProseHtml::clean("<script>alert(1)</script> **ok**\n\n[bad](javascript:alert(1)) and ![x](javascript:alert(2))");

        $this->assertStringNotContainsString('<script', $saved);
        $this->assertStringNotContainsString('javascript:', $saved);
        $this->assertStringContainsString('<strong>ok</strong>', $saved);
    }

    public function test_the_caret_place_holder_after_a_typed_mark_is_never_saved(): void
    {
        $this->assertSame('<p>Make it <strong>quick</strong> now</p>', ProseHtml::clean("<p>Make it <strong>quick</strong>\u{200B} now</p>"));
    }

    public function test_a_link_written_in_html_is_a_link_that_keeps_its_rel(): void
    {
        $link = '<a href="https://laravel.com/cloud/pricing" rel="sponsored">Growth plan and above</a>';

        $this->assertSame('<p>'.$link.'.</p>', ProseHtml::clean($link.'.'));
        // typed or pasted as words before the editor read it: made a link when saved and when drawn
        $this->assertSame('<p>'.$link.'.</p>', ProseHtml::clean('<p>'.htmlspecialchars($link).'.</p>'));
        $this->assertSame('<p>Try <a href="https://x.com" rel="sponsored" target="_blank">x</a></p>',
            ProseHtml::clean('<p>Try <a href="https://x.com" rel="sponsored evil" target="_blank" onclick="x()">x</a></p>'));
        $this->assertStringNotContainsString('<a href="javascript', ProseHtml::clean('<p>&lt;a href="javascript:alert(1)"&gt;bad&lt;/a&gt;</p>'));
    }

    public function test_the_live_site_adds_noopener_to_what_a_link_says_of_itself(): void
    {
        $doc = new \DOMDocument;
        $doc->loadHTML('<html><body><article><div data-edit-prose="post.prose"><p>Old</p></div></article></body></html>');
        $prose = $doc->getElementsByTagName('div')->item(0);
        ProseHtml::drawnInto($prose, '<p><a href="https://laravel.com/cloud/pricing" rel="sponsored">Growth plan</a></p>');

        $this->assertStringContainsString('rel="sponsored noopener"', $doc->saveHTML($prose));
    }

    public function test_plain_words_are_paragraphs_as_before(): void
    {
        $this->assertSame('<p>One paragraph.</p><p>Another, with 5 * 3 in it.</p>', ProseHtml::clean("One paragraph.\n\nAnother, with 5 * 3 in it."));
    }
}
