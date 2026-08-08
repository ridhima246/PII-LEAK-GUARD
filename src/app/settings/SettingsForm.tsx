"use client";

import { useState } from "react";
import { updateSettings } from "@/app/actions";
import { Loader2, Save } from "lucide-react";

export default function SettingsForm({ initialSettings }: { initialSettings: any }) {
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggle = (key: string) => {
    setSettings({ ...settings, [key]: !settings[key] });
    setSaved(false);
  };

  const save = async () => {
    setSaving(true);
    await updateSettings({
      detectAadhaar: settings.detectAadhaar,
      detectPhone: settings.detectPhone,
      detectEmail: settings.detectEmail,
      detectCard: settings.detectCard,
      detectAddress: settings.detectAddress,
      detectName: settings.detectName,
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const ToggleItem = ({ label, desc, field }: { label: string, desc: string, field: string }) => (
    <div className="flex items-center justify-between py-4 border-b border-slate-100 last:border-0">
      <div>
        <h4 className="font-medium text-slate-900">{label}</h4>
        <p className="text-sm text-slate-500">{desc}</p>
      </div>
      <button 
        onClick={() => toggle(field)}
        className={`w-12 h-6 rounded-full transition-colors relative ${settings[field] ? 'bg-blue-600' : 'bg-slate-200'}`}
      >
        <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings[field] ? 'translate-x-6' : 'translate-x-0'}`} />
      </button>
    </div>
  );

  return (
    <div className="space-y-2">
      <ToggleItem label="Aadhaar Numbers" desc="Detect 12-digit Indian ID numbers" field="detectAadhaar" />
      <ToggleItem label="Phone Numbers" desc="Detect 10-digit Indian phone numbers" field="detectPhone" />
      <ToggleItem label="Email Addresses" desc="Detect standard email addresses" field="detectEmail" />
      <ToggleItem label="Credit Cards" desc="Detect 16-digit card numbers" field="detectCard" />
      <ToggleItem label="Addresses & Pincodes" desc="Detect physical locations and Indian pincodes" field="detectAddress" />
      <ToggleItem label="Full Names" desc="Detect people's names using NLP" field="detectName" />
      
      <div className="pt-6 flex items-center justify-end gap-4">
        {saved && <span className="text-green-600 text-sm font-medium">Saved!</span>}
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </button>
      </div>
    </div>
  );
}
