import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { IncomingCallHost } from './components/calls/IncomingCallHost'
import { ToastHost } from './components/ui/ToastHost'
import { AuthLayout } from './layouts/AuthLayout'
import { CustomerShell } from './layouts/CustomerShell'
import { DesignerShell } from './layouts/DesignerShell'
import { HydrationGate } from './layouts/HydrationGate'
import { LoginPage } from './pages/auth/LoginPage'
import { SignupPage } from './pages/auth/SignupPage'
import { WelcomePage } from './pages/auth/WelcomePage'
import { VoiceCallPage } from './pages/calls/VoiceCallPage'
import { VideoCallPage } from './pages/calls/VideoCallPage'
import { BookConsultationPage } from './pages/customer/BookConsultationPage'
import { BookingConfirmedPage } from './pages/customer/BookingConfirmedPage'
import { BookingDetailPage } from './pages/customer/BookingDetailPage'
import { BookingReviewPage } from './pages/customer/BookingReviewPage'
import { BookingsPage } from './pages/customer/BookingsPage'
import { ChatPage } from './pages/customer/ChatPage'
import { DesignerProfilePage } from './pages/customer/DesignerProfilePage'
import { DesignersPage } from './pages/customer/DesignersPage'
import { ExplorePage } from './pages/customer/ExplorePage'
import { FavoritesPage } from './pages/customer/FavoritesPage'
import { HomePage } from './pages/customer/HomePage'
import { CustomerMessagesPage } from './pages/customer/MessagesPage'
import { NotificationsPage } from './pages/customer/NotificationsPage'
import { ProfilePage } from './pages/customer/ProfilePage'
import { SearchPage } from './pages/customer/SearchPage'
import { PaymentCheckoutPage } from './pages/customer/PaymentCheckoutPage'
import { PersonaDetailsPage } from './pages/customer/PersonaDetailsPage'
import { AvailabilityPage } from './pages/designer/AvailabilityPage'
import { DashboardPage } from './pages/designer/DashboardPage'
import { DesignerBookingDetailPage } from './pages/designer/DesignerBookingDetailPage'
import { DesignerBookingsPage } from './pages/designer/DesignerBookingsPage'
import { DesignerChatPage } from './pages/designer/DesignerChatPage'
import { DesignerClientProfilePage } from './pages/designer/DesignerClientProfilePage'
import { DesignerClientsPage } from './pages/designer/DesignerClientsPage'
import { DesignerNotificationsPage } from './pages/designer/DesignerNotificationsPage'
import { DesignerOnboardingPage } from './pages/designer/DesignerOnboardingPage'
import { DesignerOrderDetailPage } from './pages/designer/DesignerOrderDetailPage'
import { DesignerOrdersPage } from './pages/designer/DesignerOrdersPage'
import { DesignerProfileManagePage } from './pages/designer/DesignerProfilePage'
import { DesignerReviewsPage } from './pages/designer/DesignerReviewsPage'
import { DesignerSettingsPage } from './pages/designer/DesignerSettingsPage'
import { EarningsPage } from './pages/designer/EarningsPage'
import { MessagesPage } from './pages/designer/MessagesPage'
import { RequestsPage } from './pages/designer/RequestsPage'
import { GuestOnly, RequireAuth, RequireCustomerPersona, RequireDesignerPersona, RequireRole, RoleHomeRedirect } from './routes/guards'

export default function App() {
  return (
    <HydrationGate>
      <BrowserRouter>
        <ToastHost />
        <IncomingCallHost />
        <Routes>
          <Route element={<GuestOnly />}>
            <Route element={<AuthLayout />}>
              <Route path="/" element={<WelcomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
            </Route>
          </Route>

          <Route element={<RequireAuth />}>
            <Route path="/" element={<RoleHomeRedirect />} />

            <Route element={<RequireRole role="CUSTOMER" />}>
              <Route path="/onboarding" element={<PersonaDetailsPage />} />
              <Route element={<RequireCustomerPersona />}>
              <Route element={<CustomerShell />}>
                <Route path="/home" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/messages" element={<CustomerMessagesPage />} />
                <Route path="/designers" element={<DesignersPage />} />
                <Route path="/designers/:designerId" element={<DesignerProfilePage />} />
                <Route path="/designers/:designerId/book" element={<BookConsultationPage />} />
                <Route path="/designers/:designerId/review" element={<BookingReviewPage />} />
                <Route path="/designers/:designerId/pay" element={<PaymentCheckoutPage />} />
                <Route path="/bookings" element={<BookingsPage />} />
                <Route path="/bookings/:bookingId" element={<BookingDetailPage />} />
                <Route path="/bookings/:bookingId/confirmed" element={<BookingConfirmedPage />} />
                <Route path="/bookings/:bookingId/pay" element={<Navigate to=".." replace />} />
                <Route path="/chat/:bookingId" element={<ChatPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
              <Route path="/call/voice/:bookingId" element={<VoiceCallPage role="CUSTOMER" />} />
              <Route path="/call/video/:bookingId" element={<VideoCallPage role="CUSTOMER" />} />
              </Route>
            </Route>

            <Route element={<RequireRole role="DESIGNER" />}>
              <Route path="/designer/onboarding" element={<DesignerOnboardingPage />} />
              <Route element={<RequireDesignerPersona />}>
              <Route element={<DesignerShell />}>
                <Route path="/designer" element={<DashboardPage />} />
                <Route path="/designer/bookings" element={<DesignerBookingsPage />} />
                <Route path="/designer/bookings/:bookingId" element={<DesignerBookingDetailPage />} />
                <Route path="/designer/requests" element={<RequestsPage />} />
                <Route path="/designer/messages" element={<MessagesPage />} />
                <Route path="/designer/messages/:bookingId" element={<DesignerChatPage />} />
                <Route path="/designer/orders" element={<DesignerOrdersPage />} />
                <Route path="/designer/orders/:orderId" element={<DesignerOrderDetailPage />} />
                <Route path="/designer/clients" element={<DesignerClientsPage />} />
                <Route path="/designer/clients/:clientId" element={<DesignerClientProfilePage />} />
                <Route path="/designer/reviews" element={<DesignerReviewsPage />} />
                <Route path="/designer/notifications" element={<DesignerNotificationsPage />} />
                <Route path="/designer/settings" element={<DesignerSettingsPage />} />
                <Route path="/designer/availability" element={<AvailabilityPage />} />
                <Route path="/designer/earnings" element={<EarningsPage />} />
                <Route path="/designer/profile" element={<DesignerProfileManagePage />} />
              </Route>
              <Route path="/designer/call/voice/:bookingId" element={<VoiceCallPage role="DESIGNER" />} />
              <Route path="/designer/call/video/:bookingId" element={<VideoCallPage role="DESIGNER" />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </HydrationGate>
  )
}
