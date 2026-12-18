// Smooth multi-stop elliptical radial vignette + lower linear dissolve SVG mask
// Keeps hair, face, and upper shoulders crystal clear while dissolving gently outward.
const SMOOTH_VIGNETTE_SVG = [
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'>",
  "<defs>",
  "<radialGradient id='r' cx='50%' cy='41%' r='54%'>",
  "<stop offset='0%' stop-color='#000' stop-opacity='1'/>",
  "<stop offset='48%' stop-color='#000' stop-opacity='1'/>",
  "<stop offset='62%' stop-color='#000' stop-opacity='0.92'/>",
  "<stop offset='74%' stop-color='#000' stop-opacity='0.68'/>",
  "<stop offset='85%' stop-color='#000' stop-opacity='0.34'/>",
  "<stop offset='93%' stop-color='#000' stop-opacity='0.10'/>",
  "<stop offset='100%' stop-color='#000' stop-opacity='0'/>",
  "</radialGradient>",
  "<linearGradient id='v' x1='0' y1='0' x2='0' y2='1'>",
  "<stop offset='0%' stop-color='#fff' stop-opacity='1'/>",
  "<stop offset='66%' stop-color='#fff' stop-opacity='1'/>",
  "<stop offset='79%' stop-color='#fff' stop-opacity='0.68'/>",
  "<stop offset='90%' stop-color='#fff' stop-opacity='0.22'/>",
  "<stop offset='97%' stop-color='#fff' stop-opacity='0'/>",
  "<stop offset='100%' stop-color='#fff' stop-opacity='0'/>",
  "</linearGradient>",
  "<mask id='vm'><rect width='400' height='500' fill='url(%23v)'/></mask>",
  "</defs>",
  "<rect width='400' height='500' fill='url(%23r)' mask='url(%23vm)'/>",
  "</svg>",
].join('')

function encodeSvgUrl(svg) {
  const encoded = svg
    .replace(/</g, '%3C')
    .replace(/>/g, '%3E')
    .replace(/#/g, '%23')
  return `url("data:image/svg+xml,${encoded}")`
}

const STIPPLE_GRAIN_SVG = [
  "<svg xmlns='http://www.w3.org/2000/svg' width='6' height='6' viewBox='0 0 6 6'>",
  "<circle cx='1.5' cy='1.5' r='0.65' fill='#000' fill-opacity='0.12'/>",
  "<circle cx='4.5' cy='4.5' r='0.65' fill='#000' fill-opacity='0.12'/>",
  "</svg>",
].join('')

export const PORTRAIT_SMOOTH_MASK_URI = encodeSvgUrl(SMOOTH_VIGNETTE_SVG)
export const PORTRAIT_PIXEL_MASK_URI = PORTRAIT_SMOOTH_MASK_URI
export const PORTRAIT_STIPPLE_OVERLAY_URI = encodeSvgUrl(STIPPLE_GRAIN_SVG)
