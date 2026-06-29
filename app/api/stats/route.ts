import { NextResponse } from 'next/server';

export async function GET() {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const stats = {
    totalTasks: 156,
    completedTasks: 89,
    activeTasks: 67,
    totalProjects: 12,
    activeProjects: 8,
    teamMembers: 24,
    completionRate: 57,
  };

  return NextResponse.json(stats);
}
