<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\{Customer, Region};

class CustomerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faker = fake(); // ✅ Create Faker instance

        foreach (range(1, 5000) as $i) {
            Customer::create([
                'name' => $faker->name(),
                'email' => $faker->unique()->safeEmail(),
                'region_id' => Region::inRandomOrder()->first()->id,
            ]);
        }
    }
}
