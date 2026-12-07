import { useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AppRoutes } from './routes/AppRoutes';
import { AuthProvider } from './context/AuthProvider';

export default function App() {
  const location = useLocation();

  const isAuthPage =
    location.pathname === '/user' ||
    location.pathname === '/login' ||
    location.pathname === '/register';

  return (
    <AuthProvider>
      <div className="app-layout">
        {!isAuthPage && <Header />}

        <main className="main-content">
          <AppRoutes />
        </main>

        {!isAuthPage && <Footer />}
      </div>
    </AuthProvider>
  );
}

