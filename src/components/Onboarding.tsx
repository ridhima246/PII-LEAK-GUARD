import { ShieldAlert, Database, LockKeyhole } from "lucide-react";

export default function Onboarding() {
  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h2 className="text-3xl font-bold text-slate-900 mb-4">Why PII Leak Guard?</h2>
        <p className="text-slate-600 text-lg">
          AI Chatbots are incredibly useful, but they can pose a severe risk to your privacy if you aren't careful about what you paste into them.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
            <Database className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">Data Logging</h3>
          <p className="text-sm text-slate-600">
            Many AI companies store your conversation history for months or years to train future models. Your prompts are not private.
          </p>
        </div>
        
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">Accidental Leaks</h3>
          <p className="text-sm text-slate-600">
            Pasting a resume, a contract, or a bank statement into ChatGPT can expose Aadhaar numbers, phones, and addresses.
          </p>
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
            <LockKeyhole className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">The Solution</h3>
          <p className="text-sm text-slate-600">
            Run your text through PII Leak Guard first. We instantly highlight sensitive data so you can redact it before hitting send.
          </p>
        </div>
      </div>
    </div>
  );
}
