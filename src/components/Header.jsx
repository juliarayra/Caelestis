import { Search, User, ShoppingBag, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/caelestis_name.png';
import { useState } from 'react';

export function Header() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const isPublisher = user?.role === 'PUBLISHER';
  const isCustomer = user?.role === 'USER';
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();

    const term = searchTerm.trim();

    if (!term) return;

    navigate(`/busca?q=${encodeURIComponent(term)}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header style={styles.header}>
      <div style={styles.container}>

        <Link to="/" style={styles.logoContainer}>
          <img
            src={logoImg}
            alt="Caelestis Logo"
            style={styles.logoImage}
          />
        </Link>

        <nav style={styles.nav}>
          <Link to="/" style={styles.navLink}>Livros</Link>
          <Link to="/categorias" style={styles.navLink}>Categorias</Link>
          <Link to="/clube" style={styles.navLink}>Clube do Livro</Link>
          {isAuthenticated && isCustomer && (
            <Link to="/meus-pedidos" style={styles.navLink}>Meus pedidos</Link>
          )}
          <Link to="/sobre" style={styles.navLink}>Sobre nós</Link>
          {isAuthenticated && (isAdmin || isPublisher) && (
            <Link
              to={isAdmin ? '/admin/dashboard' : '/publisher/dashboard'}
              style={styles.navLink}
            >
              Painel
            </Link>
          )}
        </nav>

        <form style={styles.searchContainer} onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Buscar por título, autor ou gênero..."
            style={styles.searchInput}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <button type="submit" style={styles.searchButton} aria-label="Buscar">
            <Search size={20} color="#F3EDFA" />
          </button>
        </form>

        <div style={styles.actions}>

          <Link
            to={isAuthenticated ? '/perfil' : '/login'}
            style={styles.iconButton}
            aria-label={isAuthenticated ? 'Meu perfil' : 'Entrar'}
            title={isAuthenticated ? `Olá, ${user.name}` : 'Entrar'}
          >
            <User size={20} color="#F3EDFA" />
          </Link>

          {isAuthenticated && (
            <button
              type="button"
              onClick={handleLogout}
              style={styles.iconButton}
              aria-label="Sair da conta"
              title="Sair"
            >
              <LogOut size={20} color="#F3EDFA" />
            </button>
          )}

          <Link
            to="/carrinho"
            style={styles.cartButton}
            aria-label="Carrinho"
          >
            <ShoppingBag size={20} color="#F3EDFA" />
          </Link>

        </div>
      </div>
    </header>
  );
}

const styles = {
  header: {
    backgroundColor: '#120A2A',
    borderBottom: '1px solid #2F2161',
    padding: '1rem 2rem',
  },

  container: {
    maxWidth: '1300px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '2rem',
  },

  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    textDecoration: 'none',
    color: '#D9AA55',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    letterSpacing: '1px',
  },

  logoImage: {
    height: '80px',
    width: 'auto',
  },

  nav: {
    display: 'flex',
    gap: '1.5rem',
  },

  navLink: {
    color: '#F3EDFA',
    textDecoration: 'none',
    fontSize: '0.9rem',
    transition: 'color 0.2s',
  },

  searchContainer: {
    position: 'relative',
    flex: '1',
    maxWidth: '350px',
  },

  searchInput: {
    width: '100%',
    backgroundColor: '#1A113C',
    border: '1px solid #2F2161',
    borderRadius: '20px',
    padding: '0.5rem 1rem 0.5rem 2.5rem',
    color: '#F3EDFA',
    fontSize: '0.85rem',
    outline: 'none',
  },

  actions: {
    display: 'flex',
    gap: '1.2rem',
    alignItems: 'center',
  },

  iconButton: {
    background: 'none',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textDecoration: 'none',
    cursor: 'pointer',
    padding: 0,
  },

  cartButton: {
    background: 'none',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    textDecoration: 'none',
    cursor: 'pointer',
  },

  searchButton: {
    position: 'absolute',
    left: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    display: 'flex',
    alignItems: 'center',
  },
};
