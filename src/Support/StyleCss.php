<?php

namespace ShipFast\LiveEdit\Support;

use ShipFast\LiveEdit\Models\ElementStyle;

/**
 * Renders the stored per-element style overrides (ElementStyle rows keyed by a
 * `data-style` value) into a CSS block. `!important` lets a saved value beat the
 * host's utility classes. Any host can drop the output into its <head>.
 */
class StyleCss
{
    public static function render(array $drafts = [], ?array $published = null): string
    {
        $css = '';

        // The published set is supplied by whoever is serving the page, which
        // is how it comes from a snapshot rather than a query. Reading the
        // table is the fallback for a caller that has not been told.
        $styles = collect($published ?? ElementStyle::query()->pluck('props', 'key')->all())
            ->map(fn ($props, $key) => new ElementStyle(['key' => $key, 'props' => $props]));

        // Unpublished styling sits on top for whoever may see it, keyed the
        // same way, so a draft replaces its published counterpart entirely
        // rather than merging property by property.
        foreach ($drafts as $key => $props) {
            $styles[$key] = new ElementStyle(['key' => $key, 'props' => $props]);
        }

        foreach ($styles as $style) {
            $selector = '[data-style="'.$style->key.'"]';
            $rules = '';

            foreach ((array) $style->props as $prop => $value) {
                if ($value === '' || $value === null) {
                    continue;
                }

                if ($prop === 'shownOn' && in_array($value, ['computers', 'phones'], true)) {
                    /*
                     * Shown on one size of screen only (Wix's "Hide on mobile", as the owner asked for per-screen settings,
                     * 31 Dec 2026): phones are up to 760px wide, as every template's own menu button takes over there.
                     * While editing it stays in sight on the other size, faded, so it can be pressed and shown again.
                     */
                    $media = $value === 'computers' ? '(max-width:760px)' : '(min-width:761px)';
                    $css .= "@media{$media}{body:not(.editing) {$selector}{display:none !important}body.editing {$selector}{opacity:.45}}";

                    continue;
                }

                if ($prop === 'hidden') {
                    // gone for visitors. While editing, a section hidden from the Pages list stays in sight, faded, so
                    // it can be shown again; a part deleted from its panel (owner, 13 Nov 2026: "still not possible
                    // to delete a paragraph") is gone there too, and Undo or History brings it back
                    $css .= "body:not(.editing) {$selector}{display:none !important}";
                    $css .= "body.editing {$selector}{opacity:.45}";
                    $css .= "body.editing {$selector}:not([data-edit-section]):not([data-edit-item]){display:none !important}";

                    continue;
                }

                $rules .= match ($prop) {
                    // Wins over a theme's own stylesheet rule, which is the only
                    // way to restyle a background set by a CSS class.
                    'backgroundImage' => "background-image:url('{$value}') !important;"
                        .'background-size:cover !important;background-position:center !important;',
                    'background' => "background:{$value} !important;",
                    'textColor' => "color:{$value} !important;",
                    'fontSize' => "font-size:{$value}px !important;",
                    'fontWeight' => "font-weight:{$value} !important;",
                    'lineHeight' => "line-height:{$value} !important;",
                    'textAlign' => "text-align:{$value} !important;",
                    'radius' => "border-radius:{$value}px !important;",
                    'paddingX' => "padding-left:{$value}px !important;padding-right:{$value}px !important;",
                    'paddingY' => "padding-top:{$value}px !important;padding-bottom:{$value}px !important;",
                    'marginX' => "margin-left:{$value}px !important;margin-right:{$value}px !important;",
                    'marginY' => "margin-top:{$value}px !important;margin-bottom:{$value}px !important;",
                    'columnGap' => "column-gap:{$value}px !important;",
                    'gap' => "gap:{$value}px !important;",
                    'contentWidth' => 'width:100% !important;max-width:'.($value === 'full' ? 'none' : $value.'px').' !important;margin-inline:auto !important;',
                    'contentAlign' => match ($value) {
                        'left' => 'margin-left:0 !important;margin-right:auto !important;',
                        'right' => 'margin-left:auto !important;margin-right:0 !important;',
                        'center' => 'margin-left:auto !important;margin-right:auto !important;',
                        default => '',
                    },
                    'pinColor' => "fill:{$value} !important;",
                    // read by the host's motion script (GSAP), which plays it as a visitor scrolls to it; a custom
                    // property draws nothing by itself, so a page without that script just shows the element
                    'motion' => in_array($value, ['none', 'fade', 'rise', 'slide-left', 'slide-right', 'zoom', 'cascade'], true) ? "--le-motion:{$value};" : '',
                    default => '',
                };
            }

            if (isset($style->props['columnRatio']) && $style->props['columnRatio'] !== '') {
                $ratio = match ($style->props['columnRatio']) {
                    '40-60' => 'minmax(0,4fr) minmax(0,6fr)',
                    '60-40' => 'minmax(0,6fr) minmax(0,4fr)',
                    '30-70' => 'minmax(0,3fr) minmax(0,7fr)',
                    '70-30' => 'minmax(0,7fr) minmax(0,3fr)',
                    '50-50' => 'repeat(2,minmax(0,1fr))',
                    default => null,
                };
                if ($ratio !== null) {
                    $css .= $selector.'{grid-template-columns:1fr !important}@media(min-width:681px){'.$selector.'{grid-template-columns:'.$ratio.' !important}}';
                }
            }

            if ($rules !== '') {
                $css .= "{$selector}{{$rules}}";
            }
        }

        return $css;
    }
}
