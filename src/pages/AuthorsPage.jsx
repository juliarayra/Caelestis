import { API_URL } from "../api.js";
import { useNavigate } from 'react-router-dom';
import { User, Search, ArrowLeft, BookOpen } from 'lucide-react';
import { useState, useEffect } from 'react';
import { imagemUrl } from '../utils/imagemUrl';

export function AuthorsPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [authors, setAuthors] = useState([]);

  useEffect(() => {
    const carregarAutores = async () => {
      try {
        const [autoresResponse, livrosResponse] = await Promise.all([
          fetch(API_URL + '/api/autores'),
          fetch(API_URL + '/api/livros')
        ]);

        if (!autoresResponse.ok || !livrosResponse.ok) {
          throw new Error('Erro ao carregar dados');
        }

        const autores = await autoresResponse.json();
        const livros = await livrosResponse.json();

        setAuthors(autores.map((author) => ({
          id: author.idAutor,
          name: author.nome,
          image: author.imagem
            ? imagemUrl(author.imagem)
            : null,
          booksCount: livros.filter(
            (livro) => livro.autor?.idAutor === author.idAutor
          ).length,
          category: 'Autor Caelestis'
        })));

      } catch (error) {
        console.error('Erro ao carregar autores:', error);
      }
    };

    carregarAutores();
  }, []);

  const filteredAuthors = authors.filter(author =>
    author.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAuthorClick = (authorId) => {
    navigate(`/autores/${authorId}`);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => navigate('/')} style={styles.backBtn}>
          <ArrowLeft size={18} /> Voltar à Home
        </button>

        <div style={styles.titleWrapper}>
          <h1 style={styles.pageTitle}>Autores Caelestis</h1>
          <p style={styles.subtitle}>Explore o acervo de obras através dos mestres da literatura celestial.</p>
        </div>

        <div style={styles.searchBox}>
          <Search size={18} color="#8E82B2" />
          <input
            type="text"
            placeholder="Pesquisar autor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>

      <div style={styles.authorsGrid}>
        {filteredAuthors.map((author) => (
          <div
            key={author.id}
            onClick={() => handleAuthorClick(author.id)}
            style={styles.authorCard}
          >
            <div style={styles.avatarCircle}>
              {author.image ? (
                <img src={author.image} alt={author.name} style={styles.avatarImg} />
              ) : (
                <User size={36} color="#D9AA55" />
              )}
            </div>

            <h3 style={styles.authorName}>{author.name}</h3>
            <span style={styles.categoryBadge}>{author.category}</span>

            <div style={styles.booksInfo}>
              <BookOpen size={14} color="#D9AA55" />
              <span>{author.booksCount} obra(s) disponível(is)</span>
            </div>
          </div>
        ))}
      </div>

      {filteredAuthors.length === 0 && (
        <div style={styles.emptyState}>
          <p>Nenhum autor encontrado com o nome "{searchTerm}".</p>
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
    maxWidth: '1300px',
    width: '100%',
    margin: '0 auto'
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
  authorsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '2rem',
  },
  authorCard: {
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '16px',
    padding: '2rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
  },
  avatarCircle: {
    width: '90px',
    height: '90px',
    borderRadius: '50%',
    border: '2px solid #D9AA55',
    backgroundColor: '#0F0826',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: '1.2rem',
    boxShadow: '0 4px 15px rgba(217, 170, 85, 0.15)',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  authorName: {
    fontSize: '1.1rem',
    fontFamily: 'serif',
    color: '#F3EDFA',
    margin: '0 0 0.4rem 0',
  },
  categoryBadge: {
    fontSize: '0.75rem',
    color: '#D9AA55',
    backgroundColor: '#281952',
    padding: '3px 10px',
    borderRadius: '12px',
    marginBottom: '1rem',
  },
  booksInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.8rem',
    color: '#8E82B2',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 0',
    color: '#8E82B2',
  },
};