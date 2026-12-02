import { CalendarPlus, Eye, Mail, MessageCircle, Pencil, Phone, RefreshCw } from 'lucide-react'
import { callNumber, emailHref, phoneHref, whatsappHref } from '../../utils/contact'

// Menu items for an enquiry row. Contact links only appear when the details are valid.
export function enquiryMenuItems(enquiry, { open, navigate }) {
  return [
    { label: 'View Details', icon: Eye, onClick: () => navigate(`/enquiries/${enquiry.id}`) },
    { label: 'Call', icon: Phone, href: phoneHref(callNumber(enquiry)), separatorBefore: true },
    { label: 'WhatsApp', icon: MessageCircle, href: whatsappHref(enquiry.whatsapp_number), external: true },
    { label: 'Send Email', icon: Mail, href: emailHref(enquiry.email) },
    { label: 'Update Status', icon: RefreshCw, onClick: () => open('status', { enquiry }), separatorBefore: true },
    { label: 'Schedule Follow-up', icon: CalendarPlus, onClick: () => open('schedule', { enquiry }) },
    { label: 'Edit Enquiry', icon: Pencil, onClick: () => open('edit', { enquiry }) },
  ]
}
