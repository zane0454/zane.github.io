export const BASE_PATH = '/zane.github.io'

export const withBase = (path = '/') => {
  if (/^(?:[a-z]+:|#|\/\/)/i.test(path) || path.startsWith(BASE_PATH + '/')) return path
  const normalized = path.startsWith('/') ? path : `/${path}`
  return normalized === '/' ? `${BASE_PATH}/` : `${BASE_PATH}${normalized}`
}
