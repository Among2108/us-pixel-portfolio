export const minimumSceneryTileWidth = 750
export const groundRepeat = 192

// Mirror pairs of landscape tiles share an exact edge. The ground art has
// its own short, seamless period and scrolls at the full travel speed.
export const railOffset = (travel: number, period: number) =>
  -(((travel % period) + period) % period)

export function bindScenery(screen: HTMLElement, tileWidth: number) {
  const period = Math.max(minimumSceneryTileWidth, tileWidth) * 2
  const rails: Array<{ node: HTMLElement | SVGElement; speed: number; repeat: number }> = []
  const attach = (selector: string, speed: number, repeat = period) => {
    const node = screen.querySelector<HTMLElement | SVGElement>(selector)
    if (node) rails.push({ node, speed, repeat })
    return node
  }
  attach('.cloud-strip', .15)
  attach('.far-strip', .24)
  attach('.near-strip', .38)
  attach('.woods-strip', .66)
  attach('.grass-strip', 1)
  attach('.biome-rail.distant', .27)
  attach('.biome-rail.foreground', .67)
  attach('.particle-strip', .041)
  attach('.ground-track', 1, groundRepeat)?.style.setProperty('--repeat-width', groundRepeat + 'px')
  // Single landmarks follow their chapter rather than wrapping with rails.
  attach('.sun', .09, 0)
  attach('.rainbow-arc', .1, 0)
  attach('.signal-tower', .55, 0)

  return (distance: number, landmarkDistance: number, reduced: boolean) => {
    for (const { node, speed, repeat } of rails) {
      const x = repeat ? railOffset(distance * speed, repeat) : -landmarkDistance * speed
      node.style.transform = reduced ? 'none' : `translate3d(${x}px,0,0)`
    }
  }
}
