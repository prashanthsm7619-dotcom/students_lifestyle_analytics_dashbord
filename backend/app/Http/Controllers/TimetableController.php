<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\Subject;
use App\Models\Timetable;

class TimetableController extends Controller
{
    // --- Subjects ---
    
    public function getSubjects(Request $request): JsonResponse
    {
        $subjects = Subject::where('user_id', $request->user()->id)->get();
        return response()->json($subjects);
    }

    public function storeSubject(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'color' => 'nullable|string|max:20'
        ]);

        $subject = Subject::create([
            'user_id' => $request->user()->id,
            'name' => $request->name,
            'color' => $request->color ?? '#6170f3',
        ]);

        return response()->json($subject, 201);
    }

    public function deleteSubject(Request $request, $id): JsonResponse
    {
        $subject = Subject::where('user_id', $request->user()->id)->findOrFail($id);
        $subject->delete();
        return response()->json(['message' => 'Subject deleted']);
    }

    // --- Timetable ---

    public function getTimetable(Request $request): JsonResponse
    {
        $timetable = Timetable::with('subject')
            ->where('user_id', $request->user()->id)
            ->get();
        return response()->json($timetable);
    }

    public function storeTimetableEntry(Request $request): JsonResponse
    {
        $request->validate([
            'subject_id' => 'required|exists:subjects,id',
            'day_of_week' => 'required|string',
            'start_time' => 'required|string',
            'end_time' => 'required|string',
            'room' => 'nullable|string'
        ]);

        try {
            $startTime = \Carbon\Carbon::parse($request->start_time);
            $endTime = \Carbon\Carbon::parse($request->end_time);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'The start time or end time format is invalid.'
            ], 422);
        }

        if ($endTime->lte($startTime)) {
            return response()->json([
                'message' => 'The end time must be after the start time.'
            ], 422);
        }

        // Ensure subject belongs to user
        $subject = Subject::where('user_id', $request->user()->id)->findOrFail($request->subject_id);

        $entry = Timetable::create([
            'user_id' => $request->user()->id,
            'subject_id' => $subject->id,
            'day_of_week' => $request->day_of_week,
            'start_time' => $startTime->format('H:i:s'),
            'end_time' => $endTime->format('H:i:s'),
            'room' => $request->room,
        ]);

        return response()->json($entry->load('subject'), 201);
    }

    public function deleteTimetableEntry(Request $request, $id): JsonResponse
    {
        $entry = Timetable::where('user_id', $request->user()->id)->findOrFail($id);
        $entry->delete();
        return response()->json(['message' => 'Entry deleted']);
    }
}
