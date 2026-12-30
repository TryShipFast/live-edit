<?php

namespace ShipFast\LiveEdit\Tests\Api;

use Illuminate\Validation\ValidationException;
use ShipFast\LiveEdit\Domain\Content\SiteStore;
use ShipFast\LiveEdit\Domain\Content\StylePolicy;
use ShipFast\LiveEdit\Domain\Site\Ability;
use ShipFast\LiveEdit\Domain\Site\Site;
use ShipFast\LiveEdit\Domain\Site\TokenType;
use ShipFast\LiveEdit\Models\Draft;
use ShipFast\LiveEdit\Support\StyleCss;
use ShipFast\LiveEdit\Tests\TestCase;

/**
 * How a section looks, changed from a site that is not this application.
 *
 * The reading half was always here: styles are in the content the API answers
 * with, they are held as drafts, published, and written into the snapshot
 * files. Only the write was missing — so a style set on a Laravel page reached
 * a static site perfectly well, and somebody editing that static site could
 * not set one. The editor said "not available over the content API yet",
 * which is how it was found.
 */
class StyleTest extends TestCase
{
    protected Site $site;

    protected string $session;

    protected string $publishable;

    protected function defineEnvironment($app): void
    {
        parent::defineEnvironment($app);
        $app['config']->set('live-edit.api', [
            'enabled' => true,
            'prefix' => 'api/live-edit/v1',
            'session_ttl' => 1800,
            'throttle' => [
                'read' => ['burst' => ['max' => 120, 'seconds' => 60], 'sustained' => ['max' => 3000, 'seconds' => 3600]],
                'write' => ['burst' => ['max' => 60, 'seconds' => 60], 'sustained' => ['max' => 600, 'seconds' => 3600]],
                'session' => ['burst' => ['max' => 10, 'seconds' => 60], 'sustained' => ['max' => 120, 'seconds' => 3600]],
                'publish' => ['burst' => ['max' => 6, 'seconds' => 60], 'sustained' => ['max' => 60, 'seconds' => 3600]],
                'upload' => ['burst' => ['max' => 3, 'seconds' => 60], 'sustained' => ['max' => 10, 'seconds' => 3600]],
            ],
            'cache' => ['pointer_seconds' => 30, 'version_seconds' => 31536000, 'stale_while_revalidate' => 86400],
        ]);
        $app['config']->set('cors.paths', []);
        $app['config']->set('live-edit.style_props', [
            'background' => 'color',
            'backgroundImage' => 'url',
            'paddingY' => 'px',
            'columnGap' => 'px',
            'gap' => 'px',
            'columnRatio' => 'ratio',
            'contentWidth' => 'measure',
            'contentAlign' => 'position',
            'marginY' => 'px',
            'marginX' => 'px',
            'pinColor' => 'color',
            'hidden' => 'toggle',
            'motion' => 'motion',
        ]);
    }

    protected function setUp(): void
    {
        parent::setUp();

        $this->site = Site::query()->create([
            'slug' => 'client',
            'name' => 'Client',
            'allowed_origins' => ['https://client.test'],
        ]);

        [, $this->session] = $this->site->issueToken(TokenType::Session, 'Edit', [Ability::Read, Ability::Write], now()->addHour());
        [, $this->publishable] = $this->site->issueToken(TokenType::Publishable, 'Web');
    }

    protected function url(): string
    {
        return '/api/live-edit/v1/client/styles';
    }

    protected function as(string $token): array
    {
        return ['Authorization' => 'Bearer '.$token, 'Origin' => 'https://client.test', 'Accept' => 'application/json'];
    }

    /** @return array<string, array<string, string>> */
    protected function styles(): array
    {
        $store = new SiteStore($this->site->fresh());

        return array_merge($store->publishedStyles(), $store->draftedStyles());
    }

    public function test_a_photographer_is_kept_with_the_photograph_they_took(): void
    {
        // A background has no element of its own to hang a credit on, so the
        // words live with the style. Without this the name was shown once in
        // a toast and stored nowhere, and the credits page had nothing to
        // print.
        $clean = app(StylePolicy::class)->clean([
            'backgroundImage' => 'https://img.test/hero.jpg',
            'credit' => 'Photo by Jeremy Yap on Unsplash',
            'creditBy' => 'Jeremy Yap',
            'creditUrl' => 'https://unsplash.test/@jeremyyap',
            'creditSource' => 'Unsplash',
        ]);

        $this->assertSame('Jeremy Yap', $clean['creditBy']);
        $this->assertSame('Photo by Jeremy Yap on Unsplash', $clean['credit']);
    }

