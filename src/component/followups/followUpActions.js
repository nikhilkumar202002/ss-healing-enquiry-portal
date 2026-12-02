import { CalendarClock, CircleCheck, CircleX, Eye, Mail, MessageCircle, Phone } from 'lucide-react'
import { callNumber, emailHref, phoneHref, whatsappHref } from '../../utils/contact'

// Menu items for a follow-up row (followUp includes its `enquiry`).
export function followUpMenuItems(followUp, { open, navigate }) {
  const pending = followUp.status === 'pending'
  const { enquiry } = followUp
  return [
    { label: 'View Enquiry', icon: Eye, onClick: () => navigate(`/enquiries/${followUp.enquiry_id}`) },
    { label: 'Call Client', icon: Phone, href: phoneHref(callNumber(enquiry)), separatorBefore: true },
    { label: 'WhatsApp Client', icon: MessageCircle, href: whatsappHref(enquiry.whatsapp_number), external: true },
    { label: 'Email Client', icon: Mail, href: emailHref(enquiry.email) },
    pending && { label: 'Mark as Completed', icon: CircleCheck, onClick: () => open('complete', { followUp }), separatorBefore: true },
    pending && { label: 'Reschedule', icon: CalendarClock, onClick: () => open('reschedule', { followUp }) },
    pending && { label: 'Cancel', icon: CircleX, onClick: () => open('cancel', { followUp }), danger: true, separatorBefore: true },
  ].filter(Boolean)
}
