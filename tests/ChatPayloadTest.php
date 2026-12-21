<?php

namespace ShipFast\LiveEdit\Tests;

use ShipFast\LiveEdit\Support\ChatPayload;

class ChatPayloadTest extends TestCase
{
    public function test_gpt_6_luna_is_sent_effort_none_and_keeps_its_temperature(): void
    {
        config()->set('live-edit.ai.effort_none_models', 'gpt-6-luna');

        $payload = ChatPayload::for(['model' => 'gpt-6-luna', 'temperature' => 0.4, 'messages' => []]);

        $this->assertSame('none', $payload['reasoning_effort']);
        $this->assertSame(0.4, $payload['temperature']);
    }

    public function test_a_model_that_is_not_listed_is_sent_what_it_was_before(): void
    {
        config()->set('live-edit.ai.effort_none_models', 'gpt-6-luna');

        $payload = ['model' => 'gpt-test', 'temperature' => 0, 'messages' => []];

        $this->assertSame($payload, ChatPayload::for($payload));
    }

    public function test_the_default_model_is_gpt_6_luna(): void
    {
        $this->assertSame('gpt-6-luna', config('live-edit.ai.model'));
    }
}
