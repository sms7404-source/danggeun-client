import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuth, useAuthInit } from './hooks/useAuth';
import { useRegionStore } from './stores/regionStore';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import RegionPage from './pages/RegionPage';
import ProductNewPage from './pages/ProductNewPage';
import ProductDetailPage from './pages/ProductDetailPage';
import SearchPage from './pages/SearchPage';
import ChatListPage from './pages/ChatListPage';
import ChatRoomPage from './pages/ChatRoomPage';
import ProfilePage from './pages/ProfilePage';
import ProfileEditPage from './pages/ProfileEditPage';
import ProductEditPage from './pages/ProductEditPage';
import UserProfilePage from './pages/UserProfilePage';
import NotificationPage from './pages/NotificationPage';
import KeywordAlertPage from './pages/KeywordAlertPage';
import BlockListPage from './pages/BlockListPage';
import NotFoundPage from './pages/NotFoundPage';
import ToastContainer from './components/ui/Toast';
import ProtectedRoute from './components/layout/ProtectedRoute';

function Header() {
  const { isAuthenticated, profile, signOut, isLoading } = useAuth();
  const { currentRegion } = useRegionStore();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-screen-lg mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to="/" className="text-lg font-bold text-orange-500">
            당근마켓
          </Link>
          {isAuthenticated && (
            <Link
              to="/region"
              className="flex items-center gap-1 text-sm text-gray-700 hover:text-gray-900 ml-2"
            >
              <span>{currentRegion?.name || '동네 설정'}</span>
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isLoading ? null : isAuthenticated ? (
            <>
              <Link to="/notifications" className="text-lg hover:opacity-70">
                🔔
              </Link>
              <span className="text-sm text-gray-600">{profile?.nickname}</span>
              <button
                onClick={handleSignOut}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-600 hover:text-gray-800">
                로그인
              </Link>
              <Link to="/signup" className="text-sm bg-orange-500 text-white px-3 py-1.5 rounded-lg hover:bg-orange-600">
                회원가입
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function WriteButton() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) return null;

  return (
    <Link
      to="/products/new"
      className="fixed bottom-20 right-6 w-14 h-14 bg-orange-500 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-orange-600 transition-colors z-40"
    >
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
    </Link>
  );
}

function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
      <div className="max-w-screen-lg mx-auto flex justify-around items-center h-14">
        <Link to="/" className="flex flex-col items-center text-orange-500 text-xs">
          <span className="text-xl">🏠</span>
          <span>홈</span>
        </Link>
        <Link to="/search" className="flex flex-col items-center text-gray-400 text-xs">
          <span className="text-xl">🔍</span>
          <span>검색</span>
        </Link>
        <Link to="/chats" className="flex flex-col items-center text-gray-400 text-xs">
          <span className="text-xl">💬</span>
          <span>채팅</span>
        </Link>
        <Link to="/profile" className="flex flex-col items-center text-gray-400 text-xs">
          <span className="text-xl">👤</span>
          <span>나의 당근</span>
        </Link>
      </div>
    </nav>
  );
}

function RegionGuard() {
  const { isAuthenticated, profile, isLoading } = useAuth();
  const { currentRegion } = useRegionStore();
  const navigate = useNavigate();

  if (!isLoading && isAuthenticated && profile && !profile.regionId && !currentRegion) {
    return (
      <div className="bg-orange-50 border-b border-orange-200 px-4 py-2">
        <div className="max-w-screen-lg mx-auto flex items-center justify-between">
          <span className="text-sm text-orange-700">동네를 설정하면 내 근처 중고거래를 볼 수 있어요!</span>
          <button
            onClick={() => navigate('/region')}
            className="text-sm font-medium text-orange-600 hover:text-orange-800 whitespace-nowrap ml-2"
          >
            동네 설정하기 →
          </button>
        </div>
      </div>
    );
  }

  return null;
}

function App() {
  useAuthInit();

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-white">
        <Header />
        <RegionGuard />
        <ToastContainer />
        <main className="max-w-screen-lg mx-auto px-4 py-4 pb-20">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/region" element={
              <ProtectedRoute>
                <RegionPage />
              </ProtectedRoute>
            } />
            <Route path="/products/new" element={
              <ProtectedRoute>
                <ProductNewPage />
              </ProtectedRoute>
            } />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/products/:id/edit" element={
              <ProtectedRoute>
                <ProductEditPage />
              </ProtectedRoute>
            } />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/chats" element={
              <ProtectedRoute>
                <ChatListPage />
              </ProtectedRoute>
            } />
            <Route path="/chats/:id" element={
              <ProtectedRoute>
                <ChatRoomPage />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } />
            <Route path="/profile/edit" element={
              <ProtectedRoute>
                <ProfileEditPage />
              </ProtectedRoute>
            } />
            <Route path="/notifications" element={
              <ProtectedRoute>
                <NotificationPage />
              </ProtectedRoute>
            } />
            <Route path="/alerts" element={
              <ProtectedRoute>
                <KeywordAlertPage />
              </ProtectedRoute>
            } />
            <Route path="/blocks" element={
              <ProtectedRoute>
                <BlockListPage />
              </ProtectedRoute>
            } />
            <Route path="/users/:id" element={<UserProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <WriteButton />
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}

export default App;
