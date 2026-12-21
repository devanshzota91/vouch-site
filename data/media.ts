/**
 * Every media file the site uses, in one place.
 * Files live in public/media/ and are served from /media/... at runtime.
 * To add one: put the file in public/media/ and add an entry here.
 */
export const media = {
  /** Opening video behind the home page intro. Optional: the intro falls back to a dark background without it. */
  intro: "/media/intro.mp4",
} as const;

export type MediaKey = keyof typeof media;
