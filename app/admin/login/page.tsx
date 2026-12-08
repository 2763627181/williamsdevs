import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/admin";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isLoggedIn()) redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center px-4 py-12">
      <LoginForm />
    </main>
  );
}
