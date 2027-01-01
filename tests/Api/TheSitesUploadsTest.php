<?php

namespace ShipFast\LiveEdit\Tests\Api;

use Illuminate\Support\Facades\Storage;
use ShipFast\LiveEdit\Domain\Content\SiteStore;
use ShipFast\LiveEdit\Domain\Site\Ability;
use ShipFast\LiveEdit\Domain\Site\Meter;
use ShipFast\LiveEdit\Domain\Site\Site;
use ShipFast\LiveEdit\Domain\Site\TokenType;
use ShipFast\LiveEdit\Models\SiteSetting;
use ShipFast\LiveEdit\Tests\TestCase;

/**
 * The website's uploads, to use one again (owner, 1 Jan 2027: "there's no gallery, so you can upload a picture several
 * times"; "the gallery should cover both images and videos"; "storage properly accounted for"; "or delete some to
 * accommodate new ones"): listed newest first with what each takes and whether a page uses it, the storage beside them,
 * and one no page uses deleted with its bytes given back.
 */
class TheSitesUploadsTest extends TestCase
{
    protected Site $site;

    protected string $session;

    protected string $directory;

    protected function defineEnvironment($app): void
    {
        parent::defineEnvironment($app);

        $app['config']->set('live-edit.api', [
            'enabled' => true,
            'prefix' => 'api/live-edit/v1',
            'session_ttl' => 1800,
            'throttle' => [
                'read' => ['burst' => ['max' => 120, 'seconds' => 60], 'sustained' => ['max' => 3000, 'seconds' => 3600]],
                'write' => ['burst' => ['max' => 40, 'seconds' => 60], 'sustained' => ['max' => 600, 'seconds' => 3600]],
                'session' => ['burst' => ['max' => 10, 'seconds' => 60], 'sustained' => ['max' => 120, 'seconds' => 3600]],
                'publish' => ['burst' => ['max' => 6, 'seconds' => 60], 'sustained' => ['max' => 60, 'seconds' => 3600]],
                'upload' => ['burst' => ['max' => 3, 'seconds' => 60], 'sustained' => ['max' => 10, 'seconds' => 3600]],
            ],
            'cache' => ['pointer_seconds' => 30, 'version_seconds' => 31536000, 'stale_while_revalidate' => 86400],
        ]);
        $app['config']->set('cors.paths', []);
        $app['config']->set('live-edit.disk', 'public');
        $app['config']->set('live-edit.directory', 'live-edit');
    }

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        Meter::countAlso(null);
        Meter::sayWhenFull(null);

        $this->site = Site::query()->create([
            'slug' => 'client',
            'name' => 'Client',
            'allowed_origins' => ['https://client.test'],
            'limits' => ['bytes_stored' => 10_000],
        ]);
        [, $this->session] = $this->site->issueToken(TokenType::Session, 'Edit', [Ability::Read, Ability::Write], now()->addHour());
        $this->directory = (new SiteStore($this->site))->mediaDirectory();

        Storage::disk('public')->put($this->directory.'/on-the-page.jpg', str_repeat('a', 1000));
        Storage::disk('public')->put($this->directory.'/not-used.png', str_repeat('b', 2000));
        Storage::disk('public')->put($this->directory.'/clip.mp4', str_repeat('c', 3000));
        Storage::disk('public')->put($this->directory.'/notes.txt', 'not a picture');
        Site::query()->whereKey($this->site->id)->update(['bytes_stored' => 6000]);

        SiteSetting::query()->create(['site_id' => $this->site->id, 'key' => 'heroImage', 'value' => '/storage/'.$this->directory.'/on-the-page.jpg']);
    }

    protected function as(): array
    {
        return ['Authorization' => 'Bearer '.$this->session, 'Origin' => 'https://client.test', 'Accept' => 'application/json'];
    }

    public function test_the_uploads_are_listed_with_their_size_kind_and_use_and_the_storage_beside_them(): void
    {
        $response = $this->get('/api/live-edit/v1/client/media', $this->as())->assertOk();

        $uploads = collect($response->json('uploads'))->keyBy(fn ($one) => basename($one['path']));
        $this->assertSame(['clip.mp4', 'not-used.png', 'on-the-page.jpg'], $uploads->keys()->sort()->values()->all(), 'pictures and videos, never other files');
        $this->assertTrue($uploads['on-the-page.jpg']['used']);
        $this->assertFalse($uploads['not-used.png']['used']);
        $this->assertSame('video', $uploads['clip.mp4']['kind']);
        $this->assertSame(2000, $uploads['not-used.png']['bytes']);
        $response->assertJsonPath('storage.used', 6000)->assertJsonPath('storage.limit', 10_000);
    }

    public function test_the_storage_shown_is_the_one_an_upload_is_checked_against_the_hosts_files_included(): void
    {
        Meter::countAlso(fn () => 500);
        Meter::sayWhenFull(fn () => ['message' => 'Full.', 'upgrade' => 'https://console.test/billing#storage']);

        $this->get('/api/live-edit/v1/client/media', $this->as())
            ->assertJsonPath('storage.used', 6500)
            ->assertJsonPath('storage.upgrade', 'https://console.test/billing#storage');
        $this->assertFalse(Meter::allows($this->site->fresh(), Meter::UPLOAD, 3501), 'the same figure refuses what does not fit');
        $this->assertTrue(Meter::allows($this->site->fresh(), Meter::UPLOAD, 3500));
    }

    public function test_one_no_page_uses_is_deleted_and_its_bytes_given_back(): void
    {
        $this->post('/api/live-edit/v1/client/media/forget', ['path' => $this->directory.'/not-used.png'], $this->as())
            ->assertOk()->assertJsonPath('deleted', true)->assertJsonPath('storage.used', 4000);

        Storage::disk('public')->assertMissing($this->directory.'/not-used.png');
        $this->assertSame(4000, (int) $this->site->fresh()->bytes_stored);
    }

    public function test_one_on_the_website_is_kept_and_says_why(): void
    {
        $this->post('/api/live-edit/v1/client/media/forget', ['path' => $this->directory.'/on-the-page.jpg'], $this->as())
            ->assertStatus(422)->assertJsonPath('storage.used', 6000);

        Storage::disk('public')->assertExists($this->directory.'/on-the-page.jpg');
        $this->assertSame(6000, (int) $this->site->fresh()->bytes_stored);
    }

    public function test_nothing_outside_this_websites_uploads_can_be_deleted(): void
    {
        Storage::disk('public')->put('live-edit/sites/other/theirs.jpg', 'x');

        foreach (['live-edit/sites/other/theirs.jpg', $this->directory.'/../other/theirs.jpg', $this->directory.'/notes.txt'] as $path) {
            $this->post('/api/live-edit/v1/client/media/forget', ['path' => $path], $this->as())->assertStatus(422);
        }
        Storage::disk('public')->assertExists('live-edit/sites/other/theirs.jpg');
        Storage::disk('public')->assertExists($this->directory.'/notes.txt');
    }
}
