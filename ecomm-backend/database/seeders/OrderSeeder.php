<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\{Order, Customer, Product, OrderItem};
use Illuminate\Support\Carbon;

class OrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faker = fake();

        foreach (range(1, 100000) as $i) {
            $customer = Customer::inRandomOrder()->first();

            // ✅ Create an order
            $order = Order::create([
                'customer_id' => $customer->id,
                'order_date' => Carbon::now()->subDays(rand(0, 365)),
                'status' => $faker->randomElement(['completed', 'pending', 'cancelled']),
                'total_amount' => 0,
                'payment_method' => $faker->randomElement(['GCash', 'Credit Card', 'COD']),
            ]);

            // ✅ Randomly pick 1–5 products for this order
            $items = Product::inRandomOrder()->take(rand(1, 5))->get();
            $total = 0;

            foreach ($items as $item) {
                $qty = rand(1, 3);
                $subtotal = $item->price * $qty;

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->id,
                    'quantity' => $qty,
                    'price' => $item->price,
                    'subtotal' => $subtotal,
                ]);

                $total += $subtotal;
            }

            // ✅ Update total amount after creating items
            $order->update(['total_amount' => $total]);
        }
    }
}
