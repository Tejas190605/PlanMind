export function navigate(to: string) {
  if (to === location.pathname + location.search + location.hash) return
  history.pushState({}, '', to)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo({ top: 0, behavior: 'auto' })
}
