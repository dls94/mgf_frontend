import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'

import AdminLayout from './admin/components/AdminLayout'
import ArtistFormPage from './admin/pages/artists/ArtistFormPage'
import ArtistListPage from './admin/pages/artists/ArtistListPage'
import DashboardPage from './admin/pages/DashboardPage'
import EventFormPage from './admin/pages/events/EventFormPage'
import EventListPage from './admin/pages/events/EventListPage'
import LoginPage from './admin/pages/LoginPage'
import MessageDetailPage from './admin/pages/messages/MessageDetailPage'
import MessageListPage from './admin/pages/messages/MessageListPage'
import NewsFormPage from './admin/pages/news/NewsFormPage'
import NewsListPage from './admin/pages/news/NewsListPage'
import ReleaseFormPage from './admin/pages/releases/ReleaseFormPage'
import ReleaseListPage from './admin/pages/releases/ReleaseListPage'
import UserFormPage from './admin/pages/users/UserFormPage'
import UserListPage from './admin/pages/users/UserListPage'
import './admin/admin.css'
import { AuthProvider } from './auth/AuthContext'
import RequireRole from './auth/RequireRole'
import Header from './components/layout/Header/Header'
import './components/layout/Header/Header.css'
import Artists from './pages/Artists/Artists'
import Events from './pages/Events/Events'
import Home from './pages/Home/Home'
import Releases from './pages/Releases/Releases'

function PublicLayout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
    </>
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
            <Route path="/releases" element={<Releases />} />
            <Route path="/events" element={<Events />} />
          </Route>

          <Route path="/admin/login" element={<LoginPage />} />
          <Route
            path="/admin"
            element={
              <RequireRole role="ADMIN">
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
            <Route path="messages" element={<MessageListPage />} />
            <Route path="messages/:id" element={<MessageDetailPage />} />
            <Route path="users" element={<UserListPage />} />
            <Route path="users/new" element={<UserFormPage />} />
            <Route path="users/:id" element={<UserFormPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
