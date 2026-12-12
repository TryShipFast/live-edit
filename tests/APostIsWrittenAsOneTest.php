<?php

namespace ShipFast\LiveEdit\Tests;

use PHPUnit\Framework\TestCase as Plain;
use ShipFast\LiveEdit\Mapper\MarkupScanner;
use ShipFast\LiveEdit\Support\CodeColours;
use ShipFast\LiveEdit\Support\ProseHtml;

/**
 * A post's words written as one, like Medium's (the owner, 11 Dec 2026: "it's difficult to write blogs on my personal
 * website, I bought the founder engineer"): saved as plain blocks, drawn into the design's body, its code in the
 * design's own code block and coloured where it is drawn.
 */
class APostIsWrittenAsOneTest extends Plain
{
    public function test_only_what_a_post_is_written_in_is_kept(): void
    {
        $saved = ProseHtml::clean('<h1>Title</h1><p style="color:red" class="x" onclick="steal()">Hello <b>bold</b> <span>plain</span>'
            .' <a href="javascript:alert(1)">bad</a> <a href="https://example.com" target="_blank">good</a></p>'
            .'<script>alert(1)</script><ul><li>one <i>two</i></li><li></li></ul><img src="javascript:x"><figure><img src="https://x.test/a.jpg" alt="A"><figcaption>Cap</figcaption></figure>'
            .'Loose words<blockquote><p>Said</p></blockquote><hr><iframe src="https://evil.test"></iframe><p>   </p>');

        // a link keeps a new tab and the rel words it may carry (12 Dec 2026: rel="sponsored"), nothing else of its own
        $this->assertSame('<h2>Title</h2><p class="x">Hello <strong>bold</strong> plain bad <a href="https://example.com" target="_blank">good</a></p>'
            .'<ul><li>one <em>two</em></li></ul><figure><img src="https://x.test/a.jpg" alt="A"><figcaption>Cap</figcaption></figure>'
            .'<p>Loose words</p><blockquote><p>Said</p></blockquote><hr>', $saved);
    }

    public function test_a_code_block_keeps_its_words_language_and_file_name(): void
    {
        $saved = ProseHtml::clean('<pre data-lang="bash" data-file="deploy.sh"><code>echo "<b>hi</b>"<br>exit 0</code></pre>'
            .'<figure class="code" data-code><figcaption><span class="code__file">jobs.sql</span></figcaption><pre><code class="lang-sql"><span class="t-k">SELECT</span> 1;</code></pre></figure>');

        $this->assertSame('<pre data-lang="shell" data-file="deploy.sh"><code>echo "hi"'."\n".'exit 0</code></pre>'
            .'<pre data-lang="sql" data-file="jobs.sql"><code>SELECT 1;</code></pre>', $saved);
    }

    public function test_code_is_coloured_in_the_templates_classes_and_never_becomes_markup(): void
    {
        $js = CodeColours::marked("// sum\nconst total = add(1, '<b>');", 'javascript');
        $this->assertStringContainsString('<span class="t-c">// sum</span>', $js);
        $this->assertStringContainsString('<span class="t-k">const</span>', $js);
        $this->assertStringContainsString('<span class="t-f">add</span>(', $js);
        $this->assertStringContainsString('<span class="t-n">1</span>', $js);
        $this->assertStringContainsString('<span class="t-s">&apos;&lt;b&gt;&apos;</span>', $js);
        $this->assertStringNotContainsString('<b>', $js);

        $sql = CodeColours::marked('select id from jobs -- next', 'sql');
        $this->assertStringContainsString('<span class="t-k">select</span>', $sql);
        $this->assertStringContainsString('<span class="t-c">-- next</span>', $sql);
        $this->assertSame('a &lt; b', CodeColours::marked('a < b', 'text'));
        $this->assertSame('shell', CodeColours::language('lang-bash'));
        $this->assertSame('text', CodeColours::language('klingon'));
    }

    public function test_a_saved_post_is_drawn_into_the_design_with_its_code_block_and_kept_parts(): void
    {
        $page = '<html><body><main><figure class="code" data-code><figcaption class="code__bar"><span class="code__file" data-edit="setting:tpl:a">jobs.sql</span>'
            .'<button class="code__copy" type="button" data-copy aria-label="Copy jobs.sql">Copy</button></figcaption><pre class="code__pre" aria-label="jobs.sql, code"><code class="lang-sql" data-edit="setting:tpl:b">SELECT 1;</code></pre></figure>'
            .'<div class="prose" data-edit-prose="setting:tpl:post.prose"><p data-edit="setting:tpl:c">Old words</p>'
            .'<section class="stl" data-prose-island="1"><h2>Shop the look</h2></section></div></main></body></html>';
        $saved = '<p>New words</p><div data-prose-island="1"></div><pre data-lang="go" data-file="main.go"><code>func main() {}</code></pre>';

        $html = (new MarkupScanner)->applyOverrides($page, ['tpl:post.prose' => $saved]);
        $prose = substr($html, strpos($html, 'class="prose"'));

        $this->assertStringContainsString('<p>New words</p><section class="stl" data-prose-island="1"><h2>Shop the look</h2></section>', $prose);
        $this->assertStringNotContainsString('Old words', $html);
        $this->assertStringContainsString('<span class="code__file">main.go</span>', $prose);
        $this->assertStringContainsString('aria-label="Copy main.go"', $prose);
        $this->assertStringContainsString('<code class="lang-go"><span class="t-k">func</span> <span class="t-f">main</span>() {}</code>', $prose);
        $this->assertStringNotContainsString('tpl:b', $prose, 'The pattern\'s keys are not the new block\'s.');
        $this->assertStringContainsString('<code class="lang-sql" data-edit="setting:tpl:b">SELECT 1;</code>', $html, 'The design\'s own block elsewhere is untouched.');
    }

