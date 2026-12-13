export const BASE_PATH = '/zane.github.io'

export const withBase = (path = '/') => {
  if (/^(?:[a-z]+:|#|\/\/)/i.test(path)) return path
  const [pathname] = path.split(/[?#]/, 1)
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
  const url =
    normalized === BASE_PATH || normalized.startsWith(BASE_PATH + '/')
      ? normalized
      : BASE_PATH + normalized
  // Pages serves directory indexes. Link directly, without a redirect before the entrance.
  const directory = url === BASE_PATH || (!url.endsWith('/') && !/\.[^/]+$/.test(url))
  return url + (directory ? '/' : '') + path.slice(pathname.length)
}
