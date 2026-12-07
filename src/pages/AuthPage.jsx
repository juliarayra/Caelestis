
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

import logoImg from '../assets/caelestis_name.png';
import backgroundImg from '../assets/background_image_login.png';

export function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const returnTo = location.state?.from || '/';

  const { login, loading } = useAuth();

  const [error, setError] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const result = await login(email, password);

      if (!result.success) {
        setError(result.message);
        return;
      }

      if (result.user?.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (result.user?.role === 'PUBLISHER') {
        navigate('/publisher/dashboard', { replace: true });
      } else {
        navigate(returnTo, { replace: true });
      }

    } catch {
      setError('Ocorreu um erro. Tente novamente.');
    }
  };


  return (
    <div style={styles.container}>

      <div style={styles.card}>

        <div style={styles.logoWrapper}>
          <img
            src={logoImg}
            alt="Caelestis"
            style={styles.logo}
          />
        </div>

        <div style={styles.header}>
          <h1 style={styles.title}>Bem-vindo de volta</h1>

          <p style={styles.subtitle}>Entre para continuar sua jornada entre os melhores mundos.</p>
        </div>

        {error && (
          <div style={styles.errorBox}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>


          <div style={styles.inputGroup}>
            <label style={styles.label}>
              <Mail size={15} />
              E-mail
            </label>

            <input
              type="email"
              placeholder="seuemail@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>
              <Lock size={15} />
              Senha
            </label>

            <div style={styles.passwordWrapper}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder='Digite sua senha'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                style={styles.passwordInput}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
                aria-label={
                  showPassword ? 'Ocultar senha' : 'Mostrar senha'
                }
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submitBtn,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            <span>
              {loading ? 'Aguarde...' : 'ENTRAR'}
            </span>

            {!loading && <ArrowRight size={19} />}
          </button>

        </form>


        <div style={styles.footerSwitch}>
          <span style={styles.switchText}>
            Ainda não possui uma conta?
          </span>

          <button
            type="button"
            onClick={() => navigate('/register')}
            style={styles.switchBtn}
          >
            Criar conta
            <ArrowRight size={14} />
          </button>
        </div>

      </div>
    </div>
  );
}
const styles = {

  container: {
    minHeight: '100vh',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '30px 16px',
    boxSizing: 'border-box',
    backgroundImage: `url(${backgroundImg})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed'
  },

  card: {
    backgroundColor: 'rgba(10, 4, 24, 0.90)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(142, 82, 190, 0.5)',
    borderRadius: '20px',
    padding: '42px 48px',
    width: '100%',
    maxWidth: '510px',
    boxShadow: '0 12px 45px rgba(0, 0, 0, 0.55), 0 0 25px rgba(90, 40, 140, 0.12)',
    boxSizing: 'border-box',
    color: '#F3EDFA'
  },

  logoWrapper: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: '25px'
  },

  logo: {
    width: '200px',
    maxWidth: '80%',
    height: 'auto',
    objectFit: 'contain'
  },

  header: {
    textAlign: 'left',
    marginBottom: '25px',
    display: 'flex',
    flexDirection: 'column',
    gap: '9px'
  },

  title: {
    fontFamily: 'serif',
    fontSize: '2rem',
    fontWeight: 'normal',
    color: '#F3EDFA',
    margin: 0
  },

  subtitle: {
    fontSize: '0.88rem',
    lineHeight: '1.5',
    color: '#A99BBE',
    margin: 0
  },

  errorBox: {
    backgroundColor: 'rgba(220, 53, 69, 0.12)',
    border: '1px solid rgba(220, 53, 69, 0.7)',
    color: '#ff9ba4',
    padding: '12px 14px',
    borderRadius: '9px',
    fontSize: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '18px'
  },

  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '19px'
  },

  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '9px'
  },

  label: {
    fontSize: '0.85rem',
    color: '#B9A9CF',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },

  input: {
    backgroundColor: 'rgba(18, 9, 34, 0.95)',
    border: '1px solid #563276',
    borderRadius: '11px',
    padding: '15px 16px',
    color: '#F3EDFA',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    colorScheme: 'dark'
  },

  passwordWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%'
  },

  passwordInput: {
    backgroundColor: 'rgba(18, 9, 34, 0.95)',
    border: '1px solid #563276',
    borderRadius: '11px',
    padding: '15px 48px 15px 16px',
    color: '#F3EDFA',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box'
  },

  eyeButton: {
    position: 'absolute',
    right: '13px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'none',
    border: 'none',
    color: '#A99BBE',
    cursor: 'pointer',
    padding: '5px'
  },

  submitBtn: {
    marginTop: '8px',
    border: 'none',
    borderRadius: '30px',
    padding: '17px',
    background: 'linear-gradient(90deg, #D9AA55, #E8C27D)',
    color: '#160D25',
    fontWeight: 'bold',
    fontSize: '0.9rem',
    letterSpacing: '1.5px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    width: '100%',
    transition: 'opacity 0.2s'
  },

  dividerContainer: {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    margin: '25px 0 20px'
  },

  dividerLine: {
    flex: 1,
    height: '1px',
    backgroundColor: 'rgba(86, 50, 118, 0.65)'
  },

  dividerText: {
    color: '#A99BBE',
    fontSize: '0.75rem',
    padding: '0 15px'
  },

  footerSwitch: {
    marginTop: '25px',
    paddingTop: '20px',
    borderTop: '1px solid rgba(86, 50, 118, 0.55)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '7px',
    fontSize: '0.85rem',
    flexWrap: 'wrap'
  },

  switchText: {
    color: '#A99BBE'
  },

  switchBtn: {
    background: 'none',
    border: 'none',
    color: '#D9AA55',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '0.88rem',
    display: 'flex',
    alignItems: 'center',
    gap: '5px'
  }
};
