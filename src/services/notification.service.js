import { api, unwrap, USE_MOCK_DATA, loadMock } from './api'
import { notifyDataChanged } from './dataEvents'

const mock = async () => (await loadMock()).notifications

export const notificationService = {
  async list() {
    if (USE_MOCK_DATA) return (await mock()).list()
    return unwrap(await api.get('/notifications'))
  },

  async markRead(id) {
    const result = USE_MOCK_DATA ? await (await mock()).markRead(id) : unwrap(await api.patch(`/notifications/${id}/read`))
    notifyDataChanged()
    return result
  },

  // No bulk endpoint is proposed, so mark each unread notification.
  async markAllRead(ids) {
    try {
      if (USE_MOCK_DATA) {
        const m = await mock()
        await Promise.all(ids.map((id) => m.markRead(id)))
      } else {
        await Promise.all(ids.map((id) => api.patch(`/notifications/${id}/read`)))
      }
    } finally {
      notifyDataChanged()
    }
  },
}
