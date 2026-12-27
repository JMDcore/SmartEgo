import { useEffect, useState, type RefObject } from 'react'

export type Controller = {
  index: number
  id: string
  standard: boolean
  axes: number[]
}
export type Point = { x: number, y: number, radius: number }
export type Pair = [Point, Point]
export type Reading = { mean: number, peak: number }
export type Result = [Reading, Reading]
export const standardAxes = [0, 1, 2, 3]

export function sticks(axes: readonly number[], mapping: number[]): Pair | null {
  const values = mapping.map(i => axes[i])
  if (new Set(mapping).size !== 4 || !values.every(v => Number.isFinite(v) && Math.abs(v) <= 1)) return null
  const point = (x: number, y: number) => ({x, y, radius: Math.hypot(x, y)})
  return [point(values[0], values[1]), point(values[2], values[3])]
}

function sameController(a: Controller, b: Controller) {
  return a.index === b.index && a.id === b.id && a.standard === b.standard && a.axes.length === b.axes.length
}

// Gamepad objects can be mutated in place by the browser. Always copy the axes.
function readPads() {
  const devices: Controller[] = []
  for (const pad of navigator.getGamepads()) {
    if (pad?.connected) devices.push({
      index: pad.index, id: pad.id, standard: pad.mapping === 'standard', axes: Array.from(pad.axes),
    })
  }
  return devices
}

export function useGamepads(panel: RefObject<HTMLElement | null>) {
  const [pads, setPads] = useState<Controller[]>([])
  const [error, setError] = useState('')
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (typeof navigator.getGamepads !== 'function') {
      setError(window.isSecureContext ? 'Este navegador no permite leer mandos. Prueba en Chrome o Firefox.'
        : 'Abre la página por HTTPS o en localhost para poder leer el mando.')
      return
    }

    let visible = false, frame = 0, timer = 0, last = -Infinity
    let previous: Controller[] = []
    function poll(time: number) {
      if (!visible || document.hidden) return
      if (time - last >= 16) {
        last = time
        try {
          const next = readPads()
          const changed = next.length !== previous.length || next.some((pad, i) =>
            !sameController(pad, previous[i]) || pad.axes.some((axis, j) => !Object.is(axis, previous[i].axes[j])))
          if (changed) {
            previous = next
            setPads(next)
          }
          setError('')
        } catch {
          previous = []
          setPads([])
          setError('El navegador ha bloqueado el acceso al mando. Abre la web en una pestaña independiente y revisa sus permisos.')
          return
        }
      }
      if (previous.length) frame = requestAnimationFrame(poll)
      else timer = window.setTimeout(() => poll(performance.now()), 300)
    }

    function restart() {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      setActive(visible && !document.hidden)
      last = -Infinity
      poll(performance.now())
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      restart()
    })
    observer.observe(panel.current!)
    function disconnect(event: GamepadEvent) {
      // A new controller can reuse the same slot, even with an identical name.
      previous = previous.filter(p => p.index !== event.gamepad.index)
      setPads(previous)
      restart()
    }
    window.addEventListener('gamepadconnected', restart)
    window.addEventListener('gamepaddisconnected', disconnect)
    document.addEventListener('visibilitychange', restart)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      window.removeEventListener('gamepadconnected', restart)
      window.removeEventListener('gamepaddisconnected', disconnect)
      document.removeEventListener('visibilitychange', restart)
    }
  }, [panel])

  return {pads, active, error}
}

// Read fresh samples even when both sticks return exactly the same value.
// Allow time to release the controller, then average the radial distance
// (opposing directions must never cancel out).
export function measureRest(pad: Controller, mapping: number[], progress: (fraction: number) => void,
  finish: (result: Result | string) => void) {
  const start = performance.now()
  const settle = 700, duration = 2500
  let frame = 0, count = 0, last = start, origin: Pair | null = null
  const values: Result = [{mean: 0, peak: 0}, {mean: 0, peak: 0}]
  function sample() {
    const now = performance.now()
    if (document.hidden || now - last > 400) return finish('Prueba interrumpida. Vuelve a medir con la pestaña activa.')
    last = now
    let current: Controller | undefined
    try {
      current = readPads().find(p => sameController(p, pad))
    } catch {
      return finish('Se ha perdido el acceso al mando.')
    }
    const pair = current && sticks(current.axes, mapping)
    if (!pair) return finish('Se ha perdido la señal del mando.')
    const elapsed = now - start - settle
    if (elapsed >= 0) {
      const baseline = origin ??= pair
      if (pair.some(({x,y,radius}, i) => radius >= .4 || Math.hypot(x - baseline[i].x, y - baseline[i].y) > .20)) {
        return finish('Movimiento amplio durante la prueba. Suelta los sticks y vuelve a medir.')
      }
      count++
      pair.forEach(({radius}, i) => {
        values[i].mean += (radius - values[i].mean) / count
        values[i].peak = Math.max(values[i].peak, radius)
      })
      if (elapsed >= duration) return finish(values)
      progress(elapsed / duration)
    }
    frame = requestAnimationFrame(sample)
  }
  frame = requestAnimationFrame(sample)
  return () => cancelAnimationFrame(frame)
}
