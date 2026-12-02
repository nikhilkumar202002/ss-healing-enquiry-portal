// Contact links are only produced when the details look valid.

const digitsOnly = (value = '') => value.replace(/\D/g, '')

export const isValidPhone = (value) => {
  if (!value) return false
  const digits = digitsOnly(value)
  return /^\+?[\d\s()-]+$/.test(value.trim()) && digits.length >= 10 && digits.length <= 15
}

export const isValidEmail = (value) => Boolean(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

export const phoneHref = (value) => (isValidPhone(value) ? `tel:${value.replace(/[^\d+]/g, '')}` : null)
export const whatsappHref = (value) => (isValidPhone(value) ? `https://wa.me/${digitsOnly(value)}` : null)
export const emailHref = (value) => (isValidEmail(value) ? `mailto:${value}` : null)

// Best number to call: phone if present, else WhatsApp.
export const callNumber = (enquiry) => enquiry?.phone || enquiry?.whatsapp_number
