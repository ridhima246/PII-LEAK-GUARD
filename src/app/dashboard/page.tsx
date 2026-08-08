import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ShieldCheck, AlertTriangle, Eraser } from "lucide-react";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }

  const scans = await prisma.scan.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  const totalScans = scans.length;
  const highRisk = scans.filter(s => s.riskScore === "High").length;
  const redactedScans = scans.filter(s => s.actionTaken === "Redacted").length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
      <h1 className="text-3xl font-bold text-slate-900">Your Privacy Dashboard</h1>
      
      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg"><ShieldCheck /></div>
            <h3 className="font-semibold text-slate-700">Total Scans</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900">{totalScans}</p>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-red-100 text-red-600 rounded-lg"><AlertTriangle /></div>
            <h3 className="font-semibold text-slate-700">High Risk Messages</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900">{highRisk}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-green-100 text-green-600 rounded-lg"><Eraser /></div>
            <h3 className="font-semibold text-slate-700">PII Redacted</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900">{redactedScans}</p>
        </div>
      </div>

      {/* History */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">Recent Scans</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {scans.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No scans yet. Try scanning a message!</div>
          ) : (
            scans.map((scan) => (
              <div key={scan.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      scan.riskScore === 'High' ? 'bg-red-100 text-red-700' : 
                      scan.riskScore === 'Medium' ? 'bg-orange-100 text-orange-700' : 
                      scan.riskScore === 'Low' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {scan.riskScore} Risk
                    </span>
                    <span className="text-sm font-medium text-slate-900">
                      {scan.actionTaken}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">
                    Detected: {JSON.parse(scan.piiTypesFound).join(", ") || "None"}
                  </p>
                </div>
                <div className="text-xs text-slate-400">
                  {new Date(scan.createdAt).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
