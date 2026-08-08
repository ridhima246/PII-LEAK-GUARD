"use client";

import { useState, useRef, useEffect } from "react";
import { scanPii, ScanResult, PiiSettings, PiiType } from "@/lib/piiScanner";
import { saveScanHistory } from "@/app/actions";
import { AlertTriangle, Send, Eraser, Loader2 } from "lucide-react";
import clsx from "clsx";

export default function Scanner({ settings }: { settings: PiiSettings | null }) {
  const [text, setText] = useState("");
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [actionStatus, setActionStatus] = useState<"idle" | "saving" | "success">("idle");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Default settings if user is not logged in or has no settings
  const activeSettings = settings || {
    detectAadhaar: true,
    detectPhone: true,
    detectEmail: true,
    detectCard: true,
    detectAddress: true,
    detectName: true,
    sensitivity: "normal",
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (text) {
        setIsScanning(true);
        // Simulate slight delay for effect
        setTimeout(() => {
          const result = scanPii(text, activeSettings);
          setScanResult(result);
          setIsScanning(false);
        }, 300);
      } else {
        setScanResult(null);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [text, activeSettings]);

  const handleAction = async (action: "Redacted" | "Sent Anyway") => {
    if (!scanResult) return;
    
    const contentToSend = action === "Redacted" ? scanResult.redactedText : text;
    
    setActionStatus("saving");
    const uniqueTypes = Array.from(new Set(scanResult.matches.map(m => m.type)));
    
    await saveScanHistory(scanResult.riskScore, uniqueTypes, action);
    
    setActionStatus("success");
    setTimeout(() => {
      setText("");
      setActionStatus("idle");
      setScanResult(null);
    }, 2000);
  };

  const renderHighlights = () => {
    if (!text) return null;
    if (!scanResult || scanResult.matches.length === 0) return <>{text}</>;

    let lastIdx = 0;
    const elements = [];
    
    scanResult.matches.forEach((match, i) => {
      if (match.startIndex > lastIdx) {
        elements.push(<span key={`text-${i}`}>{text.substring(lastIdx, match.startIndex)}</span>);
      }
      elements.push(
        <mark key={`mark-${i}`} className="bg-red-200 text-red-900 rounded px-1 -mx-1" title={match.type}>
          {text.substring(match.startIndex, match.endIndex)}
        </mark>
      );
      lastIdx = match.endIndex;
    });

    if (lastIdx < text.length) {
      elements.push(<span key={`text-end`}>{text.substring(lastIdx)}</span>);
    }

    return <>{elements}</>;
  };

  const syncScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const backdrop = document.getElementById("highlight-backdrop");
    if (backdrop) {
      backdrop.scrollTop = e.currentTarget.scrollTop;
      backdrop.scrollLeft = e.currentTarget.scrollLeft;
    }
  };

  const getRiskColor = (score: string) => {
    switch (score) {
      case "High": return "bg-red-100 text-red-800 border-red-200";
      case "Medium": return "bg-orange-100 text-orange-800 border-orange-200";
      case "Low": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-green-100 text-green-800 border-green-200";
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* Examples */}
      <div className="flex gap-2 flex-wrap">
        <span className="text-sm text-slate-500 font-medium py-1">Examples:</span>
        <button onClick={() => setText("Hi, please check my Aadhaar 1234 5678 9012 for the application.")} className="text-xs bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full transition-colors text-slate-700">Aadhaar</button>
        <button onClick={() => setText("My phone number is +91 9876543210 and email is test@example.com.")} className="text-xs bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full transition-colors text-slate-700">Contact</button>
        <button onClick={() => setText("Charge the card 4111 1111 1111 1111 to John Doe at 110001, MG Road.")} className="text-xs bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full transition-colors text-slate-700">Card & Address</button>
      </div>

      <div className="relative w-full rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col">
        {/* Editor Area */}
        <div className="relative w-full h-[300px] text-lg font-mono leading-relaxed">
          {/* Backdrop for highlights */}
          <div 
            id="highlight-backdrop"
            className="absolute inset-0 p-6 whitespace-pre-wrap overflow-hidden text-transparent pointer-events-none break-words"
            aria-hidden="true"
          >
            {renderHighlights()}
          </div>
          
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onScroll={syncScroll}
            placeholder="Paste or type the prompt you want to send to the AI..."
            className="absolute inset-0 w-full h-full p-6 bg-transparent resize-none outline-none text-slate-900 z-10"
          />
        </div>

        {/* Status & Actions Footer */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isScanning ? (
              <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                <Loader2 className="w-4 h-4 animate-spin" /> Scanning...
              </div>
            ) : scanResult ? (
              <div className={clsx("px-3 py-1.5 rounded-md border text-sm font-semibold flex items-center gap-2", getRiskColor(scanResult.riskScore))}>
                <AlertTriangle className="w-4 h-4" />
                Risk: {scanResult.riskScore}
                {scanResult.matches.length > 0 && (
                  <span className="font-normal text-xs ml-2 opacity-80">
                    Found: {Array.from(new Set(scanResult.matches.map(m => m.type))).join(", ")}
                  </span>
                )}
              </div>
            ) : (
              <div className="text-sm text-slate-500 font-medium">Ready to scan.</div>
            )}
          </div>

          <div className="flex items-center gap-3">
             {actionStatus === "success" ? (
               <span className="text-green-600 font-medium text-sm animate-pulse">Message processed!</span>
             ) : (
               <>
                 <button
                  onClick={() => handleAction("Redacted")}
                  disabled={!scanResult || scanResult.matches.length === 0 || actionStatus === "saving"}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Eraser className="w-4 h-4" />
                  Redact & Send
                </button>
                <button
                  onClick={() => {
                    if (confirm("Are you sure you want to send PII to the AI? This data may be logged.")) {
                      handleAction("Sent Anyway");
                    }
                  }}
                  disabled={!text || actionStatus === "saving"}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="w-4 h-4" />
                  Send Anyway
                </button>
               </>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
