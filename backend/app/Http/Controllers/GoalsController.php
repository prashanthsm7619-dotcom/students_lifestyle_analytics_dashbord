<?php
// app/Http/Controllers/GoalsController.php

namespace App\Http\Controllers;

use App\Models\Goal;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class GoalsController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $goals = Goal::where('user_id', $request->user()->id)
            ->orderBy('target_date')
            ->get();
        return response()->json($goals);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'        => 'required|string|max:255',
            'category'     => 'required|string|max:100',
            'priority'     => 'required|in:low,medium,high,critical',
            'target_date'  => 'required|date|after:today',
            'target_value' => 'nullable|numeric|min:0',
            'unit'         => 'nullable|string|max:50',
            'description'  => 'nullable|string|max:1000',
        ]);

        $goal = Goal::create([
            ...$validated,
            'user_id'  => $request->user()->id,
            'progress' => 0,
            'completed' => false,
        ]);

        return response()->json($goal, 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $goal = Goal::where('user_id', $request->user()->id)->findOrFail($id);
        return response()->json($goal);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $goal = Goal::where('user_id', $request->user()->id)->findOrFail($id);
        $goal->update($request->only(['title','category','priority','target_date','target_value','unit','description']));
        return response()->json($goal);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        Goal::where('user_id', $request->user()->id)->findOrFail($id)->delete();
        return response()->json(['message' => 'Goal deleted']);
    }

    public function complete(Request $request, int $id): JsonResponse
    {
        $goal = Goal::where('user_id', $request->user()->id)->findOrFail($id);
        $goal->update(['completed' => !$goal->completed, 'progress' => $goal->completed ? $goal->progress : 100]);
        return response()->json($goal);
    }

    public function updateProgress(Request $request, int $id): JsonResponse
    {
        $request->validate(['progress' => 'required|integer|between:0,100']);
        $goal = Goal::where('user_id', $request->user()->id)->findOrFail($id);
        $goal->update([
            'progress'  => $request->progress,
            'completed' => $request->progress >= 100,
        ]);
        return response()->json($goal);
    }
}
