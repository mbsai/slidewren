// A ball with one size is round, and the size is its radius. With two or three it is an egg: width, height, depth.
export const isBall = (t) => /^(ball|sphere|circle)$/.test(t?.shape || '')
export const egg = (t) => (isBall(t) && !t.svg && t.size?.length > 1 ? [t.size[0] / 2, t.size[1] / 2, (t.size[2] ?? t.size[1]) / 2] : null)
