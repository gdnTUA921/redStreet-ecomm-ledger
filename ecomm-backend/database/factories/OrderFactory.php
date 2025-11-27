<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use App\Models\Customer;

class OrderFactory extends Factory
{
    public function definition(): array
    {
        return [
            'customer_id'   => Customer::inRandomOrder()->value('id') ?? 1,
            'order_date'    => $this->faker->dateTimeBetween('-1 year', 'now'),
            'status'        => $this->faker->randomElement(['completed', 'pending', 'cancelled']),
            'total_amount'  => $this->faker->randomFloat(2, 1000, 15000),
            'payment_method'=> $this->faker->randomElement(['GCash', 'Credit Card', 'COD']),
        ];
    }
}
