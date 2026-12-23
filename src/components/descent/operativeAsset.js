/**
 * The hanging operative photo (transparent WebP, built by scripts/prepare-operative.cjs).
 * All anchor points are fractions of the cropped image so the figure can be swapped
 * for a re-shot image by updating this file only.
 */
export const OPERATIVE = {
  src: {
    hd: '/assets/operative/operative-1320.webp',
    sd: '/assets/operative/operative-760.webp',
  },
  /** Cropped pixel size (aspect ratio source of truth). */
  width: 1317,
  height: 848,
  /** Where the rope leaves the top edge of the image — the CSS rope continues from here. */
  ropeX: 0.6564,
  /** Rope thickness in image pixels, so the CSS rope matches the photographed one. */
  ropeWidth: 13,
  /** Laptop base: lands on the workstation desk at the end of the descent. */
  laptop: { left: 0.039, right: 0.3, bottom: 0.996 },
  /** Body mass centre — cursor proximity and laser light are measured from here. */
  centre: { x: 0.547, y: 0.607 },
}

export const ASPECT = OPERATIVE.height / OPERATIVE.width

/** srcset so phones fetch the 760 px file and desktops the full-resolution one. */
export const OPERATIVE_SRCSET = `${OPERATIVE.src.sd} 760w, ${OPERATIVE.src.hd} 1317w`
