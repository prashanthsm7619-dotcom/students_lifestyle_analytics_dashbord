<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AttendanceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $records = Attendance::where('user_id', $request->user()->id)
            ->orderByDesc('date')
            ->get()
            ->groupBy('subject');

        return response()->json($records);
    }

    public function mark(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'subject'  => 'required|string|max:200',
            'date'     => 'required|date',
            'status'   => 'required|in:present,absent,late',
            'notes'    => 'nullable|string|max:500',
        ]);

        $record = Attendance::updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'subject' => $validated['subject'],
                'date'    => $validated['date'],
            ],
            [
                'status' => $validated['status'],
                'notes'  => $validated['notes'] ?? null,
            ]
        );

        return response()->json($record, 201);
    }

    public function summary(Request $request): JsonResponse
    {
        $userId  = $request->user()->id;
        $records = Attendance::where('user_id', $userId)->get();

        $bySubject = $records->groupBy('subject')->map(function ($recs) {
            $total    = $recs->count();
            $attended = $recs->whereIn('status', ['present', 'late'])->count();
            $pct      = $total > 0 ? round(($attended / $total) * 100, 1) : 0;
            return [
                'total'      => $total,
                'attended'   => $attended,
                'percentage' => $pct,
                'safe'       => $pct >= 75,
            ];
        });

        return response()->json(['by_subject' => $bySubject]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $record = Attendance::where('user_id', $request->user()->id)->findOrFail($id);
        $record->update($request->only(['status', 'notes']));
        return response()->json($record);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $record = Attendance::where('user_id', $request->user()->id)->findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Attendance record deleted successfully']);
    }
}
