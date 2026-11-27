import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileView } from "@/features/profile/components/profile-view";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <Suspense>
      <ProfileView />
    </Suspense>
  );
}
