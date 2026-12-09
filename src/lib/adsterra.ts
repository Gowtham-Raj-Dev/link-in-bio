/**
 * Adsterra banner ads + optional Social Bar for linkinbio.codelove.in.
 *
 * - Banner ads render inside sandboxed iframes (see components/ads/AdSlot.tsx) so they never
 *   redirect the page or cover controls.
 * - Never shown on public user bio pages (/u/<username>), inside iframes, or with ?ads=off.
 * - To turn off the Social Bar anytime, set `socialBarEnabled: false`.
 * - To turn off all Adsterra ads, set `enabled: false`.
 */
export const ADSTERRA = {
  enabled: true,
  /** Set to false anytime to remove the Social Bar script cleanly. */
  socialBarEnabled: true,
  socialBarSrc: "https://bauval.org/14/92619146dec1ed7ba7fe8104d3adb3ec",
  banners: {
    "728x90": "2370298bd8eb3a64ddadfd0b63342458",
    "468x60": "b5e98af4b50d44e0def332f7a77f73d5",
    "320x50": "2c943ff010d8b869fea06a1c7e3d8ed2",
    "300x250": "e74b490e825f7c544546529fc9957843",
    "160x600": "7183d5014e53ee6d232b06d27c49d3f4",
    "160x300": "d7059086b07ccff247ff4c28d69f18c0",
  },
  bannerHost: "https://bauval.org/22/",
} as const;

export type BannerSize = keyof typeof ADSTERRA.banners;
