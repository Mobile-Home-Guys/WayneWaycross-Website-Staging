/**
 * The cabinet door each Live Oak cabinet finish comes with.
 *
 * The designer repaints a home's own photograph, so its cabinets keep the
 * doors that home was photographed with: pick Lilly White on a home shot
 * with raised-panel oak and the photo shows white raised panels, while
 * Lilly White is built with a shaker door. So every cabinet finish names
 * its real door and shows it, cut from Live Oak's own decor board and
 * matched against the real kitchens on this site's upgrades page (checked
 * Dec 4, 2026). The same doors are used on the Westgate Home Center site,
 * which sells from the same plant.
 */
export type Door = {
  /** The door as a buyer would say it. */
  style: string;
  /** The door cut from the plant's board, as a path under `public/`. */
  image: string;
};

const DOORS: Record<string, Door> = {
  "grizzly-oak": { style: "Raised-panel door in rustic knotty oak", image: "/designer/doors/grizzly-oak.webp" },
  "lilly-white": { style: "Shaker door, painted white", image: "/designer/doors/lilly-white.webp" },
  olive: { style: "Shaker door, painted sage green", image: "/designer/doors/olive.webp" },
};

/** The door for a cabinet finish id, if the board shows one. */
export const doorFor = (finishId: string): Door | undefined => DOORS[finishId];
