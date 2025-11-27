<?php

namespace Database\Factories;

use App\Models\ReportJob;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ReportJobFactory extends Factory
{
    protected $model = ReportJob::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'type' => $this->faker->randomElement(['pdf', 'xlsx']),
            'filters' => [],
            'status' => 'Queued',
            'file_path' => null,
            'error' => null,
            'percent' => 0,
            'processed_rows' => 0,
            'total_rows' => 0,
            'started_at' => now(),
            'finished_at' => null,
        ];
    }
}
