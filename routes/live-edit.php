<?php

use Illuminate\Support\Facades\Route;
use ShipFast\LiveEdit\Http\Api\V1\EmbedController;
use ShipFast\LiveEdit\Http\Api\V1\VideoController;
use ShipFast\LiveEdit\Http\Controllers\EditorSessionController;
use ShipFast\LiveEdit\Http\Controllers\LiveEditController;
use ShipFast\LiveEdit\Http\Controllers\ShopStockController;
use ShipFast\LiveEdit\Http\Controllers\ThemeController;
use ShipFast\LiveEdit\Http\Middleware\RequiresLicence;
use ShipFast\LiveEdit\Support\DraftStore;

Route::middleware(array_merge(
    (array) config('live-edit.middleware', ['web', 'auth', 'can:live-edit']),
    // Appended rather than configured, so a host that has customised the
    // middleware list cannot drop the licence check by not knowing about it.
    [RequiresLicence::class],
))
    ->prefix('live-edit')
    ->name('live-edit.')
    ->group(function () {
        Route::post('/setting', [LiveEditController::class, 'updateSetting'])->name('setting');
        Route::post('/record', [LiveEditController::class, 'updateRecord'])->name('record');
        Route::post('/record/create', [LiveEditController::class, 'createRecord'])->name('record.create');
        Route::post('/record/move', [LiveEditController::class, 'moveRecord'])->name('record.move');
        Route::delete('/record/{type}/{id}', [LiveEditController::class, 'deleteRecord'])->name('record.delete');
        Route::post('/image', [LiveEditController::class, 'updateImage'])->name('image');
        Route::post('/upload', [LiveEditController::class, 'upload'])->name('upload');
        // A product's video, up to 5 MB (LiveEditController::uploadVideo).
        Route::post('/upload-video', [LiveEditController::class, 'uploadVideo'])->name('upload-video');
        Route::post('/style', [LiveEditController::class, 'updateStyle'])->name('style');
        Route::post('/undo', [LiveEditController::class, 'undo'])->name('undo');
        Route::post('/publish', [LiveEditController::class, 'publish'])->name('publish');
        Route::post('/draft/discard', [LiveEditController::class, 'discardDraft'])->name('draft.discard');
        // A video from YouTube or Vimeo pasted into its panel: its title (VideoController::lookHere).
        Route::get('/video', [VideoController::class, 'lookHere'])->name('video');

        /*
         * What is waiting, and taking one item back.
         *
         * The content API answers both for a site we host. A site keeping its
         * own drafts had neither, so the publish dialog opened, said it could
         * not list what was waiting, and offered to publish it anyway, which
         * is the one moment a client wants to see the list.
         */
        Route::get('/changes', [LiveEditController::class, 'changes'])->name('changes');
        Route::delete('/changes', [LiveEditController::class, 'discardChange'])->name('changes.revert');

        /*
         * Which languages this site is written in.
         *
         * The runtime asks every page, because the language picker has to know
         * whether there is a choice to offer before it can decide to stay
         * hidden. On a site we host, support.js rewrites this path to the
         * content API. A site keeping its own content has no rewrite and no
         * route, so it asked here and got a 404 on every page load.
         *
         * The call is wrapped in a try/catch that swallows it, so nothing
         * broke and the picker correctly stayed hidden. What it left was a red
         * line in the console of every customer running the self-hosted
         * adapter, which is how a working install gets reported as broken.
         */
        Route::get('/translations', [LiveEditController::class, 'translations'])->name('translations');

        /*
         * The shop's stock, for the Flash sale grid (KeepsShopStock): the host's, never a draft. Without a host
         * binding the editor shows no "In stock" column.
         */
        Route::get('/stock', [ShopStockController::class, 'show'])->name('stock');
        Route::post('/stock', [ShopStockController::class, 'update'])->name('stock.update');
    });

/*
 * The theme's own pages. A bought template links between them with plain
 * relative names ("about.html"), so serving them at exactly those paths means
 * its navigation works untouched — no link rewriting, and the same markup
 * still opens straight off disk.
 */
if (config('live-edit.theme')) {
    Route::middleware(config('live-edit.view_middleware', ['web']))->group(function () {
        Route::get('/', [ThemeController::class, 'show'])->name('live-edit.page.index');
        Route::get('/{page}.html', [ThemeController::class, 'show'])
            ->where('page', '[A-Za-z0-9_-]+')
            ->name('live-edit.page');
    });
}

/*
 * A preview link shows unpublished work to someone who has no account: a
 * colleague, or the client's own client. It is signed, so the link itself is
 * the permission, and it expires.
 */
Route::middleware(config('live-edit.view_middleware', ['web']))->group(function () {
    Route::get('/live-edit/preview', function () {
        abort_unless(DraftStore::enabled(), 404);
        session([DraftStore::PREVIEW_SESSION_KEY => true]);

        return redirect('/');
    })->middleware('signed')->name('live-edit.preview');

    Route::get('/live-edit/preview/leave', function () {
        session()->forget(DraftStore::PREVIEW_SESSION_KEY);

        return redirect('/');
    })->name('live-edit.preview.leave');
});

/*
 * The editor's own files, for a site that installed this package.
 *
 * Outside the authenticated group above and outside the content API, because
 * neither is the right gate. A browser fetching a script carries no session
 * for it, and an application that only wants the editor should not have to
 * switch on a content API it will never call to get one.
 *
 * Nothing here is content. It is the same JavaScript for every install, and
 * the address that names a build is safe to cache for a year because a new
 * build is a new address.
 */
/*
 * Signing in happens with us, not here.
 *
 * Outside the authenticated group on purpose: the whole point is that the
 * person at the keyboard has no account on this website. They sign in on the
 * service, the toolbar receives a token, and it hands it here to be checked.
 */
Route::middleware(config('live-edit.view_middleware', ['web']))->group(function () {
    /*
     * Where an owner goes to start editing, and where signing in comes back
     * to. One address for both, so there is one thing for a customer to know.
     */
    Route::get('/live-edit/enter', [EditorSessionController::class, 'enter'])
        ->name('live-edit.enter');

    Route::post('/live-edit/session', [EditorSessionController::class, 'store'])
        ->name('live-edit.session.store');

    Route::delete('/live-edit/session', [EditorSessionController::class, 'destroy'])
        ->name('live-edit.session.destroy');
});

Route::get('/live-edit/runtime.js', [EmbedController::class, 'runtime'])
    ->name('live-edit.runtime.script');

Route::get('/live-edit/assets/{version}/{file}', fn (string $version, string $file) => app(EmbedController::class)($file))
    ->where('version', '[A-Za-z0-9._-]+')
    ->where('file', '[a-z-]+\\.js')
    ->name('live-edit.assets.versioned');
