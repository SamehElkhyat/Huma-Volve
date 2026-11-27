import type { Metadata } from "next";
import { UsersAdminView } from "@/features/users/components/users-admin-view";

export const metadata: Metadata = { title: "Users" };

export default function UsersPage() {
  return <UsersAdminView />;
}
