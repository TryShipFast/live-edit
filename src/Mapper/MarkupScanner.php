<?php

namespace ShipFast\LiveEdit\Mapper;

use DOMDocument;
use DOMElement;
use DOMNode;
use DOMXPath;
use Illuminate\Support\Str;
use ShipFast\LiveEdit\Domain\Content\Companions;
use ShipFast\LiveEdit\Support\ContentSignature;
use ShipFast\LiveEdit\Support\SiteRootAddress;
use ShipFast\LiveEdit\Support\SvgSanitiser;

/**
 * Recognises the editable surface of arbitrary HTML — the core of the
 * "map any website" auto-mapper. It classifies elements into the same kinds
 * the runtime already understands (text, image, link, collection) and
 * suggests the tag + config each would need, so a developer can review the
 * plan before it is applied. Recognition is deterministic; naming is a hint.
 */
class MarkupScanner
{
    /** Leaf elements whose text is worth editing. */
    protected const TEXT_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'pre', 'address', 'li', 'blockquote', 'figcaption', 'figure', 'span', 'div', 'button', 'label', 'th', 'td', 'dt', 'dd', 'summary', 'caption', 'cite', 'q',
        // Emphasis carries words too, and a client asking to change the bold
        // phrase in a sentence is asking for the most ordinary thing there
        // is. It was the one part of a sentence they could not touch.
        //
        // Safe only since the applier stopped flattening a sentence into its
        // first run of text: before that, tagging both the paragraph and the
        // phrase inside it meant an edit to either could destroy the other.
        // Now each writes into its own words and leaves the rest alone.
        ...self::PHRASE_TAGS];

    /**
     * Emphasis, which carries words like anything else.
     *
     * Kept as its own list because a phrase inside a sentence is reached
     * differently from a paragraph: the walk stops at the first editable
     * thing, so without naming these it would never look inside a sentence at
     * all and the bold words stayed unreachable.
     */
    /**
     * Whether the person this scan is for may edit what the author locked.
     *
     * True by default, so every existing caller - the export, the WordPress
     * pass, a command, a page tagged for nobody in particular - behaves
     * exactly as it did. Only a scan made on somebody's behalf narrows it.
     */
    protected bool $mayEditLocked = true;

    /** Scan for somebody who may not touch the parts the author locked. */
    public function asAnInvitedEditor(bool $narrowed = true): static
    {
        $this->mayEditLocked = ! $narrowed;

        return $this;
    }

    protected const PHRASE_TAGS = ['strong', 'b', 'em', 'i', 'mark', 'small', 'code', 'u',
        // And a span, which is how every accent word on the modern web is
        // written: <h1>Get Your Music <span class="text-primary">Heard</span>
        // by the People Who Matter</h1>.
        //
        // Measured on a live hero, and the result was the worst of the three
        // possible answers. The word was not in the heading's own text, which
        // is what keeps an edit there from swallowing it. It was not keyed
        // itself, because the walk stops at the first editable thing and a
        // span was not named here. So it was not destroyed, not duplicated,
        // simply unreachable - and the panel showed the sentence with a gap
        // where it used to be.
        //
        // Safe for the reason the emphasis tags above are safe, which is now
        // checked on both appliers rather than asserted: each writes into its
        // own run of text and leaves child elements alone, so a heading and
        // the accent inside it can be edited independently without either
        // destroying the other.
        'span', 'a',
    ];

    /**
     * Inline tags that don't disqualify an element from being a text leaf.
     *
     * This is the HTML phrasing set rather than a handful of favourites,
     * because a short list is indistinguishable from a bug. A paragraph
     * carrying one <code> or one <abbr> used to be disqualified here, and
     * since <code> is not a text tag either the words fell through both rules
     * and the whole paragraph became uneditable — no warning, no mark on the
     * page, just a client asking why that one sentence cannot be changed. On
     * real WordPress content that was half the words on the page.
     *
     * Widening this is safe in a way that widening TEXT_TAGS is not: it only
     * ever admits an element whose own words are already editable, and the
     * applier replaces text nodes while leaving child markup alone, so the
     * <code> keeps its tag and its styling.
     *
     * svg and img are here for that same reason, and the same bug happened
     * again without them. "Explore LearnKasts for educators" followed by an
     * arrow is a call to action on every marketing page ever written, and the
     * arrow made the words uneditable: the icon itself got a key and could be
     * swapped, while the sentence beside it could not be touched. A client can
     * see both and has no way to tell why one answers and the other does not.
     *
     * They are not phrasing content in the specification's sense, which is
     * what this list otherwise follows. They earn their place on the same
     * practical test as the rest: the applier writes text nodes and leaves
     * child elements alone, so the icon survives the edit exactly as the
     * <code> does.
     */
    protected const INLINE_TAGS = ['b', 'strong', 'i', 'em', 'u', 's', 'small', 'br', 'wbr', 'span', 'a', 'sup', 'sub', 'mark', 'code', 'kbd', 'samp', 'var', 'abbr', 'acronym', 'cite', 'q', 'del', 'ins', 'dfn', 'time', 'data', 'bdi', 'bdo', 'ruby', 'rt', 'rp', 'big', 'tt', 'strike', 'font', 'nobr', 'svg', 'img', 'picture'];

    /** @var array<int, array<string, mixed>> */
    protected array $candidates = [];

    /** @var array<string, int> */
    protected array $usedKeys = [];

    protected ?DOMDocument $doc = null;

    protected bool $fullDocument = false;

    /**
     * @return array{candidates: array<int, array<string, mixed>>, summary: array<string, int>}
     */
    public function scan(string $html): array
    {
        $this->run($html);

        $public = array_map(fn (array $c) => array_diff_key($c, ['node' => null]), $this->candidates);

        $summary = [];
        foreach ($this->candidates as $candidate) {
            $summary[$candidate['kind']] = ($summary[$candidate['kind']] ?? 0) + 1;
        }

        return ['candidates' => array_values($public), 'summary' => $summary];
    }

    /**
     * Return the HTML with data-edit* attributes written onto the recognised
     * elements. By default only text / image / link are applied — collections
     * need a backing model and real ids the markup alone can't supply.
     *
     * $labeller, when given, receives the candidate list and returns a human
     * label per index (this is where the AI refiner plugs in), so auto-tagged
     * elements can carry a meaningful name instead of a generic role.
     *
     * @param  array<int, string>  $kinds
     * @return array{html: string, applied: int, skipped: array<string, int>}
     */
    public function apply(string $html, array $kinds = ['text', 'image', 'link', 'icon'], bool $auto = false, ?callable $labeller = null, string $page = ''): array
    {
        $this->page = $page;
        $this->sharedKeys = [];
        $this->sharedSeen = [];

        $this->autoMode = $auto;
        $this->run($html);

        // A developer may opt a set of page sections into structural editing
        // without relying on the scanner to guess that the siblings are safe
        // to move or duplicate.
        if (str_contains($html, 'data-edit-section-region')) {
            $this->applySectionTags();
        }

        // Lists first: each item gets a stable id, so the keys of everything
        // inside it stay put when items are added or removed around it.
        if ($auto) {
            $this->applyListTags();
            if (str_contains($html, 'data-slide') && str_contains($html, 'data-cap=')) {
                $this->applyCarouselTags();
            }
        }

        $labels = [];
        if ($labeller !== null) {
            $labels = $labeller(array_map(fn (array $c) => array_diff_key($c, ['node' => null]), $this->candidates));
        }

        $applied = 0;
        $skipped = [];

        foreach ($this->candidates as $index => $candidate) {
            $node = $candidate['node'] ?? null;
            if (! $node instanceof DOMElement) {
                continue;
            }

            if (! in_array($candidate['kind'], $kinds, true)) {
                $skipped[$candidate['kind']] = ($skipped[$candidate['kind']] ?? 0) + 1;

                continue;
            }

            $this->writeTag($node, $candidate, (array) ($labels[$index] ?? []));
            $applied++;
        }

        if ($this->autoMode) {
            $applied += $this->applyStyles();
        }

        return ['html' => $this->serialize(), 'applied' => $applied, 'skipped' => $skipped];
    }

    protected function run(string $html): void
    {
        $this->candidates = [];
        $this->usedKeys = [];

        $this->fullDocument = (bool) preg_match('/<html[\s>]/i', $html);

        $html = AttributesAParserMayNotKeep::protect(TheTreeABrowserBuilds::from($html));

        $this->doc = new DOMDocument;
        libxml_use_internal_errors(true);
        $this->doc->loadHTML('<?xml encoding="UTF-8">'.$html, LIBXML_NOWARNING | LIBXML_NOERROR);
        libxml_clear_errors();

        $this->countClasses();

        $body = $this->doc->getElementsByTagName('body')->item(0) ?? $this->doc->documentElement;

        if ($body instanceof DOMNode) {
            $this->walk($body);
        }

        // A legacy image marker is an explicit promise from a ShipFast
        // template that the picture is editable. The normal walk can stop at
        // a collection boundary (or skip a header/footer), so ensure those
        // marked images still get an image candidate for apply() to promote.
        $xpath = new DOMXPath($this->doc);
        foreach ($xpath->query('//img[translate(normalize-space(@data-edit), "IMAGE", "image")="image" and not(@data-edit-img)]') as $image) {
            if (! $image instanceof DOMElement || $this->insideScannerChrome($image)) {
                continue;
            }

            $alreadyRecognised = false;
            foreach ($this->candidates as $candidate) {
                if (($candidate['kind'] ?? null) === 'image' && ($candidate['node'] ?? null)?->isSameNode($image)) {
                    $alreadyRecognised = true;
                    break;
                }
            }

            if (! $alreadyRecognised) {
                $this->addImage($image);
            }
        }

        $this->assignBands();
    }

    /** A scanner chrome boundary still wins over an explicit legacy marker. */
    protected function insideScannerChrome(DOMElement $element): bool
    {
        for ($node = $element; $node instanceof DOMElement; $node = $node->parentNode) {
            if ($this->isChrome($node)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Where each candidate sits in the page's structure. Region boundaries are
     * a fact of the DOM, not something to guess from reading order, so the
     * band each element belongs to is computed here and handed to the labeller.
     */
    protected function assignBands(): void
    {
        $seen = [];
        $next = 0;

        foreach ($this->candidates as $index => $candidate) {
            $node = $candidate['node'] ?? null;
            if (! $node instanceof DOMElement) {
                continue;
            }

            $band = $this->bandFor($node);
            // Identify the band by its position in the tree, not by object id:
            // PHP's DOM hands back a new wrapper object each time you walk to a
            // parent, and freed object ids get reused, so ids collide and
            // unrelated bands merge into one.
            $id = $band ? $band->getNodePath() : '';
            if (! array_key_exists($id, $seen)) {
                $seen[$id] = $next++;
            }

            $this->candidates[$index]['band'] = $seen[$id];
            $this->candidates[$index]['bandTag'] = $band ? strtolower($band->tagName) : null;
        }
    }

    protected function writeTag(DOMElement $node, array $candidate, array $meta = []): void
    {
        /*
         * Older ShipFast templates used `data-edit="image"` as a kind marker
         * on pictures. The runtime's image editor needs the separate
         * data-edit-img setting key; treating the generic data-edit marker as
         * complete meant these pictures were opened as text instead. Promote
         * that legacy marker while keeping it in place for older consumers.
         */
        if (
            $candidate['kind'] === 'image'
            && strtolower(trim($node->getAttribute('data-edit'))) === 'image'
            && ! $node->hasAttribute('data-edit-img')
        ) {
            $key = $this->autoMode ? 'auto:'.$this->autoKey($node, '#img') : $candidate['key'];
            $node->setAttribute('data-edit-img', 'setting:'.$key);

            if (! $node->hasAttribute('data-edit-preview') && $node->hasAttribute('src')) {
                $node->setAttribute('data-edit-preview', $node->getAttribute('src'));
            }
        }

        if ($node->hasAttribute('data-edit') || $node->hasAttribute('data-edit-img') || $node->hasAttribute('data-edit-href')) {
            return; // already tagged — apply is idempotent
        }
        // a guess is never made inside what a template declares (below)
        if ($this->autoMode && $this->insideDeclaredStructure($node)) {
            return;
        }

        // Somebody else is already writing here. Guarded at the point of
        // writing rather than in one caller, because a tag added by any other
        // path would break the page the same way.
        if ($this->isFrameworkWritten($node)) {
            return;
        }

        $key = $this->autoMode ? 'auto:'.$this->autoKey($node) : $candidate['key'];

        // In auto mode the key is derived from the element's own words, which
        // makes a poor label ("Magna primis lobortis"); the runtime names the
        // element by its role instead. Hand-authored sites keep their labels.
        $label = $this->autoMode
            // A key derived from the element's own words makes a poor title, so
            // auto mode stays unlabelled unless a labeller named it properly.
            ? (filled($meta['label'] ?? null) ? ['data-edit-label' => $meta['label']] : [])
            : ['data-edit-label' => $this->humanise($candidate['key'])];

        // The region the element was understood to belong to ("Hero", "FAQ")
        // belongs on the band around it, which is what the editor navigates by.
        if (filled($meta['region'] ?? null)) {
            $this->tagRegion($node, (string) $meta['region']);
        }

        // A counter's words are a placeholder, so say where its real value
        // lives. The panel shows that instead of the "00" on the page, which
        // is also what the client sees once the script has run and left the
        // element with no words of its own at all.
        $counter = $this->counterAttributeOf($node);
        $counted = $counter === null ? [] : [
            'data-edit-attr' => $counter,
            'data-edit-value' => trim($node->getAttribute($counter)),
        ];

        match ($candidate['kind']) {
            'text' => $this->setAttrs($node, [
                'data-edit' => 'setting:'.$key,
            ] + $counted + $label),
            'icon' => $this->setAttrs($node, [
                // An inline drawing is replaceable like any other asset. The
                // scanner found these already and had nowhere to put them.
                'data-edit-svg' => 'setting:'.$key,
            ] + $label),
            'image' => $this->setAttrs($node, [
                'data-edit-img' => 'setting:'.$key,
                'data-edit-preview' => $node->getAttribute('src'),
            ] + $label),
            'link' => $this->setAttrs($node, $this->autoMode
                // Auto: a link's href is editable, and its text too when the
                // words are its own. A social link wraps them in a span
                // ("<a><span>Instagram</span></a>"), and offering the anchor a
                // text box then hands the client a blank for a word plainly on
                // the page. The span is reached and tagged separately.
                ? array_filter([
                    'data-edit' => ContentSignature::hasOwnText($node) ? 'setting:'.$key : null,
                    'data-edit-href' => 'auto:'.$this->autoKey($node, '#href'),
                ])
                : [
                    'data-edit-href' => $key,
                    'data-edit-label' => $this->humanise($candidate['key']),
                ]),
            default => null,
        };
    }

    /**
     * Re-inject stored overrides into auto-tagged HTML at serve time: for each
     * element the scanner tagged, if the store holds a value for its key,
     * swap in the edited text (or image src). This is how a static theme shows
     * edited content with no per-element template binding — the counterpart to
     * apply(..., auto: true).
     *
     * @param  array<string, string>  $overrides  key (e.g. "auto:ab12cd") => value
     */
    public function applyOverrides(string $html, array $overrides): string
    {
        if ($overrides === []) {
            return $html;
        }

        $this->fullDocument = (bool) preg_match('/<html[\s>]/i', $html);
        $html = AttributesAParserMayNotKeep::protect(TheTreeABrowserBuilds::from($html));

        $this->doc = new DOMDocument;
        libxml_use_internal_errors(true);
        $this->doc->loadHTML('<?xml encoding="UTF-8">'.$html, LIBXML_NOWARNING | LIBXML_NOERROR);
        libxml_clear_errors();

        $xpath = new DOMXPath($this->doc);

        // Lists first — an item added or removed changes what the content
        // loops below have to fill in.
        $processedListAttribute = 'data-le-internal-order-processed';
        while (true) {
            $pending = array_values(array_filter(
                $this->innermostFirst($xpath),
                static fn (DOMElement $container): bool => ! $container->hasAttribute($processedListAttribute),
            ));
            if ($pending === []) {
                break;
            }

            foreach ($pending as $container) {
            $container->setAttribute($processedListAttribute, '1');
            $listKey = $container->getAttribute('data-edit-list');
            if (! array_key_exists($listKey, $overrides)) {
                continue;
            }
            $order = json_decode($overrides[$listKey], true);
            if (! is_array($order)) {
                continue;
            }

            $items = [];
            foreach (iterator_to_array($container->childNodes) as $child) {
                if ($child instanceof DOMElement && $child->hasAttribute('data-edit-item')) {
                    $items[$child->getAttribute('data-edit-item')] = $child;
                    $container->removeChild($child);
                }
            }
            /*
             * A list emptied by its order keeps the card it was drawn with, out of sight (data-le-kept-item, for this
             * pass only): a section copied from it (a shop's new collection, copied from a course emptied by Start with
             * an empty shop) still has a card to draw the owner's first product from (owner, 15 Dec 2026: "Every shop
             * will definitely start from scratch").
             */
            $kept = null;
            if ($items === [] && $container->getAttribute('data-le-kept-item') !== '') {
                $kept = $this->keptItem($container);
            }
            if ($items === [] && $kept === null) {
                continue;
            }
            $first = $kept ?? reset($items);
            $prototypes = [];
            foreach ($container->getElementsByTagName('template') as $prototype) {
                if (! $prototype instanceof DOMElement) {
                    continue;
                }
                $kind = trim($prototype->getAttribute('data-kit-block-prototype'));
                $item = $prototype->firstElementChild;
                if ($kind !== '' && $item instanceof DOMElement) {
                    $prototypes['block-'.$kind] = $item;
                }
            }
            // A container keeps one set of widget prototypes for all its columns (data-kit-block-bank): a column's own
            // come first.
            for ($layout = $container->parentNode; $layout instanceof DOMElement; $layout = $layout->parentNode) {
                if (preg_match('/(^|\s)kit-layout(\s|$)/', $layout->getAttribute('class')) !== 1) {
                    continue;
                }
                foreach ($layout->childNodes as $bank) {
                    if (! $bank instanceof DOMElement || ! $bank->hasAttribute('data-kit-block-bank')) {
                        continue;
                    }
                    foreach ($bank->childNodes as $prototype) {
                        if (! $prototype instanceof DOMElement || strtolower($prototype->tagName) !== 'template') {
                            continue;
                        }
                        $kind = trim($prototype->getAttribute('data-kit-block-prototype'));
                        $item = $prototype->firstElementChild;
                        if ($kind !== '' && $item instanceof DOMElement) {
                            $prototypes['block-'.$kind] ??= $item;
                        }
                    }
                }
                break;
            }

            $ticked = $container->hasAttribute('data-kit-ticked');
            foreach ($order as $position => $id) {
                $id = (string) $id;
                if (isset($items[$id])) {
                    $container->appendChild($items[$id]);

                    continue;
                }
                // A list drawn from a collection's ticks: a card the order names that is not here is a product no
                // longer ticked, never one to copy; only a card the owner added ("n…_") is (content.js applyOrder).
                if ($ticked && preg_match('/^n[0-9a-z]+_/', $id) !== 1) {
                    continue;
                }

                /*
                 * An added item copies the one it was added from, and gets its
                 * own keys so editing it cannot disturb the original.
                 *
                 * Which one that was is already in the order and needs no
                 * extra protocol: the editor inserts a new id immediately
                 * after the item whose "+ Add another" was pressed, so the
                 * source is the nearest known item before it.
                 *
                 * This used to copy the first item always, which on a
                 * nine-card grid meant pressing + beside the second card
                 * produced a copy of the first. Two cards then said the same
                 * thing, far apart, which is exactly how it goes unnoticed
                 * until a visitor sees it.
                 */
                // Page-builder blocks name their prototype in the generated id. Clone
                // that design-provided block instead of silently copying the first
                // item in the column (usually a heading and paragraph).
                $template = $prototypes[$this->blockPrototypeNamedBy($id)] ?? $this->itemAddedFrom($items, $order, $position) ?? $first;

                $clone = $template->cloneNode(true);
                if ($clone instanceof DOMElement) {
                    $sourceId = $template->getAttribute('data-edit-item') ?: $template->getAttribute('data-item');
                    $this->rekeyItem($clone, $id, $this->partnerIds($xpath, $container), $sourceId);
                    $container->appendChild($clone);
                }
            }
            $drawnHere = false;
            foreach ($container->childNodes as $child) {
                if ($child instanceof DOMElement && $child->hasAttribute('data-edit-item')) {
                    $drawnHere = true;
                    break;
                }
            }
            if (! $drawnHere && $first instanceof DOMElement && $first->ownerDocument !== null) {
                $container->setAttribute('data-le-kept-item', (string) $first->ownerDocument->saveHTML($first));
            }
            $this->keepTheDesignsCollection($container, $items);
            /*
             * A shop's product list drawn from a collection's ticks (data-kit-ticked): the ticks decide which products
             * it shows, the saved order only their order. A product added after the order was saved (its card "p-<id>",
             * drawn by the host for a ticked product) goes after the others instead of being dropped (6 Dec 2026: on a
             * bought Car Wash, sample cards deleted, then products added from the Shop tab never reached the shop
             * page). Same rule as content.js applyOrder.
             */
            if ($container->hasAttribute('data-kit-ticked')) {
                $named = array_flip(array_map('strval', $order));
                // a list of blog posts shows the newest first (data-kit-newest-first): one written after the order was
                // saved goes before the others, as the host draws it (content.js applyOrder)
                // (before the first post the order names, so two new posts keep the host's order between them)
                $before = null;
                if ($container->hasAttribute('data-kit-newest-first')) {
                    foreach ($container->childNodes as $child) {
                        if ($child instanceof DOMElement && isset($named[$child->getAttribute('data-edit-item') ?: $child->getAttribute('data-item')])) {
                            $before = $child;
                            break;
                        }
                    }
                }
                foreach ($items as $id => $item) {
                    if (! isset($named[(string) $id]) && str_starts_with((string) $id, 'p-')) {
                        $container->insertBefore($item, $before);
                    }
                }
            }
            }
        }
        foreach ($xpath->query('//*[@'.$processedListAttribute.'] | //*[@data-le-kept-item]') ?: [] as $container) {
            if ($container instanceof DOMElement) {
                $container->removeAttribute($processedListAttribute);
                $container->removeAttribute('data-le-kept-item');
            }
        }

        /*
         * And a shop's product part, whose words are its record's while editing (data-kit-record-edit, marked by the
         * host before a list's copies are made): a copy of a dish is filled with its own saved words, as publishing
         * fills it from data-edit (owner, 14 Dec 2026, Ann's Kitchen: an added dish showed the dish it was copied from).
         */
        foreach ($xpath->query('//*[@data-edit] | //*[@data-kit-record-edit]') as $node) {
            $value = $node->getAttribute('data-edit') ?: $node->getAttribute('data-kit-record-edit');
            if (! str_starts_with($value, 'setting:')) {
                continue;
            }
            $key = substr($value, strlen('setting:'));
            if (! array_key_exists($key, $overrides)) {
                continue;
            }
            if ($node->getAttribute('data-edit-attr-mode') !== 'attribute-only') {
                $this->writeWords($node, (string) $overrides[$key]);
            }

            // A counter renders from its attribute, so text alone would be
            // overwritten the moment the theme's script ran.
            $attribute = $node->getAttribute('data-edit-attr');
            if ($attribute !== '') {
                $node->setAttribute($attribute, $overrides[$key]);
                $node->setAttribute('data-edit-value', $overrides[$key]);
            }
        }

        foreach ($xpath->query('//*[@data-edit-slide-caption]') as $slide) {
            $marker = $slide->getAttribute('data-edit-slide-caption');
            if (! str_starts_with($marker, 'setting:')) {
                continue;
            }
            $key = substr($marker, strlen('setting:'));
            if (array_key_exists($key, $overrides)) {
                $slide->setAttribute('data-cap', (string) $overrides[$key]);
                $slide->setAttribute('data-edit-value', (string) $overrides[$key]);
            }
        }

        /*
         * Settings a card's words do not show (resources/js/choice.js): the attributes the
         * site's filter reads, declared by the list (data-edit-choices), saved per card as one
         * JSON object. Only declared attributes are written, so a card the owner added is
         * filtered where they filed it, and a saved value can reach no other attribute.
         */
        foreach ($xpath->query('//*[@data-edit-choice]') as $item) {
            $marker = $item->getAttribute('data-edit-choice');
            if (! str_starts_with($marker, 'setting:') || ! array_key_exists($key = substr($marker, strlen('setting:')), $overrides)) {
                continue;
            }
            $saved = json_decode((string) $overrides[$key], true);
            $list = $xpath->query('ancestor-or-self::*[@data-edit-choices][1]', $item)->item(0);
            $declared = $list instanceof DOMElement ? json_decode($list->getAttribute('data-edit-choices'), true) : null;
            if (! is_array($saved) || array_is_list($saved) || ! is_array($declared)) {
                continue;
            }
            foreach ($declared as $choice) {
                $attribute = is_array($choice) ? (string) ($choice['attr'] ?? '') : '';
                if (preg_match('/^data-[a-z0-9-]+$/', $attribute) && array_key_exists($attribute, $saved) && is_scalar($saved[$attribute])) {
                    $item->setAttribute($attribute, (string) $saved[$attribute]);
                }
            }
        }

        if (str_contains($html, 'data-slide')) {
            $this->renumberCarouselSlides($xpath);
        }

        foreach ($xpath->query('//*[@data-edit-svg]') as $node) {
            $value = $node->getAttribute('data-edit-svg');
            if (! str_starts_with($value, 'setting:')) {
                continue;
            }
            $key = substr($value, strlen('setting:'));
            if (! array_key_exists($key, $overrides) || trim((string) $overrides[$key]) === '') {
                continue;
            }

            // Rebuilt from the allowed list before it goes near the page: this
            // is the only stored value that is markup rather than text.
            $clean = SvgSanitiser::clean((string) $overrides[$key]);
            if ($clean === '') {
                continue;
            }

            $fragment = $this->doc->createDocumentFragment();
            if (! @$fragment->appendXML($clean)) {
                continue;
            }
            $replacement = $fragment->firstChild;
            if (! $replacement instanceof DOMElement) {
                continue;
            }

            // The theme's own sizing and classes stay on the element; only the
            // drawing inside it changes.
            foreach (['class', 'width', 'height', 'style', 'data-edit-svg', 'data-edit-label'] as $keep) {
                if ($node->hasAttribute($keep)) {
                    $replacement->setAttribute($keep, $node->getAttribute($keep));
                }
            }
            $node->parentNode?->replaceChild($replacement, $node);
        }

        /** @var list<string> Pictures that have been replaced, by their old address. */
        $replacedSources = [];

        foreach ($xpath->query('//*[@data-edit-img]') as $node) {
            $value = $node->getAttribute('data-edit-img');
            if (! str_starts_with($value, 'setting:')) {
                continue;
            }
            $key = substr($value, strlen('setting:'));
            if (array_key_exists($key, $overrides) && strtolower($node->tagName) === 'img') {
                // What it pointed at before, so a preload naming that file can
                // be found and taken out further down.
                $replacedSources[] = $node->getAttribute('src');

                $node->setAttribute('src', $overrides[$key]);
                $this->clearTheSourcesAround($node);

                /*
                 * And what the drawer will show when somebody opens it.
                 *
                 * `data-edit-preview` was written a moment ago by the tagging
                 * pass, from the source the theme shipped - and overrides run
                 * after tagging, so without this it names the picture that has
                 * just been replaced. A client replaces an image, sees the new
                 * one on the page, opens the drawer to write its description
                 * and is shown the old one. It reads as a save that did not
                 * take, and the natural response is to replace it again.
                 *
                 * The browser does the same thing in applyContent. Two
                 * implementations of one rule is how a self-hosted site and a
                 * cloud one come to behave differently, so this is the same
                 * rule written on the other side of the wire rather than a
                 * second idea about it.
                 */
                if ((string) $overrides[$key] !== '') {
                    $node->setAttribute('data-edit-preview', (string) $overrides[$key]);
                } else {
                    $node->removeAttribute('data-edit-preview');
                }
            }

            // The description is stored beside the picture. The browser
            // applies it the same way; two implementations of one rule is how
            // an exported page ends up missing the alt text the live one has.
            // Srcset rides here rather than beside src because it is written
            // the same way: stored against the picture, applied after it.
            // The order is load-bearing - setting src above cleared the list
            // that came with the theme, and this puts back the one belonging
            // to the picture that replaced it, when there is one.
            foreach (['Alt' => 'alt', 'Title' => 'title', 'Srcset' => 'srcset'] as $suffix => $attribute) {
                if (! array_key_exists($key.$suffix, $overrides)) {
                    continue;
                }

                $described = (string) $overrides[$key.$suffix];

                // alt="" is a real answer — it tells a screen reader to skip
                // the image. Nothing else here has a meaningful empty: an
                // empty title is a tooltip nobody wanted and an empty source
                // list is no source list.
                if ($described === '' && $attribute !== 'alt') {
                    $node->removeAttribute($attribute);
                } else {
                    $node->setAttribute($attribute, $described);
                }
            }

            /*
             * And who took it, written onto the picture itself.
             *
             * Under Unsplash's terms and every Creative Commons licence but
             * CC0 the photographer has to be named where the work appears, so
             * the page has to carry the credit rather than us knowing it in a
             * database. On the element, because that is the only place that
             * survives a theme rearranging its own markup, and because it is
             * what lets the page show the credit next to the right picture
             * without anybody wiring the two together.
             */
            foreach (Companions::CREDIT as $suffix) {
                if (! array_key_exists($key.$suffix, $overrides)) {
                    continue;
                }

                $attribute = 'data-edit-'.strtolower(preg_replace('/(?<!^)[A-Z]/', '-$0', $suffix));
                $said = (string) $overrides[$key.$suffix];

                // A picture replaced by one that needs no credit clears the
                // last one. The previous photographer's name under somebody
                // else's photograph is a false statement about who took it.
                $said === ''
                    ? $node->removeAttribute($attribute)
                    : $node->setAttribute($attribute, $said);
            }
        }

        foreach ($xpath->query('//*[@data-edit-href]') as $node) {
            $key = $node->getAttribute('data-edit-href');
            if ($key !== '' && array_key_exists($key, $overrides) && $overrides[$key] !== '') {
                // One saved from the site's root ("~/fees/") is written out for this page (SiteRootAddress).
                $node->setAttribute('href', SiteRootAddress::here((string) $overrides[$key], $node->getAttribute('data-edit-href-root')));
            }
        }

        foreach ($xpath->query('//*[@data-edit-icon]') as $node) {
            $value = $node->getAttribute('data-edit-icon');
            if (! str_starts_with($value, 'setting:')) {
                continue;
            }
            $key = substr($value, strlen('setting:'));
            if (! array_key_exists($key, $overrides) || $overrides[$key] === '') {
                continue;
            }
            // Class names land in an attribute, so nothing but class names is
            // allowed through.
            $chosen = array_values(array_filter(preg_split('/\s+/', (string) preg_replace('/[^A-Za-z0-9_\- ]/', '', $overrides[$key]))));
            $was = $node->getAttribute('data-edit-icon-current');
            if ($chosen === [] || $was === '') {
                continue;
            }

            if (count($chosen) === 1) {
                // One name: swap it for the old one and leave the theme's own
                // classes exactly as they are.
                $classes = preg_split('/\s+/', trim($node->getAttribute('class'))) ?: [];
                $classes = array_map(fn (string $class) => $class === $was ? $chosen[0] : $class, $classes);
            } else {
                // Several: the editor moved this icon to another of the theme's
                // variants, which takes different classes, so the list it built
                // stands in for the whole attribute.
                $classes = $chosen;
            }

            $node->setAttribute('class', implode(' ', $classes));
            $name = $this->iconTokenOf($node);
            if ($name !== null) {
                $node->setAttribute('data-edit-icon-current', $name);
            }
        }

        foreach ($xpath->query('//*[@data-edit-bg]') as $node) {
            $value = $node->getAttribute('data-edit-bg');
            if (! str_starts_with($value, 'setting:')) {
                continue;
            }
            $key = substr($value, strlen('setting:'));
            if (! array_key_exists($key, $overrides) || $overrides[$key] === '') {
                continue;
            }
            $url = $overrides[$key];
            // Feed both the JS lazy-bg attributes and an inline fallback.
            foreach (['data-background', 'data-bg', 'data-background-image'] as $attr) {
                if ($node->hasAttribute($attr)) {
                    $node->setAttribute($attr, $url);
                }
            }
            $node->setAttribute('data-edit-preview', $url);
            $style = $node->getAttribute('style');
            $style = trim(preg_replace('/background-image\s*:[^;]*;?/i', '', $style), '; ');
            $node->setAttribute('style', trim($style.";background-image:url('".$url."')", '; '));
        }

        /*
         * A post's words written as one (ProseHtml): drawn last, in place of the design's paragraphs, whose own keys
         * hold what the owner typed into them before the post was written as one, and are read until then.
         */
        foreach (iterator_to_array($xpath->query('//*[@data-edit-prose]')) as $node) {
            $value = $node instanceof DOMElement ? $node->getAttribute('data-edit-prose') : '';
            $key = str_starts_with($value, 'setting:') ? substr($value, strlen('setting:')) : null;
            if ($key !== null && array_key_exists($key, $overrides) && trim((string) $overrides[$key]) !== '') {
                \ShipFast\LiveEdit\Support\ProseHtml::drawnInto($node, (string) $overrides[$key]);
            }
        }

        $this->dropPreloadsFor($xpath, $replacedSources);

        return $this->serialize();
    }

    /**
     * Take away a preload that still names a picture somebody replaced.
     *
     * `clearTheSourcesAround` deals with what a browser consults to decide
     * which file to show. This deals with what it fetches before it has
     * decided anything at all: a `<link rel=preload as=image>` in the head is
     * requested while the document is still being parsed, so it outranks every
     * one of those by simply happening first.
     *
     * Reported as "the old image loads, then the replacement" with a 404 in
     * the console for a file the theme no longer had. Both halves are this:
     * the preload fetched the original, and the swap that followed was the
     * editor doing its job a beat too late to stop it.
     *
     * Common rather than exotic. Preloading the hero is the standard advice
     * for a good LCP score, so a theme worth buying has one, and the hero is
     * the picture a client is most likely to replace first.
     *
     * Matched on the address the picture used to carry, so a preload for
     * anything else - a font, a logo nobody touched - is left exactly where
     * the theme put it.
     *
     * @param  list<string>  $replaced  Old addresses, as they appeared in src.
     */
    protected function dropPreloadsFor(DOMXPath $xpath, array $replaced): void
    {
        $wanted = array_filter(array_map('trim', $replaced), fn (string $src) => $src !== '');

        if ($wanted === []) {
            return;
        }

        foreach (iterator_to_array($xpath->query('//link[@rel]')) as $link) {
            if (! $link instanceof DOMElement) {
                continue;
            }

            // preload and prefetch both start a request for the file. A
            // preconnect names a host rather than a file and is harmless.
            $rel = strtolower(trim($link->getAttribute('rel')));

            if ($rel !== 'preload' && $rel !== 'prefetch') {
                continue;
            }

            $names = [$link->getAttribute('href')];

            // imagesrcset is how a responsive preload is written, and it can
            // name the old file even when href does not.
            foreach (explode(',', $link->getAttribute('imagesrcset')) as $candidate) {
                $names[] = trim(explode(' ', trim($candidate))[0] ?? '');
            }

            foreach ($names as $name) {
                if ($name !== '' && in_array(trim($name), $wanted, true)) {
                    $link->parentNode?->removeChild($link);

                    break;
                }
            }
        }
    }

    protected bool $autoMode = false;

    /**
     * A stable, content-independent key for an element: a short hash of its
     * structural position (tag + sibling index up to the root). It survives
     * text edits — only a change to the page's structure moves it — so the
     * scanner can tag a whole theme with keys the generic store persists
     * against, no hand-authored config per element.
     */
    protected function autoKey(DOMElement $node, string $salt = ''): string
    {
        return substr(hash('sha256', $this->keyPath($node).$salt), 0, 12);
    }

    /**
     * Position alone is not a safe identity inside a list: delete the second
     * card and every later card shifts up, so saved content would follow the
     * wrong element. Inside a list item we key relative to the item's stable
     * id instead, which survives insertion and removal.
     */
    /**
     * Whether this element's content belongs to one page or to all of them.
     *
     * A theme repeats its navigation and footer on every page, and a client who
     * renames a menu entry means it renamed everywhere, not on the page they
     * happened to be looking at. Everything else is that page's own: two pages
     * built from the same layout would otherwise share a key and overwrite each
     * other's words.
     *
     * The OUTERMOST sectioning ancestor decides it, so a <header class="major">
     * heading inside a section stays the page's own.
     */
    /**
     * A content-based key for an element in a repeated region.
     *
     * Memoised per node: a node can be asked for its key more than once (its
     * words and its link are separate candidates), and the repeat counter must
     * not move underneath it.
     */
    protected function sharedKey(DOMElement $node): string
    {
        $path = $node->getNodePath();
        if (isset($this->sharedKeys[$path])) {
            return $this->sharedKeys[$path];
        }

        $band = $this->bandFor($node);

        return $this->sharedKeys[$path] = 'shared:'.$this->signatureFor($node, strtolower($band?->tagName ?? 'shared'));
    }

    /**
     * Name an element by what the theme put in it, numbered where that is not
     * unique.
     *
     * Used wherever position is a bad name. The words themselves are safe to
     * key on because a tagged document always holds the THEME's text: content
     * is applied when a page is served, never written back, so a client can
     * replace every word of an element and its signature does not move.
     */
    protected function signatureFor(DOMElement $node, string $scope): string
    {
        $signature = $scope.'/'.ContentSignature::of($node);
        // The same words can appear twice in one footer, so each repeat is
        // numbered in document order.
        $occurrence = $this->sharedSeen[$signature] = ($this->sharedSeen[$signature] ?? -1) + 1;

        return $signature.'#'.$occurrence;
    }

    /** Whether this element sits inside a list item, which keys its own way. */
    protected function insideListItem(DOMElement $node): bool
    {
        for ($el = $node; $el instanceof DOMElement; $el = $el->parentNode) {
            if ($el->hasAttribute('data-edit-item')) {
                return true;
            }
        }

        return false;
    }

    protected function isShared(DOMElement $node): bool
    {
        $band = $this->bandFor($node);

        return $band !== null && in_array(strtolower($band->tagName), ['header', 'footer', 'nav'], true);
    }

    protected function keyPath(DOMElement $node): string
    {
        $shared = $this->isShared($node);
        $scope = ($this->page === '' || $shared) ? '' : 'page:'.$this->page.'/';

        // In a region the theme repeats, name the element by what it holds
        // rather than by where it sits. A footer copied onto every page picks
        // up small differences — one page carries an extra block above the
        // copyright — and a position-based name then treats the same line as
        // two, so editing it on one page leaves the others behind.
        if ($shared && ! $this->insideListItem($node)) {
            return $this->sharedKey($node);
        }

        // Inside a list, key relative to the item's own id. The id is only
        // unique within its list ("i0" is the first item of every list on the
        // page), so the list's own key has to be part of the path: without it
        // the first menu entry, the first social link and the copyright line
        // all collapse onto one key and overwrite each other.
        for ($el = $node; $el instanceof DOMElement; $el = $el->parentNode) {
            if ($el->hasAttribute('data-edit-item')) {
                $list = $el->parentNode instanceof DOMElement ? $el->parentNode->getAttribute('data-edit-list') : '';

                return $scope.'list:'.$list.'/item:'.$el->getAttribute('data-edit-item').'/'.$this->structuralPath($node, $el);
            }
        }

        /*
         * Content that took another's place. A carousel, a tab panel, a step.
         *
         * Measured on a real testimonial slider: the markup a server renders
         * holds ONE testimonial, because the others live in a variable and are
         * swapped into the same node when somebody presses Next. So every
         * testimonial is offered this same position, and a position-based name
         * hands all five of them one key. The second one edited does not sit
         * beside the first - it overwrites it, and then shows up under
         * whichever slide happens to be on screen.
         *
         * The scanner cannot see this from the markup: at render time the
         * other four do not exist. The runtime can, and says so - it watches
         * keyed content leave a parent and different content arrive in its
         * place, and marks what arrived.
         *
         * Named by what it holds instead, which is the same answer already
         * used for a footer repeated across pages, and safe for the same
         * reason: a tagged document always holds the theme's words, so the
         * name does not move when a client rewrites them.
         */
        for ($el = $node; $el instanceof DOMElement; $el = $el->parentNode) {
            if ($el->hasAttribute('data-kb-swaps')) {
                return $scope.'swap:'.$this->signatureFor($node, 'swap');
            }
        }

        // Otherwise anchor to the nearest landmark. A template's ids are
        // landmarks (#banner, #footer), so a developer editing one part of the
        // document cannot shift keys in another part and orphan the content
        // saved against them. Without this the whole page is one brittle chain.
        for ($el = $node; $el instanceof DOMElement; $el = $el->parentNode) {
            $landmark = $this->landmarkOf($el);

            if ($landmark !== null) {
                return $scope.$landmark.'/'.$this->structuralPath($node, $el);
            }
        }

        // No landmark anywhere above it. Rather than name the element by its
        // position in the whole document — which is what made a key move the
        // moment anything above it changed — name it relative to the region it
        // sits in.
        //
        // The observation this rests on: wrapping a page, which is what a
        // builder does whenever somebody adds a container, leaves every
        // element's position relative to its OWN parent untouched. Only the
        // path from the body changes. So a key that never measures from the
        // body survives it.
        //
        // Measured across ten real sites — Webflow, Squarespace, Framer,
        // Shopify, two page builders, Tailwind, Bootstrap — that one change is
        // the difference between a client's edits surviving a container being
        // added and most of them coming loose.
        $region = $this->regionToken($node);

        if ($region !== null) {
            return $scope.$region['token'].'/'.$this->structuralPath($node, $region['element']);
        }

        // Nothing distinctive anywhere above it — no id, no builder handle, no
        // class of its own, not even a region. Naming it by its position in
        // the whole document is what made a key move the moment anything above
        // it changed, and on a page built entirely from anonymous divs that is
        // most of the page.
        //
        // A list container is the costly case: every item is named partly by
        // its list, so one list named by position takes all of its items' keys
        // with it whenever the page is rearranged. Measured on a real builder
        // page, inserting a single element at the top moved 82% of the visible
        // keys, almost all of them inside lists.
        //
        // So name it by what the theme put in it, the way a repeated region is
        // already named. That cannot move when something above it does.
        return $scope.'sig:'.$this->signatureFor($node, 'anon');
    }

    /**
     * The nearest region around this element, named without reference to
     * anything above it.
     *
     * A region is named by what it is and how it sits among its own siblings —
     * never by the chain back to the document. Its classes come first because
     * a theme gives its sections distinctive ones, and they say more about
     * which section this is than a number does.
     *
     * @return array{element: DOMElement, token: string}|null
     */
    protected function regionToken(DOMElement $node): ?array
    {
        $regions = ['section', 'header', 'footer', 'nav', 'article', 'aside', 'main', 'form'];

        for ($el = $node->parentNode; $el instanceof DOMElement; $el = $el->parentNode) {
            $tag = strtolower($el->tagName);

            if (! in_array($tag, $regions, true)) {
                continue;
            }

            $classes = trim(preg_replace('/\s+/', ' ', $el->getAttribute('class')));

            // Among its own siblings of the same kind, so a second <section>
            // is distinguishable from the first without either of them
            // depending on what surrounds their parent.
            $index = 1;
            for ($sib = $el->previousSibling; $sib !== null; $sib = $sib->previousSibling) {
                if ($sib instanceof DOMElement && strtolower($sib->tagName) === $tag) {
                    $index++;
                }
            }

            $name = $classes !== '' ? substr(hash('sha256', $classes), 0, 8) : 'n';

            return ['element' => $el, 'token' => 'in:'.$tag.'.'.$name.'#'.$index];
        }

        return null;
    }

    /**
     * The band an element belongs to: the OUTERMOST sectioning element around
     * it. Themes nest these freely (a <header> holding a section's title, four
     * <section>s inside one band), and treating each of those as its own region
     * splits a single part of the page into several. <main> is excluded because
     * it wraps the whole document.
     */
    /** The page being tagged, so its content does not collide with another's. */
    protected string $page = '';

    /** Node path => key, so a node asked twice answers the same. */
    protected array $sharedKeys = [];

    /** Signature => times seen, to number repeats within one page. */
    protected array $sharedSeen = [];

    protected function bandFor(DOMElement $node): ?DOMElement
    {
        $tags = ['section', 'header', 'footer', 'nav', 'article', 'aside'];
        $band = null;

        for ($el = $node; $el instanceof DOMElement; $el = $el->parentNode) {
            if (in_array(strtolower($el->tagName), $tags, true)) {
                $band = $el; // keep going: the last one found is the outermost
            }
        }

        return $band;
    }

    /** Record the page region on the band containing this element. */
    protected function tagRegion(DOMElement $node, string $region): void
    {
        $band = $this->bandFor($node);

        if ($band !== null && ! $band->hasAttribute('data-edit-region')) {
            $band->setAttribute('data-edit-region', $region);
        }
    }

    /**
     * Point a duplicated item's keys at its own id, so its content is stored
     * separately from the item it was copied from.
     */
    /**
     * The item a new one was added from: the nearest known item before it.
     *
     * Walks backwards rather than taking the entry immediately before,
     * because two items added in a row leave an id in the order with no
     * element yet. Copying the wrong thing is bad; copying nothing is worse.
     *
     * Null when there is nothing before it at all, which is an item added at
     * the very top of a list. The caller falls back to the first item, which
     * in that case is the only thing there is to copy.
     *
     * @param  array<string, DOMElement>  $items
     * @param  array<int, mixed>  $order
     */
    /**
     * A list whose collections were all deleted (a kitchen's courses, its groups of extras) keeps the design's first one,
     * out of sight in a <template data-le-kept-collection> where it stood, so + New collection still has one to draw the
     * owner's first from (owner, 15 Dec 2026: "on live, i have deleted all existing collection"; "you need to have a
     * clean shop"). A shop starts from nothing, and nothing is never a dead end.
     *
     * @param  array<string, DOMElement>  $items  the list's items as the design wrote them, in its order
     */
    private function keepTheDesignsCollection(DOMElement $container, array $items): void
    {
        $doc = $container->ownerDocument;
        if ($doc === null) {
            return;
        }
        $isACollection = fn (DOMElement $item): bool => $this->isACollection($item);
        $design = null;
        foreach ($items as $item) {
            if ($isACollection($item)) {
                $design = $item;
                break;
            }
        }
        if ($design === null) {
            return;
        }
        foreach ($container->childNodes as $child) {
            if ($child instanceof DOMElement && $child->hasAttribute('data-edit-item') && $isACollection($child)) {
                return;
            }
        }
        // where it stood: before the first of the design's items after it that is still drawn
        $before = null;
        $after = false;
        foreach ($items as $item) {
            if ($item === $design) {
                $after = true;
            } elseif ($after && $item->parentNode === $container) {
                $before = $item;
                break;
            }
        }
        $kept = $doc->createElement('template');
        $kept->setAttribute('data-le-kept-collection', '');
        $kept->appendChild($design->parentNode === null ? $design : $design->cloneNode(true));
        $container->insertBefore($kept, $before);
    }

    /** Whether a list's item is a collection (a kitchen's course), as content.js isACollection. */
    private function isACollection(DOMElement $item): bool
    {
        // walked, not queried: an item the order left out is already off the page, where XPath no longer reaches
        $marks = static fn (DOMElement $one): bool => $one->hasAttribute('data-kit-collection') && $one->getAttribute('data-kit-collection') !== 'kinds';
        if ($marks($item)) {
            return true;
        }
        // one inside counts only as this item's own (a course's section), not an item of a list within it (the
        // extras section's groups are that list's)
        foreach ($item->getElementsByTagName('*') as $inside) {
            if (! $inside instanceof DOMElement || ! $marks($inside)) {
                continue;
            }
            $own = true;
            for ($up = $inside; $up !== null && $up !== $item; $up = $up->parentNode) {
                if ($up instanceof DOMElement && $up->hasAttribute('data-edit-item')) {
                    $own = false;
                    break;
                }
            }
            if ($own) {
                return true;
            }
        }

        return false;
    }

    /**
     * A category made before 0.26.6 has an id that names nothing ("n" and base 36): a section copy named no source.
     * With every one of the design's collections deleted, the nearest original before it is the section above them (a
     * kitchen's search box), and it was drawn as a copy of that, once per category (owner, 16 Dec 2026: "why is new
     * category not adding"). Such a copy standing where the design's collections stood, none of them left, is drawn
     * from the design's first collection, the one it was copied from. The browser picks the same (content.js
     * aCategoryInTheCollectionsPlace).
     *
     * @param  array<string, DOMElement>  $items
     * @param  array<int, mixed>  $order
     */
    private function aCategoryInTheCollectionsPlace(array $items, array $order, int $position): ?DOMElement
    {
        if (preg_match('/^n[0-9a-z]+$/', (string) ($order[$position] ?? '')) !== 1) {
            return null;
        }
        $named = array_map('strval', $order);
        $before = null;
        for ($at = $position - 1; $at >= 0 && $before === null; $at--) {
            if (isset($items[$named[$at]]) && ! self::mintedId($named[$at])) {
                $before = $named[$at];
            }
        }
        if ($before === null || $this->isACollection($items[$before])) {
            return null;
        }
        $designed = array_values(array_filter(array_map('strval', array_keys($items)), static fn (string $id): bool => ! self::mintedId($id)));
        $index = array_search($before, $designed, true);
        $next = $index === false ? null : ($designed[$index + 1] ?? null);
        if ($next === null || in_array($next, $named, true) || ! $this->isACollection($items[$next])) {
            return null;
        }
        $first = null;
        foreach ($designed as $id) {
            if (! $this->isACollection($items[$id])) {
                continue;
            }
            if (in_array($id, $named, true)) {
                return null;
            }
            $first ??= $items[$id];
        }

        return $first;
    }

    /** The card a list emptied by its order was drawn with (data-le-kept-item), as an element of this document. */
    private function keptItem(DOMElement $container): ?DOMElement
    {
        $doc = $container->ownerDocument;
        if ($doc === null) {
            return null;
        }
        $holder = new \DOMDocument;
        libxml_use_internal_errors(true);
        $holder->loadHTML('<?xml encoding="UTF-8"><body>'.$container->getAttribute('data-le-kept-item').'</body>', LIBXML_NOWARNING | LIBXML_NOERROR | LIBXML_HTML_NODEFDTD);
        libxml_clear_errors();
        $body = $holder->getElementsByTagName('body')->item(0);
        $item = $body?->firstElementChild;
        $imported = $item instanceof DOMElement ? $doc->importNode($item, true) : null;

        return $imported instanceof DOMElement ? $imported : null;
    }

    protected function itemAddedFrom(array $items, array $order, int $position): ?DOMElement
    {
        $nearest = null;

        /*
         * An item the design wrote, never an earlier copy: a page drawn fresh
         * holds only the originals, and the browser chooses among them the
         * same way (content.js, templateFor), so both give the copy the same
         * keys. A copy is the source only when no original is left.
         */
        // An id that names the item it was copied from ("nmh6x2k_c2") is copied from that one,
        // wherever it has been moved to, so moving it never changes its keys.
        if (preg_match('/^n[0-9a-z]+_([A-Za-z0-9-]+)$/', (string) ($order[$position] ?? ''), $named)
            && isset($items[$named[1]]) && ! self::mintedId($named[1])) {
            return $items[$named[1]];
        }
        $inTheCollectionsPlace = $this->aCategoryInTheCollectionsPlace($items, $order, $position);
        if ($inTheCollectionsPlace !== null) {
            return $inTheCollectionsPlace;
        }

        foreach ([true, false] as $originalsOnly) {
            for ($back = $position - 1; $back >= 0 && $nearest === null; $back--) {
                $candidate = (string) ($order[$back] ?? '');

                if (isset($items[$candidate]) && (! $originalsOnly || ! self::mintedId($candidate))) {
                    $nearest = $items[$candidate];
                }
            }

            if ($nearest === null && $originalsOnly) {
                foreach ($order as $candidate) {
                    if (isset($items[(string) $candidate]) && ! self::mintedId((string) $candidate)) {
                        $nearest = $items[(string) $candidate];

                        break;
                    }
                }
            }

            if ($nearest !== null) {
                break;
            }
        }

        if ($nearest === null) {
            return null;
        }

        /*
         * Unless the one you were on is the list's odd one out.
         *
         * A gallery that opens with one large photo marks it with a class the
         * others do not have, and copying it gave a second large photo in the
         * middle of a grid drawn for one. When the nearest item's shape (its
         * class) is unique and the list has a usual shape, the copy is made
         * from the nearest item of the usual shape instead: its words and
         * picture are a placeholder to replace either way, but its size is
         * the design's.
         */
        $shapes = array_count_values(array_map(fn (DOMElement $item) => $item->getAttribute('class'), $items));
        arsort($shapes);
        $usual = (string) array_key_first($shapes);
        $mine = $nearest->getAttribute('class');

        if (($shapes[$mine] ?? 0) > 1 || $shapes[$usual] < 2 || $mine === $usual) {
            return $nearest;
        }

        $at = $position;
        for ($step = 1; $step < count($order) + 1; $step++) {
            foreach ([$at - $step, $at + $step] as $index) {
                $candidate = (string) ($order[$index] ?? '');

                if (isset($items[$candidate]) && $items[$candidate]->getAttribute('class') === $usual) {
                    return $items[$candidate];
                }
            }
        }

        return $nearest;
    }

    /** The block prototype named by a page-builder list id, if it is one. */
    protected function blockPrototypeNamedBy(string $id): string
    {
        return preg_match('/^n[0-9a-z]+_(block-[A-Za-z0-9-]+)$/', $id, $match) === 1 ? $match[1] : '';
    }

    /**
     * The HTML ids inside a list's partner's items (data-edit-list-pair).
     *
     * A row of tabs and its panels are one collection drawn twice: the editor
     * saves one order for both, so a panel added is a tab added with the same
     * new id. The copied tab still points at the panel it was copied from
     * (aria-controls), and that panel's copy is renamed "<id>--<new id>" in its
     * own list, so a reference into the partner is renamed the same way.
     * Without it the new tab opened the old panel. The browser does the same
     * (content.js, partnerIds).
     *
     * @return array<string, true>
     */
    protected function partnerIds(DOMXPath $xpath, DOMElement $container): array
    {
        $pair = $container->getAttribute('data-edit-list-pair');

        if ($pair === '') {
            return [];
        }

        $ids = [];
        foreach ($xpath->query('//*[@data-edit-list]') ?: [] as $list) {
            if (! $list instanceof DOMElement || $list->getAttribute('data-edit-list') !== $pair) {
                continue;
            }
            foreach ($list->childNodes as $child) {
                if (! $child instanceof DOMElement || ! $child->hasAttribute('data-edit-item')) {
                    continue;
                }
                foreach ([$child, ...iterator_to_array($child->getElementsByTagName('*'))] as $node) {
                    if ($node instanceof DOMElement && $node->getAttribute('id') !== '') {
                        $ids[$node->getAttribute('id')] = true;
                    }
                }
            }
        }

        return $ids;
    }

    /**
     * @param  array<string, true>  $partner  ids inside the paired list's items (partnerIds)
     */
    protected function rekeyItem(DOMElement $item, string $newId, array $partner = [], string $from = ''): void
    {
        $item->setAttribute('data-edit-item', $newId);

        // A dropdown's added choice sends its own words, never the value of the choice it was copied from.
        if (strtolower($item->tagName) === 'option') {
            $item->removeAttribute('value');
            $item->removeAttribute('selected');
        }

        $nodes = [$item];
        foreach ($item->getElementsByTagName('*') as $descendant) {
            $nodes[] = $descendant;
        }

        // A product sold where it stands (its own Add to bag, no page of its own) is a product of its own once
        // copied: its data-kit-product takes the copy's id, so the copy's Add to bag puts the copy in the bag and
        // the shop prices it by the copy's words (the Kit contract, LIVE-EDIT-STRUCTURE.md: "a copied product card keeps its own product
        // association"). A card that opens a product's page (commerce.product) is still that product.
        $sold = [];
        foreach ($nodes as $node) {
            if ($node instanceof DOMElement && preg_match('/(^|\s)commerce\.product(\s|$)/', $node->getAttribute('data-kit-action')) === 1) {
                $sold = null;
                break;
            }
            if ($node instanceof DOMElement && preg_match('/(^|\s)commerce\.add-to-bag(\s|$)/', $node->getAttribute('data-kit-action')) === 1) {
                $sold[] = $node;
            }
        }
        if ($sold !== null && $sold !== []) {
            foreach ($nodes as $node) {
                if ($node instanceof DOMElement && ($product = trim($node->getAttribute('data-kit-product'))) !== '') {
                    $node->setAttribute('data-kit-product', $product.'--'.$newId);
                }
                /*
                 * and the record its parts were marked with (the host marks a page's products before their copies are
                 * made): a copy marked as the original's opened the original's form, so its Delete product deleted the
                 * original dish (Ann's Kitchen, 14 Dec 2026).
                 */
                if ($node instanceof DOMElement && ($record = trim($node->getAttribute('data-kit-record'))) !== '') {
                    $node->setAttribute('data-kit-record', $record.'--'.$newId);
                }
            }
        }

        $idMap = [];
        foreach ($nodes as $node) {
            if (! $node instanceof DOMElement) {
                continue;
            }
            if ($node->hasAttribute('data-edit-section')) {
                $node->setAttribute('data-edit-section', $newId);
            }
            // A list inside the copy (a page-builder block's photos) is the copy's own. A copy that is itself a list
            // (a table's row, the list of its columns) keeps the key it shares with its siblings.
            $listKey = $node === $item ? '' : $node->getAttribute('data-edit-list');
            if ($listKey !== '') {
                $node->setAttribute('data-edit-list', $this->derivedKey($listKey, $newId, $from));
            }
            $node->removeAttribute('data-le-internal-order-processed');
            $instance = $node->getAttribute('data-instance');
            if ($instance !== '') {
                $sourceSuffix = $from !== '' ? '.'.$from : '';
                $base = $sourceSuffix !== '' && str_ends_with($instance, $sourceSuffix)
                    ? substr($instance, 0, -strlen($sourceSuffix))
                    : $instance;
                $node->setAttribute('data-instance', $base.'.'.$newId);
            }
            if ($node->hasAttribute('id')) {
                $oldId = $node->getAttribute('id');
                $newHtmlId = $oldId.'--'.$newId;
                $idMap[$oldId] = $newHtmlId;
                $node->setAttribute('id', $newHtmlId);
            }
            // A record's part keeps where its words are saved in data-kit-record-edit: the copy's are its own.
            foreach (['data-edit', 'data-edit-img', 'data-edit-bg', 'data-edit-slide-caption', 'data-edit-choice', 'data-kit-record-edit'] as $attr) {
                $current = $node->getAttribute($attr);

                if (! str_starts_with($current, 'setting:')) {
                    continue;
                }

                $node->setAttribute($attr, 'setting:'.$this->derivedKey(
                    substr($current, strlen('setting:')),
                    $newId,
                    $from,
                ));
            }

            foreach (['data-edit-href', 'data-kit-record-href'] as $attr) {
                $href = $node->getAttribute($attr);

                if ($href !== '') {
                    $node->setAttribute($attr, $this->derivedKey($href, $newId, $from));
                }
            }

            if (str_starts_with($node->getAttribute('data-style'), 's')) {
                $node->setAttribute('data-style', $node->getAttribute('data-style').'.'.$newId);
            }
        }

        foreach ($nodes as $node) {
            if (! $node instanceof DOMElement) {
                continue;
            }
            foreach (['for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-owns'] as $attribute) {
                $value = $node->getAttribute($attribute);
                if ($value === '') {
                    continue;
                }
                $node->setAttribute($attribute, implode(' ', array_map(
                    static fn (string $part): string => $idMap[$part] ?? (isset($partner[$part]) ? $part.'--'.$newId : $part),
                    preg_split('/\\s+/', trim($value)) ?: [],
                )));
            }
            foreach (['href', 'data-bs-target'] as $attribute) {
                $value = $node->getAttribute($attribute);
                if (str_starts_with($value, '#') && isset($idMap[substr($value, 1)])) {
                    $node->setAttribute($attribute, '#'.$idMap[substr($value, 1)]);
                }
            }
        }
    }

    /**
     * Take away the responsive sources that would outrank a replaced picture.
     *
     * `src` is the last thing a browser consults. A `srcset` on the image
     * beats it, and a `<source>` inside a surrounding `<picture>` beats both.
     * So replacing the picture and leaving those behind shows the client their
     * new photograph in the editor and the theme's original on the live site,
     * on every screen the old list happens to cover, which is every phone and
     * most laptops.
     *
     * Worth being clear about how reachable this is: WordPress puts a `srcset`
     * on content images by itself, so a bought theme carries one almost
     * everywhere. The browser's repair path already knew the rule and said so
     * in a comment. Neither applier acted on it.
     *
     * `sizes` goes with the list it describes. Left alone it is harmless but
     * it is also a description of an arrangement that no longer exists.
     *
     * Only ever a consequence of replacing a picture. A theme's own responsive
     * images are one of the things it was bought for, and nothing here touches
     * an image nobody changed.
     */
    protected function clearTheSourcesAround(DOMElement $img): void
    {
        $img->removeAttribute('srcset');
        $img->removeAttribute('sizes');

        // A parser that does not know `<source>` is empty nests what follows it
        // inside it, image included, so the picture is found above any sources.
        $picture = $img->parentNode;

        while ($picture instanceof DOMElement && strtolower($picture->tagName) === 'source') {
            $picture = $picture->parentNode;
        }

        if (! $picture instanceof DOMElement || strtolower($picture->tagName) !== 'picture') {
            return;
        }

        // Out of any source it was nested in first, so taking the sources away
        // does not take the image with them.
        if ($img->parentNode !== $picture) {
            $picture->appendChild($img);
        }

        foreach (iterator_to_array($picture->getElementsByTagName('source')) as $source) {
            $source->parentNode?->removeChild($source);
        }
    }

    /**
     * A key for a copied item, derived from the key it was copied from.
     *
     * An auto key is a hash of where the element sits, and because that path
     * is measured from the item's own id, re-hashing it after the copy has
     * been given its id is all the separation it needs. A key a developer
     * wrote by hand has no such structure to re-derive from, so it used to be
     * left exactly as it was: the copy shared the original's key, and editing
     * one card rewrote the other.
     *
     * Leaving it alone was deliberate rather than an oversight. The key means
     * something to the config the developer declared it in, and inventing an
     * unrelated one would leave that declaration pointing at nothing.
     *
     * Suffixing keeps both halves. `courses.two.title@n1a2b3` is a different
     * key, so the two cards hold separate content, and the declaration it came
     * from is still legible in it - by eye and to anything that cares to look,
     * because the base is everything before the "@".
     *
     * Nothing needs to fall back to the base to read it. An added item is a
     * copy of the markup, so it arrives carrying the words it was copied from
     * already on the page; the stored value only has to exist once somebody
     * edits the copy, and then it is that copy's own.
     *
     * The "@" is safe where ":" would not have been: keys are split on ":" to
     * separate a locale from the rest, and a key carrying one would read as a
     * language nobody declared.
     */
    protected function derivedKey(string $key, string $itemId, string $from = ''): string
    {
        /*
         * The base and the set of added ids the copy belongs to, in a fixed
         * order. A copy of a copy drops the id of the one it was made from, so
         * duplicating never grows a chain; a cell copied for an added column
         * in an added row is "<cell>@<column>@<row>" whichever was added
         * first, so its key is the same however the page was reached. The
         * browser derives the same (content.js, derivedKey).
         */
        $parts = explode('@', $key);
        $base = array_shift($parts);
        $ids = array_values(array_unique(array_filter($parts, fn (string $part) => $part !== '' && $part !== $from)));

        if (! in_array($itemId, $ids, true)) {
            $ids[] = $itemId;
        }

        sort($ids, SORT_STRING);

        return implode('@', [$base, ...$ids]);
    }

    /** Whether an item id is one an editor minted for an added item ("n" and base 36). */
    protected static function mintedId(string $id): bool
    {
        return (bool) preg_match('/^n[0-9a-z]+(?:_[A-Za-z0-9-]+)?$/', $id);
    }

    /**
     * The page's lists, those inside other lists first: a table's cells (each
     * row a list of its columns) before its rows, so a row copied for an
     * added row already has the added columns. The browser orders them the
     * same way (content.js, innermostFirst).
     *
     * @return list<DOMElement>
     */
    protected function innermostFirst(DOMXPath $xpath): array
    {
        $lists = [];

        foreach ($xpath->query('//*[@data-edit-list]') ?: [] as $index => $list) {
            if ($list instanceof DOMElement) {
                $lists[] = ['list' => $list, 'index' => $index, 'depth' => $xpath->query('ancestor::*[@data-edit-list]', $list)->length];
            }
        }

        usort($lists, fn (array $a, array $b) => [$b['depth'], $a['index']] <=> [$a['depth'], $b['index']]);

        return array_column($lists, 'list');
    }

    /**
     * Give every repeated run of siblings a list id and each item a stable id.
     */
    protected function applyListTags(): void
    {
        foreach (iterator_to_array($this->doc->getElementsByTagName('*')) as $container) {
            if (! $container instanceof DOMElement || $container->hasAttribute('data-edit-list')) {
                continue;
            }
            if (! $this->isCollectionContainer($container)) {
                continue;
            }

            /*
             * Breaking a nav does not need its words.
             *
             * A list id is what lets somebody add, delete and reorder its
             * items, which is the most structural edit this product offers -
             * and a navigation is exactly the list a developer locks. This
             * pass walks the document flat, so refusing the container here is
             * the only place it can be refused.
             *
             * Found by a test asserting the nav was untouched, which caught
             * the links inside it still carrying data-edit-item while every
             * other marker had correctly been withheld.
             */
            if ($this->insideChrome($container) || $this->insideDeclaredStructure($container)) {
                continue;
            }

            // Named the way everything else is named, rather than by its
            // position in the whole document.
            //
            // This was the costly line. Every item of a list carries its
            // list's name in its own key, so a list named by a path from the
            // body takes all of its items' content with it whenever anything
            // above it changes — and on a page built from anonymous divs,
            // almost everything a client edits is inside one. Measured on a
            // real builder page: inserting a single element at the top moved
            // 82% of the visible keys, nearly all of them for this reason.
            //
            // keyPath already knows how to name a thing without measuring from
            // the body: a landmark if there is one, the region it sits in, a
            // class that appears once, and failing all of those, what the
            // theme put inside it. A repeated region keeps its own rule — the
            // menu is the menu on every page, however the markup shifts.
            $identity = $this->isShared($container)
                ? 'shared-list:'.ContentSignature::ofSubtree($container)
                : $this->keyPath($container).'#list';
            $container->setAttribute('data-edit-list', 'auto:'.substr(hash('sha256', $identity), 0, 12));

            $index = 0;
            foreach ($container->childNodes as $child) {
                if ($child instanceof DOMElement) {
                    $child->setAttribute('data-edit-item', 'i'.$index++);
                }
            }
        }
    }

    /**
     * Turn an explicitly marked page region into an ordered collection.
     *
     * Automatic collection detection is useful for cards and galleries, but a
     * page section can contain forms, navigation relationships or scripts that
     * make moving or duplicating it unsafe. The author opts in by marking the
     * region and every direct section child. Partial or ambiguous regions are
     * left alone rather than rearranged by a guess.
     */
    protected function applySectionTags(): void
    {
        foreach (iterator_to_array($this->doc->getElementsByTagName('*')) as $region) {
            if (! $region instanceof DOMElement || ! $region->hasAttribute('data-edit-section-region')) {
                continue;
            }

            if ($this->insideChrome($region) || $this->isLockedAway($region)) {
                continue;
            }

            $sections = [];
            $ids = [];
            $safe = true;

            foreach ($region->childNodes as $child) {
                if (! $child instanceof DOMElement) {
                    continue;
                }

                $id = trim($child->getAttribute('data-edit-section'));
                if ($id === '' || ! preg_match('/^[A-Za-z0-9_.~-]{1,64}$/', $id)
                    || isset($ids[$id]) || $this->isLockedAway($child)) {
                    $safe = false;

                    break;
                }

                $sections[] = $child;
                $ids[$id] = true;
            }

            if (! $safe || $sections === []) {
                continue;
            }

            $regionId = trim($region->getAttribute('data-edit-section-region'));
            if ($regionId === '') {
                continue;
            }

            if (! $region->hasAttribute('data-edit-list')) {
                $region->setAttribute(
                    'data-edit-list',
                    'auto:'.substr(hash('sha256', 'section-region:'.$this->page.':'.$regionId), 0, 12)
                );
            }
            $region->setAttribute('data-edit-list-kind', 'sections');

            foreach ($sections as $section) {
                $section->setAttribute('data-edit-item', trim($section->getAttribute('data-edit-section')));
            }
        }
    }

    /** Make the caption source on each carousel slide editable as a setting. */
    protected function applyCarouselTags(): void
    {
        foreach ($this->doc->getElementsByTagName('*') as $slide) {
            if (! $slide instanceof DOMElement || ! $slide->hasAttribute('data-slide') || ! $slide->hasAttribute('data-cap')) {
                continue;
            }
            if (! $slide->hasAttribute('data-edit-slide-caption')) {
                $slide->setAttribute('data-edit-slide-caption', 'setting:auto:'.$this->autoKey($slide, '#caption'));
            }
        }
    }

    /** Keep slide position labels accurate after list edits. */
    protected function renumberCarouselSlides(DOMXPath $xpath): void
    {
        foreach ($xpath->query('//*[@data-slider]') as $carousel) {
            $slides = [];
            foreach ($xpath->query('.//*[@data-slide]', $carousel) as $slide) {
                if (! $slide instanceof DOMElement) {
                    continue;
                }
                for ($parent = $slide->parentNode; $parent instanceof DOMElement; $parent = $parent->parentNode) {
                    if ($parent->hasAttribute('data-slider')) {
                        if ($parent->isSameNode($carousel)) {
                            $slides[] = $slide;
                        }
                        break;
                    }
                }
            }
            $total = count($slides);
            foreach ($slides as $index => $slide) {
                if (preg_match('/^\s*\d+\s+of\s+\d+\s*$/i', $slide->getAttribute('aria-label'))) {
                    $slide->setAttribute('aria-label', ($index + 1).' of '.$total);
                }
            }
        }
    }

    /** How often each class string appears on this page. */
    protected array $classCounts = [];

    /**
     * Count the class strings, so a rare one can be used as a landmark.
     *
     * A modern page has almost no ids and almost no sectioning elements — it
     * is divs all the way down — but it is generous with classes, and a class
     * string that appears once on a page identifies its element as well as an
     * id would. Counting them first is what makes that usable: a class shared
     * by forty cards says nothing, and one that appears once says everything.
     */
    protected function countClasses(): void
    {
        $this->classCounts = [];

        foreach ($this->doc->getElementsByTagName('*') as $el) {
            $classes = $this->classSignature($el);

            if ($classes !== '') {
                $this->classCounts[$classes] = ($this->classCounts[$classes] ?? 0) + 1;
            }
        }
    }

    protected function classSignature(DOMElement $element): string
    {
        $classes = preg_split('/\s+/', trim($element->getAttribute('class'))) ?: [];
        sort($classes);

        return implode(' ', array_filter($classes));
    }

    /**
     * A name for this element that survives the page being rearranged.
     *
     * An id is the obvious one, and on a hand-written template it is the only
     * one. A page builder writes almost none — and gives every block an
     * identity of its own instead, because it needs to find them again itself:
     * Elementor puts it in data-id and repeats it in a class, Bricks and
     * Oxygen do the same with their own prefixes.
     *
     * Anchoring only to id meant walking straight past hundreds of perfectly
     * stable names. Measured on one Elementor page: wrapping the content in a
     * new div — which a builder does whenever somebody adds a container —
     * moved half of the keys, and every edit saved against them would have
     * come loose. Nothing would have errored; the page would simply have gone
     * back to the theme's own words.
     *
     * The nearest one wins, whichever kind it is, because the nearer the
     * anchor the less of the page can move underneath it.
     */
    protected function landmarkOf(DOMElement $element): ?string
    {
        $id = trim($element->getAttribute('id'));

        if ($id !== '') {
            return 'id:'.$id;
        }

        // A builder's own handle for this block. Stable across edits, because
        // it is how the builder itself finds the block again.
        $dataId = trim($element->getAttribute('data-id'));

        if ($dataId !== '') {
            return 'block:'.$dataId;
        }

        // A class string that appears once on this page. Not an identifier
        // anybody meant as one, but it behaves like one — and on a page with
        // no ids and no sections it is the only thing between a key and being
        // measured from the body.
        $classes = $this->classSignature($element);

        if ($classes !== '' && ($this->classCounts[$classes] ?? 0) === 1) {
            return 'cls:'.substr(hash('sha256', $classes), 0, 10);
        }

        // The same handle, repeated in a class by the builders that do that.
        // Matched by shape rather than by name so a builder nobody has heard
        // of still benefits: a prefix, then something that looks like a
        // generated id rather than a word somebody typed.
        foreach (preg_split('/\s+/', trim($element->getAttribute('class'))) ?: [] as $class) {
            if (preg_match('/^(elementor-element|brxe|ct|oxy|fl-node|et_pb_module)-([a-f0-9]{5,}|[a-z0-9]{6,})$/i', $class, $m)) {
                return 'block:'.$m[2];
            }
        }

        return null;
    }

    protected function structuralPath(DOMElement $node, ?DOMElement $stopAt = null): string
    {
        $segments = [];

        for ($el = $node; $el instanceof DOMElement; $el = $el->parentNode) {
            if ($stopAt !== null && $el === $stopAt) {
                break;
            }
            $tag = strtolower($el->tagName);

            /*
             * A <tbody> nobody wrote is not part of where an element sits.
             *
             * Every table has one whether or not its author typed it: a
             * browser inserts it, and so does any parser that follows the
             * HTML5 rules, while libxml does not. Counting it would put a
             * segment in the path on some parsers and not others, so the same
             * cell in the same table would key two different ways depending on
             * who read the page - and a site would silently re-key its tables
             * the day anything about the parsing changed.
             *
             * Skipped rather than counted, which is a no-op on the trees
             * libxml builds (there is no tbody in them to skip) and is what
             * makes the two agree.
             */
            if ($tag === 'tbody' && ! $el->hasAttribute('data-edit-item')) {
                continue;
            }

            $index = 1;
            for ($sib = $el->previousSibling; $sib !== null; $sib = $sib->previousSibling) {
                if ($sib instanceof DOMElement && strtolower($sib->tagName) === $tag) {
                    $index++;
                }
            }
            array_unshift($segments, $tag.'['.$index.']');

            if ($tag === 'body' || $tag === 'html') {
                break;
            }
        }

        return implode('/', $segments);
    }

    protected function setAttrs(DOMElement $node, array $attributes): void
    {
        foreach ($attributes as $name => $value) {
            $node->setAttribute($name, $value);
        }
    }

    /** Style props every element exposes to the editor. */
    /**
     * Attributes a theme's own script counts up from.
     *
     * A counter shows a number the markup does not contain: the text is a
     * placeholder ("00") and the real figure sits in an attribute, which the
     * script renders once the section is scrolled to. Editing the text is
     * pointless — the script overwrites it on the next load — so the attribute
     * is the thing the client is actually changing.
     */
    protected const COUNTER_ATTRIBUTES = [
        'data-count', 'data-counter', 'data-number', 'data-num', 'data-stop', 'data-purecounter-end',
    ];

    protected const STYLE_PROPS = 'background,backgroundImage,textColor,fontSize,paddingY,paddingX,marginY,marginX,columnGap,pinColor,radius,hidden';

    /**
     * Auto mode: make EVERY element styleable. Each gets a stable `data-style`
     * key + its editable props; the runtime opens the style editor when the
     * element is clicked in edit mode (no per-element chip). Skips only tags
     * with no visual box or that belong to the editing chrome.
     */
    protected function applyStyles(): int
    {
        $tagged = 0;

        $skip = ['html', 'head', 'body', 'script', 'style', 'meta', 'link', 'title', 'br', 'hr', 'source', 'template'];

        foreach (iterator_to_array($this->doc->getElementsByTagName('*')) as $el) {
            if (! $el instanceof DOMElement) {
                continue;
            }

            $tag = strtolower($el->tagName);
            if (in_array($tag, $skip, true)) {
                continue;
            }

            // This pass walks the document flat rather than descending, so
            // refusing the chrome element itself is not enough — everything
            // under it has to be refused too. That is how ninety-four pieces
            // of the WordPress toolbar came to be styleable on a real site.
            if ($this->insideChrome($el)) {
                continue;
            }

            /*
             * An element that already has a style key keeps it — but is still
             * asked the other questions.
             *
             * This used to skip the whole element, which was fine while every
             * page arrived unmarked. It stopped being fine the moment a page
             * could be scanned twice: WordPress is prepared on the server, so
             * every element comes back carrying a style key, and then the
             * browser — the only thing that can see a background living in a
             * stylesheet — writes down what it found and asks again. Every one
             * of those elements was skipped on the second pass, so the
             * backgrounds were written down and never given a key. Nothing
             * errored; the pictures were simply never offered.
             *
             * An icon is the same shape of answer for the same reason: it can
             * appear after the first look.
             */
            if (! $el->hasAttribute('data-style')) {
                $el->setAttribute('data-style', 's'.$this->autoKey($el));
                $el->setAttribute('data-style-props', self::STYLE_PROPS);
                $tagged++;
            }

            // An SVG map marker is a single editable colour choice. The map
            // renderer adds it after the first scan, so this pass can be the
            // first to see it and must not offer the generic spacing controls.
            if (in_array('kit-map__pin', preg_split('/\s+/', trim($el->getAttribute('class'))) ?: [], true)) {
                // The map's renderer creates this SVG after the first scan.
                // Use the key already reserved on its map so a later scan or
                // reload continues to read the same saved marker colour.
                for ($owner = $el->parentNode; $owner instanceof DOMElement; $owner = $owner->parentNode) {
                    if ($owner->hasAttribute('data-kit-map-pin-style')) {
                        $key = trim($owner->getAttribute('data-kit-map-pin-style'));
                        if ($key !== '') {
                            $el->setAttribute('data-style', $key);
                        }
                        break;
                    }
                }
                $el->setAttribute('data-style-props', 'pinColor');
                $el->setAttribute('data-edit-label', 'Map marker');
            }

            // An icon in a bought theme is a class on an empty element, not
            // content, so nothing above would ever offer it for editing.
            $icon = $this->iconTokenOf($el);
            if ($icon !== null && ! $el->hasAttribute('data-edit-icon') && ! $this->insideDeclaredStructure($el)) {
                $el->setAttribute('data-edit-icon', 'setting:auto:'.$this->autoKey($el, '#icon'));
                $el->setAttribute('data-edit-icon-current', $icon);
            }

            // A background image — inline or a slider-style data-* attribute —
            // is itself editable.
            $bgUrl = $this->backgroundImageUrl($el);
            if ($bgUrl !== null || $el->hasAttribute('data-edit-bg')) {
                // Some templates mark the background with an empty attribute.
                // Presence alone used to make this pass think it was already
                // keyed, leaving the image picker with nowhere to save. Keep
                // explicit setting keys; give empty designer markers an
                // adapter-owned key, including when the background starts empty.
                $marker = trim($el->getAttribute('data-edit-bg'));
                if (! str_starts_with($marker, 'setting:')) {
                    $el->setAttribute('data-edit-bg', 'setting:auto:'.$this->autoKey($el, '#bg'));
                }
                if ($bgUrl !== null && ! $el->hasAttribute('data-edit-preview')) {
                    $el->setAttribute('data-edit-preview', $bgUrl);
                }
                $el->setAttribute('data-edit-kind', 'background');
            }
        }

        return $tagged;
    }

    /**
     * The icon class an element is displaying, if it is showing one.
     *
     * Icon fonts all follow the same shape: a family class plus a name class
     * such as "fa-gem" or "flaticon-shipped". The name is what an editor wants
     * to change, so that token is what gets tagged.
     */
    protected function iconTokenOf(DOMElement $el): ?string
    {
        // A drawing is never an icon font, whatever its classes say ("icon icon-arrow" on an <svg>): it is
        // swapped from the drawing library (data-edit-svg), not by renaming a glyph class.
        if (strtolower($el->localName ?? $el->tagName) === 'svg' || $el->hasAttribute('data-edit-svg')) {
            return null;
        }

        $classes = preg_split('/\s+/', trim($el->getAttribute('class'))) ?: [];

        foreach ($classes as $class) {
            if (preg_match('/^(fa|fas|far|fab|fal|fad|bi|ti|icon|flaticon|glyphicon|ion|mdi)-[a-z0-9][a-z0-9-]*$/i', $class)) {
                return $class;
            }
        }

        return null;
    }

    /**
     * The background image URL of an element, whether set inline
     * (style="background-image:url()") or via a common lazy-bg data attribute
     * (data-background / data-bg / data-background-image) that theme JS applies.
     *
     * data-kb-bg is the browser's answer rather than the theme's: a page
     * builder puts its backgrounds in a generated stylesheet, so the biggest
     * picture on the page is often nowhere in the markup. The runtime resolves
     * those against the live cascade and writes them here before the page is
     * sent, which keeps selector matching out of this class entirely.
     */
    protected function backgroundImageUrl(DOMElement $el): ?string
    {
        // The theme's own attribute first: it is what that theme will act on
        // when it loads the picture, so it stays authoritative over anything
        // the browser computed from a stylesheet afterwards. The runtime skips
        // these elements for the same reason, so the two rules agree.
        foreach (['data-background', 'data-bg', 'data-background-image', 'data-kb-bg'] as $attr) {
            if ($el->hasAttribute($attr) && $el->getAttribute($attr) !== '') {
                return $el->getAttribute($attr);
            }
        }

        $style = $el->getAttribute('style');
        if (stripos($style, 'background') !== false && preg_match('/url\(\s*[\'"]?([^\'")]+)/i', $style, $m)) {
            return $m[1];
        }

        return null;
    }

    protected function serialize(): string
    {
        if ($this->doc === null) {
            return '';
        }

        // Every return below goes through here, so the @ goes back on exactly
        // once however the document leaves.

        // A fragment came in without <html>: return the body's inner HTML so we
        // don't emit a doctype/html/body wrapper the source never had.
        if (! $this->fullDocument) {
            $body = $this->doc->getElementsByTagName('body')->item(0);
            $inner = '';
            if ($body) {
                foreach ($body->childNodes as $child) {
                    $inner .= $this->doc->saveHTML($child);
                }
            }

            return AttributesAParserMayNotKeep::restore(trim($inner));
        }

        $out = (string) $this->doc->saveHTML();

        // Drop the UTF-8 hint we injected (DOMDocument renders it as a comment).
        return AttributesAParserMayNotKeep::restore(
            trim(preg_replace('/<!--\?xml[^>]*-->\s*/', '', $out))
        );
    }

    protected function humanise(string $key): string
    {
        return Str::of($key)->snake(' ')->replace('href', '')->squish()->ucfirst()->toString();
    }

    /**
     * Somebody else's furniture, which is not the site.
     *
     * A signed-in WordPress page carries an admin toolbar, and a document may
     * carry a debug bar, a cookie banner's own shell, or our editor's chrome.
     * None of it belongs to the client and none of it is theirs to change.
     *
     * The WordPress adapter used to strip its toolbar after the fact, and only
     * of content — leaving ninety-four styleable elements behind, so a client
     * could restyle the WordPress toolbar. Every adapter would have to
     * remember to do the same thing, and each would forget a different half of
     * it. Refusing to tag it in the first place is one rule in one place, and
     * data-no-edit lets any host mark its own furniture without us knowing the
     * name of it.
     */
    protected function isChrome(DOMElement $element): bool
    {
        if ($element->hasAttribute('data-no-edit') || $element->hasAttribute('data-live-edit-chrome')) {
            return true;
        }

        $id = strtolower($element->getAttribute('id'));

        if (in_array($id, ['wpadminbar', 'wp-toolbar', 'query-monitor', 'debug-bar', 'adminmenumain'], true)) {
            return true;
        }

        $classes = preg_split('/\s+/', strtolower(trim($element->getAttribute('class')))) ?: [];

        return (bool) array_intersect($classes, ['live-edit-chrome', 'le-chrome', 'kastsbuild-chrome']);
    }

    /** The same question asked of an element and everything above it. */
    /**
     * Whether a framework is already writing this element's text.
     *
     * Found on our own pricing page. Every price carried x-text, so Alpine
     * wrote the yearly figure the moment somebody pressed Yearly, and the
     * editor wrote the published words straight back over it: the toggle
     * flipped, the numbers did not, and the page looked broken in a way no
     * error anywhere explained.
     *
     * Tagging one of these is wrong twice over. The words are not content, so
     * editing them is editing a value the framework recalculates on its next
     * render and throws away. And the attribute is a declaration that
     * something else owns this text, which is exactly the thing this product
     * must not fight: a React component was given a whole adapter for the same
     * reason, and an Alpine or Vue binding deserves the same respect for the
     * price of a list.
     *
     * Attributes rather than heuristics, because each of these is a promise by
     * the page's author about who writes here.
     */
    protected function isFrameworkWritten(DOMElement $element): bool
    {
        foreach ([
            'x-text', 'x-html',         // Alpine
            'v-text', 'v-html',         // Vue
            'ng-bind', 'ng-bind-html',  // Angular
            'data-bind',                // Knockout, and a common hand-rolled name
        ] as $attribute) {
            if ($element->hasAttribute($attribute)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Inside a part our templates declare (the Kit's data-instance: a section, the header, the phone menu, a search
     * page's results), everything the owner edits is already marked, with its lists, links and icons. Nothing is guessed
     * there: a guess made a menu, a row of filters, a chart's toggles or a calendar the page draws from data look like a
     * list to add to, which the page builder, the data or nothing at all owns (the comprehensive walk, 14 Nov 2026: 457
     * such guesses on 13 templates). "Live Edit may guess at the structure of someone else's website; ours declares it,
     * so nothing is left to a guess" (templates/CLAUDE.md). A site without the Kit's markers is guessed at as before.
     */
    protected function insideDeclaredStructure(DOMElement $element): bool
    {
        for ($node = $element; $node instanceof DOMElement; $node = $node->parentNode) {
            if ($node->hasAttribute('data-instance')) {
                return true;
            }
        }

        return false;
    }

    protected function insideChrome(DOMElement $element): bool
    {
        for ($node = $element; $node instanceof DOMElement; $node = $node->parentNode) {
            if ($this->isChrome($node) || $this->isLockedAway($node)) {
                return true;
            }
        }

        return false;
    }

    /**
     * The developer's half of the site, marked in the markup.
     *
     * data-no-edit already exists and says "this is not the site" - a toolbar,
     * a debug bar, somebody else's furniture. This says something different and
     * more useful: this IS the site, it is content, and it is not the client's
     * to change. A nav, a footer, a pricing table, a legal line.
     *
     * In the markup rather than in a dashboard, for the same reason an edit
     * survives a redeploy: the page's author is the one who knows, it is
     * reviewable in a pull request, and it cannot drift out of step with a
     * setting somebody changed in a browser eight months ago. It is the rule
     * the scanner already follows for x-text - the author saying out loud that
     * something is not ours - applied to the one case where the author is
     * protecting the client from themselves.
     *
     * Who is holding the session decides whether it binds. A developer sees
     * everything; somebody they invited sees what is left. That is what stops
     * guardrails and coverage pulling against each other: widening what CAN be
     * edited no longer widens what a client can break.
     */
    protected function isLockedAway(DOMElement $element): bool
    {
        if ($this->mayEditLocked) {
            return false;
        }

        return $element->hasAttribute('data-live-lock')
            || $element->hasAttribute('data-live-edit-lock');
    }

    protected function walk(DOMNode $node): void
    {
        foreach ($node->childNodes as $child) {
            if (! $child instanceof DOMElement) {
                continue;
            }

            $tag = strtolower($child->tagName);

            if ($tag === 'script' || $tag === 'style' || $tag === 'noscript') {
                continue;
            }

            if ($this->isChrome($child) || $this->isLockedAway($child)) {
                continue;
            }

            // Inline SVG icon — a replaceable brand asset.
            if ($tag === 'svg') {
                $this->addIcon($child);

                continue;
            }

            // A CSS background image sits on a wrapper we still recurse into,
            // so record it without stopping traversal.
            if ($this->hasBackgroundImage($child)) {
                $this->addBackground($child);
            }

            // A repeated run of same-tag siblings is a collection: tag the
            // container once and recurse only into the first item as a template.
            // In auto mode there is no backing model — every leaf is flat
            // auto-keyed content — so grouping is skipped and we recurse in.
            if (! $this->autoMode && $this->isCollectionContainer($child)) {
                // The item's structure becomes the collection's fields — one
                // "card" unit — instead of loose page settings.
                $this->addCollection($child);

                continue;
            }

            if (in_array($tag, ['video', 'iframe', 'audio'], true)) {
                $this->addMedia($child);

                continue;
            }

            if (in_array($tag, ['input', 'textarea'], true) && $child->getAttribute('placeholder') !== '') {
                $this->addPlaceholder($child);

                continue;
            }

            if ($tag === 'img') {
                $this->addImage($child);

                continue;
            }

            // Before anything else: a counter's placeholder text can fail the
            // usual checks, and two of Transfar's four went untagged for it.
            if ($this->counterAttributeOf($child) !== null) {
                $this->addText($child);

                continue;
            }

            // An empty href is not "no link" — it is the one link that most
            // needs an answer.
            //
            // A bought template ships its social row as <a href=""> with the
            // brand's icon inside, waiting for the buyer's own address. Those
            // were the only anchors skipped here, so the very first thing a new
            // customer sits down to do — put their Facebook page in — was the
            // one thing the editor would not let them do. All they could reach
            // was the screen-reader label inside, which is invisible.
            //
            // Found on a real Elementor template: four social links, four
            // empty hrefs, none of them editable.
            //
            // The value is not the test. An href="" is the template declaring
            // a destination it does not know yet, and Elementor drops the
            // attribute altogether — the four social anchors on the page that
            // exposed this carried target="_blank" and nothing else.
            //
            // target and rel are the tell: they mean nothing except on
            // something meant to navigate, so an anchor wearing one is a link
            // whatever its href says. A bare <a> with none of the three is
            // usually a control a script drives — a tab, an accordion — and
            // offering a web address for one of those invites breaking it.
            if ($tag === 'a' && $this->isDestination($child)) {
                $this->addLink($child);

                /*
                 * A link that is a text leaf is still descended into when it
                 * holds something that is not words.
                 *
                 * The same rule the text branch below already followed, and
                 * this one did not. It did not matter while an icon
                 * disqualified its parent from being a leaf at all; the
                 * moment an icon stopped doing that, "Learn more →" became an
                 * editable sentence whose arrow had quietly lost its own key.
                 * Both or neither: a client can see both and cannot be told
                 * why one answers.
                 */
                if (! $this->isTextLeaf($child)
                    || $this->hasCounterInside($child)
                    || $this->hasMediaInside($child)
                    || $this->hasPhraseInside($child)) {
                    $this->walk($child);
                }

                continue;
            }

            // An anchor with no href is still a label worth editing. Wrappers
            // used to be tagged on its behalf; now that they are not, it has to
            // stand on its own or its words become uneditable.
            if ($tag === 'a' && $this->isTextLeaf($child)) {
                $this->addText($child);

                continue;
            }

            if (in_array($tag, self::TEXT_TAGS, true) && $this->isTextLeaf($child)) {
                $this->addText($child);

                // A counter sits inside a wrapper whose own words are a suffix
                // ("3670" + "K"). The wrapper is editable for the suffix, but
                // the number is a separate thing and has to be reached.
                //
                // A picture floated inside a paragraph is the same shape: the
                // paragraph is editable for its words, and stopping here left
                // the picture unreachable — a client could see it, could not
                // replace it, and nothing said why.
                if ($this->hasCounterInside($child)
                    || $this->hasMediaInside($child)
                    || $this->hasPhraseInside($child)) {
                    $this->walk($child);
                }

                continue;
            }

            $this->walk($child);
        }
    }

    /**
     * The attribute holding this element's number, if it is a counter.
     *
     * The value must look like a number, which is what keeps this from
     * matching the many other things a theme keeps in a data attribute.
     */
    protected function counterAttributeOf(DOMElement $element): ?string
    {
        foreach (self::COUNTER_ATTRIBUTES as $attribute) {
            if ($element->hasAttribute($attribute)
                && preg_match('/^\s*\d[\d,. ]*\s*$/', $element->getAttribute($attribute))) {
                return $attribute;
            }
        }

        return null;
    }

    /**
     * Put words into one run of text, keeping the spaces that held it apart.
     *
     * A published value arrives trimmed, and the space that separated these
     * words from a neighbouring icon or link is not part of the words. Only
     * added back when the value does not already carry one, so a value taken
     * from the page round-trips unchanged.
     */
    protected function writeRun(DOMNode $run, string $value): void
    {
        $had = (string) $run->nodeValue;
        $lead = preg_match('/^\\s/', $had) && ! preg_match('/^\\s/', $value) ? ' ' : '';
        $trailing = preg_match('/\\s$/', $had) && ! preg_match('/\\s$/', $value) ? ' ' : '';

        $run->nodeValue = $lead.$value.$trailing;
    }

    /**
     * Write an edit back into a sentence that has an element inside it.
     *
     * "We design for the <strong>street it stands on</strong>, not for a
     * photograph" is two runs of text with an element between them. Writing
     * the whole sentence into the first run and deleting the rest — which is
     * what this did — destroyed every word after the bold phrase and left the
     * phrase trailing the sentence. Silently: the page still read as a
     * sentence, just not the client's.
     *
     * So work out what actually changed, by matching the unchanged start and
     * end against what was there, and write that back into whichever run it
     * belongs to. The browser's applier does exactly this; the two disagreeing
     * would mean the same edit reading differently live and in an export.
     *
     * @param  array<int, DOMNode>  $runs
     */
    protected function writeAcrossRuns(DOMElement $node, array $runs, string $value): void
    {
        $olds = array_map(static fn (DOMNode $run): string => (string) $run->nodeValue, $runs);
        $before = implode('', $olds);

        $start = 0;
        $shortest = min(strlen($before), strlen($value));

        while ($start < $shortest && $before[$start] === $value[$start]) {
            $start++;
        }

        $end = 0;

        while ($end < strlen($before) - $start
            && $end < strlen($value) - $start
            && $before[strlen($before) - 1 - $end] === $value[strlen($value) - 1 - $end]) {
            $end++;
        }

        // Back off to a character boundary. These offsets are counted in
        // bytes, and cutting inside a multi-byte letter would write broken
        // UTF-8 into somebody's page — which in Yoruba or French is most
        // sentences rather than an edge case.
        $start = $this->onACharacterBoundary($before, $start);
        $end = strlen($before) - $this->onACharacterBoundary($before, strlen($before) - $end);

        $from = $start;
        $to = strlen($before) - $end;
        $replacement = substr($value, $start, strlen($value) - $end - $start);

        $at = 0;
        $placed = false;
        $next = [];

        foreach ($olds as $text) {
            $runStart = $at;
            $runEnd = $at + strlen($text);
            $at = $runEnd;

            // Only when the whole change sits inside this one run. A change
            // straddling two runs says nothing about which side of the element
            // between them the new words belong on, and guessing is how the
            // words were lost in the first place.
            if ($placed || $from < $runStart || $to > $runEnd) {
                $next[] = $text;

                continue;
            }

            $placed = true;

            $head = substr($text, 0, $from - $runStart);
            $tail = substr($text, $to - $runStart);

            /*
             * A run's edge whitespace belongs to the layout, not the sentence.
             *
             * " by the People Who Matter" begins with a space because an
             * element sits before it. The editor shows the words with their
             * whitespace collapsed - themes are full of tabs and newlines - so
             * the value coming back has one space at that junction where the
             * markup had two, one either side. Read as a deletion, the whole
             * run is replaced and the space in front of "by" goes with it.
             *
             * Seen on a live site as "Get Your Music Heardby the People Who
             * Matter", in the hero, after an ordinary edit. The span, its
             * colour and the drawing inside it all survived exactly as
             * intended; only the spacing did not, and nothing was comparing
             * spacing.
             *
             * Mirrored in resources/js/content.js, and both are driven by the
             * parity test - this is applied twice, once before a page is sent
             * and once in a page nobody server-renders, and the two halves
             * disagreeing silently is the fault this codebase has paid for
             * most often.
             */
            $keptHead = $head === '' && preg_match('/^\s/', $text) && ! preg_match('/^\s/', $replacement)
                ? (preg_match('/^\s+/', $text, $m) ? $m[0] : '')
                : '';

            $keptTail = $tail === '' && preg_match('/\s$/', $text) && ! preg_match('/\s$/', $replacement)
                ? (preg_match('/\s+$/', $text, $m) ? $m[0] : '')
                : '';

            $next[] = $head.$keptHead.$replacement.$keptTail.$tail;
        }

        if ($placed) {
            foreach ($runs as $index => $run) {
                $run->nodeValue = $next[$index];
            }

            return;
        }

        /*
         * The change touched more than one run: words either side of the
         * element between them were altered in the same edit. One contiguous
         * replacement cannot say which side the new words belong on, but the
         * boundary itself can usually still be found, because the words
         * touching it were not changed.
         */
        $shares = $this->splitAcrossRuns($olds, $value);

        if ($shares !== null) {
            foreach ($runs as $index => $run) {
                $run->nodeValue = $shares[$index];
            }

            return;
        }

        // A code sample is an atomic text value. If the edited text no longer
        // maps cleanly to its syntax spans, discard those spans instead of
        // leaving the old code beside the new value.
        if ($node->hasAttribute('data-code')) {
            while ($node->firstChild !== null) {
                $node->removeChild($node->firstChild);
            }
            $node->appendChild($this->doc->createTextNode($value));

            return;
        }

        // A rewrite rather than an edit. Nothing can be inferred about where
        // the elements between the runs belong, so the sentence becomes one
        // run, which loses the arrangement but never a word.
        $this->writeRun($runs[0], $value);

        foreach (array_slice($runs, 1) as $run) {
            $node->removeChild($run);
        }
    }

    /**
     * Each run's share of the new words, or null when it cannot be known.
     *
     * The mirror of splitAcrossRuns() in content.js, and it has to stay one:
     * the same edit is applied here for a host that renders server-side and
     * there for everybody else, and the two disagreeing means a sentence
     * reading differently live and in an export.
     *
     * The runs of a sentence are held apart by something else on the page, and
     * that something has no position in a plain string of words. Editing on
     * both sides of a bold phrase at once used to collapse the sentence into
     * one run and leave the phrase trailing it. What says where the phrase
     * still belongs is the words touching it, which an edit like that leaves
     * alone: in "We design for the <b>...</b>, not a photograph", rewording
     * the first word and the last leaves "for the " and ", not a " untouched
     * either side of it.
     *
     * A split is only trusted when every boundary is touched by unchanged
     * words that run on unbroken in both the old string and the new. Letters
     * that survive a rewrite scattered about are not an anchor, and insisting
     * they be contiguous in both is what tells an edit from a rewrite.
     *
     * Worked in characters rather than bytes, which is why there is no dance
     * with character boundaries here: an offset counted in characters cannot
     * fall inside a letter.
     *
     * @param  array<int, string>  $olds
     * @return array<int, string>|null
     */
    protected function splitAcrossRuns(array $olds, string $value): ?array
    {
        $before = mb_str_split(implode('', $olds));
        $after = mb_str_split($value);

        // Quadratic, and only worth paying on the scale of a sentence.
        if ($before === [] || $after === [] || count($before) * count($after) > 250000) {
            return null;
        }

        $byOld = $this->matchedPairs($before, $after);

        if ($byOld === []) {
            return null;
        }

        $shares = [];
        $taken = 0;
        $at = 0;

        foreach (array_slice($olds, 0, -1) as $text) {
            $at += mb_strlen($text);

            if ($this->anchorAt($byOld, $at) < 3) {
                return null;
            }

            // The boundary sits after the last surviving character that came
            // from before it.
            $mapped = $taken;

            for ($i = $at - 1; $i >= 0; $i--) {
                if (isset($byOld[$i])) {
                    $mapped = max($taken, $byOld[$i] + 1);
                    break;
                }
            }

            $shares[] = mb_substr($value, $taken, $mapped - $taken);
            $taken = $mapped;
        }

        $shares[] = mb_substr($value, $taken);

        return $shares;
    }

    /**
     * Every character the old words and the new still share, as a map from
     * position in the old to position in the new: a longest common
     * subsequence, backtracked.
     *
     * @param  array<int, string>  $before
     * @param  array<int, string>  $after
     * @return array<int, int>
     */
    protected function matchedPairs(array $before, array $after): array
    {
        $n = count($before);
        $m = count($after);
        $table = array_fill(0, ($n + 1) * ($m + 1), 0);
        $width = $m + 1;

        for ($i = $n - 1; $i >= 0; $i--) {
            for ($j = $m - 1; $j >= 0; $j--) {
                $table[$i * $width + $j] = $before[$i] === $after[$j]
                    ? $table[($i + 1) * $width + $j + 1] + 1
                    : max($table[($i + 1) * $width + $j], $table[$i * $width + $j + 1]);
            }
        }

        $pairs = [];

        for ($i = 0, $j = 0; $i < $n && $j < $m;) {
            if ($before[$i] === $after[$j]) {
                $pairs[$i] = $j;
                $i++;
                $j++;
            } elseif ($table[($i + 1) * $width + $j] >= $table[$i * $width + $j + 1]) {
                $i++;
            } else {
                $j++;
            }
        }

        return $pairs;
    }

    /**
     * Unchanged characters touching a boundary, counted without a break on
     * either side.
     *
     * @param  array<int, int>  $byOld
     */
    protected function anchorAt(array $byOld, int $boundary): int
    {
        $lengths = [];

        foreach ([-1, 1] as $step) {
            $length = 0;

            for ($i = $step < 0 ? $boundary - 1 : $boundary; isset($byOld[$i]); $i += $step) {
                $length++;

                // Contiguous in the new words too. Letters that happen to
                // survive scattered are a coincidence, not an anchor.
                if (! isset($byOld[$i + $step]) || abs($byOld[$i + $step] - $byOld[$i]) !== 1) {
                    break;
                }
            }

            $lengths[] = $length;
        }

        return max($lengths);
    }

    /** Move an offset back until it sits between characters, not inside one. */
    protected function onACharacterBoundary(string $text, int $offset): int
    {
        while ($offset > 0 && $offset < strlen($text) && (ord($text[$offset]) & 0xC0) === 0x80) {
            $offset--;
        }

        return $offset;
    }

    /** Whether a counter sits somewhere below this element. */
    /**
     * Put new words where the old ones were, leaving alone whatever else the
     * element holds.
     *
     * Replacing the contents outright pushed the words past any child element,
     * so a paragraph ending in a link rendered as "HTML5 UPMy new sentence" —
     * and a paragraph with a picture floated inside it lost the picture
     * altogether. The browser's applier does exactly this; the two disagreeing
     * would mean the same edit reading differently live and in an export.
     */
    protected function writeWords(DOMElement $node, string $value): void
    {
        $runs = [];

        if ($node->hasAttribute('data-code')) {
            $collect = function (DOMNode $parent) use (&$collect, &$runs): void {
                foreach (iterator_to_array($parent->childNodes) as $child) {
                    if ($child->nodeType === XML_TEXT_NODE) {
                        $runs[] = $child;
                    } elseif ($child instanceof DOMElement) {
                        $collect($child);
                    }
                }
            };
            $collect($node);
        } else {
            foreach (iterator_to_array($node->childNodes) as $child) {
                if ($child->nodeType === XML_TEXT_NODE) {
                    $runs[] = $child;
                }
            }
        }

        if (count($runs) === 1) {
            $this->writeRun($runs[0], $value);

            return;
        }

        if ($runs !== []) {
            $this->writeAcrossRuns($node, $runs, $value);

            return;
        }

        $replaced = false;

        if ($replaced) {
            return;
        }

        // No words of its own. A wrapper around a single element that holds
        // them — a button written as "<a><span>Book</span></a>", which is what
        // the panel showed the client — is the one case where where they go is
        // not a guess. Appending instead rendered "BookReserve".
        $children = [];
        foreach ($node->childNodes as $child) {
            if ($child instanceof DOMElement) {
                $children[] = $child;
            }
        }

        if (count($children) === 1 && $children[0]->getElementsByTagName('*')->length === 0) {
            $this->writeWords($children[0], $value);

            return;
        }

        $node->appendChild($this->doc->createTextNode($value));
    }

    /**
     * Whether this element has a picture or a player inside it.
     *
     * Only the kinds the walk itself knows what to do with: listing a tag here
     * that nothing tags would descend for nothing.
     */
    protected function hasMediaInside(DOMElement $element): bool
    {
        foreach (['img', 'svg', 'video', 'iframe', 'audio'] as $tag) {
            if ($element->getElementsByTagName($tag)->length > 0) {
                return true;
            }
        }

        return false;
    }

    /**
     * Whether a phrase worth editing sits inside this element.
     *
     * The bold words in a sentence. Stopping at the sentence left them
     * unreachable: a client could reword everything around them and not the
     * three words the designer chose to emphasise, with nothing to say why.
     */
    protected function hasPhraseInside(DOMElement $element): bool
    {
        foreach (self::PHRASE_TAGS as $tag) {
            foreach ($element->getElementsByTagName($tag) as $inside) {
                if ($inside instanceof DOMElement && $this->isTextLeaf($inside)) {
                    return true;
                }
            }
        }

        return false;
    }

    protected function hasCounterInside(DOMElement $element): bool
    {
        foreach ($element->getElementsByTagName('*') as $descendant) {
            if ($descendant instanceof DOMElement && $this->counterAttributeOf($descendant) !== null) {
                return true;
            }
        }

        return false;
    }

    protected function isTextLeaf(DOMElement $element): bool
    {
        if (trim($element->textContent) === '') {
            return false;
        }

        // A wrapper whose words all live in a child, like <li><a>Activate</a>,
        // is not the editable thing: the child is. Tagging both of them let an
        // edit to the wrapper append a stray phrase beside the button.
        $direct = '';
        foreach ($element->childNodes as $child) {
            if ($child->nodeType === XML_TEXT_NODE) {
                $direct .= $child->nodeValue;
            }
        }
        if (trim($direct) === '') {
            return false;
        }

        foreach ($element->childNodes as $child) {
            if ($child instanceof DOMElement && ! in_array(strtolower($child->tagName), self::INLINE_TAGS, true)) {
                return false;
            }
        }

        return true;
    }

    /** Landmarks are page structure, not repeatable content. */
    protected const NON_COLLECTION_PARENTS = ['header', 'main', 'footer', 'body', 'html', 'button', 'form'];

    protected function isCollectionContainer(DOMElement $element): bool
    {
        if (in_array(strtolower($element->tagName), self::NON_COLLECTION_PARENTS, true)) {
            return false;
        }

        $children = [];
        foreach ($element->childNodes as $child) {
            if ($child instanceof DOMElement && ! in_array(strtolower($child->tagName), ['br', 'hr', 'option', 'svg', 'script', 'style'], true)) {
                $children[] = $child;
            }
        }

        if (count($children) < 2) {
            return false;
        }

        // Same tag AND a shared class token across the run — that pattern is
        // what distinguishes a repeated content list (cards, links, rows) from
        // an arbitrary wrapper of mixed structural blocks.
        $tags = array_map(fn (DOMElement $c) => strtolower($c->tagName), $children);
        if (count(array_unique($tags)) !== 1) {
            return false;
        }

        $classSets = array_map(
            fn (DOMElement $c) => array_filter(preg_split('/\s+/', $c->getAttribute('class'))),
            $children
        );
        $shared = array_shift($classSets);
        foreach ($classSets as $set) {
            $shared = array_intersect($shared, $set);
        }

        // Bare same-tag links (a nav) count without shared classes, and so do
        // list items: a menu is <ul><li>Home</li><li>About</li></ul>, whose
        // items carry no classes at all but are plainly a list to an editor.
        return $shared !== [] || $tags[0] === 'a' || $tags[0] === 'li';
    }

    protected function firstElementChild(DOMElement $element): ?DOMElement
    {
        foreach ($element->childNodes as $child) {
            if ($child instanceof DOMElement) {
                return $child;
            }
        }

        return null;
    }

    protected function addText(DOMElement $element): void
    {
        $text = $this->normalise($element->textContent);
        $this->candidates[] = [
            'kind' => 'text',
            'tag' => strtolower($element->tagName),
            'key' => $this->key($text ?: strtolower($element->tagName)),
            'sample' => Str::limit($text, 60),
            'suggested' => 'data-edit="setting:'.$this->lastKey.'"',
            'node' => $element,
        ];
    }

    protected function addImage(DOMElement $element): void
    {
        $alt = $this->normalise($element->getAttribute('alt'));
        $this->candidates[] = [
            'kind' => 'image',
            'tag' => 'img',
            'key' => $this->key('img'.Str::studly($alt ?: 'image')),
            'sample' => $element->getAttribute('src'),
            'suggested' => 'data-edit-img="setting:'.$this->lastKey.'"',
            'node' => $element,
        ];
    }

    protected function hasBackgroundImage(DOMElement $element): bool
    {
        $style = $element->getAttribute('style');

        return stripos($style, 'background-image') !== false && stripos($style, 'url(') !== false;
    }

    protected function addBackground(DOMElement $element): void
    {
        preg_match('/url\(\s*[\'"]?([^\'")]+)/i', $element->getAttribute('style'), $m);
        $this->candidates[] = [
            'kind' => 'background',
            'tag' => strtolower($element->tagName),
            'key' => $this->key('bg'.Str::studly(strtolower($element->tagName)), 'setting'),
            'sample' => $m[1] ?? '(inline background-image)',
            'suggested' => 'data-edit-bg="setting:'.$this->lastKey.'"',
            'node' => $element,
        ];
    }

    protected function addIcon(DOMElement $element): void
    {
        $label = $this->normalise($element->getAttribute('aria-label'));
        $this->candidates[] = [
            'kind' => 'icon',
            'tag' => 'svg',
            'key' => $this->key('icon'.Str::studly($label ?: 'svg'), 'setting'),
            'sample' => $label ?: '(inline SVG)',
            'suggested' => 'data-edit-icon on the &lt;svg&gt; (needs an icon set)',
            'node' => $element,
        ];
    }

    protected function addMedia(DOMElement $element): void
    {
        $tag = strtolower($element->tagName);
        $src = $element->getAttribute('src') ?: ($this->firstElementChild($element)?->getAttribute('src') ?? '');
        $this->candidates[] = [
            'kind' => 'media',
            'tag' => $tag,
            'key' => $this->key($tag.'Src', 'setting'),
            'sample' => $src ?: "({$tag})",
            'suggested' => 'data-edit-media="setting:'.$this->lastKey.'"',
            'node' => $element,
        ];
    }

    protected function addPlaceholder(DOMElement $element): void
    {
        $placeholder = $this->normalise($element->getAttribute('placeholder'));
        $this->candidates[] = [
            'kind' => 'placeholder',
            'tag' => strtolower($element->tagName),
            'key' => $this->key(($placeholder ?: 'field').'Placeholder', 'setting'),
            'sample' => $placeholder,
            'suggested' => 'data-edit-attr="placeholder:setting:'.$this->lastKey.'"',
            'node' => $element,
        ];
    }

    /**
     * Whether this anchor is meant to take somebody somewhere.
     *
     * An href of any value says so. So does target or rel, which mean nothing
     * on anything else — and that is the only signal a page builder leaves
     * when the buyer has not filled the address in yet.
     */
    protected function isDestination(DOMElement $element): bool
    {
        return $element->hasAttribute('href')
            || $element->hasAttribute('target')
            || $element->hasAttribute('rel');
    }

    protected function addLink(DOMElement $element): void
    {
        $text = $this->normalise($element->textContent);
        $this->candidates[] = [
            'kind' => 'link',
            'tag' => 'a',
            'key' => $this->key(($text ?: 'link').'Href'),
            'sample' => $element->getAttribute('href'),
            'suggested' => 'data-edit-href="'.$this->lastKey.'"',
            'node' => $element,
        ];
    }

    protected function addCollection(DOMElement $element): void
    {
        $first = $this->firstElementChild($element);
        $fields = $first ? $this->collectionFields($first) : [];
        $type = $this->key(Str::singular($this->normalise($element->textContent)) ?: 'item', 'model');
        $this->candidates[] = [
            'kind' => 'collection',
            'tag' => strtolower($element->tagName),
            'key' => $type,
            'fields' => $fields,
            'sample' => $this->countElementChildren($element).' items {'.implode(', ', $fields).'}',
            'suggested' => 'data-edit="record:'.$type.':{id}" on each item',
            'node' => $element,
        ];
    }

    /**
     * Derive an item's field names by looking at its structure: headings →
     * title, paragraphs/spans → text, img → image, svg → icon, a → link.
     *
     * @return array<int, string>
     */
    protected function collectionFields(DOMElement $item): array
    {
        $fields = [];
        $used = [];
        $name = function (string $base) use (&$used): string {
            $used[$base] = ($used[$base] ?? 0) + 1;

            return $used[$base] > 1 ? $base.$used[$base] : $base;
        };

        $visit = function (DOMNode $node) use (&$visit, &$fields, $name): void {
            foreach ($node->childNodes as $child) {
                if (! $child instanceof DOMElement) {
                    continue;
                }
                $tag = strtolower($child->tagName);

                if ($tag === 'img') {
                    $fields[] = $name('image');
                } elseif ($tag === 'svg') {
                    $fields[] = $name('icon');
                } elseif ($tag === 'a' && $child->getAttribute('href') !== '') {
                    $fields[] = $name('link');
                } elseif (in_array($tag, ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'], true) && $this->isTextLeaf($child)) {
                    $fields[] = $name('title');
                } elseif (in_array($tag, self::TEXT_TAGS, true) && $this->isTextLeaf($child)) {
                    $fields[] = $name('text');
                } else {
                    $visit($child);
                }
            }
        };

        $visit($item);

        return $fields;
    }

    protected function countElementChildren(DOMElement $element): int
    {
        $n = 0;
        foreach ($element->childNodes as $child) {
            if ($child instanceof DOMElement) {
                $n++;
            }
        }

        return $n;
    }

    protected string $lastKey = '';

    protected function key(string $seed, string $kind = 'setting'): string
    {
        $words = Str::of($seed)->lower()->replaceMatches('/[^a-z0-9\s]/', ' ')->squish()->explode(' ')->take(3);
        $base = $words->isEmpty() ? $kind : Str::camel($words->implode(' '));
        $base = $base === '' ? $kind : $base;

        $key = $base;
        if (isset($this->usedKeys[$base])) {
            $key = $base.(++$this->usedKeys[$base]);
        } else {
            $this->usedKeys[$base] = 1;
        }

        return $this->lastKey = $key;
    }

    protected function normalise(string $text): string
    {
        return trim(preg_replace('/\s+/', ' ', $text));
    }
}
