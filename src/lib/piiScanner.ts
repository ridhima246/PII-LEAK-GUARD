import nlp from "compromise";

export type PiiType =
  | "Aadhaar"
  | "Phone"
  | "Email"
  | "Credit Card"
  | "Address"
  | "Name";

export interface PiiMatch {
  type: PiiType;
  value: string;
  startIndex: number;
  endIndex: number;
}

export interface PiiSettings {
  detectAadhaar: boolean;
  detectPhone: boolean;
  detectEmail: boolean;
  detectCard: boolean;
  detectAddress: boolean;
  detectName: boolean;
  sensitivity: string; // "strict", "normal", "relaxed"
}

export interface ScanResult {
  matches: PiiMatch[];
  riskScore: "Low" | "Medium" | "High" | "None";
  redactedText: string;
}

// Regex Patterns
const AADHAAR_REGEX = /\b\d{4}[\s\-]?\d{4}[\s\-]?\d{4}\b/g;
const PHONE_REGEX = /(?:\+91[\-\s]?)?[6789]\d{9}\b/g;
const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
const CC_REGEX = /\b(?:\d{4}[\s\-]?){3}\d{4}\b/g; // Simplified 16-digit matcher
const PINCODE_REGEX = /\b[1-9][0-9]{5}\b/g; // Indian pincodes

// Address keywords
const ADDRESS_KEYWORDS = [
  "street",
  "road",
  "sector",
  "house no",
  "block",
  "apartment",
  "apt",
  "nagar",
  "vihar",
];

export function scanPii(text: string, settings: PiiSettings): ScanResult {
  const matches: PiiMatch[] = [];

  const addMatch = (type: PiiType, regex: RegExp, customCheck?: (val: string) => boolean) => {
    let m;
    while ((m = regex.exec(text)) !== null) {
      if (customCheck && !customCheck(m[0])) continue;
      matches.push({
        type,
        value: m[0],
        startIndex: m.index,
        endIndex: m.index + m[0].length,
      });
    }
  };

  if (settings.detectAadhaar) addMatch("Aadhaar", AADHAAR_REGEX);
  if (settings.detectPhone) addMatch("Phone", PHONE_REGEX);
  if (settings.detectEmail) addMatch("Email", EMAIL_REGEX);
  if (settings.detectCard) addMatch("Credit Card", CC_REGEX);
  
  if (settings.detectAddress) {
    // Address detection: look for pincodes first
    addMatch("Address", PINCODE_REGEX);
    
    // Fallback simple keyword match
    const lowerText = text.toLowerCase();
    ADDRESS_KEYWORDS.forEach(kw => {
      let idx = lowerText.indexOf(kw);
      while (idx !== -1) {
        // Expand to sentence or comma chunk roughly
        const start = Math.max(0, lowerText.lastIndexOf(",", idx) + 1);
        const end = lowerText.indexOf(",", idx) !== -1 ? lowerText.indexOf(",", idx) : Math.min(lowerText.length, idx + 50);
        const val = text.substring(start, end).trim();
        
        // Ensure we don't add duplicate completely overlapping ranges
        const isOverlap = matches.some(m => m.startIndex <= start && m.endIndex >= end);
        if (!isOverlap && val.length > 5) {
            matches.push({
                type: "Address",
                value: val,
                startIndex: start,
                endIndex: end
            });
        }
        idx = lowerText.indexOf(kw, idx + kw.length);
      }
    });
  }

  if (settings.detectName) {
    const doc = nlp(text);
    const people = doc.people().out("array") as string[];
    
    people.forEach(person => {
      let idx = text.indexOf(person);
      while(idx !== -1) {
          const isOverlap = matches.some(m => m.startIndex <= idx && m.endIndex >= idx + person.length);
          if (!isOverlap) {
              matches.push({
                  type: "Name",
                  value: person,
                  startIndex: idx,
                  endIndex: idx + person.length
              });
          }
          idx = text.indexOf(person, idx + person.length);
      }
    });
  }

  // Deduplicate and sort by startIndex
  const sortedMatches = matches.sort((a, b) => a.startIndex - b.startIndex);
  const uniqueMatches: PiiMatch[] = [];
  
  for (const match of sortedMatches) {
      if (uniqueMatches.length === 0) {
          uniqueMatches.push(match);
      } else {
          const last = uniqueMatches[uniqueMatches.length - 1];
          if (match.startIndex >= last.endIndex) {
              uniqueMatches.push(match);
          }
      }
  }

  let redactedText = text;
  // Redact backwards to keep indices valid
  for (let i = uniqueMatches.length - 1; i >= 0; i--) {
      const match = uniqueMatches[i];
      redactedText = redactedText.substring(0, match.startIndex) + `[REDACTED ${match.type.toUpperCase()}]` + redactedText.substring(match.endIndex);
  }

  // Calculate Risk
  let riskScore: "Low" | "Medium" | "High" | "None" = "None";
  if (uniqueMatches.length >= 3) {
      riskScore = "High";
  } else if (uniqueMatches.length === 2) {
      riskScore = "Medium";
  } else if (uniqueMatches.length === 1) {
      riskScore = "Low";
  }

  return {
    matches: uniqueMatches,
    riskScore,
    redactedText,
  };
}
