<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RegionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('regions')->insert([
            ['name' => 'Metro Manila'],
            ['name' => 'Luzon'],
            ['name' => 'Visayas'],
            ['name' => 'Mindanao'],
        ]);
    }
}
