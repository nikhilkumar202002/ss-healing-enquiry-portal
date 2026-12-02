import { api, unwrap, USE_MOCK_DATA, loadMock } from './api'

const mock = async () => (await loadMock()).profile

export const profileService = {
  async get() {
    if (USE_MOCK_DATA) return (await mock()).get()
    return unwrap(await api.get('/profile'))
  },

  // `photo` is a File (or undefined to keep the current one).
  async update({ name, phone, designation, photo, photoPreview }) {
    if (USE_MOCK_DATA) {
      return (await mock()).update({ name, phone, designation, profile_image: photo ? photoPreview : undefined })
    }
    const form = new FormData()
    form.append('_method', 'PUT') // Laravel reads multipart PUT through method spoofing.
    form.append('name', name)
    form.append('phone', phone ?? '')
    form.append('designation', designation ?? '')
    if (photo) form.append('profile_image', photo)
    return unwrap(await api.post('/profile', form))
  },

  async changePassword({ current_password, password, password_confirmation }) {
    if (USE_MOCK_DATA) return (await mock()).changePassword()
    return unwrap(await api.put('/profile/password', { current_password, password, password_confirmation }))
  },
}
