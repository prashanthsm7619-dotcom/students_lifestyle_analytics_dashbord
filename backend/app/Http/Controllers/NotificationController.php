<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $notifications = Notification::where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->paginate(20);

        $unreadCount = Notification::where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->count();

        return response()->json([
            'notifications' => $notifications->items(),
            'unread_count'  => $unreadCount,
            'total'         => $notifications->total(),
        ]);
    }

    public function markRead(Request $request, int $id): JsonResponse
    {
        $notif = Notification::where('user_id', $request->user()->id)->findOrFail($id);
        $notif->update(['read_at' => now()]);
        return response()->json(['message' => 'Marked as read']);
    }

    public function markAllRead(Request $request): JsonResponse
    {
        Notification::where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);
        return response()->json(['message' => 'All notifications marked as read']);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        Notification::where('user_id', $request->user()->id)->findOrFail($id)->delete();
        return response()->json(['message' => 'Notification deleted']);
    }

    public function preferences(Request $request): JsonResponse
    {
        return response()->json($request->user()->notification_preferences ?? [
            'study_reminder'   => true,
            'sleep_reminder'   => true,
            'water_reminder'   => true,
            'exercise_reminder' => false,
            'assignment_alert' => true,
            'burnout_alert'    => true,
            'motivation'       => true,
            'weekly_report'    => true,
        ]);
    }

    public function updatePreferences(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->update(['notification_preferences' => $request->all()]);
        return response()->json(['message' => 'Preferences updated']);
    }
}
