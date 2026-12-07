import { useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, User, BookOpen, Compass, ShieldCheck } from 'lucide-react';

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const savedProfile = JSON.parse(localStorage.getItem('caelestis_user_profile') || '{}');
  const accentColor = savedProfile.accentColor || '#D9AA55';
  const userName = savedProfile.name || 'Viajante';
  const isLoggedIn = localStorage.getItem('caelestis_logged_in') === 'true';

{!isLoggedIn ? (
  <button
    onClick={() => navigate('/login')}
    style={{ ...styles.profileBtn, borderColor: accentColor }}
  >
    <User size={16} color={accentColor} />
    <span>Entrar</span>
  </button>
) : (
  <button
    onClick={() => navigate('/perfil')}
    style={{ ...styles.profileBtn, borderColor: accentColor }}
  >
    <User size={16} color={accentColor} />
    <span>{userName}</span>
  </button>
)}

  const navItems = [
    { label: 'Início', path: '/', icon: <Sparkles size={16} /> },
    { label: 'Explorar Catálogo', path: '/categorias', icon: <Compass size={16} /> },
    { label: 'Autores', path: '/autores', icon: <BookOpen size={16} /> },
    { label: 'Editoras', path: '/editoras', icon: <BookOpen size={16} /> },
  ];

  return (
    <nav style={styles.navbar}>
      <div onClick={() => navigate('/')} style={styles.brand}>
        <Sparkles size={22} color={accentColor} />
        <span style={styles.brandText}>CAELESTIS</span>
      </div>

      <div style={styles.navLinks}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                ...styles.navBtn,
                color: isActive ? accentColor : '#F3EDFA',
                borderBottom: isActive ? `2px solid ${accentColor}` : '2px solid transparent',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div style={styles.rightActions}>
        <button
          onClick={() => navigate('/admin')}
          title="Painel Administrativo"
          style={styles.adminBadge}
        >
          <ShieldCheck size={16} /> Admin
        </button>

        <button
          onClick={() => navigate('/perfil')}
          style={{ ...styles.profileBtn, borderColor: accentColor }}
        >
          <User size={16} color={accentColor} />
          <span>{userName}</span>
        </button>
      </div>
    </nav>
  );
}

const styles = {
  navbar: {
    backgroundColor: '#0F0826',
    borderBottom: '1px solid #281952',
    padding: '1rem 3rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
  },
  brandText: {
    fontFamily: 'serif',
    fontSize: '1.4rem',
    letterSpacing: '3px',
    color: '#F3EDFA',
    fontWeight: 'bold',
  },
  navLinks: {
    display: 'flex',
    gap: '2rem',
  },
  navBtn: {
    background: 'none',
    border: 'none',
    padding: '0.4rem 0',
    fontSize: '0.95rem',
    cursor: 'pointer',
    transition: 'color 0.2s ease',
  },
  rightActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  adminBadge: {
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    color: '#8E82B2',
    padding: '0.45rem 0.8rem',
    borderRadius: '8px',
    fontSize: '0.8rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  profileBtn: {
    backgroundColor: '#150B33',
    border: '1px solid #D9AA55',
    color: '#F3EDFA',
    padding: '0.45rem 1rem',
    borderRadius: '20px',
    fontSize: '0.85rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
};