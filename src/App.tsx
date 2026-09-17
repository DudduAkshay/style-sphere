import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ToastHost } from './components/ui/ToastHost'
import { AuthLayout } from './layouts/AuthLayout'
import { CustomerShell } from './layouts/CustomerShell'
import { DesignerShell } from './layouts/DesignerShell'
import { HydrationGate } from './layouts/HydrationGate'
import { AuthHubPage } from './pages/auth/AuthHubPage'
import { DesignerVerifyPage } from './pages/auth/DesignerVerifyPage'
import { RoleLoginPage } from './pages/auth/RoleLoginPage'
import { RoleSignupPage } from './pages/auth/RoleSignupPage'
import { VoiceCallPage } from './pages/calls/VoiceCallPage'
import { VideoCallPage } from './pages/calls/VideoCallPage'
import { AnalyzePage } from './pages/customer/AnalyzePage'
import { BookConsultationPage } from './pages/customer/BookConsultationPage'
import { BookingConfirmedPage } from './pages/customer/BookingConfirmedPage'
import { BookingDetailPage } from './pages/customer/BookingDetailPage'
import { BookingReviewPage } from './pages/customer/BookingReviewPage'
import { BookingsPage } from './pages/customer/BookingsPage'
import { ChatPage } from './pages/customer/ChatPage'
import { WaitingForAcceptPage } from './pages/customer/WaitingForAcceptPage'
import { DesignerProfilePage } from './pages/customer/DesignerProfilePage'
import { DesignersPage } from './pages/customer/DesignersPage'
import { ExplorePage } from './pages/customer/ExplorePage'
import { FavoritesPage } from './pages/customer/FavoritesPage'
import { HomePage } from './pages/customer/HomePage'
import { MyLooksPage } from './pages/customer/MyLooksPage'
import { NailColorsPage } from './pages/customer/NailColorsPage'
import { NailDesignsPage } from './pages/customer/NailDesignsPage'
import { NailStudioPage } from './pages/customer/NailStudioPage'
import { NotificationsPage } from './pages/customer/NotificationsPage'
import { PersonaDetailsPage } from './pages/customer/PersonaDetailsPage'
import { ProfilePage } from './pages/customer/ProfilePage'
import { SearchPage } from './pages/customer/SearchPage'
import { TryOnPage } from './pages/customer/TryOnPage'
import { VirtualTryOnPage } from './pages/customer/VirtualTryOnPage'
import { CustomerWalletPage } from './pages/customer/WalletPage'
import { WardrobePage } from './pages/customer/WardrobePage'
import { AvailabilityPage } from './pages/designer/AvailabilityPage'
import { DashboardPage } from './pages/designer/DashboardPage'
import { DesignerBookingsPage } from './pages/designer/DesignerBookingsPage'
import { DesignerChatPage } from './pages/designer/DesignerChatPage'
import { DesignerOnboardingPage } from './pages/designer/DesignerOnboardingPage'
import { DesignerProfileManagePage } from './pages/designer/DesignerProfilePage'
import { EarningsPage } from './pages/designer/EarningsPage'
import { MessagesPage } from './pages/designer/MessagesPage'
import { RequestsPage } from './pages/designer/RequestsPage'
import { GuestOnly, RequireAuth, RequireRole, RoleHomeRedirect } from './routes/guards'

export default function App() {
  return (
    <HydrationGate>
      <BrowserRouter>
        <ToastHost />
        <Routes>
          <Route element={<GuestOnly />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<AuthHubPage />} />
              <Route path="/login/customer" element={<RoleLoginPage role="CUSTOMER" />} />
              <Route path="/login/designer" element={<RoleLoginPage role="DESIGNER" />} />
              <Route path="/signup" element={<Navigate to="/signup/customer" replace />} />
              <Route path="/signup/customer" element={<RoleSignupPage role="CUSTOMER" />} />
              <Route path="/signup/designer" element={<RoleSignupPage role="DESIGNER" />} />
            </Route>
          </Route>

          <Route element={<RequireAuth />}>
            <Route path="/" element={<RoleHomeRedirect />} />

            <Route element={<RequireRole role="CUSTOMER" />}>
              <Route path="/onboarding" element={<PersonaDetailsPage />} />
              <Route element={<CustomerShell />}>
                <Route path="/home" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/wallet" element={<CustomerWalletPage />} />
                <Route path="/studio" element={<NailStudioPage />} />
                <Route path="/wardrobe" element={<WardrobePage />} />
                <Route path="/virtual-try-on" element={<VirtualTryOnPage />} />
                <Route path="/studio/analyze" element={<AnalyzePage />} />
                <Route path="/studio/colors" element={<NailColorsPage />} />
                <Route path="/studio/designs" element={<NailDesignsPage />} />
                <Route path="/studio/try-on" element={<TryOnPage />} />
                <Route path="/studio/looks" element={<MyLooksPage />} />
                <Route path="/designers" element={<DesignersPage />} />
                <Route path="/designers/:designerId" element={<DesignerProfilePage />} />
                <Route path="/designers/:designerId/book" element={<BookConsultationPage />} />
                <Route path="/designers/:designerId/review" element={<BookingReviewPage />} />
                <Route path="/bookings" element={<BookingsPage />} />
                <Route path="/bookings/:bookingId" element={<BookingDetailPage />} />
                <Route path="/bookings/:bookingId/confirmed" element={<BookingConfirmedPage />} />
                <Route path="/bookings/:bookingId/waiting" element={<WaitingForAcceptPage />} />
                <Route path="/bookings/:bookingId/pay" element={<Navigate to=".." replace />} />
                <Route path="/chat/:bookingId" element={<ChatPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
              <Route path="/call/voice/:bookingId" element={<VoiceCallPage role="CUSTOMER" />} />
              <Route path="/call/video/:bookingId" element={<VideoCallPage role="CUSTOMER" />} />
            </Route>

            <Route element={<RequireRole role="DESIGNER" />}>
              <Route path="/designer/onboarding" element={<DesignerOnboardingPage />} />
              <Route element={<DesignerShell />}>
                <Route path="/designer" element={<DashboardPage />} />
                <Route path="/designer/verify" element={<DesignerVerifyPage />} />
                <Route path="/designer/bookings" element={<DesignerBookingsPage />} />
                <Route path="/designer/requests" element={<RequestsPage />} />
                <Route path="/designer/messages" element={<MessagesPage />} />
                <Route path="/designer/messages/:bookingId" element={<DesignerChatPage />} />
                <Route path="/designer/availability" element={<AvailabilityPage />} />
                <Route path="/designer/earnings" element={<EarningsPage />} />
                <Route path="/designer/profile" element={<DesignerProfileManagePage />} />
              </Route>
              <Route path="/designer/call/voice/:bookingId" element={<VoiceCallPage role="DESIGNER" />} />
              <Route path="/designer/call/video/:bookingId" element={<VideoCallPage role="DESIGNER" />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </HydrationGate>
  )
}
