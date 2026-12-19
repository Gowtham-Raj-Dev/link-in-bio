/**
 * "We'll set it up for you" requests. They are written to the MiniSites
 * Firestore (not this site's Firebase) so the owner sees every request from
 * every CodeLove site in one place. Same REST write as MiniSites' forms.js.
 *
 * These are MiniSites' public web config values (the same ones its pages ship),
 * not secrets: Firestore security rules decide what a write may contain.
 */
const MINISITES_PROJECT = "minisites-98ba5";
const MINISITES_KEY = "AIzaSyAmuyRkhchtbylwG_atCoEhPzAr_0Xlhcs";

/** MiniSites links from this site carry ?from=linkinbio so visits can be counted. */
export const MINISITES_URL = "https://minisites.codelove.in/?from=linkinbio";

export type HelpNeed = "linkinbio" | "website" | "both";

export const HELP_NEEDS: Array<{ value: HelpNeed; label: string }> = [
  { value: "linkinbio", label: "Link in Bio page" },
  { value: "website", label: "Website" },
  { value: "both", label: "Both" },
];

/** Limits the security rules check; strings are cut to these before sending. */
export const HELP_LIMITS = { name: 80, contact: 120, business: 200, details: 2000 } as const;

export interface HelpRequest {
  name: string;
  contact: string;
  need: HelpNeed;
  business: string;
  details: string;
}

function newId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  let id = "";
  for (const b of bytes) id += chars[b % chars.length];
  return id;
}

const str = (value: string) => ({ stringValue: value });

/** Returns an error message for the person, or null when the request can be sent. */
export function checkHelpRequest(req: HelpRequest): string | null {
  const name = req.name.trim();
  const contact = req.contact.trim();
  if (!name) return "Please enter your name.";
  if (contact.length < 3) return "Please enter your WhatsApp number or email so we can reply.";
  const looksLikeEmail = /\S+@\S+\.\S+/.test(contact);
  const digits = contact.replace(/\D/g, "").length;
  if (!looksLikeEmail && digits < 6) {
    return "Please enter a WhatsApp number (with country code) or an email address.";
  }
  return null;
}

/** Sends one request. Throws an Error with a friendly message when it fails. */
export async function sendHelpRequest(req: HelpRequest): Promise<void> {
  const need: HelpNeed = HELP_NEEDS.some((n) => n.value === req.need) ? req.need : "linkinbio";
  const fields = {
    name: str(req.name.trim().slice(0, HELP_LIMITS.name)),
    contact: str(req.contact.trim().slice(0, HELP_LIMITS.contact)),
    need: str(need),
    business: str(req.business.trim().slice(0, HELP_LIMITS.business)),
    details: str(req.details.trim().slice(0, HELP_LIMITS.details)),
    site: str("linkinbio"),
    page: str(String(window.location.href).slice(0, 300)),
    status: str("new"),
  };
  const body = {
    writes: [
      {
        update: {
          name: `projects/${MINISITES_PROJECT}/databases/(default)/documents/helpRequests/${newId()}`,
          fields,
        },
        currentDocument: { exists: false },
        updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }],
      },
    ],
  };

  let res: Response;
  try {
    res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${MINISITES_PROJECT}/databases/(default)/documents:commit?key=${MINISITES_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );
  } catch {
    throw new Error("Could not reach us. Check your internet connection and try again.");
  }
  if (!res.ok) {
    throw new Error("Sorry, your request could not be sent right now. Please try again in a little while.");
  }
}
