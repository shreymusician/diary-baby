import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { SparkleOverlay } from "@/components/SparkleOverlay";
import { LoginForm } from "./ui";

export default async function LoginPage() {
  const session = await getSession();
  if (session.user) redirect("/diary");

  return (
    <div className="sakura-bg login-hero-bg min-h-screen min-h-dvh w-full flex items-center justify-center px-4 py-6 sm:py-10 relative overflow-x-hidden">
      <SparkleOverlay />
      <div className="w-full max-w-md mx-auto relative z-10 px-1 sm:px-0">
        <div className="mb-4 sm:mb-6 text-center">
          <div className="font-display font-extrabold tracking-tight text-pink-700 responsive-title">DiaryBaby 🌸</div>
          <div className="mt-2 text-sm text-[color:var(--muted)]">
            Your cozy little diary, one day at a time 💭
          </div>
        </div>

        <LoginForm />

        <div className="mt-4 text-center text-sm text-[color:var(--muted)]">
          New here? ✨{" "}
          <Link className="font-semibold text-pink-700 hover:underline focus:outline-none focus:ring-2 focus:ring-pink-400 focus:ring-offset-2 rounded" href="/register">
            Create an account
          </Link>
          .
        </div>
      </div>
    </div>
  );
}