    public function test_a_credit_link_has_to_be_an_address(): void
    {
        // It is rendered into a page as a link, so it gets the same treatment
        // a background image does.
        $this->expectException(ValidationException::class);

        app(StylePolicy::class)->clean(['creditUrl' => 'javascript:alert(1)']);
    }

    public function test_a_credit_is_never_rendered_as_css(): void
    {
        // The renderer knows the visual props and ignores the rest, which is
        // what lets a credit travel with a style rather than needing a store
        // of its own.
        $css = StyleCss::render([], ['hero' => [
            'background' => '#112233',
            'credit' => 'Photo by Jeremy Yap on Unsplash',
        ]]);

        $this->assertStringContainsString('#112233', $css);
        $this->assertStringNotContainsString('Jeremy', $css);
    }

    public function test_column_gap_is_saved_and_rendered_for_a_container(): void
    {
        $response = $this->postJson($this->url(), ['key' => 'layout-columns', 'props' => ['columnGap' => '24', 'marginY' => '16', 'pinColor' => '#123456']], $this->as($this->session));

        $response->assertOk();
        $css = StyleCss::render([], ['layout-columns' => ['columnGap' => '24', 'marginY' => '16', 'pinColor' => '#123456']]);
        $this->assertStringContainsString('column-gap:24px !important;', $css);
        $this->assertStringContainsString('margin-top:16px !important;margin-bottom:16px !important;', $css);
        $this->assertStringContainsString('fill:#123456 !important;', $css);
    }

    public function test_an_animation_is_saved_and_written_for_the_hosts_motion_script(): void
    {
        $response = $this->postJson($this->url(), ['key' => 'layout-cards', 'props' => ['motion' => 'cascade']], $this->as($this->session));

        $response->assertOk();
        $this->assertStringContainsString('[data-style="layout-cards"]{--le-motion:cascade;}', StyleCss::render([], ['layout-cards' => ['motion' => 'cascade']]));
    }

    public function test_an_animation_has_to_be_one_offered(): void
    {
        $this->postJson($this->url(), ['key' => 'layout-cards', 'props' => ['motion' => 'spin;color:red']], $this->as($this->session))
            ->assertUnprocessable();
        $this->assertSame('', StyleCss::render([], ['layout-cards' => ['motion' => 'spin;color:red']]));
    }

    public function test_the_space_between_a_lists_cards_is_saved_and_rendered(): void
    {
        $response = $this->postJson($this->url(), ['key' => 'team-gap', 'props' => ['gap' => '0']], $this->as($this->session));

        $response->assertOk();
        $this->assertStringContainsString('gap:0px !important;', StyleCss::render([], ['team-gap' => ['gap' => '0']]));
    }

    public function test_container_width_and_column_ratio_are_saved_as_responsive_layout_controls(): void
    {
        $response = $this->postJson($this->url(), ['key' => 'layout-content', 'props' => ['contentWidth' => '700', 'contentAlign' => 'right']], $this->as($this->session));
        $response->assertOk();

        $css = StyleCss::render([], [
            'layout-content' => ['contentWidth' => '700', 'contentAlign' => 'right'],
            'layout-columns' => ['columnRatio' => '40-60'],
        ]);

        $this->assertStringContainsString('max-width:700px !important', $css);
        $this->assertStringContainsString('margin-left:auto !important;margin-right:0 !important;', $css);
        $this->assertStringContainsString('[data-style="layout-columns"]{grid-template-columns:1fr !important}', $css);
        $this->assertStringContainsString('@media(min-width:681px){[data-style="layout-columns"]{grid-template-columns:minmax(0,4fr) minmax(0,6fr) !important}}', $css);
        $this->assertSame('full', app(StylePolicy::class)->clean(['contentWidth' => 'full'])['contentWidth']);
        $this->assertSame('right', app(StylePolicy::class)->clean(['contentAlign' => 'right'])['contentAlign']);
        $this->assertSame('40-60', app(StylePolicy::class)->clean(['columnRatio' => '40-60'])['columnRatio']);
    }

