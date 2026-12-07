import { useLocation, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { AdminDashboard } from '../pages/AdminDashboard';
import { PublisherDashboard } from '../pages/PublisherDashboard';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { Home } from '../pages/Home';
import { HomeUser } from '../pages/HomeUser';
import { BookDetails } from '../pages/BookDetails';
import { Cart } from '../pages/Cart';
import { AuthPage } from '../pages/AuthPage';
import { Categories } from '../pages/Categories';
import { AuthorsPage } from '../pages/AuthorsPage';
import { PublishersPage } from '../pages/PublishersPage';
import { Ofertas } from '../pages/Ofertas';
import { UserProfile } from '../pages/UserProfile';
import { BookClub } from '../pages/BookClub';
import { useAuth } from '../context/useAuth';
import { Register } from '../pages/Register';
import SearchResults from '../pages/SearchResults';
import { AuthorDetails } from '../pages/AuthorDetails';
import { PublisherDetails } from '../pages/PublisherDetails';
import { Releases } from '../pages/Lancamentos';
import { Pagamento } from '../pages/Pagamento';
import { MeusPedidos } from '../pages/MeusPedidos';
import { PedidoDetalhes } from '../pages/PedidoDetalhes';
import { MaisVendidos } from '../pages/MaisVendidos';
import { ClubRoom } from '../pages/ClubRoom';
import { ClubPostDetails } from '../pages/ClubPostDetails';
import { Sobre } from '../pages/Sobre';

function HomeRouter() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated
    ? <HomeUser />
    : <Home />;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />

      <Routes>

        <Route path="/" element={<HomeRouter />} />
        <Route path="/busca" element={<SearchResults />} />
        <Route path="/user" element={<AuthPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/livro/:id" element={<BookDetails />} />
        <Route path="/carrinho" element={<Cart />} />
        <Route path="/pagamento/:id" element={<Pagamento />} />
        <Route path="/meus-pedidos" element={<MeusPedidos />} />
        <Route path="/categorias" element={<Categories />} />
        <Route path="/caelestis_name.png" element={<Home />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/editoras" element={<PublishersPage />} />
        <Route path="/editoras/:id" element={<PublisherDetails />} />
        <Route path="/ofertas" element={<Ofertas />} />
        <Route path="/autores" element={<AuthorsPage />} />
        <Route path="/autores/:id" element={<AuthorDetails />} />
        <Route path="/perfil" element={<UserProfile />} />
        <Route path="/clube" element={<BookClub />} />
        <Route path="/clube/:tema" element={<ClubRoom />} />
        <Route path="/lancamentos" element={<Releases />} />
        <Route path="/pedido/:id" element={<PedidoDetalhes />} />
        <Route path="/mais-vendidos" element={<MaisVendidos />} />
        <Route
          path="/clube/:tema/publicacao/:id"
          element={<ClubPostDetails />}
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/publisher/dashboard"
          element={
            <ProtectedRoute allowedRole="PUBLISHER">
              <PublisherDashboard />
            </ProtectedRoute>
          }
        />

      </Routes>
    </>
  );
}
