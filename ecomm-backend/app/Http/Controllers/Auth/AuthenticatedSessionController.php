<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use App\Models\User;
use App\Models\AuditLog;

class AuthenticatedSessionController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        // Delete old tokens (optional)
        $user->tokens()->delete();

        // Create new token
        $token = $user->createToken('api_token')->plainTextToken;

        // FIX: Use $user instead of $request->user()
        AuditLog::create([
            'user_id' => $user->id,
            'action'  => 'login',
            'ip'      => $request->ip(),
            'details' => 'User logged in successfully',
        ]);

        return response()->json([
            'token' => $token,
            'user' => $user,
            'message' => 'Login successful',
        ]);
    }

    public function destroy(Request $request)
    {
        $user = $request->user();

        if ($user) {
            $user->tokens()->delete();
        }

        AuditLog::create([
            'user_id' => $user ? $user->id : null,
            'action'  => 'logout',
            'ip'      => $request->ip(),
            'details' => 'User logged out',
        ]);

        return response()->json(['message' => 'Logged out successfully']);
    }
}