    public function test_a_deleted_part_is_gone_while_editing_but_a_hidden_section_stays_in_sight(): void
    {
        // owner, 13 Nov 2026: "still not possible to delete a paragraph". A part deleted from its panel leaves no
        // faded ghost behind; a section hidden from the Pages list stays faded so it can be shown again.
        $css = StyleCss::render([], ['intro' => ['hidden' => '1']]);

        $this->assertStringContainsString('body:not(.editing) [data-style="intro"]{display:none !important}', $css);
        $this->assertStringContainsString('body.editing [data-style="intro"]{opacity:.45}', $css);
        $this->assertStringContainsString('body.editing [data-style="intro"]:not([data-edit-section]):not([data-edit-item]){display:none !important}', $css);
    }

    public function test_a_section_can_be_restyled_from_a_static_site(): void
    {
        $this->postJson($this->url(), [
            'key' => 'hero',
            'props' => ['background' => '#0A1F44', 'paddingY' => '80'],
        ], $this->as($this->session))->assertOk();

        // assertEquals, not assertSame: a MySQL JSON column normalises the
        // order of its keys and SQLite keeps them as written, so an identical
        // comparison here fails on one database and passes on the other while
        // the stored styling is the same either way. Nothing reads these by
        // position.
        $this->assertEquals(['background' => '#0A1F44', 'paddingY' => '80'], $this->styles()['hero'] ?? null);
    }

    public function test_the_style_reaches_the_content_everyone_reads(): void
    {
        // Writing somewhere the reader never looks is the fault this whole
        // path keeps having, so the check is the answer the page gets.
        $this->postJson($this->url(), ['key' => 'hero', 'props' => ['background' => '#0A1F44']], $this->as($this->session))->assertOk();

        $this->getJson('/api/live-edit/v1/client/content', $this->as($this->session))
            ->assertOk()
            ->assertJsonPath('styles.hero.background', '#0A1F44');
    }

    public function test_a_style_can_be_taken_off_again(): void
    {
        $this->postJson($this->url(), ['key' => 'hero', 'props' => ['background' => '#0A1F44']], $this->as($this->session))->assertOk();
        $this->postJson($this->url(), ['key' => 'hero', 'props' => ['background' => '']], $this->as($this->session))->assertOk();

        // "No background" has to be expressible, or the only way back from a
        // colour somebody regrets is a developer. Whether that is an empty
        // set held as a draft or the row being gone depends on whether the
        // site publishes deliberately; what matters is that nothing applies.
        $this->assertSame([], $this->styles()['hero'] ?? []);
    }

    public function test_a_background_cannot_carry_a_stylesheet(): void
    {
        // This value is rendered into CSS url(). A quote or a bracket closes
        // it and what follows is a stylesheet on every visitor's page.
        $attempts = [
            '/pic.jpg") ; background: url("https://attacker.test/x',
            "/pic.jpg') ; } body { display: none } .x {",
            'javascript:alert(1)',
            'data:text/html;base64,PHNjcmlwdD4=',
            '/pic.jpg\\\\',
        ];

        foreach ($attempts as $attempt) {
            $this->postJson($this->url(), ['key' => 'hero', 'props' => ['backgroundImage' => $attempt]], $this->as($this->session))
                ->assertStatus(422);
        }

        $this->assertArrayNotHasKey('hero', $this->styles());
    }

    public function test_a_colour_has_to_be_a_colour(): void
    {
        foreach (['red; }', 'url(https://attacker.test)', '#12345678901', 'rgb(0,0,0)'] as $attempt) {
            $this->postJson($this->url(), ['key' => 'hero', 'props' => ['background' => $attempt]], $this->as($this->session))
                ->assertStatus(422);
        }
    }

    public function test_a_size_is_a_number_within_reach(): void
    {
        $this->postJson($this->url(), ['key' => 'hero', 'props' => ['paddingY' => '99999']], $this->as($this->session))->assertStatus(422);
        $this->postJson($this->url(), ['key' => 'hero', 'props' => ['paddingY' => '-10']], $this->as($this->session))->assertStatus(422);
        $this->postJson($this->url(), ['key' => 'hero', 'props' => ['paddingY' => '12px']], $this->as($this->session))->assertStatus(422);
    }

