/** Pitch pages at /for/<slug>. Add an entry when a spec video exists: put the file in /public/motion/for/<slug>.mp4 (+ .webp poster).
 *  Any other slug still works and shows the reel, with the company name taken from the address. */
export const PITCHES: Record<string, { name: string; video?: boolean; note?: string }> = {
  // notion: { name: "Notion", video: true, note: "A 15-second look at how your AI blocks could move." },
};
export const pitchName = (slug: string) => PITCHES[slug]?.name ?? decodeURIComponent(slug).split(/[-_ ]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ").slice(0, 40);
