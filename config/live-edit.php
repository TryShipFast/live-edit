<?php

use App\Models\Setting;
use ShipFast\LiveEdit\Models\LiveEditSetting;

/*
 * ShipFast live-edit CMS — example configuration.
 *
 * Publish this file (`php artisan vendor:publish --tag=live-edit-config`) and
 * describe your own site's editable content. Everything the runtime does is
 * driven from here; nothing in the package is project-specific.
 */
return [

    /*
     * The Eloquent model backing key/value settings (must have key + value).
     *
     * The host's own model where it has one, because a site that already
     * stores settings should keep storing them in the same place — and
     * tokreamsblue, the first install, does exactly that.
     *
     * Falling back to the package's own table rather than insisting on
     * App\Models\Setting, which a fresh Laravel application does not have:
     * insisting produced a site that tagged, opened the drawer, accepted
     * typing and then had nowhere to put the words, with the failure showing
     * up two steps later as "my edit vanished on reload".
     */
    'setting_model' => class_exists(Setting::class) ? Setting::class : LiveEditSetting::class,

    /*
     * The theme folder under resources/themes to serve, and the view holding
     * the editor's own markup. Set 'theme' to null to serve nothing and route
     * pages yourself.
     */
    /*
     * Hold edits back until someone publishes them. Off keeps the original
     * behaviour, where every change is live the moment it saves.
     */
    'publishing' => env('LIVE_EDIT_PUBLISHING', false),

    /*
     * Where published snapshots are written. A local disk today; point it at S3
     * behind a CDN and nothing else changes.
     */
    'snapshot_disk' => env('LIVE_EDIT_SNAPSHOT_DISK'),
    'snapshot_directory' => 'live-edit/content',

    /*
     * Where published content can be fetched from by something that is not
     * this application. A CDN in front of the bucket in production; left empty,
     * the disk's own URL is used where it has one.
     */
    'snapshot_url' => env('LIVE_EDIT_SNAPSHOT_URL'),

    /*
     * Ask the service for this site's published content while rendering a page.
     *
     * On, because a cloud install has nowhere else to read it from: its words
     * live with us, and without this a visitor and every crawler are served
     * the theme's own words while the client's are swapped in afterwards in
     * the browser.
     *
     * Unset means on everywhere except while the host is running its own
     * tests, and that exception is the whole reason this switch exists. A host
     * application's suite very reasonably writes Http::fake(['*' => ...]) to
     * stub ITS api, and a wildcard fake answers our call too - so the host's
     * fixture arrives here looking like its client's published content and the
     * middleware rewrites the page with it. What the consumer sees is page
     * tests failing after a patch bump with nothing in their own diff to
     * explain it; reported from a real upgrade, where five green tests went
     * red and took a bisection to attribute.
     * Http::preventStrayRequests() turns the same thing into a stray-request
     * error instead. Neither is a fault in the host's suite.
     *
     * Decided at the point of use rather than here, so it survives a cached
     * config and does not depend on how the host spells its test environment.
     * A suite that wants the real behaviour sets this to true, which is what
     * this package's own suite does.
     */
    'remote_content' => env('LIVE_EDIT_REMOTE_CONTENT'),

    /*
     * Signing for a distribution that is not public. Published content usually
     * is — it is a website — so these are optional, and without them a plain
     * URL is returned rather than failing.
     */
    'cloudfront' => [
        'key_pair_id' => env('CLOUDFRONT_KEY_PAIR_ID'),
        'private_key' => env('CLOUDFRONT_PRIVATE_KEY'),
        'private_key_path' => env('CLOUDFRONT_PRIVATE_KEY_PATH'),
    ],

    /*
     * Which database connection this package's own tables live on.
     *
     * Null uses the application's default, which is right for almost every
     * site and is what this has always done.
     *
     * Name one when the application's default is not where its data is. That
     * sounds unlikely and is not: an app whose own models all name a
     * connection explicitly can leave the default pointing at nothing for
     * months, because nothing ever asks it for anything. This package then
     * arrives and becomes the first thing that does.
     *
     * A live site met exactly that on 2026-09-29: the default was a SQLite
     * file that did not exist on the server, the first request for
     * live_edit_settings threw, and every page answered 500.
     */
    'connection' => env('LIVE_EDIT_DB_CONNECTION'),

    'theme' => env('LIVE_EDIT_THEME'),
    'chrome_view' => 'live-edit-chrome',

    // Translations. A non-default locale stores each text setting under a
    // "<locale>:<key>" row and falls back to the default locale's bare key.
    // No schema change — it's a key namespace over the settings table, so each
    // locale's edits also version independently in edit_revisions. Leave a
    // single locale here to keep the site monolingual.
    'default_locale' => 'en',
    'locales' => [
        'en' => 'English',
    ],

    // Generic store. When on, the runtime accepts scanner-generated
    // "auto:<hash>" keys without a per-element allowlist entry — so a whole
    // theme tagged with `live-edit:scan --apply --auto` is editable with no
    // hand-authored config. Named keys still require the allowlist below.
    /*
     * Defaults to whatever auto-tagging is set to, and that pairing matters.
     *
     * These are two switches over one idea - finding the editable parts of a
     * page, and being willing to STORE what comes back from them - and having
     * them independent produces a state with no honest use: a page derives a
     * key for every paragraph, the drawer opens on any of them, and every
     * save is refused with "Unknown setting". It looks like a broken product
     * rather than a missing line of config.
     *
     * Which is exactly what this shipped as. The fallback here was `false`
     * while auto_tag's was `true`, so an install that set neither - which is
     * every install, because neither is among the values a customer is given
     * when they register a site - landed in that state by default. One rule
     * written down twice, and the two copies disagreed. Measured by reading
     * the file back with no environment at all: auto_tag true, auto_keys
     * false. See AutoKeysFollowAutoTaggingTest.
     *
     * Set it explicitly to part ways: auto_keys on its own is for a theme
     * tagged ahead of time by `live-edit:scan --apply --auto`, which needs
     * the store without the per-request tagging.
     */
    'auto_keys' => env('LIVE_EDIT_AUTO_KEYS', env('LIVE_EDIT_AUTO_TAG', true)),

    // Middleware guarding the live-edit endpoints. Define the `live-edit`
    // Gate (or supply your own middleware) to control who may edit.
    'middleware' => ['web', 'auth', 'can:live-edit'],

    // Setting keys editable as plain text: data-edit="setting:<key>".
    // Keys ending in "Href" (or starting with "social") are link-validated;
    // keys ending in "Target" accept only "" or "_blank".
    'settings' => [
        // 'heroTitle', 'heroSub', ...
    ],

    // Setting keys holding an image: data-edit-img="setting:<key>".
    // Each may have <key>Credit / <key>Href / <key>Alt / <key>Title siblings.
    'images' => [
        // 'imgHero', ...
    ],

    // Eloquent-backed collections: data-edit="record:<type>:<id>".
    'models' => [
        // 'faq' => [
        //     'class' => App\Models\Faq::class,
        //     'fields' => ['question', 'answer'],
        //     'creatable' => true,
        //     'deletable' => true,
        //     'defaults' => ['question' => 'New question', 'answer' => 'Write the answer here.'],
        // ],
    ],

    // Style properties elements may expose (data-style + data-style-props).
    // Types: 'color' (hex picker), 'px' (0-400), 'toggle' (hide).
    'style_props' => [
        'background' => 'color',
        'backgroundImage' => 'url',
        'textColor' => 'color',
        'paddingY' => 'px',
        'paddingX' => 'px',
        'columnGap' => 'px',
        'gap' => 'px',
        'columnRatio' => 'ratio',
        'contentWidth' => 'measure',
        'contentAlign' => 'position',
        'pinColor' => 'color',
        'marginY' => 'px',
        'marginX' => 'px',
        'fontSize' => 'px',
        'fontWeight' => 'weight',
        'lineHeight' => 'lineHeight',
        'textAlign' => 'align',
        'radius' => 'px',
        'hidden' => 'toggle',
        // how it comes in as a visitor scrolls to it: rendered as --le-motion, played by the host's motion script
        'motion' => 'motion',
        // which screens show it (owner, 31 Dec 2026: per-screen settings, as Wix's Show on mobile): every screen when unset
        'shownOn' => 'screens',
    ],

    // Allowed values for any field named "icon" (rendered as a visual grid).
    'icon_options' => [
        // 'search', 'tag', 'wrench', ...
    ],

    // Fields rendered as fixed-option dropdowns, validated server-side.
    'select_options' => [
        // 'category' => ['Aircraft', 'Engines'],
    ],

    // Setting keys / "<type>.<field>" pairs whose content renders as
    // markdown-lite (**bold**, *italic*, [text](url), line breaks).
    'rich_settings' => [],
    'rich_fields' => [],

    /*
     * The model the product calls, and what it is allowed to be called for.
     *
     * `enabled` is about the EDITOR: rewriting a sentence, shortening one,
     * making a picture. It is what a customer spends credits on and what
     * costs us money, so switching it off must stop all of that.
     *
     * `mapper` is a different question with the same answer shape, which is
     * why it had been sharing the switch: whether a developer running
     * live-edit:scan may spend a call on nicer key names. That sharing is a
     * trap. Turning AI off to stop paying for image generation would also
     * have changed, silently, what a tagging plan came back with, and nobody
     * would have connected the two.
     *
     * The mapper's pass is off by default and needs --ai on the command line
     * as well, so it is three switches deep and never runs on a customer's
     * site. See LIMITATIONS.md for what it currently produces that nothing
     * reads.
     *
     * Provider-agnostic; OpenAI chat-completions shape by default. The key is
     * read from the environment, never stored here.
     */
    'ai' => [
        'enabled' => env('LIVE_EDIT_AI', false),

        // The auto-mapper's optional naming pass. Its own switch, so a
        // decision about the editor is not silently a decision about tooling.
        'mapper' => env('LIVE_EDIT_MAPPER_AI', false),
        'endpoint' => env('LIVE_EDIT_AI_ENDPOINT', 'https://api.openai.com/v1/chat/completions'),
        // gpt-4o-mini shuts down on 14 Jan 2027; OpenAI names gpt-6-luna as its replacement.
        'model' => env('LIVE_EDIT_AI_MODEL', 'gpt-6-luna'),
        // Models sent reasoning_effort "none" (ChatPayload): gpt-6-luna takes temperature only at "none".
        'effort_none_models' => env('LIVE_EDIT_AI_EFFORT_NONE_MODELS', 'gpt-6-luna'),
        'api_key' => env('OPENAI_API_KEY'),
        'batch' => 25,
        'timeout' => 30,

        // Making a picture rather than writing a sentence. Its own endpoint
        // and model, because they are a different thing on every provider and
        // somebody may well want a cheap model for words and a good one for
        // images.
        /*
         * What the providers charge, in dollars (per million tokens; dall-e-3 a picture), to keep what each call
         * really cost (AiCost). Checked against the provider's price page when a model changes.
         */
        'prices' => [
            'gpt-6-luna' => ['input' => 0.10, 'cached' => 0.01, 'output' => 0.50],
            'gpt-4o-mini' => ['input' => 0.15, 'cached' => 0.075, 'output' => 0.60],
            'gpt-5-mini' => ['input' => 0.25, 'cached' => 0.025, 'output' => 2.00],
            'gpt-image-1' => ['text_input' => 5.00, 'image_input' => 10.00, 'image_output' => 40.00],
            'dall-e-3' => ['picture' => 0.04],
        ],

        'image_endpoint' => env('LIVE_EDIT_AI_IMAGE_ENDPOINT', 'https://api.openai.com/v1/images/generations'),
        'image_model' => env('LIVE_EDIT_AI_IMAGE_MODEL', 'gpt-image-1'),
        // Remove background on a product photo (CleanAPhoto): the same key and model, asked to edit the photo
        'image_edit_endpoint' => env('LIVE_EDIT_AI_IMAGE_EDIT_ENDPOINT', 'https://api.openai.com/v1/images/edits'),
        // Asked when the model above is refused (OpenAI refuses gpt-image-1 until the organisation
        // behind the key is verified). Empty to try no other model.
        'image_fallback_model' => env('LIVE_EDIT_AI_IMAGE_FALLBACK_MODEL', 'dall-e-3'),
        'image_connect_timeout' => (int) env('LIVE_EDIT_AI_IMAGE_CONNECT_TIMEOUT', 10),
        'image_timeout' => (int) env('LIVE_EDIT_AI_IMAGE_TIMEOUT', 50),
        // How long the provider is given to make two pictures, in the queue
        // worker. gpt-image-1 often takes longer than a minute for two at
        // 1024px, and at the old 70 seconds every slow one failed. The job is
        // allowed 20 seconds more than this, and a generation still unfinished
        // two minutes after that is given up and refunded (the queue's
        // retry_after must be longer than the job, or it starts it twice).
        'image_job_timeout' => (int) env('LIVE_EDIT_AI_IMAGE_JOB_TIMEOUT', 150),
    ],

    /*
     * Free photographs, from Unsplash.
     *
     * Proxied rather than called from the page: the key would otherwise be
     * printed into every site we are installed on, where anybody could take it
     * and spend somebody else's quota.
     *
     * Unsplash's terms require that using a photo is reported back to them, so
     * the photographer is credited with the download. That is not optional and
     * it is not a formality — it is how the people whose work this is get
     * counted.
     */
    'photos' => [
        'enabled' => env('LIVE_EDIT_PHOTOS', true),

        /*
         * Which library to search.
         *
         * "auto" is the useful answer and the default: Unsplash when somebody
         * has supplied a key, Openverse when nobody has. Openverse needs no
         * key at all, which matters more than it sounds — otherwise every
         * customer has to register an application with a photo library before
         * they can put a picture on their own website, and most of them will
         * simply not have a picture instead.
         */
        'provider' => env('LIVE_EDIT_PHOTOS_PROVIDER', 'auto'),

        'unsplash' => [
            'endpoint' => env('LIVE_EDIT_PHOTOS_ENDPOINT', 'https://api.unsplash.com'),
            'access_key' => env('UNSPLASH_ACCESS_KEY'),
        ],

        'openverse' => [
            'endpoint' => env('LIVE_EDIT_OPENVERSE_ENDPOINT', 'https://api.openverse.org'),
        ],

        // Kept where they were so anything already reading them still works.
        'endpoint' => env('LIVE_EDIT_PHOTOS_ENDPOINT', 'https://api.unsplash.com'),
        'access_key' => env('UNSPLASH_ACCESS_KEY'),

        'timeout' => 15,
    ],

    // Rendered scan (live-edit:scan --url=): renders the page in headless
    // Chromium so the scanner sees the real DOM and every computed background
    // (class/stylesheet, not just inline). Needs Playwright in the host project
    // (npx playwright install chromium); point `node` at the binary off PATH.
    'scan' => [
        'node' => env('LIVE_EDIT_NODE', 'node'),
    ],

    // Storage for uploaded images.
    /*
     * Where uploaded pictures are written.
     *
     * Hardcoded until 0.13.5, which meant a host could not point media at a
     * bucket without publishing this whole file - and on a platform whose
     * application directory is read-only, or whose containers are replaced on
     * every deploy, the local disk is not somewhere a customer's photographs
     * can live. The upload threw, the route had no answer for it, and the
     * person replacing a picture got "Server Error".
     *
     * Any disk in the host's own filesystems config. "public" stays the
     * default because it is right for a single-server install and needs no
     * account with anybody.
     */
    'disk' => env('LIVE_EDIT_DISK', 'public'),
    'directory' => env('LIVE_EDIT_MEDIA_DIRECTORY', 'live-edit'),

    // Where uploaded images are served from. Point this at a CloudFront
    // distribution in front of the bucket and pictures come from an edge near
    // the visitor rather than from one region — and never from this
    // application. Empty means the disk answers for itself.
    'media_url' => env('LIVE_EDIT_MEDIA_URL', ''),

    // The largest upload accepted, in kilobytes.
    'max_upload_kb' => (int) env('LIVE_EDIT_MAX_UPLOAD_KB', 8192),

    /*
     * A product's own video, beside its photos (owner, 16 Dec 2026: "add photos should also accommodate max of 5mb of
     * video"): MP4 or WebM, up to this size, one a product.
     */
    'max_product_video_kb' => (int) env('LIVE_EDIT_MAX_PRODUCT_VIDEO_KB', 5120),

    /*
     * The longest side, in pixels, any stored picture is brought down to (ImageFitter::shrink). A phone's photograph is
     * 4000px and 5MB; a page shows it at most about 1200 CSS pixels wide, so 2400 is sharp on any screen and a tenth
     * of the weight.
     */
    'max_image_edge' => (int) env('LIVE_EDIT_MAX_IMAGE_EDGE', 2400),

    /*
     * How long a tagged page is remembered, in seconds. Zero turns it off.
     *
     * Tagging is the slowest thing on the path to a page's own words - 1.8s of
     * server time, measured against a real site - and every visitor to a page
     * was paying it to compute the identical answer. It depends on the markup
     * and nothing else: no session, no visitor, no clock.
     *
     * A day rather than forever because the key cannot see everything that
     * ought to invalidate it. The engine version is in there, so a scanner
     * improvement is safe; a site whose template changes under the same URL
     * corrects itself within a day at worst, and immediately in the ordinary
     * case, since different markup is a different key.
     */
    'tag_cache_seconds' => (int) env('LIVE_EDIT_TAG_CACHE_SECONDS', 86400),

    // Invoked after every successful write (e.g. to bust a content cache).
    // 'after_save' => [App\Support\SiteContent::class, 'flush'],
    'after_save' => null,

    // ------------------------------------------------------------------
    // HTTP API
    //
    // How a site that is not this application reads and writes content: a
    // WordPress plugin, a static build, a React front end. Off until it is
    // turned on, because an install that does not need it should not expose it.
    // ------------------------------------------------------------------
    // ------------------------------------------------------------------
    // Using a content service rather than this application's own database.
    //
    // Installing the package and being connected to a site are different
    // things. Left empty, this application is its own store and @liveEdit
    // renders nothing — which is the right answer for a bespoke site holding
    // its content in its own tables. Filled in, the page talks to the service
    // exactly as a folder of static HTML does.
    //
    // No key here on purpose: the per-site install script carries the site's
    // current publishable key, so rotating one does not mean a deploy.
    // ------------------------------------------------------------------
    /*
     * Paths this never touches, however editable the rest of the site is.
     *
     * The tagging middleware sits on the global stack, so without this it
     * rewrites every HTML response the application returns - and an admin
     * panel is not a website. Measured on a Laravel site with Filament: 110
     * data-edit attributes across the admin UI, every label and button
     * offered to a client as their own content, with the editor toolbar over
     * the top of the host's own tooling.
     *
     * Set to an empty array to tag everything, which is what installs before
     * 0.15.1 did.
     */
    'auto_tag_except' => [
        'admin',
        'admin/*',
        'dashboard',
        'dashboard/*',
        'horizon',
        'horizon/*',
        'telescope',
        'telescope/*',
        'nova-api/*',
        'livewire/*',
        'filament/*',
    ],

    'cloud' => [
        'host' => env('LIVE_EDIT_CLOUD_HOST'),
        'site' => env('LIVE_EDIT_CLOUD_SITE'),
    ],

    /*
     * The licence this installation edits under.
     *
     * Only consulted when a key is set: an install that never configures one
     * behaves exactly as it always did, so adding this release cannot switch
     * anybody's editor off. Defaults to the cloud host and site because a
     * site that talks to the service already named both.
     */
    /*
     * Who may edit, for a host that has no opinion of its own.
     *
     * Read by the gate this package defines when the host has not defined
     * one, so naming an address here is all a brochure site needs to do — no
     * service provider, no closure, no role invented to answer a question
     * about two people.
     *
     * A host with real roles should define the `live-edit` gate itself; this
     * is then ignored entirely.
     *
     * Empty means nobody, which is the only safe starting point: defaulting
     * to any signed-in user would hand the editor to every customer of a site
     * with public registration.
     */
    'editors' => env('LIVE_EDIT_EDITORS', ''),

    /*
     * Where the person editing proves who they are.
     *
     * Three integrations, and they do not want the same answer:
     *
     *   'host'    the application's own accounts. What Laravel and WordPress
     *             already have, and the reason neither needs us to duplicate
     *             a users table. An address still has to be listed as an
     *             editor of the site, so being signed in is not by itself
     *             permission to rewrite the marketing copy.
     *
     *   'service' the control plane. For a site with no accounts to borrow:
     *             static HTML, React, anything generated. Also the honest
     *             answer for a brochure site whose users table exists because
     *             the framework made one and has nobody in it.
     *
     *   'either'  whichever the person arrives with, which is the default
     *             because it is the only value that cannot lock somebody out
     *             of a site that was working yesterday.
     *
     * Ignored entirely by a host that defines the `live-edit` gate itself.
     * An application that knows about roles can say this far better than a
     * string can.
     */
    'sign_in' => env('LIVE_EDIT_SIGN_IN', 'either'),

    /*
     * Find the editable parts of a page instead of being told them.
     *
     * On by default, which is safe because of what gates it. A response is
     * only ever rewritten for somebody the `live-edit` gate allows, and that
     * gate refuses everybody until editors are named — so an install that
     * has not been told who may edit rewrites nothing for anybody, and a
     * visitor's page is never touched on any install.
     *
     * It was off, on the reasoning that a package which quietly reformats a
     * host's pages on upgrade would be indefensible. That reasoning was
     * right about visitors and wrong about the default: the protection is
     * the gate, and leaving this off as well only meant a correctly
     * configured site still showed nothing, with no clue which of the two
     * switches was missing.
     *
     * The trade is real and worth knowing before choosing. A named key
     * survives its wording changing; a derived one is a signature OF that
     * wording, so a developer rewriting the sentence in the template orphans
     * the client's edit. Name the handful that matter, let the rest be found.
     */
    'auto_tag' => env('LIVE_EDIT_AUTO_TAG', true),

    'licence' => [
        /*
         * The three values a customer is given.
         *
         *   SITE_ID     which site is asking
         *   APP_KEY     public, printed into the page
         *   SECRET_KEY  server side only, and only where one is needed
         *
         * The public one used to be called LIVE_EDIT_KEY, which reads like a
         * secret and is not one: it is in the source of every page it edits.
         * A name that implies otherwise is how a customer ends up treating
         * the wrong one carelessly, or the right one as though it were
         * dangerous.
         *
         * Every older spelling still works. The names below are read in order
         * and the first that is set wins, so nothing already deployed has to
         * be edited to take an upgrade. Whichever old name was used is
         * recorded so the application can say so once, rather than a customer
         * discovering it when support for it is finally removed.
         */
        'host' => env('LIVE_EDIT_HOST', env('LIVE_EDIT_LICENCE_HOST', env('LIVE_EDIT_CLOUD_HOST', 'https://live.tryshipfast.com'))),
        'site' => env('LIVE_EDIT_SITE_ID', env('LIVE_EDIT_SITE', env('LIVE_EDIT_LICENCE_SITE', env('LIVE_EDIT_CLOUD_SITE')))),
        'key' => env('LIVE_EDIT_APP_KEY', env('LIVE_EDIT_KEY', env('LIVE_EDIT_LICENCE_KEY'))),

        /*
         * Only a site that talks to us from its own server needs this: to let
         * its people in, or to publish. A Laravel or WordPress install that
         * keeps its own content never calls the content API and never needs
         * one, which is why it has no default and is not in the instructions.
         */
        'secret' => env('LIVE_EDIT_SECRET_KEY', env('LIVE_EDIT_LICENCE_SECRET')),

        // A day. Long enough that the service is asked once per site per day
        // rather than once per page view, short enough that a lapse takes
        // effect the next day without anybody clearing a cache.
        'ttl' => (int) env('LIVE_EDIT_LICENCE_TTL', 86400),

        /*
         * Which retired names this installation is still using.
         *
         * Worked out here rather than at boot because env() stops answering
         * once a host caches its config, and a deprecation notice that goes
         * quiet on exactly the installations that run cached config would
         * warn only the people who did not need warning.
         *
         * @var array<int, string>
         */
        'deprecated_env' => array_values(array_filter([
            env('LIVE_EDIT_SITE') !== null && env('LIVE_EDIT_SITE_ID') === null ? 'LIVE_EDIT_SITE' : null,
            env('LIVE_EDIT_KEY') !== null && env('LIVE_EDIT_APP_KEY') === null ? 'LIVE_EDIT_KEY' : null,
            env('LIVE_EDIT_LICENCE_SITE') !== null ? 'LIVE_EDIT_LICENCE_SITE' : null,
            env('LIVE_EDIT_LICENCE_KEY') !== null ? 'LIVE_EDIT_LICENCE_KEY' : null,
            env('LIVE_EDIT_CLOUD_SITE') !== null ? 'LIVE_EDIT_CLOUD_SITE' : null,
            env('LIVE_EDIT_CLOUD_HOST') !== null ? 'LIVE_EDIT_CLOUD_HOST' : null,
        ])),
    ],

    /*
     * Team editing: one person per section (README, "Team editing").
     *
     * A section somebody is editing is theirs until they publish, discard or
     * go quiet for idle_minutes; their unpublished changes stay saved either
     * way. Open editors ask who holds what every poll_active_seconds while
     * somebody is working and every poll_idle_seconds otherwise, and not at
     * all while the tab is hidden.
     */
    'team' => [
        'idle_minutes' => (int) env('LIVE_EDIT_TEAM_IDLE_MINUTES', 30),
        'poll_active_seconds' => (int) env('LIVE_EDIT_TEAM_POLL_ACTIVE', 5),
        'poll_idle_seconds' => (int) env('LIVE_EDIT_TEAM_POLL_IDLE', 30),
    ],

    'api' => [
        'enabled' => env('LIVE_EDIT_API', false),

        'prefix' => env('LIVE_EDIT_API_PREFIX', 'api/live-edit/v1'),

        // Worth knowing: Laravel ships config/cors.php with paths ['api/*']
        // and allowed_origins ['*'], which matches this prefix on a default
        // install and will overwrite the per-site header with a wildcard. It
        // does not open a hole — a call from an unlisted origin is still
        // refused by the key check, and there is a test for exactly that — but
        // keep this prefix out of cors.paths so the header says what it means.

        // How long a browser edit session lasts before their server has to
        // vouch for the person again. Short on purpose: this is the only key
        // that can write and the only one a page ever holds.
        // How long an edit session lasts, and how far it slides while
        // somebody is actually working. Thirty minutes was a security token's
        // lifetime rather than a person's: being thrown out mid-sentence is a
        // worse outcome than a key that lives a few hours while in use.
        'session_ttl' => (int) env('LIVE_EDIT_API_SESSION_TTL', 7200),

        // However long it slides for, a session dies this long after it was
        // issued — so a key taken out of a page cannot be kept alive forever
        // by using it.
        'session_max_life' => (int) env('LIVE_EDIT_API_SESSION_MAX_LIFE', 86400),

        // Creating sites and minting their keys. A different credential from
        // anything a site holds, because it is a different kind of power.
        // Empty means the provisioning endpoints are not there at all, which
        // is right for an installation that serves one site.
        'admin_token' => env('LIVE_EDIT_ADMIN_TOKEN', ''),

        // How long a sign-in link stays alive. Short: it is a credential
        // sitting in an inbox.
        'sign_in_ttl' => (int) env('LIVE_EDIT_SIGN_IN_TTL', 15),

        // Two windows per bucket. The short one is sized for a person editing
        // in bursts; the long one for what a site really consumes in an hour.
        // A caller passes both or waits.
        'throttle' => [
            'read' => [
                'burst' => ['max' => 120, 'seconds' => 60],
                'sustained' => ['max' => 3000, 'seconds' => 3600],
            ],
            // One change in the shop drawer is several saves (a product's
            // name, price, photos, sizes and the cards that show it), so 40 a
            // minute stopped an owner after two or three products and the
            // editor then waited up to a minute ("Still copying") before
            // carrying on. A save costs a few milliseconds, and the count is
            // per editor, so one site's burst never slows another's.
            'write' => [
                'burst' => ['max' => (int) env('LIVE_EDIT_API_WRITE_PER_MINUTE', 240), 'seconds' => 60],
                'sustained' => ['max' => (int) env('LIVE_EDIT_API_WRITE_PER_HOUR', 6000), 'seconds' => 3600],
            ],
            // Minting a session is a server-to-server act that should happen
            // once per editor, not once per keystroke.
            'session' => [
                'burst' => ['max' => 10, 'seconds' => 60],
                'sustained' => ['max' => 120, 'seconds' => 3600],
            ],
            'publish' => [
                'burst' => ['max' => 6, 'seconds' => 60],
                'sustained' => ['max' => 60, 'seconds' => 3600],
            ],
            // An upload costs bandwidth, storage and CPU rather than a row, so
            // it is counted far more tightly than a text save.
            'upload' => [
                'burst' => ['max' => 12, 'seconds' => 60],
                'sustained' => ['max' => 200, 'seconds' => 3600],
            ],
            // Provisioning is rare and expensive to get wrong; a flood of it is
            // someone guessing.
            'provision' => [
                'burst' => ['max' => 10, 'seconds' => 60],
                'sustained' => ['max' => 100, 'seconds' => 3600],
            ],
            // Asking for links is the one thing here that sends email, so it
            // is the one thing worth being ungenerous about.
            // Parsing a whole document is the most expensive thing a page can
            // ask for, and a correctly behaving one asks once per version.
            'tag' => [
                'burst' => ['max' => 20, 'seconds' => 60],
                'sustained' => ['max' => 300, 'seconds' => 3600],
            ],
            'sign_in' => [
                'burst' => ['max' => 5, 'seconds' => 60],
                'sustained' => ['max' => 30, 'seconds' => 3600],
            ],
        ],

        'cache' => [
            // The pointer is the only thing that changes in place, so it is the
            // only thing worth re-reading often.
            'pointer_seconds' => (int) env('LIVE_EDIT_API_POINTER_TTL', 30),
            // A version never changes once written. It can be held forever, and
            // saying so is what keeps a busy site off this application.
            'version_seconds' => (int) env('LIVE_EDIT_API_VERSION_TTL', 31536000),
            // How long a cache may keep serving a stale answer while it fetches
            // a fresh one. Visitors see the old content for a moment instead of
            // waiting, and a thundering herd becomes one request.
            'stale_while_revalidate' => (int) env('LIVE_EDIT_API_SWR', 86400),
        ],
    ],

];
