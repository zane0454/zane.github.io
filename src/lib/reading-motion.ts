// Use the same units as the opening sequence, but split Markdown lists into rows.
const blocks = [
  '[data-rise]',
  '.text-list[data-flow] > li',
  '.doc-groups.index[data-flow] > section',
  '#content[data-flow] > :is(p, h2, h3, h4, h5, h6, blockquote, figure, table, pre, .astro-code)',
  '#content[data-flow] > :is(ul, ol) > li'
].join(', ')

export function watchReading() {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  const arrival = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
  if (!motion.matches || !('IntersectionObserver' in window) || arrival?.type === 'back_forward')
    return
  if (document.hidden) {
    document.addEventListener('visibilitychange', watchReading, { once: true })
    return
  }
  if (location.hash || window.scrollY > 0) return

  const viewport = document.documentElement.clientHeight
  const pending = Array.from(document.querySelectorAll<HTMLElement>(blocks)).filter((block) => {
    const box = block.getBoundingClientRect()
    return box.height > 0 && box.top >= viewport && !block.matches(':focus-within')
  })
  if (!pending.length) return

  const events = new AbortController()
  const { signal } = events
  let remaining = pending.length
  const settle = (el: HTMLElement) => {
    if (el.dataset.reveal === 'done') return
    el.dataset.reveal = 'done'
    el.style.removeProperty('--pause')
    if (--remaining === 0) {
      observer.disconnect()
      events.abort()
    }
  }
  // Keep the rhythm across separate scroll frames, but never queue a long wait.
  const gap = 120
  const maxPause = 360
  let nextStart = 0
  const observer = new IntersectionObserver(
    (entries) => {
      const arriving = entries.filter((entry) => entry.isIntersecting)
      const now = performance.now()
      let pause = Math.min(maxPause, Math.max(0, nextStart - now))
      const interval = Math.min(gap, (maxPause - pause) / Math.max(1, arriving.length - 1))
      for (const entry of arriving) {
        const el = entry.target as HTMLElement
        if (el.dataset.reveal !== 'waiting') continue
        observer.unobserve(el)
        // A large scroll jump can put a new block straight into the reading line.
        if (
          entry.boundingClientRect.top < window.innerHeight * 0.2 ||
          el.matches(':focus-within, :target')
        ) {
          settle(el)
          continue
        }
        el.style.setProperty('--pause', Math.round(pause) + 'ms')
        el.dataset.reveal = 'reading'
        nextStart = now + pause + gap
        pause += interval
      }
    },
    { rootMargin: '0px 0px -12px 0px' }
  )

  const finish = () => {
    for (const el of pending) settle(el)
  }
  window.addEventListener('pagehide', finish, { signal })
  window.addEventListener('hashchange', finish, { signal })
  motion.addEventListener('change', finish, { signal })
  document.addEventListener(
    'focusin',
    (event) => {
      const el = (event.target as Element).closest<HTMLElement>('[data-reveal]')
      if (el) {
        observer.unobserve(el)
        settle(el)
      }
    },
    { signal }
  )
  document.addEventListener(
    'animationend',
    (event) => {
      const el = event.target as HTMLElement
      if (event.animationName === 'lift-ink' && el.dataset.reveal === 'reading') {
        settle(el)
      }
    },
    { signal }
  )

  for (const el of pending) {
    observer.observe(el)
    el.dataset.reveal = 'waiting'
  }
}
