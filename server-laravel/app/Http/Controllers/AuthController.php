<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        if (! $user->is_active) {
            return response()->json(['error' => 'Account is disabled'], 403);
        }

        $token = Str::random(40);
        Cache::put("auth:token:$token", $user->id, now()->addHours(8));

        $user->last_login = now();
        $user->save();

        return response()->json([
            'token' => $token,
            'user' => $this->serializeUser($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $this->resolveUser($request);

        if (! $user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        return response()->json($this->serializeUser($user));
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $this->extractToken($request);

        if ($token) {
            Cache::forget("auth:token:$token");
        }

        return response()->json(['message' => 'Logged out successfully']);
    }

    private function resolveUser(Request $request): ?User
    {
        $token = $this->extractToken($request);

        if (! $token) {
            return null;
        }

        $userId = Cache::get("auth:token:$token");

        if (! $userId) {
            return null;
        }

        return User::find($userId);
    }

    private function extractToken(Request $request): ?string
    {
        $header = $request->header('Authorization', '');

        if (str_starts_with($header, 'Bearer ')) {
            return trim(substr($header, 7));
        }

        return null;
    }

    private function serializeUser(User $user): array
    {
        return [
            'id' => (string) $user->id,
            'full_name' => $user->full_name ?? $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'is_active' => (bool) $user->is_active,
            'phone' => $user->phone,
            'last_login' => $user->last_login ? ($user->last_login instanceof \DateTimeInterface ? $user->last_login->toIso8601String() : (string) $user->last_login) : null,
        ];
    }
}
