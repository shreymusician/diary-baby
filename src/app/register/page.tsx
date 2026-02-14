import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { RegisterForm } from "./ui";

export default async function RegisterPage() {
  const session = await getSession();
  if (session.user) redirect("/diary");

  return (
    <div className="sakura-bg register-hero-bg min-h-screen min-h-dvh w-full flex items-center justify-center px-4 py-6 sm:py-10 overflow-x-hidden">
      <div className="w-full max-w-3xl mx-auto px-1 sm:px-0">
        <div className="mb-4 sm:mb-6 text-center">
          <div className="font-display font-extrabold tracking-tight text-pink-700 responsive-title">DiaryBaby 🌸</div>
          <div className="mt-2 text-sm text-[color:var(--muted)]">Create your cozy account ✨</div>
        </div>

        <RegisterForm />

        <div className="mt-4 text-center text-sm text-[color:var(--muted)]">
          Already have an account? 😊{" "}
          <Link className="font-semibold text-pink-700 hover:underline focus:outline-none focus:ring-2 focus:ring-pink-400 focus:ring-offset-2 rounded" href="/login">
            Sign in
          </Link>
          .
        </div>
      </div>
    </div>
  );
}

