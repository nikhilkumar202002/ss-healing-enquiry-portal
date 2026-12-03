import { api, unwrap } from './api'
import { notifyDataChanged } from './dataEvents'

export const notificationService = {
  async list() {
    return unwrap(await api.get('/notifications'))
  },

  async markRead(id) {
    const result = unwrap(await api.patch(`/notifications/${id}/read`))
    notifyDataChanged()
    return result
  },

  // No bulk endpoint is proposed, so mark each unread notification.
  async markAllRead(ids) {
    try {
      await Promise.all(ids.map((id) => api.patch(`/notifications/${id}/read`)))
    } finally {
      notifyDataChanged()
    }
  },
}