    public function test_a_post_with_nothing_saved_shows_the_designs_words_with_their_own_edits(): void
    {
        $page = '<html><body><div class="prose" data-edit-prose="setting:tpl:post.prose"><p data-edit="setting:tpl:c">Old words</p></div></body></html>';

        $html = (new MarkupScanner)->applyOverrides($page, ['tpl:c' => 'Words they typed before']);

        $this->assertStringContainsString('<p data-edit="setting:tpl:c">Words they typed before</p>', $html);
    }

    public function test_a_design_with_no_code_block_gets_a_plain_one_with_colours(): void
    {
        $page = '<html><body><div class="prose" data-edit-prose="setting:tpl:post.prose"><p>Old</p></div></body></html>';

        $html = (new MarkupScanner)->applyOverrides($page, ['tpl:post.prose' => '<pre data-lang="python"><code>def go(): pass</code></pre>']);

        $this->assertStringContainsString('<pre class="prose-code" data-lang="python" tabindex="0"><code class="lang-python"><span class="t-k">def</span> <span class="t-f">go</span>(): <span class="t-k">pass</span></code></pre>', $html);
        $this->assertSame(1, substr_count($html, '<style data-prose-code'));
    }

    public function test_a_space_the_browser_kept_from_collapsing_is_a_plain_one(): void
    {
        $this->assertSame("<p>Pick the <strong>boring</strong> tool, \u{00A0}twice</p><pre data-lang=\"text\"><code>a\u{00A0}b</code></pre>",
            ProseHtml::clean("<p>Pick the <b>boring</b>\u{00A0}tool, \u{00A0}twice</p><pre><code>a\u{00A0}b</code></pre>"));
    }

    public function test_every_code_block_of_a_post_is_drawn_in_the_designs_own(): void
    {
        $doc = new \DOMDocument;
        @$doc->loadHTML('<html><body><div class="prose" data-edit-prose="x"><p>old</p><figure class="code" data-code><figcaption><span class="code__file">f.sql</span></figcaption><pre><code class="lang-sql">X</code></pre></figure></div></body></html>');
        $prose = (new \DOMXPath($doc))->query('//div')->item(0);
        ProseHtml::drawnInto($prose, '<p>a</p><pre data-lang="sql" data-file="jobs.sql"><code>SELECT 1;</code></pre><p>b</p><pre data-lang="python" data-file="retry.py"><code>def x(): pass</code></pre><pre data-lang="go"><code>x := 1</code></pre>');
        $html = $doc->saveHTML($prose);

        $this->assertSame(3, substr_count($html, '<figure class="code"'));
        $this->assertMatchesRegularExpression('#<p>a</p><figure[^>]*data-file="jobs.sql"[\s\S]*<p>b</p><figure[^>]*data-lang="python"[\s\S]*retry\.py[\s\S]*<figure[^>]*data-lang="go"#', $html);
    }

    public function test_a_post_with_no_code_of_its_own_takes_the_block_its_template_names(): void
    {
        $doc = new \DOMDocument;
        @$doc->loadHTML('<html><body><div class="prose" data-edit-prose="x"><p>old</p></div>'
            .'<template data-prose-code><figure class="code" data-code><figcaption><span class="code__file">x</span></figcaption><pre class="code__pre"><code class="lang-sql"></code></pre></figure></template></body></html>');
        $prose = (new \DOMXPath($doc))->query('//div')->item(0);
        ProseHtml::drawnInto($prose, '<pre data-lang="go" data-file="main.go"><code>x := 1</code></pre>');
        $html = $doc->saveHTML($prose);

        $this->assertStringContainsString('<figure class="code" data-code data-lang="go" data-file="main.go">', $html);
        $this->assertStringContainsString('<pre class="code__pre"', $html);
        $this->assertStringNotContainsString('prose-code', $html);
    }

    public function test_a_block_the_owner_added_takes_the_class_its_kind_has_in_the_post(): void
    {
        $doc = new \DOMDocument;
        @$doc->loadHTML('<html><body><div class="prose" data-edit-prose="x"></div></body></html>');
        $prose = (new \DOMXPath($doc))->query('//div')->item(0);
        ProseHtml::drawnInto($prose, '<p class="lead">Lead</p><p>New</p><h2 class="h3">Old</h2><h2>New</h2><ul><li>a</li></ul><blockquote class="pull"><p>x</p></blockquote><blockquote class="quiet"><p>y</p></blockquote><blockquote><p>z</p></blockquote>');

        $this->assertSame('<div class="prose" data-edit-prose="x"><p class="lead">Lead</p><p>New</p><h2 class="h3">Old</h2><h2 class="h3">New</h2><ul><li>a</li></ul>'
            .'<blockquote class="pull"><p>x</p></blockquote><blockquote class="quiet"><p>y</p></blockquote><blockquote><p>z</p></blockquote></div>', $doc->saveHTML($prose));
    }
}
