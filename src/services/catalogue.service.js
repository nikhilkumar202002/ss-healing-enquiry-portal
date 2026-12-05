import { api, unwrap } from './api'
import { notifyDataChanged } from './dataEvents'

/*
 * Service catalogue management (GET/PUT/POST/DELETE /catalogue/...).
 * Unlike GET /services (catalog.service.js), this sees the whole catalogue:
 * inactive categories and services, and services without a founder.
 */

// API category (with services) → the shape the services screen uses.
const toCategory = (c) => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  description: c.description,
  is_active: c.is_active,
  services: (c.services ?? []).map(toService),
})

export const toService = (s) => ({
  id: s.id,
  category_id: s.service_category_id,
  name: s.name,
  slug: s.slug,
  description: s.description,
  is_active: s.is_active,
  founders: s.founders ?? [],
})

const toCategoryPayload = ({ name, slug, description, is_active }) => ({
  name: name.trim(),
  ...(slug?.trim() && { slug: slug.trim() }),
  description: description?.trim() || null,
  is_active,
})

const toServicePayload = ({ category_id, name, slug, description, is_active, founder_ids }) => ({
  service_category_id: Number(category_id),
  name: name.trim(),
  ...(slug?.trim() && { slug: slug.trim() }),
  description: description?.trim() || null,
  is_active,
  founder_ids: founder_ids.map(Number),
})

async function write(promise) {
  try {
    return unwrap(await promise)
  } finally {
    notifyDataChanged()
  }
}

export const catalogueService = {
  // The whole catalogue in display order: [{ ...category, services: [...] }].
  async get() {
    return unwrap(await api.get('/catalogue')).map(toCategory)
  },

  // Every founder account: [{ id, name, designation, is_active, service_ids }].
  async founders() {
    return unwrap(await api.get('/catalogue/founders'))
  },

  createCategory(values) {
    return write(api.post('/catalogue/categories', toCategoryPayload(values)))
  },

  updateCategory(id, values) {
    return write(api.put(`/catalogue/categories/${id}`, toCategoryPayload(values)))
  },

  setCategoryActive(id, is_active) {
    return write(api.put(`/catalogue/categories/${id}`, { is_active }))
  },

  // Only empty categories can be deleted (the API answers 422 otherwise).
  deleteCategory(id) {
    return write(api.delete(`/catalogue/categories/${id}`))
  },

  createService(values) {
    return write(api.post('/catalogue/services', toServicePayload(values)))
  },

  // Changing the category moves the service to the end of that category.
  updateService(id, values) {
    return write(api.put(`/catalogue/services/${id}`, toServicePayload(values)))
  },

  setServiceActive(id, is_active) {
    return write(api.put(`/catalogue/services/${id}`, { is_active }))
  },

  // Services with enquiries cannot be deleted (422); deactivate them instead.
  deleteService(id) {
    return write(api.delete(`/catalogue/services/${id}`))
  },

  /*
   * Saves the complete order: every category, each with every one of its
   * services. The API rejects a partial picture, so always pass the full tree.
   */
  async arrange(categories) {
    const payload = { categories: categories.map((c) => ({ id: c.id, service_ids: c.services.map((s) => s.id) })) }
    return (await write(api.put('/catalogue/arrangement', payload))).map(toCategory)
  },
}
