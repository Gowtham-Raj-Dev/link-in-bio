/**
 * Ads & analytics settings for linkinbio.codelove.in — change the IDs here; leave one empty to turn it off.
 */

/** Google AdSense publisher ID, e.g. "ca-pub-1234567890123456". */
// Off while this site runs AdMaven (lib/admaven.ts): Google doesn't allow AdSense on pages with a popunder, and a violation
// would count against codelove.in's account. To go back, switch AdMaven off first, then put "ca-pub-1282068947061740" here.
export const ADSENSE_CLIENT: string = "";

/**
 * Google Analytics 4 measurement ID, e.g. "G-XXXXXXXXXX". Used only when the Firebase one
 * (NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID) isn't set at build time, so visits are never counted twice.
 */
export const GA_MEASUREMENT_ID: string = process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ? "" : "G-FSKCYF73PT";
