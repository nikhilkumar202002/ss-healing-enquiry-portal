import { api, unwrap } from './api'

/*
 * The founder's service catalogue from GET /services (only services they can
 * receive enquiries for), grouped by category. Ids are the API's numeric ids.
 * → { categories: [{ id, name, slug }], services: [{ id, name, category_id }] }
 */
export const catalogService = {
  async get() {
    const rows = unwrap(await api.get('/services'))
    const categories = new Map()
    const services = rows.map((s) => {
      if (s.category && !categories.has(s.category.id)) categories.set(s.category.id, s.category)
      return { id: s.id, name: s.name, category_id: s.category?.id ?? null }
    })
    return { categories: [...categories.values()], services }
  },
}
