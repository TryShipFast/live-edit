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

    public function test_plain_words_are_paragraphs_as_before(): void
    {
        $this->assertSame('<p>One paragraph.</p><p>Another, with 5 * 3 in it.</p>', ProseHtml::clean("One paragraph.\n\nAnother, with 5 * 3 in it."));
    }
}
