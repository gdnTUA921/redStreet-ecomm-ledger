<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use App\Models\AuditLog;

class PasswordResetLinkController extends Controller
{
    /**
     * Handle an incoming password reset link request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'email' => ['required', 'email'],
        ]);

        // We will send the password reset link to this user. Once we have attempted
        // to send the link, we will examine the response then see the message we
        // need to show to the user. Finally, we'll send out a proper response.
        $status = Password::sendResetLink(
            $request->only('email')
        );

        // Only log if the email exists (status == Password::RESET_LINK_SENT)
        if ($status === Password::RESET_LINK_SENT) {
            if ($user = \App\Models\User::where('email', $request->email)->first()) {
                AuditLog::create([
                    'user_id' => $user->id,
                    'action'  => 'password_reset_request',
                    'ip'      => $request->ip(),
                    'details' => 'User requested password reset email.',
                ]);
            }
        }

        return $status === Password::RESET_LINK_SENT
                    ? response()->json(['message' => __($status)])
                    : response()->json(['error' => __($status)], 422);
    }
}