    public function test_a_prop_the_site_does_not_declare_is_ignored(): void
    {
        // The panel shows what an element allows, and one element allowing
        // fewer props than another is not something to report to the person
        // using it.
        $this->postJson($this->url(), [
            'key' => 'hero',
            'props' => ['background' => '#0A1F44', 'somethingElse' => 'anything'],
        ], $this->as($this->session))->assertOk();

        $this->assertSame(['background' => '#0A1F44'], $this->styles()['hero'] ?? null);
    }

    public function test_a_read_only_key_cannot_restyle_anything(): void
    {
        $this->postJson($this->url(), ['key' => 'hero', 'props' => ['background' => '#0A1F44']], $this->as($this->publishable))
            ->assertStatus(403);

        $this->assertArrayNotHasKey('hero', $this->styles());
    }

    public function test_another_sites_key_cannot_restyle_this_one(): void
    {
        $other = Site::query()->create(['slug' => 'other', 'name' => 'Other', 'allowed_origins' => ['https://other.test']]);
        [, $theirs] = $other->issueToken(TokenType::Session, 'Edit', [Ability::Read, Ability::Write], now()->addHour());

        $this->postJson($this->url(), ['key' => 'hero', 'props' => ['background' => '#0A1F44']], [
            'Authorization' => 'Bearer '.$theirs,
            'Origin' => 'https://other.test',
            'Accept' => 'application/json',
        ])->assertStatus(403);

        $this->assertArrayNotHasKey('hero', $this->styles());
    }

    public function test_the_two_ways_in_refuse_the_same_values(): void
    {
        // The editor's own controller and this endpoint used to carry their
        // own copies of these rules. One of them quietly relaxing is a hole
        // that would not look like one, so both ask the same object.
        $policy = app(StylePolicy::class);

        foreach ([
            ['url', '/pic.jpg") ; background: url("https://attacker.test/x', false],
            ['url', 'https://cdn.example.com/pic.jpg', true],
            ['url', '/images/pic.jpg', true],
            ['color', '#0A1F44', true],
            ['color', 'red', false],
            ['px', '80', true],
            ['px', '401', false],
            ['toggle', '1', true],
            ['toggle', '0', false],
        ] as [$type, $value, $allowed]) {
            $this->assertSame($allowed, $policy->permits($type, $value), "{$type}: {$value}");
        }
    }

    /**
     * Taking a colour back off.
     *
     * The Changes tab offers Revert beside a style exactly as it does beside a
     * sentence, so the two have to mean the same thing. If the sentence comes
     * back and the colour does not, the client is left with a change they were
     * told they had undone and can no longer find in the list to undo again.
     */
    public function test_a_style_change_can_be_taken_back(): void
    {
        // Only a site that publishes deliberately has anything to revert: with
        // drafts off a style is live the moment it is set, and the Changes tab
        // has nothing to list.
        config()->set('live-edit.publishing', true);

        $this->postJson($this->url(), [
            'key' => 'hero', 'props' => ['background' => '#123456'],
        ], $this->as($this->session))->assertOk();

        $this->assertArrayHasKey('hero', $this->styles(), 'the colour was never held in the first place');

        $this->json('DELETE', '/api/live-edit/v1/client/changes', [
            'key' => 'hero', 'kind' => 'style',
        ], $this->as($this->session))->assertOk()->assertJson(['reverted' => true]);

        $this->assertArrayNotHasKey('hero', $this->styles(), 'the colour survived being reverted');
    }

    public function test_reverting_a_style_leaves_the_words_on_the_same_element_alone(): void
    {
        // Both kinds hang off the page under their own key, and a revert names
        // one of them. Deleting by name alone would take the sentence with the
        // colour and look, to whoever pressed it, like the editor losing work.
        config()->set('live-edit.publishing', true);

        $this->postJson($this->url(), [
            'key' => 'hero', 'props' => ['background' => '#123456'],
        ], $this->as($this->session))->assertOk();

        Draft::query()->create([
            'site_id' => $this->site->id, 'kind' => 'setting', 'subject' => 'hero', 'payload' => ['value' => 'Half-typed'],
        ]);

        $this->json('DELETE', '/api/live-edit/v1/client/changes', [
            'key' => 'hero', 'kind' => 'style',
        ], $this->as($this->session))->assertOk();

        $this->assertDatabaseHas((new Draft)->getTable(), [
            'site_id' => $this->site->id, 'kind' => 'setting', 'subject' => 'hero',
        ]);
    }
}
