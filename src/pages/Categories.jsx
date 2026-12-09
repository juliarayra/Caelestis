import { API_URL } from "../api.js";
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { BookOpen, Sparkles, Heart, Eye, Moon, Layers, Smile, Landmark } from 'lucide-react';
import { BookCard } from '../components/BookCard';

const CATEGORIES = [
  { id: 1, slug: 'ficcao', name: 'Ficção', icon: BookOpen },
  { id: 2, slug: 'fantasia', name: 'Fantasia', icon: Sparkles },
  { id: 3, slug: 'romance', name: 'Romance', icon: Heart },
  { id: 4, slug: 'suspense', name: 'Suspense', icon: Eye },
  { id: 5, slug: 'terror', name: 'Terror', icon: Moon },
  { id: 6, slug: 'nao-ficcao', name: 'Não ficção', icon: Layers },
  { id: 7, slug: 'infantojuvenil', name: 'Infantojuvenil', icon: Smile },
  { id: 8, slug: 'classicos', name: 'Clássicos', icon: Landmark }
];


export function Categories() {
  const location = useLocation();
  const [activeCategory, setActiveCategory] = useState(
    location.state?.selectedCategory || 'ficcao'
  );

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API_URL + '/api/livros')
      .then(response => {
        if (!response.ok) {
          throw new Error('Erro ao carregar livros');
        }
        return response.json();
      })
      .then(data => setBooks(data))
      .catch(error => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  const currentCategoryData = CATEGORIES.find(
    category => category.slug === activeCategory
  );

  const currentBooks = books.filter(
    book => book.categoria?.idCategoria === currentCategoryData?.id
  );

  return (
    <div style={styles.container}>

      <aside style={styles.sidebar}>
        <h3 style={styles.sidebarTitle}>Gêneros</h3>
        <div style={styles.categoriesList}>
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.slug;

            return (
              <button
                key={cat.slug}
                onClick={() => setActiveCategory(cat.slug)}
                style={{
                  ...styles.categoryButton,
                  backgroundColor: isActive ? '#281952' : 'transparent',
                  borderColor: isActive ? '#D9AA55' : 'transparent',
                  color: isActive ? '#D9AA55' : '#8E82B2',
                }}
              >
                <div style={{
                  ...styles.iconCircle,
                  borderColor: isActive ? '#D9AA55' : '#281952',
                  backgroundColor: isActive ? '#150B33' : '#0F0826',
                }}>
                  <Icon size={18} color={isActive ? '#D9AA55' : '#8E82B2'} />
                </div>
                <span style={styles.categoryName}>{cat.name}</span>
              </button>
            );
          }
          )
          }
        </div>
      </aside>

      <main style={styles.mainContent}>
        <div style={styles.header}>
          <h1 style={styles.title}>{currentCategoryData?.name}</h1>
          <p style={styles.subtitle}>
            Mostrando {currentBooks.length} livro(s) disponíveis nesta categoria.
          </p>
        </div>

        {loading ? (
          <p>Carregando livros...</p>
        ) : currentBooks.length > 0 ? (
          <div style={styles.booksGrid}>
            {currentBooks.map(book => (
              <BookCard
                key={book.idLivro}
                book={{
                  id: book.idLivro,
                  title: book.titulo,
                  author: book.autor?.nome,
                  price: `R$ ${Number(book.preco).toFixed(2).replace('.', ',')}`,
                  imagem: book.imagem
                }}
              />
            ))}
          </div>
        ) : (
          <p>Nenhum livro disponível nesta categoria.</p>
        )}

      </main>

    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    maxWidth: '1300px',
    margin: '0 auto',
    padding: '2rem',
    gap: '2.5rem',
    color: '#F3EDFA',
  },
  sidebar: {
    width: '240px',
    flexShrink: 0,
    borderRight: '1px solid #281952',
    paddingRight: '1.5rem',
  },
  sidebarTitle: {
    fontSize: '0.9rem',
    color: '#D9AA55',
    letterSpacing: '2px',
    textTransform: 'uppercase',
    marginBottom: '1.5rem',
  },
  categoriesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem',
  },
  categoryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '0.6rem 0.8rem',
    borderRadius: '30px',
    border: '1px solid transparent',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.2s ease',
  },
  iconCircle: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    border: '1px solid #281952',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  categoryName: {
    fontSize: '0.9rem',
    fontWeight: '500',
  },
  mainContent: {
    flex: 1,
  },
  header: {
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2.2rem',
    fontFamily: 'serif',
    color: '#F3EDFA',
    marginBottom: '0.3rem',
  },
  subtitle: {
    color: '#8E82B2',
    fontSize: '0.9rem',
  },
  booksGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
    gap: '1.5rem',
  },
  bookCard: {
    backgroundColor: '#0F0826',
    border: '1px solid #281952',
    borderRadius: '12px',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, border-color 0.2s ease',
  },
  coverPlaceholder: {
    height: '220px',
    backgroundColor: '#150B33',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '10px',
    fontSize: '0.8rem',
    color: '#8E82B2',
  },
  bookInfo: {
    padding: '0.8rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem',
  },
  bookTitle: {
    fontSize: '0.85rem',
    color: '#F3EDFA',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  bookPrice: {
    fontSize: '0.8rem',
    color: '#D9AA55',
    fontWeight: 'bold',
  },
};