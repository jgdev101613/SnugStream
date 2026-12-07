/**
 * Device capability flags.
 */
export const COARSE=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches;
