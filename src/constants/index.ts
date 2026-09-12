import type {
  BookingStatus,
  ConsultationType,
  NailArtCategory,
  Role,
  SkinToneId,
  Weekday,
} from '../types'

export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  DESIGNER: 'DESIGNER',
} as const satisfies Record<string, Role>

export const CONSULTATION_TYPES = {
  CHAT: 'CHAT',
  VOICE: 'VOICE',
  VIDEO: 'VIDEO',
} as const satisfies Record<string, ConsultationType>

export const BOOKING_STATUSES = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  NO_SHOW: 'NO_SHOW',
} as const satisfies Record<string, BookingStatus>

export const NAIL_ART_CATEGORIES: NailArtCategory[] = [
  'Minimal',
  'Elegant',
  'Trendy',
  'Glitter',
  'Bridal',
  'Party',
]

export const SKIN_TONE_IDS: SkinToneId[] = ['fair', 'light', 'medium', 'tan', 'deep']

export const WEEKDAYS: Weekday[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]

export const WEEKDAY_LABELS: Record<Weekday, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
}

export const CONSULTATION_LABELS: Record<ConsultationType, string> = {
  CHAT: 'Chat',
  VOICE: 'Voice Call',
  VIDEO: 'Video Call',
}

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  REJECTED: 'Declined',
  CANCELLED: 'Cancelled',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  NO_SHOW: 'No show',
}

export const DURATION_OPTIONS = [15, 30, 45, 60] as const

export const SERVICE_FEE_INR = 49

export const DEMO_PASSWORD = 'demo1234'

export const CUSTOMER_DEMO_EMAIL = 'aisha@stylesphere.app'
export const DESIGNER_DEMO_EMAIL = 'meera.kapoor@stylesphere.app'

export const SPECIALTIES = [
  'Bridal Fashion',
  'Personal Styling',
  'Celebrity Styling',
  'Western Wear',
  'Traditional Wear',
  'Evening Wear',
  'Sustainable Fashion',
  'Occasion Wear',
  'Party Styling',
  'Wardrobe Consultation',
  'Event Styling',
] as const

export const DISCOVERY_CATEGORIES = [
  { id: 'personal', label: 'Personal Styling', specialty: 'Personal Styling' },
  { id: 'bridal', label: 'Bridal Styling', specialty: 'Bridal Fashion' },
  { id: 'celebrity', label: 'Celebrity Styling', specialty: 'Celebrity Styling' },
  { id: 'traditional', label: 'Traditional Wear', specialty: 'Traditional Wear' },
  { id: 'western', label: 'Western Wear', specialty: 'Western Wear' },
  { id: 'party', label: 'Party Styling', specialty: 'Party Styling' },
  { id: 'wardrobe', label: 'Wardrobe Consultation', specialty: 'Wardrobe Consultation' },
  { id: 'event', label: 'Event Styling', specialty: 'Event Styling' },
] as const
