<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\AuditLog;
use Illuminate\Support\Facades\Hash;
use Illuminate\Http\Request;
use App\Mail\UserCreatedMail;
use Mail;

class UserController extends Controller
{
    public function index()
    {
        return User::orderBy('created_at', 'desc')->paginate(20);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'  => 'required|string',
            'email' => 'required|email|unique:users,email',
            'role'  => 'required|in:admin,staff,viewer'
        ]);

        $defaultPassword = "password123";

        $user = User::create([
            'name'     => $request->name,
            'email'    => $request->email,
            'password' => Hash::make($defaultPassword),
            'role'     => $request->role
        ]);

        // Send email
        Mail::to($user->email)->send(new UserCreatedMail(
            $user->name,
            $user->email,
            $defaultPassword
        ));

        // AUDIT LOG
        AuditLog::create([
            'user_id'  => auth()->id(),
            'action'   => 'create_user',
            'ip'       => $request->ip(),
            'details'  => "Created user: {$user->name} ({$user->email}) with role {$user->role}"
        ]);

        return response()->json(['message' => 'User created and emailed.']);
    }


    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $request->validate([
            'name'  => 'sometimes|string',
            'email' => 'sometimes|email|unique:users,email,' . $id,
            'role'  => 'sometimes|in:admin,staff,viewer'
        ]);

        $before = $user->toArray();

        $user->update($request->only(['name', 'email', 'role']));

        $changed = $user->getChanges();

        // AUDIT LOG
        AuditLog::create([
            'user_id' => auth()->id(),
            'action'  => 'update_user',
            'ip'      => $request->ip(),
            'details' => "Updated user ID {$user->id}. Changes: " . json_encode($changed)
        ]);

        return $user;
    }


    public function destroy($id)
    {
        $user = User::findOrFail($id);

        $name = $user->name;
        $email = $user->email;

        $user->delete();

        // AUDIT LOG
        AuditLog::create([
            'user_id' => auth()->id(),
            'action'  => 'delete_user',
            'ip'      => request()->ip(),
            'details' => "Deleted user: {$name} ({$email})"
        ]);

        return response()->json(['message' => 'User deleted']);
    }

}
