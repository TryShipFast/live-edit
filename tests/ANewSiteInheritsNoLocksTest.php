<?php

namespace ShipFast\LiveEdit\Tests;

use Illuminate\Support\Facades\Cache;
use ShipFast\LiveEdit\Domain\Site\Site;
use ShipFast\LiveEdit\Domain\Team\Person;
use ShipFast\LiveEdit\Domain\Team\SectionLocks;

/**
 * A brand-new website is nobody's work in progress.
 *
 * Who holds which part of a site is cached by the site's id. A database that hands a deleted site's id to the next
 * site made (SQLite does, when the newest row went) gave the new one its predecessor's cached locks: its only owner,
 * on their first press of Add, was told someone with their own name was editing the page layout, and offered "Take
 * over" (found walking the page builder on a phone, 1 Jan 2027). Deleting a site forgets that cache with its locks.
 */
class ANewSiteInheritsNoLocksTest extends TestCase
{
    public function test_a_site_made_with_a_deleted_sites_id_starts_with_no_locks(): void
    {
        Cache::flush();
        $old = Site::query()->create(['slug' => 'before', 'name' => 'Before']);
        $locks = new SectionLocks($old);
        $locks->claim(new Person('e1', 'Walk Owner', Person::OWNER), 'arrangement:home', 'Page layout');
        $this->assertCount(1, $locks->state()['locks']);

        $id = $old->id;
        $old->delete();
        $new = new Site(['slug' => 'after', 'name' => 'After']);
        $new->id = $id;
        $new->save();

        $this->assertSame([], (new SectionLocks($new))->state()['locks']);
    }
}
