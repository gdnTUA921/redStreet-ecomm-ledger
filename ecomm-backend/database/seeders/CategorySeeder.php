<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('categories')->insert([
            ['name' => 'Running Shoes'],
            ['name' => 'Basketball Shoes'],
            ['name' => 'Casual Sneakers'],
            ['name' => 'Training Shoes'],
        ]);
    }
}
