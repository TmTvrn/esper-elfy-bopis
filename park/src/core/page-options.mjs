// The switches in the page's address, such as ?still. They are read as plain text, so ?still&whole works too.
const has = word => globalThis.location?.search.includes(word) ?? false
export const STILL = has('still') // one steady picture of the best quality: for captures and proofs
export const WHOLE = has('whole') // draws everything, seen or not: for comparisons
export const FAT = has('fat') // keeps the page's second copy of textures and shapes
