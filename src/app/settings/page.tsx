import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUserSettings } from "@/app/actions";
import SettingsForm from "./SettingsForm";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/login");
  }

  const settings = await getUserSettings();
  if (!settings) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Detection Settings</h1>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <SettingsForm initialSettings={settings} />
      </div>
    </div>
  );
}
