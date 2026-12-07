import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import logoImg from '../assets/caelestis_name.png';
import backgroundImg from '../assets/background_image_login.png'; 

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    // Verifica se são as credenciais de Administrador
    if (email === 'admin@caelestis.com' && password === 'admin123456') {
      localStorage.setItem('isAdminAuthenticated', 'true');
      navigate('/admin/dashboard'); // Redireciona para o painel de admin
    } else {
      // Fluxo normal para utilizadores comuns
      localStorage.removeItem('isAdminAuthenticated');
      navigate('/'); // Redireciona para a home
    }
  };

  return (
    <div style={styles.pageBackground}>
      <div style={styles.card}>
        
        <div style={styles.logoWrapper}>
          <img src={logoImg} alt="Caelestis" style={styles.logoImage} />
        </div>

        <div style={styles.header}>
          <h2 style={styles.title}>
            {isRegister ? 'Crie sua conta' : 'Bem-vindo de volta'}
          </h2>
          <p style={styles.subtitle}>
            {isRegister 
              ? 'Cadastre-se para começar sua jornada entre os melhores mundos.' 
              : 'Entre para continuar sua jornada entre os melhores mundos.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          
          <div style={styles.fieldContainer}>
            <label style={styles.label}>E-mail</label>
            <div style={styles.inputGroup}>
              <Mail size={16} color="#D9AA55" style={styles.inputIcon} />
              <input 
                type="email" 
                placeholder="seuemail@exemplo.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
                style={styles.input} 
              />
            </div>
          </div>

          <div style={styles.fieldContainer}>
            <label style={styles.label}>Senha</label>
            <div style={styles.inputGroup}>
              <Lock size={16} color="#D9AA55" style={styles.inputIcon} />
              <input 
                type={showPassword ? 'text' : 'password'} 
                placeholder="Digite sua senha" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
                style={styles.input} 
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
                aria-label="Alternar visibilidade da senha"
              >
                {showPassword ? (
                  <EyeOff size={16} color="#9E92C0" />
                ) : (
                  <Eye size={16} color="#9E92C0" />
                )}
              </button>
            </div>
          </div>

          {!isRegister && (
            <div style={styles.forgotPasswordContainer}>
              <a href="#" style={styles.forgotPasswordLink}>
                Esqueci minha senha
              </a>
            </div>
          )}

          <button type="submit" style={styles.submitButton}>
            <span>{isRegister ? 'CRIAR CONTA' : 'ENTRAR'}</span>
            <ArrowRight size={18} style={{ marginLeft: '8px' }} />
          </button>
        </form>

        <div style={styles.dividerContainer}>
          <div style={styles.dividerLine} />
          <span style={styles.dividerText}>OU</span>
          <div style={styles.dividerLine} />
        </div>

        <div style={styles.toggleContainer}>
          <span style={styles.toggleText}>
            {isRegister ? 'Já possui uma conta?' : 'Ainda não possui uma conta?'}
          </span>
          <button 
            type="button" 
            onClick={() => setIsRegister(!isRegister)} 
            style={styles.toggleButton}
          >
            {isRegister ? 'Entrar' : 'Criar conta'} 
            <ArrowRight size={14} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
          </button>
        </div>

      </div>
    </div>
  );
}

const styles = {
  pageBackground: {
    minHeight: '100vh', 
    width: '100vw',    
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: 'url(' + backgroundImg + ')',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  },
  card: {
    backgroundColor: '#0F0826',
    border: '1px solid #281952',
    borderRadius: '16px',
    padding: '2.5rem 2rem',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  logoWrapper: {
    marginBottom: '1.5rem',
    display: 'flex',
    justifyContent: 'center',
  },
  logoImage: {
    height: '100px',
    width: 'auto',
  },
  header: {
    textAlign: 'center',
    marginBottom: '1.8rem',
    width: '100%',
  },
  title: {
    color: '#F3EDFA',
    fontSize: '1.6rem',
    fontFamily: 'serif',
    fontWeight: 'normal',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: '#8E82B2',
    fontSize: '0.82rem',
    lineHeight: '1.4',
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem',
  },
  fieldContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    width: '100%',
  },
  label: {
    color: '#B0A5D1',
    fontSize: '0.8rem',
  },
  inputGroup: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  },
  inputIcon: {
    position: 'absolute',
    left: '12px',
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '8px',
    padding: '0.7rem 2.5rem 0.7rem 2.5rem',
    color: '#F3EDFA',
    fontSize: '0.85rem',
    outline: 'none',
  },
  eyeButton: {
    position: 'absolute',
    right: '12px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
  },
  forgotPasswordContainer: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: '-0.3rem',
  },
  forgotPasswordLink: {
    color: '#D9AA55',
    fontSize: '0.78rem',
    textDecoration: 'none',
  },
  submitButton: {
    backgroundColor: '#D9AA55',
    color: '#120A2A',
    border: 'none',
    borderRadius: '24px',
    padding: '0.85rem',
    fontWeight: 'bold',
    fontSize: '0.85rem',
    letterSpacing: '1px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: '0.5rem',
    width: '100%',
    transition: 'opacity 0.2s',
  },
  dividerContainer: {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    margin: '1.8rem 0 1.2rem 0',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    backgroundColor: '#281952',
  },
  dividerText: {
    color: '#8E82B2',
    fontSize: '0.75rem',
    padding: '0 10px',
  },
  toggleContainer: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.3rem',
  },
  toggleText: {
    color: '#8E82B2',
    fontSize: '0.8rem',
  },
  toggleButton: {
    background: 'none',
    border: 'none',
    color: '#D9AA55',
    fontSize: '0.85rem',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  }
};