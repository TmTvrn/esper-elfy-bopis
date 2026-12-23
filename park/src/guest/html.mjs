// Small helpers for the page round the park.
export const escapeHtml = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c])
export const byId = id => document.getElementById(id)
export const element = (tag, attrs = {}, html = '') => {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v)
  e.innerHTML = html
  return e
}
