import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function Home() {
  // Server-side redirect based on session (simple + secure).
  const session = await getSession();
  redirect(session.user ? "/diary" : "/login");
}
