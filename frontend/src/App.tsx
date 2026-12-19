import { Link, Route, Routes } from 'react-router-dom'
import { RequireAuth } from './components/auth/RequireAuth'
import { Container } from './components/layout/Container'
import { buttonClasses } from './components/ui/buttonClasses'
import { ErrorState } from './components/ui/States'
import { MainLayout } from './layouts/MainLayout'
import { ProfileLayout } from './layouts/ProfileLayout'
import { AiAssistantPage } from './pages/AiAssistantPage'
import { DownloadsPage } from './pages/DownloadsPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MaterialEditPage } from './pages/MaterialEditPage'
import { MaterialFormPage } from './pages/MaterialFormPage'
import { MaterialPage } from './pages/MaterialPage'
import { MyMaterialsPage } from './pages/MyMaterialsPage'
import { ProfileEditPage } from './pages/ProfileEditPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import { SettingsPage } from './pages/SettingsPage'
import { ViewedPage } from './pages/ViewedPage'

/** Состояние ошибки для несуществующих адресов (раздел 27 ТЗ) */
function NotFoundPage() {
  return (
    <Container className="py-16">
      <ErrorState
        title="Страница не найдена"
        description="Проверьте адрес или вернитесь к списку материалов."
      />
      <div className="mt-6 flex justify-center">
        <Link to="/" className={buttonClasses('outline', 'md')}>
          На главную
        </Link>
      </div>
    </Container>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="materials/:id" element={<MaterialPage />} />
        <Route path="ai" element={<AiAssistantPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        <Route
          path="profile"
          element={
            <RequireAuth>
              <ProfileLayout />
            </RequireAuth>
          }
        >
          <Route index element={<ProfilePage />} />
          <Route path="edit" element={<ProfileEditPage />} />
          <Route path="materials" element={<MyMaterialsPage />} />
          <Route path="materials/new" element={<MaterialFormPage />} />
          <Route path="materials/:id/edit" element={<MaterialEditPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="viewed" element={<ViewedPage />} />
          <Route path="downloads" element={<DownloadsPage />} />
        </Route>

        <Route
          path="settings"
          element={
            <RequireAuth>
              <SettingsPage />
            </RequireAuth>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
