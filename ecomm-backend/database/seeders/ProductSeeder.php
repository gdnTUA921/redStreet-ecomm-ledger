<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\{Brand, Category, Product};

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $brands = Brand::all();
        $categories = Category::all();
        $faker = fake(); // ✅ Faker instance for generating data

        foreach (range(1, 100) as $i) {
            Product::create([
                'brand_id' => $brands->random()->id,
                'category_id' => $categories->random()->id,
                'name' => $faker->randomElement(['Air Jordan', 'Yeezy Boost', 'Nike Dunk', 'Adidas UltraBoost'])
                          . ' ' . $faker->numerify('###'),
                'price' => $faker->randomFloat(2, 4000, 15000),
            ]);
        }
    }
}
