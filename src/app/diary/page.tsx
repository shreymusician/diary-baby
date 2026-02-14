import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import DiaryClient from "./ui";
import RotatingBackground from "@/components/RotatingBackground";

export default async function DiaryPage() {
  const session = await getSession();
  if (!session.user) redirect("/login");

  const displayName = session.user.nickname?.trim() || session.user.firstName || session.user.username;

  return (
    <div className="relative min-h-screen min-h-dvh w-full overflow-x-hidden">
      <RotatingBackground />
      <DiaryClient
        username={session.user.username}
        displayName={displayName}
        avatar={session.user.avatar}
      />
    </div>
  );
}

