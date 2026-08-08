import Scanner from "@/components/Scanner";
import Onboarding from "@/components/Onboarding";
import { getUserSettings } from "@/app/actions";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function Home() {
  const session = await getServerSession(authOptions);
  const settings = session ? await getUserSettings() : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
          Don't Leak Your Data to AI.
        </h1>
        <p className="mt-4 max-w-2xl text-xl text-slate-500 mx-auto">
          Paste your prompt below to scan for Personally Identifiable Information (PII) before sending it to ChatGPT or Claude.
        </p>
      </div>

      <Scanner settings={settings} />

      <div className="pt-12">
        <Onboarding />
      </div>
    </div>
  );
}
