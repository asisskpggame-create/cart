/** Test the physical pilot only on the Shamse single-flap envelope. */
export function isRoyalPaperPilot(slug: string, style: string, gate: boolean): boolean {
  return slug === 'royal-persian-wedding' && style === 'ROYAL_WAX_SEAL' && !gate;
}

/** Lift the intact photograph/custom wax before it disappears; return to its exact resting pose. */
export function royalSealPose(released: boolean, reducedMotion: boolean) {
  const lifted = released && !reducedMotion;
  return { x: lifted ? 9 : 0, y: lifted ? -23 : 0, rotation: lifted ? -18 : 0,
    rotationX: lifted ? -19 : 0, scale: lifted ? 1.12 : 1, transformPerspective: 650 };
}