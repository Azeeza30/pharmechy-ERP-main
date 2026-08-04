<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_login_with_seeded_credentials(): void
    {
        $this->artisan('db:seed', ['--class' => 'DemoUserSeeder']);

        $response = $this->postJson('/api/auth/login', [
            'email' => 'admin@medicore.com',
            'password' => 'admin123',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('user.email', 'admin@medicore.com')
            ->assertJsonPath('user.role', 'ADMIN')
            ->assertJsonStructure(['token', 'user']);
    }

    public function test_me_endpoint_returns_authenticated_user(): void
    {
        $this->artisan('db:seed', ['--class' => 'DemoUserSeeder']);

        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => 'admin@medicore.com',
            'password' => 'admin123',
        ]);

        $token = $loginResponse->json('token');

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/auth/me')
            ->assertStatus(200)
            ->assertJsonPath('email', 'admin@medicore.com');
    }
}
