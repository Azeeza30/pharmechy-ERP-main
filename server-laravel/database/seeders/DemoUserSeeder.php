<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name' => 'System Admin',
                'full_name' => 'System Admin',
                'email' => 'admin@medicore.com',
                'password' => Hash::make('admin123'),
                'role' => 'ADMIN',
                'is_active' => true,
            ],
            [
                'name' => 'Sarah Chen',
                'full_name' => 'Sarah Chen',
                'email' => 'sarah@medicore.com',
                'password' => Hash::make('staff123'),
                'role' => 'STAFF',
                'is_active' => true,
            ],
            [
                'name' => 'Supplier Portal',
                'full_name' => 'Supplier Portal',
                'email' => 'supplier@pharma.com',
                'password' => Hash::make('supplier123'),
                'role' => 'SUPPLIER',
                'is_active' => true,
            ],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['email' => $user['email']],
                $user
            );
        }
    }
}
