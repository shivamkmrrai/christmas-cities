/* WEATHER: the look of every weather, shared by all cities */
/* Every weather is one row of numbers. Change these to taste. */
export const WEATHER = {
  sunny:     { sun: [30, 25, 10], sunC: 0xffe6c0, sunI: 6.8, sky: 0xb9d2f5, gnd: 0xa88f74, hemi: .5, env: .34, top: 0x9fb6d0, bot: 0xdfe6ec, exp: .86, snow: 0, wet: 0, rain: 0, snowfall: 0, storm: 0, night: 0, cloud: .75, clouds: .5, grey: 0, leaf: 1, rainbow: 1, bloom: .1, ink: 0, amb: 1 },
  sunset:    { sun: [-29, 14.5, 23], sunC: 0xffab66, sunI: 6.9, sky: 0xa9a0d0, gnd: 0xb07a5c, hemi: .85, env: .55, top: 0x6f6a9c, bot: 0xf5b183, exp: 1.08, snow: 0, wet: .12, rain: 0, snowfall: 0, storm: 0, night: .42, cloud: 0, clouds: .7, grey: .1, leaf: .8, rainbow: 0, bloom: .32, ink: 1, amb: .8, warm: 1 },
  rain:      { sun: [18, 36, 14], sunC: 0xb9c8dc, sunI: 1.5, sky: 0xa3b4c8, gnd: 0x6d7078, hemi: 1.5, env: .75, top: 0x465361, bot: 0x7f8c99, exp: 1.12, snow: 0, wet: 1, rain: 1, snowfall: 0, storm: 1, night: .45, cloud: 0, clouds: 1, grey: 1, leaf: .7, rainbow: 0, bloom: .3, ink: 1, amb: .5 },
  snow:      { sun: [24, 27, 16], sunC: 0xf0f2ff, sunI: 1.9, sky: 0xd5e0ee, gnd: 0xa9b1bc, hemi: 1.05, env: .5, top: 0x7f8fa1, bot: 0xb9c5cf, exp: .9, snow: .92, wet: 0, rain: 0, snowfall: .85, storm: .12, night: .22, cloud: 0, clouds: .75, grey: .35, leaf: 0, rainbow: 0, bloom: .16, ink: 0, amb: .95 },
  christmas: { sun: [22, 30, 20], sunC: 0x9db8ee, sunI: 1.15, sky: 0x46639a, gnd: 0x2a2632, hemi: .62, env: .13, top: 0x070a16, bot: 0x1c2740, exp: 1.1, snow: .8, wet: .35, rain: 0, snowfall: .38, storm: 0, night: 1, cloud: 0, clouds: 0, grey: .5, leaf: 0, rainbow: 0, bloom: .34, ink: 1, amb: .34 }
};
