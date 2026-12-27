<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Removing a photo's background (CleanAPhoto) is queued and paid for as making a picture is: the same row, with the
 * stored photo it starts from.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('live_edit_image_generations', function (Blueprint $table) {
            $table->string('source', 500)->nullable()->after('prompt');
        });
    }

    public function down(): void
    {
        Schema::table('live_edit_image_generations', function (Blueprint $table) {
            $table->dropColumn('source');
        });
    }
};
