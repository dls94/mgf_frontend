import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'

import AdminOnly from './admin/components/AdminOnly'
import AdminLayout from './admin/components/AdminLayout'
import AccountPage from './admin/pages/AccountPage'
import ArtistFormPage from './admin/pages/artists/ArtistFormPage'
import ArtistListPage from './admin/pages/artists/ArtistListPage'
import DashboardPage from './admin/pages/DashboardPage'
import EventFormPage from './admin/pages/events/EventFormPage'
import EventListPage from './admin/pages/events/EventListPage'
import LoginPage from './admin/pages/LoginPage'
import MessageDetailPage from './admin/pages/messages/MessageDetailPage'
import MessageListPage from './admin/pages/messages/MessageListPage'
import MomentFormPage from './admin/pages/moments/MomentFormPage'
import MomentListPage from './admin/pages/moments/MomentListPage'
import MomentsPresentationPage from './admin/pages/moments/MomentsPresentationPage'
import NewsFormPage from './admin/pages/news/NewsFormPage'
import NewsListPage from './admin/pages/news/NewsListPage'
import ReleaseFormPage from './admin/pages/releases/ReleaseFormPage'
import ReleaseListPage from './admin/pages/releases/ReleaseListPage'
import RoyaltiesPage from './admin/pages/royalties/RoyaltiesPage'
import UserFormPage from './admin/pages/users/UserFormPage'
import UserListPage from './admin/pages/users/UserListPage'
import './admin/admin.css'
import { AuthProvider } from './auth/AuthContext'
import RequireRole from './auth/RequireRole'
import { BACK_OFFICE_ROLES } from './auth/roles'
import Footer from './components/layout/Footer/Footer'
import Header from './components/layout/Header/Header'
import './components/layout/Header/Header.css'
import ArtistDetail from './pages/ArtistDetail/ArtistDetail'
import Artists from './pages/Artists/Artists'
import Contact from './pages/Contact/Contact'
import Events from './pages/Events/Events'
import Home from './pages/Home/Home'
import Legal from './pages/Legal/Legal'
import MagnifyMoments from './pages/MagnifyMoments/MagnifyMoments'
import NotFound from './pages/NotFound/NotFound'
import ReleaseDetail from './pages/ReleaseDetail/ReleaseDetail'
import Releases from './pages/Releases/Releases'

function PublicLayout() {
  return (
    <div className="site">
      <Header />
      <main className="site__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/artists" element={<Artists />} />
            <Route path="/artists/:id" element={<ArtistDetail />} />
            <Route path="/releases" element={<Releases />} />
            <Route path="/releases/:id" element={<ReleaseDetail />} />
            <Route path="/events" element={<Events />} />
            <Route path="/magnify-moment" element={<MagnifyMoments />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/mentions-legales" element={<Legal />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/admin/login" element={<LoginPage />} />
          <Route
            path="/admin"
            element={
              <RequireRole roles={BACK_OFFICE_ROLES}>
                <AdminLayout />
              </RequireRole>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="artists" element={<ArtistListPage />} />
            <Route path="artists/new" element={<ArtistFormPage />} />
            <Route path="artists/:id" element={<ArtistFormPage />} />
            <Route path="releases" element={<ReleaseListPage />} />
            <Route path="releases/new" element={<ReleaseFormPage />} />
            <Route path="releases/:id" element={<ReleaseFormPage />} />
            <Route path="events" element={<EventListPage />} />
            <Route path="events/new" element={<EventFormPage />} />
            <Route path="events/:id" element={<EventFormPage />} />
            <Route path="news" element={<NewsListPage />} />
            <Route path="news/new" element={<NewsFormPage />} />
            <Route path="news/:id" element={<NewsFormPage />} />
            <Route path="moments" element={<MomentListPage />} />
            <Route path="moments/new" element={<MomentFormPage />} />
            <Route path="moments/presentation" element={<MomentsPresentationPage />} />
            <Route path="moments/:id" element={<MomentFormPage />} />
            <Route element={<AdminOnly />}>
              <Route path="messages" element={<MessageListPage />} />
              <Route path="messages/:id" element={<MessageDetailPage />} />
              <Route path="royalties" element={<RoyaltiesPage />} />
              <Route path="users" element={<UserListPage />} />
              <Route path="users/new" element={<UserFormPage />} />
              <Route path="users/:id" element={<UserFormPage />} />
            </Route>
            <Route path="account" element={<AccountPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
