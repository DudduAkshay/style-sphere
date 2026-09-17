import type {
  BookingStatus,
  ComplexionId,
  ConsultationType,
  NailArtCategory,
  PaymentMethod,
  Role,
  SkinToneId,
  StylePreferenceId,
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

export const AI_FASHION_ASSISTANT_ID = 'ai_fashion_assistant'

export const FASHION_ORDER_STATUSES = [
  'NEW',
  'ACCEPTED',
  'DESIGNING',
  'AWAITING_APPROVAL',
  'IN_PROGRESS',
  'READY',
  'COMPLETED',
  'CANCELLED',
] as const

export const FASHION_ORDER_STATUS_LABELS: Record<(typeof FASHION_ORDER_STATUSES)[number], string> = {
  NEW: 'New',
  ACCEPTED: 'Accepted',
  DESIGNING: 'Designing',
  AWAITING_APPROVAL: 'Awaiting Customer Approval',
  IN_PROGRESS: 'In Progress',
  READY: 'Ready',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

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

export const COMPLEXIONS: { id: ComplexionId; label: string; hint: string; hex: string }[] = [
  { id: 'fair', label: 'Fair', hint: 'Porcelain to ivory', hex: '#F3D7C6' },
  { id: 'light', label: 'Light', hint: 'Beige with a warm glow', hex: '#E6B89C' },
  { id: 'medium', label: 'Medium', hint: 'Golden or light brown', hex: '#C88B63' },
  { id: 'wheatish', label: 'Wheatish', hint: 'Warm dusky undertone', hex: '#B07A4A' },
  { id: 'tan', label: 'Tan', hint: 'Deep caramel', hex: '#A66A42' },
  { id: 'deep', label: 'Deep', hint: 'Rich espresso', hex: '#6B3B24' },
]

export const STYLE_PREFERENCES: { id: StylePreferenceId; label: string; hint: string }[] = [
  { id: 'casual', label: 'Casual', hint: 'Everyday comfort' },
  { id: 'work', label: 'Work & formal', hint: 'Office and meetings' },
  { id: 'traditional', label: 'Traditional', hint: 'Ethnic and festive' },
  { id: 'western', label: 'Western', hint: 'Contemporary silhouettes' },
  { id: 'bridal', label: 'Bridal', hint: 'Wedding and trousseau' },
  { id: 'party', label: 'Party & evening', hint: 'Nights out' },
  { id: 'minimal', label: 'Minimal', hint: 'Clean and quiet luxury' },
  { id: 'street', label: 'Street', hint: 'Bold and trend-led' },
  { id: 'sustainable', label: 'Sustainable', hint: 'Conscious fabrics' },
  { id: 'vacation', label: 'Vacation', hint: 'Travel and resort' },
]

export const STYLE_TO_SPECIALTIES: Record<StylePreferenceId, readonly string[]> = {
  casual: ['Personal Styling', 'Wardrobe Consultation'],
  work: ['Personal Styling', 'Western Wear', 'Wardrobe Consultation'],
  traditional: ['Traditional Wear', 'Occasion Wear', 'Bridal Fashion'],
  western: ['Western Wear', 'Personal Styling'],
  bridal: ['Bridal Fashion', 'Traditional Wear'],
  party: ['Party Styling', 'Evening Wear', 'Event Styling'],
  minimal: ['Personal Styling', 'Western Wear'],
  street: ['Western Wear', 'Celebrity Styling'],
  sustainable: ['Sustainable Fashion', 'Personal Styling'],
  vacation: ['Occasion Wear', 'Western Wear', 'Party Styling'],
}

export const CONSULTATION_PACKAGES: {
  id: string
  type: ConsultationType
  duration: number
  name: string
  blurb: string
}[] = [
  { id: 'pkg-chat-15', type: 'CHAT', duration: 15, name: 'Quick Chat', blurb: 'Send photos and get fast notes' },
  { id: 'pkg-chat-30', type: 'CHAT', duration: 30, name: 'Style Chat', blurb: 'A written plan for your look' },
  { id: 'pkg-voice-20', type: 'VOICE', duration: 20, name: 'Voice Styling', blurb: 'Talk through your closet live' },
  { id: 'pkg-voice-40', type: 'VOICE', duration: 40, name: 'Wardrobe Call', blurb: 'A deeper voice consult' },
  { id: 'pkg-video-30', type: 'VIDEO', duration: 30, name: 'Video Session', blurb: 'Live try-on and camera advice' },
  { id: 'pkg-video-60', type: 'VIDEO', duration: 60, name: 'Premium Video', blurb: 'Full occasion-ready edit' },
]

export const PAYMENT_METHODS: { id: PaymentMethod; label: string; hint: string }[] = [
  { id: 'UPI', label: 'UPI', hint: 'GPay, PhonePe, Paytm, BHIM' },
  { id: 'CARD', label: 'Credit / Debit card', hint: 'Visa, Mastercard, RuPay' },
  { id: 'NETBANKING', label: 'Net banking', hint: 'All major Indian banks' },
  { id: 'WALLET', label: 'Wallet', hint: 'Paytm, Amazon Pay, Mobikwik' },
]

export const BANKS = ['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Mahindra', 'Yes Bank'] as const
export const WALLETS = ['Paytm', 'Amazon Pay', 'Mobikwik', 'Freecharge'] as const
export const DESIGNER_LANGUAGES = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Marathi', 'Gujarati', 'Bengali', 'Punjabi'] as const
