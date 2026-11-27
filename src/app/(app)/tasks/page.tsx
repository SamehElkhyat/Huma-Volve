import type { Metadata } from "next";
import { TasksBoard } from "@/features/tasks/components/tasks-board";

export const metadata: Metadata = { title: "Tasks" };

export default function TasksPage() {
  return <TasksBoard withHeader />;
}
