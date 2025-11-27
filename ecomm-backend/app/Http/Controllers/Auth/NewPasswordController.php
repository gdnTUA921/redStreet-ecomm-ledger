<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use App\Models\User;
use App\Models\AuditLog;

class NewPasswordController extends Controller
{
    /**
     * Handle the incoming new password request.
     */
    public function store(Request $request)
    {
        $request->validate([
            'token'    => 'required',
            'email'    => 'required|email',
            'password' => 'required|confirmed|min:8',
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user) use ($request) {
                $user->password = Hash::make($request->password);
                $user->save();

                // Log successful password reset
                AuditLog::create([
                    'user_id' => $user->id,
                    'action'  => 'password_reset',
                    'ip'      => request()->ip(),
                    'details' => 'User successfully reset their password.',
                ]);
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return response()->json(['message' => 'Password reset successful.']);
        }

        throw ValidationException::withMessages([
            'email' => [__($status)],
        ]);
    }
}
