import { API_URL } from "../api.js";
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, Search, ArrowLeft } from 'lucide-react';
import { imagemUrl } from '../utils/imagemUrl';

export function PublishersPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const [publishers, setPublishers] = useState([]);

  useEffect(() => {
    const carregarEditoras = async () => {
      try {
        const response = await fetch(API_URL + '/api/editoras/publicas');

        if (!response.ok) {
          throw new Error('Erro ao carregar editoras.');
        }

        const data = await response.json();
        setPublishers(data);
      } catch (error) {
        console.error('Erro ao carregar editoras:', error);
      }
    };

    carregarEditoras();
  }, []);

  const filteredPublishers = publishers.filter(pub =>
    pub.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePublisherClick = (publisherId) => {
    navigate(`/editoras/${publisherId}`);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => navigate('/')} style={styles.backBtn}>
          <ArrowLeft size={18} /> Voltar à Home
        </button>

        <div style={styles.titleWrapper}>
          <h1 style={styles.pageTitle}>Editoras Parceiras</h1>
          <p style={styles.subtitle}>Conheça as casas editoriais que dão vida ao nosso catálogo estelar.</p>
        </div>

        <div style={styles.searchBox}>
          <Search size={18} color="#8E82B2" />
          <input
            type="text"
            placeholder="Pesquisar editora..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>

      <div style={styles.publishersGrid}>
        {filteredPublishers.map((pub) => (
          <div
            key={pub.idEditora}
            onClick={() => handlePublisherClick(pub.idEditora)}
            style={styles.publisherCard}
          >
            <div style={styles.iconCircle}>
              {pub.imagem ? (
                <img
                  src={imagemUrl(pub.imagem)}
                  alt={`Logo ${pub.nome}`}
                  style={styles.publisherImage}
                />
              ) : (
                <Landmark size={32} color="#D9AA55" />
              )}
            </div>

            <h3 style={styles.publisherName}>{pub.nome}</h3>
          </div>
        ))}
      </div>

      {filteredPublishers.length === 0 && (
        <div style={styles.emptyState}>
          <p>Nenhuma editora encontrada com o nome "{searchTerm}".</p>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    padding: '3rem 4rem',
    color: '#F3EDFA',
    maxWidth:  '1300px',
    width: '100%',
    margin: 'auto'
  },
  header: {
    marginBottom: '3rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  backBtn: {
    background: 'none',
    border: 'none',
    color: '#D9AA55',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.9rem',
    alignSelf: 'flex-start',
  },
  titleWrapper: {
    borderLeft: '4px solid #D9AA55',
    paddingLeft: '16px',
  },
  pageTitle: {
    fontSize: '2.2rem',
    fontFamily: 'serif',
    margin: 0,
    color: '#F3EDFA',
  },
  subtitle: {
    fontSize: '0.95rem',
    color: '#8E82B2',
    marginTop: '0.4rem',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '8px',
    padding: '0.8rem 1.2rem',
    maxWidth: '400px',
  },
  searchInput: {
    background: 'none',
    border: 'none',
    color: '#F3EDFA',
    outline: 'none',
    width: '100%',
    fontSize: '0.9rem',
  },
  publishersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '2rem',
  },
  publisherCard: {
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '16px',
    padding: '2.5rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
  },
  iconCircle: {
    width: '75px',
    height: '75px',
    borderRadius: '50%',
    border: '1px solid #281952',
    backgroundColor: '#0F0826',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '1.2rem',
    boxShadow: '0 4px 15px rgba(217, 170, 85, 0.1)',
  },
  publisherName: {
    fontSize: '1.1rem',
    fontFamily: 'serif',
    color: '#F3EDFA',
    margin: '0 0 0.5rem 0',
  },
  locationTag: {
    fontSize: '0.75rem',
    color: '#8E82B2',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 0',
    color: '#8E82B2',
  },
  publisherImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: '50%',
  }
};