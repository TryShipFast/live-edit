<?php

namespace ShipFast\LiveEdit\Support;

/**
 * Shapes a chat-completions request for the model it names.
 *
 * OpenAI shuts gpt-4o-mini down on 14 Jan 2027 and names gpt-6-luna as its
 * replacement. Luna is a reasoning model: on Chat Completions it takes
 * temperature only when its reasoning effort is "none". The models listed in
 * live-edit.ai.effort_none_models are sent that effort; any other model, or
 * another provider's, is sent exactly what it was sent before.
 */
final class ChatPayload
{
    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public static function for(array $payload): array
    {
        $models = config('live-edit.ai.effort_none_models', ['gpt-6-luna']);
        if (is_string($models)) {
            $models = explode(',', $models);
        }
        $models = array_values(array_filter(array_map('trim', (array) $models)));

        if (! in_array((string) ($payload['model'] ?? ''), $models, true)) {
            return $payload;
        }

        $payload['reasoning_effort'] ??= 'none';

        return $payload;
    }
}
