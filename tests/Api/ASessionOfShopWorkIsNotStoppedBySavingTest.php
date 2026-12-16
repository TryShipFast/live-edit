<?php

namespace ShipFast\LiveEdit\Tests\Api;

use ShipFast\LiveEdit\Domain\Site\Ability;
use ShipFast\LiveEdit\Domain\Site\Site;
use ShipFast\LiveEdit\Domain\Site\TokenType;
use ShipFast\LiveEdit\Tests\TestCase;

/**
 * Adding a few products in the shop drawer is dozens of saves in a minute:
 * each product's name, price, photos and sizes are saved one by one. At 40 a
 * minute the owner was stopped after two or three products and the editor
 * waited up to a minute before carrying on (owner: "SAVING AND FETCHING"
 * "TO HELP PERFORMANCE BOOST"). This holds the shipped limit, not a test one.
 */
class ASessionOfShopWorkIsNotStoppedBySavingTest extends TestCase
{
    protected function defineEnvironment($app): void
    {
        parent::defineEnvironment($app);

        $app['config']->set('live-edit.api.enabled', true);
        $app['config']->set('live-edit.api.prefix', 'api/live-edit/v1');
        $app['config']->set('live-edit.settings', ['heroTitle']);
        $app['config']->set('live-edit.publishing', false);
        $app['config']->set('cors.paths', []);
    }

    public function test_a_hundred_saves_in_a_minute_all_go_through(): void
    {
        $site = Site::query()->create(['slug' => 'shop', 'name' => 'Shop', 'allowed_origins' => ['https://shop.test']]);
        [, $session] = $site->issueToken(TokenType::Session, 'Edit', [Ability::Read, Ability::Write], now()->addHour());

        for ($i = 1; $i <= 100; $i++) {
            $this->postJson('/api/live-edit/v1/shop/content', ['key' => 'heroTitle', 'value' => "Save {$i}"],
                ['Authorization' => 'Bearer '.$session, 'Origin' => 'https://shop.test'])->assertOk();
        }
    }

    public function test_the_limit_is_still_a_limit(): void
    {
        $write = config('live-edit.api.throttle.write');

        $this->assertSame(240, $write['burst']['max']);
        $this->assertSame(60, $write['burst']['seconds']);
        $this->assertSame(6000, $write['sustained']['max']);
    }
}
