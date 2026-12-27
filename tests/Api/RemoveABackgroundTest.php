<?php

namespace ShipFast\LiveEdit\Tests\Api;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use ShipFast\LiveEdit\Application\Api\CleanAPhoto;
use ShipFast\LiveEdit\Application\Api\ImagineAPicture;
use ShipFast\LiveEdit\Domain\Credits\Credits;
use ShipFast\LiveEdit\Domain\Site\Ability;
use ShipFast\LiveEdit\Domain\Site\Site;
use ShipFast\LiveEdit\Domain\Site\TokenType;
use ShipFast\LiveEdit\Jobs\GeneratePicture;
use ShipFast\LiveEdit\Models\ImageGeneration;
use ShipFast\LiveEdit\Tests\TestCase;

/**
 * Remove background: a product photo put on plain white (CleanAPhoto), five credits, queued as a picture is, and
 * read back as one. The photo is the site's own: sent as a file, or one of its stored addresses, never fetched.
 */
class RemoveABackgroundTest extends TestCase
{
    private Site $site;

    private string $session;

    private string $disk;

    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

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
            ],
            'cache' => ['pointer_seconds' => 30, 'version_seconds' => 31536000, 'stale_while_revalidate' => 86400],
        ]);
        $app['config']->set('cors.paths', []);
        $app['config']->set('live-edit.ai', [
            'enabled' => true,
            'api_key' => 'test-key-not-real',
            'image_endpoint' => 'https://api.openai.test/v1/images/generations',
            'image_edit_endpoint' => 'https://api.openai.test/v1/images/edits',
            'image_model' => 'gpt-image-1',
        ]);
        $app['config']->set('live-edit.media_url', 'https://media.test');
        $app['config']->set('queue.default', 'database');
    }

    protected function setUp(): void
    {
        parent::setUp();

        $this->site = Site::query()->create(['slug' => 'client', 'name' => 'Client', 'allowed_origins' => ['https://client.test']]);
        [, $this->session] = $this->site->issueToken(TokenType::Session, 'Edit', [Ability::Read, Ability::Write], now()->addHour());
        $this->disk = config('live-edit.disk', 'public');
        Storage::fake($this->disk);
        app(Credits::class)->grant($this->site, 12);
    }

    private function postAs(array $body)
    {
        return $this->withHeaders(['Authorization' => 'Bearer '.$this->session, 'Accept' => 'application/json'])
            ->post('/api/live-edit/v1/client/clean-photo', $body + ['request_id' => '3b0f4c62-8c55-4d47-9a43-2f1d0c6a9e10']);
    }

    public function test_a_photo_sent_as_a_file_is_queued_for_five_credits_and_comes_back_on_white(): void
    {
        Queue::fake();

        $this->postAs(['file' => UploadedFile::fake()->createWithContent('dress.png', base64_decode(self::PNG))])
            ->assertStatus(202)
            ->assertJsonPath('status', 'queued')
            ->assertJsonPath('balance', 7);

        $generation = ImageGeneration::query()->firstOrFail();
        $this->assertStringStartsWith('~live-edit/sites/client/cleaning/', $generation->source);
        Queue::assertPushed(GeneratePicture::class);

        Http::fake(['*' => Http::response(['data' => [['b64_json' => self::PNG]], 'usage' => ['input_tokens' => 10, 'output_tokens' => 20]], 200)]);
        (new GeneratePicture($generation->id))->handle(app(ImagineAPicture::class));

        $done = $generation->fresh();
        $this->assertSame('completed', $done->status);
        $this->assertStringStartsWith('https://media.test/live-edit/sites/client/', $done->images[0]);
        // the working copy is taken away; the picture on white is kept
        $this->assertSame([], Storage::disk($this->disk)->files('live-edit/sites/client/cleaning'));
        $this->assertCount(1, Storage::disk($this->disk)->files('live-edit/sites/client'));
        Http::assertSent(fn ($request) => $request->url() === 'https://api.openai.test/v1/images/edits'
            && str_contains($request->body(), 'gpt-image-1')
            && str_contains($request->body(), 'plain pure white')
            && str_contains($request->body(), 'name="image"'));
        $this->assertSame(7, app(Credits::class)->balance($this->site));
    }

    public function test_one_of_the_sites_own_addresses_is_read_from_its_storage_and_kept(): void
    {
        Queue::fake();
        Storage::disk($this->disk)->put('live-edit/sites/client/dress.png', base64_decode(self::PNG));

        $this->postAs(['photo' => 'https://media.test/live-edit/sites/client/dress.png'])->assertStatus(202);

        $generation = ImageGeneration::query()->firstOrFail();
        $this->assertSame('live-edit/sites/client/dress.png', $generation->source);

        Http::fake(['*' => Http::response(['data' => [['b64_json' => self::PNG]]], 200)]);
        (new GeneratePicture($generation->id))->handle(app(ImagineAPicture::class));

        $this->assertSame('completed', $generation->fresh()->status);
        $this->assertTrue(Storage::disk($this->disk)->exists('live-edit/sites/client/dress.png'), 'the site\'s own photo is never taken away');
    }

    public function test_an_address_that_is_not_the_sites_own_is_never_fetched_or_charged(): void
    {
        Queue::fake();
        Http::fake();
        Storage::disk($this->disk)->put('live-edit/sites/other/dress.png', base64_decode(self::PNG));

        foreach (['http://169.254.169.254/latest/meta-data/', 'https://media.test/live-edit/sites/other/dress.png', 'https://media.test/live-edit/sites/client/../other/dress.png'] as $address) {
            $this->postAs(['photo' => $address])->assertOk()->assertJsonPath('reason', 'photo_unreadable');
        }

        Http::assertNothingSent();
        $this->assertSame(0, ImageGeneration::query()->count());
        $this->assertSame(12, app(Credits::class)->balance($this->site));
    }

    public function test_a_refused_removal_gives_the_credits_back_and_says_why(): void
    {
        Queue::fake();
        $this->postAs(['file' => UploadedFile::fake()->createWithContent('dress.png', base64_decode(self::PNG))])->assertStatus(202);
        $generation = ImageGeneration::query()->firstOrFail();

        Http::fake(['*' => Http::response(['error' => ['message' => 'Your organization must be verified.']], 403)]);
        (new GeneratePicture($generation->id))->handle(app(ImagineAPicture::class));

        $this->assertSame('failed', $generation->fresh()->status);
        $this->assertSame('provider_refused', $generation->fresh()->reason);
        $this->assertSame(12, app(Credits::class)->balance($this->site));
        $this->assertSame([], Storage::disk($this->disk)->files('live-edit/sites/client/cleaning'));

        // read back as any picture is
        $this->withHeaders(['Authorization' => 'Bearer '.$this->session, 'Accept' => 'application/json'])
            ->getJson('/api/live-edit/v1/client/imagine/'.$generation->uuid)
            ->assertOk()->assertJsonPath('status', 'failed')->assertJsonPath('reason', 'provider_refused');
    }

    public function test_too_few_credits_never_reaches_the_model(): void
    {
        Http::fake();
        $site = Site::query()->create(['slug' => 'poor', 'name' => 'Poor', 'allowed_origins' => []]);
        app(Credits::class)->grant($site, 4);
        Storage::disk($this->disk)->put('live-edit/sites/poor/dress.png', base64_decode(self::PNG));

        $answer = app(CleanAPhoto::class)->enqueueClean($site, 'live-edit/sites/poor/dress.png', false);

        $this->assertSame('not_enough_credits', $answer['reason']);
        Http::assertNothingSent();
    }

    public function test_the_editor_is_told_it_can_offer_it(): void
    {
        $this->withHeaders(['Authorization' => 'Bearer '.$this->session, 'Accept' => 'application/json'])
            ->getJson('/api/live-edit/v1/client/credits')
            ->assertOk()->assertJsonPath('clean', true)->assertJsonPath('costs.clean_photo', 5);
    }
}
