import { 
  BookOpen, 
  Library, 
  Layers,
  Info,
  Mail, 
  Send, 
  Heart 
} from 'lucide-react';
import { FaInstagram, FaYoutube } from 'react-icons/fa';
import logoImg from '../assets/caelestis_name.png';

export function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div style={styles.topRow}>
          <div style={styles.logoArea}>
            <img 
              src={logoImg} 
              alt="Caelestis Logo" 
              style={styles.logoImage} 
            />
            <div style={styles.footerNav}>
              <a href="/home"><BookOpen size={16} color="#D9AA55" style={{ textDecoration: 'none' }} />Livros</a>
              <a href="/categorias"><Layers size={16} color="#D9AA55" style={{ textDecoration: 'none' }} />Categorias</a>
              <a href="/clube"><Library size={16} color="#D9AA55" style={{ textDecoration: 'none' }} />Clube do Livro</a>
              <a href="/sobre"><Info size={16} color="#D9AA55" style={{ textDecoration: 'none' }} />Sobre nós</a>
            </div>
          </div>

          <div style={styles.newsletterArea}>
            <p style={styles.newsletterLabel}>
              <Mail size={16} color="#D9AA55" style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Receba novidades e ofertas
            </p>
            <form style={styles.inputGroup} onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Seu e-mail..." style={styles.input} />
              <button type="submit" style={styles.sendButton} aria-label="Inscrever">
                <Send size={16} color="#120A2A" />
              </button>
            </form>
          </div>

          <div style={styles.socials}>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" style={styles.socialLink}>
              <FaInstagram size={20} color="#F3EDFA" />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" style={styles.socialLink}>
              <FaYoutube size={20} color="#F3EDFA" />
            </a>
          </div>
        </div>

        <div style={styles.bottomRow}>
          <p>© 2026 Caelestis. Todos os direitos reservados.</p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            Feito para leitores <Heart size={14} color="#D9AA55" fill="#D9AA55" /> Mais universos para você.
          </p>
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    backgroundColor: '#0D071E',
    borderTop: '1px solid #2F2161',
    padding: '3rem 2rem 1.5rem 2rem',
    marginTop: '4rem',
    color: '#9E92C0',
    fontSize: '0.85rem',
  },
  container: {
    maxWidth: '1300px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '2.5rem',
  },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '2rem',
  },
  brandArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
 logoImage: {
    height: '100px', 
    width: '200px',  
  },
  footerNav: {
    display: 'flex',
    gap: '1.5rem',
  },
  navLink: {
    color: '#F3EDFA',
    textDecoration: 'none',
  },
  newsletterArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  newsletterLabel: {
    color: '#F3EDFA',
    display: 'flex',
    alignItems: 'center',
  },
  inputGroup: {
    display: 'flex',
    backgroundColor: '#1A113C',
    border: '1px solid #2F2161',
    borderRadius: '20px',
    overflow: 'hidden',
  },
  input: {
    background: 'none',
    border: 'none',
    padding: '0.5rem 1rem',
    color: '#F3EDFA',
    outline: 'none',
    fontSize: '0.85rem',
  },
  sendButton: {
    backgroundColor: '#D9AA55',
    border: 'none',
    padding: '0 1rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  socials: {
    display: 'flex',
    gap: '1rem',
  },
  socialLink: {
    color: '#F3EDFA',
    textDecoration: 'none',
    transition: 'opacity 0.2s',
  },
  bottomRow: {
    display: 'flex',
    justifyContent: 'space-between',
    borderTop: '1px solid #1A113C',
    paddingTop: '1.5rem',
    flexWrap: 'wrap',
    gap: '1rem',
  }
};