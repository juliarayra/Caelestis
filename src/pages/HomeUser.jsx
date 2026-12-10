import { API_URL } from "../api.js";
import {
  Sparkles,
  BookOpen,
  Heart,
  Eye,
  Moon,
  Layers,
  Smile,
  Landmark,
  ArrowRight,
  ChevronRight,
  Star
} from 'lucide-react';

import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useEffect, useState } from 'react';

import { BookCard } from '../components/BookCard';
import { AuthorsRow } from '../components/AuthorsRow';
import { PublishersRow } from '../components/PublishersRow';
import { imagemUrl } from '../utils/imagemUrl';

import logoMoonImg from '../assets/caelestis_bookclub.png';
import backgroundImg from '../assets/background_image_login.png';


const categories = [
  { id: 'ficcao', name: 'Ficção', icon: BookOpen },
  { id: 'fantasia', name: 'Fantasia', icon: Sparkles },
  { id: 'romance', name: 'Romance', icon: Heart },
  { id: 'suspense', name: 'Suspense', icon: Eye },
  { id: 'terror', name: 'Terror', icon: Moon },
  { id: 'nao-ficcao', name: 'Não ficção', icon: Layers },
  { id: 'infantojuvenil', name: 'Infantojuvenil', icon: Smile },
  { id: 'classicos', name: 'Clássicos', icon: Landmark }
];

function normalizeGenre(genre) {
  return String(genre || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');
}

export function HomeUser() {
  const { user } = useAuth();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [authors, setAuthors] = useState([]);
  const [featuredPublishers, setFeaturedPublishers] = useState([]);

  useEffect(() => {
    const carregarLivros = async () => {
      try {
        const response = await fetch(API_URL + '/api/livros', {
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        });

        if (!response.ok) {
          throw new Error('Não foi possível carregar os livros.');
        }

        const data = await response.json();
        setBooks(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    carregarLivros();
  }, [user?.token]);

  useEffect(() => {
    const carregarAutoresEEditoras = async () => {
      try {
        const [autoresResponse, editorasResponse] = await Promise.all([
          fetch(API_URL + '/api/autores'),
          fetch(API_URL + '/api/editoras/publicas')
        ]);

        if (!autoresResponse.ok || !editorasResponse.ok) {
          throw new Error('Não foi possível carregar autores e editoras.');
        }

        const autoresData = await autoresResponse.json();
        const editorasData = await editorasResponse.json();

        setAuthors(autoresData);

        setFeaturedPublishers(editorasData);

      } catch (error) {
        console.error('Erro ao carregar autores e editoras:', error);
      }
    };

    carregarAutoresEEditoras();
  }, []);

  const featuredAuthors = authors.map(autor => ({
    id: autor.idAutor,
    name: autor.nome,
    image: autor.imagem
      ? imagemUrl(autor.imagem)
      : '',
    booksCount: books.filter(
      book => book.autor?.idAutor === autor.idAutor
    ).length
  }));

  const favoriteGenre = normalizeGenre(user?.favoriteGenre);

  const selectedCategory = categories.find(
    category =>
      normalizeGenre(category.id) === favoriteGenre ||
      normalizeGenre(category.name) === favoriteGenre
  );

  const personalizedBooks = selectedCategory
    ? books.filter(
      book =>
        normalizeGenre(book.categoria?.nome) === selectedCategory.id ||
        normalizeGenre(book.nomeCategoria) === selectedCategory.id
    )
    : books;

  const accentColor = user?.accentColor || '#D9AA55';

  return (
    <div style={styles.homeContainer}>

      <section
        style={{
          ...styles.heroBanner,
          borderColor: accentColor
        }}
      >
        <div style={styles.heroOverlay} />

        <div style={styles.heroContent}>
          <span
            style={{
              ...styles.heroSubtitle,
              color: accentColor
            }}
          >
            SEU UNIVERSO LITERÁRIO
          </span>

          <h1 style={styles.heroTitle}>
            Olá, {user?.username || 'leitor'}!
            <br />
            Que história vamos descobrir hoje?
          </h1>

          <p style={styles.heroDesc}>
            Preparamos um universo de possibilidades
            para sua próxima aventura literária.
          </p>

          <div style={styles.favoriteGenre}>
            <Sparkles size={17} color={accentColor} />

            <span>
              Seu gênero favorito:
              {' '}
              <strong>
                {user?.favoriteGenre || 'Descubra novos gêneros'}
              </strong>
            </span>
          </div>

          <Link
            to="/categorias"
            state={{
              selectedCategory:
                categories.find(
                  category =>
                    normalizeGenre(category.name) === normalizeGenre(user?.favoriteGenre)
                )?.id || 'ficcao'
            }}
            style={styles.linkButton}
          >
            Explorar livros
            <ChevronRight size={17} />
          </Link>
        </div>
      </section>

      <section style={styles.section}>

        <div style={styles.sectionHeader}>
          <div>
            <span
              style={{
                ...styles.sectionTag,
                color: accentColor
              }}
            >
              <Star size={14} />
              SELEÇÃO ESPECIAL
            </span>

            <h2 style={styles.sectionTitle}>
              Recomendações para você
            </h2>
          </div>

          <Link to="/categorias"
            state={{
              selectedCategory:
                categories.find(
                  category =>
                    normalizeGenre(category.name) === normalizeGenre(user?.favoriteGenre)
                )?.id || 'ficcao'
            }} style={styles.seeAll}>
            Explorar mais →
          </Link>
        </div>

        <p style={styles.sectionSub}>
          {selectedCategory
            ? `Histórias selecionadas do universo de ${selectedCategory.name}.`
            : 'Descubra histórias que podem conquistar você.'}
        </p>

        {loading ? (
          <p style={styles.emptyMessage}>Carregando livros...</p>
        ) : error ? (
          <p style={styles.emptyMessage}>{error}</p>
        ) : personalizedBooks.length > 0 ? (
          <div style={styles.booksGrid}>
            {personalizedBooks.map(livro => (
              <BookCard
                key={livro.idLivro}
                book={{
                  id: livro.idLivro,
                  title: livro.titulo,
                  author: livro.autor?.nome || '',
                  price: `R$ ${Number(livro.preco).toFixed(2).replace('.', ',')}`,
                  imagem: livro.imagem
                }}
              />
            ))}
          </div>
        ) : (
          <p style={styles.emptyMessage}>
            Nenhum livro encontrado para esta seleção.
          </p>
        )}

      </section>

      <section style={styles.section}>

        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>
            Explore outros universos
          </h2>

          <Link to="/categorias" style={styles.seeAll}>
            Ver todas →
          </Link>
        </div>

        <p style={styles.sectionSub}>
          Existem infinitas histórias esperando por você.
        </p>

        <div style={styles.categoriesGrid}>
          {categories.map(category => {
            const Icon = category.icon;

            return (
              <Link
                key={category.id}
                to="/categorias"
                state={{ selectedCategory: category.id }}
                style={styles.categoryLink}
              >
                <div
                  style={{
                    ...styles.categoryCircle,
                    borderColor:
                      category.id === selectedCategory?.id
                        ? accentColor
                        : '#2F2161'
                  }}
                >
                  <Icon size={25} color={accentColor} />
                </div>

                <span style={styles.categoryName}>
                  {category.name}
                </span>
              </Link>
            );
          })}
        </div>

      </section>

      <AuthorsRow
        title="Autores que podem conquistar você"
        authors={featuredAuthors.slice(0, 5)}
      />

      <PublishersRow
        title="Editoras parceiras"
        publishers={featuredPublishers.slice(0, 6)}
      />

      <section style={styles.clubBanner}>

        <img
          src={logoMoonImg}
          alt="Clube Caelestis"
          style={styles.clubLogo}
        />

        <span style={styles.clubTag}>
          CLUBE DO LIVRO
        </span>

        <h2 style={styles.clubTitle}>
          Não leia apenas uma história.
          <br />
          Faça parte dela.
        </h2>

        <p style={styles.clubDesc}>
          Descubra novas histórias, participe de discussões
          e compartilhe suas leituras com outros leitores.
        </p>

        <Link to="/clube" style={styles.linkButton}>
          Conheça o Clube
          <ArrowRight size={16} />
        </Link>

      </section>

      <section style={styles.section}>

        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>
            Novidades para descobrir
          </h2>

          <Link to="/lancamentos" style={styles.seeAll}>
            Ver lançamentos →
          </Link>
        </div>

        <p style={styles.sectionSub}>
          Novas histórias acabam de chegar ao nosso universo.
        </p>

        {loading ? (
          <p style={styles.emptyMessage}>Carregando novidades...</p>
        ) : (
          <div style={styles.booksGrid}>
            {books
              .slice()
              .sort((a, b) => new Date(b.dataCadastro) - new Date(a.dataCadastro))
              .slice(0, 6)
              .map(livro => (
                <BookCard
                  key={`new-${livro.idLivro}`}
                  book={{
                    id: livro.idLivro,
                    title: livro.titulo,
                    author: livro.autor?.nome || '',
                    price: `R$ ${Number(livro.preco).toFixed(2).replace('.', ',')}`,
                    imagem: livro.imagem
                  }}
                />
              ))}
          </div>
        )}

      </section>

    </div>
  );
}

const styles = {
  homeContainer: {
    maxWidth: '1300px',
    margin: '0 auto',
    padding: '2rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '3rem'
  },

  heroBanner: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#17102F',
    border: '1px solid #2F2161',
    borderRadius: '14px',
    padding: '4rem',
    backgroundImage: `url(${backgroundImg})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex',
    minHeight: '300px',
    alignItems: 'center'
  },

  heroOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(90deg, rgba(15,8,38,0.95), rgba(15,8,38,0.55))'
  },

  heroContent: {
    position: 'relative',
    zIndex: 1,
    maxWidth: '650px'
  },

  heroSubtitle: {
    fontSize: '0.8rem',
    letterSpacing: '2px',
    fontWeight: 'bold'
  },

  heroTitle: {
    fontSize: '2.5rem',
    color: '#F3EDFA',
    margin: '1rem 0',
    lineHeight: '1.25'
  },

  heroDesc: {
    color: '#B9ACD4',
    lineHeight: '1.6',
    marginBottom: '1.5rem'
  },

  favoriteGenre: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#F3EDFA',
    fontSize: '0.9rem',
    marginBottom: '1.5rem'
  },

  linkButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    backgroundColor: '#D9AA55',
    color: '#120A2A',
    padding: '0.75rem 1.5rem',
    borderRadius: '6px',
    fontWeight: 'bold',
    textDecoration: 'none',
    fontSize: '0.9rem'
  },

  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem'
  },

  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: '1rem'
  },

  sectionTag: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.7rem',
    letterSpacing: '1.5px',
    fontWeight: 'bold',
    marginBottom: '0.5rem'
  },

  sectionTitle: {
    color: '#F3EDFA',
    fontSize: '1.5rem',
    margin: 0,
    fontFamily: 'serif'
  },

  sectionSub: {
    color: '#9E92C0',
    fontSize: '0.9rem',
    marginBottom: '1rem'
  },

  seeAll: {
    color: '#D9AA55',
    fontSize: '0.85rem',
    textDecoration: 'none',
    whiteSpace: 'nowrap'
  },

  booksGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '1.5rem'
  },

  emptyMessage: {
    color: '#9E92C0',
    backgroundColor: '#150B33',
    padding: '1.5rem',
    borderRadius: '8px',
    textAlign: 'center'
  },

  categoriesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
    gap: '1.5rem',
    textAlign: 'center'
  },

  categoryLink: {
    textDecoration: 'none',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.7rem'
  },

  categoryCircle: {
    width: '75px',
    height: '75px',
    borderRadius: '50%',
    backgroundColor: '#1A113C',
    border: '1px solid #2F2161',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: '0.3s'
  },

  categoryName: {
    color: '#F3EDFA',
    fontSize: '0.9rem'
  },

  clubBanner: {
    backgroundImage: `linear-gradient(rgba(15,8,38,0.65), rgba(15,8,38,0.85)), url(${backgroundImg})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    border: '1px solid #2F2161',
    borderRadius: '12px',
    padding: '3rem',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem'
  },

  clubLogo: {
    width: '150px',
    height: 'auto',
    marginBottom: '0.5rem',
    objectFit: 'contain'
  },

  clubTag: {
    color: '#D9AA55',
    fontSize: '0.8rem',
    letterSpacing: '2px',
    fontWeight: 'bold'
  },

  clubTitle: {
    color: '#F3EDFA',
    fontSize: '1.8rem',
    fontFamily: 'serif',
    lineHeight: '1.4',
    margin: 0
  },

  clubDesc: {
    color: '#B9ACD4',
    maxWidth: '550px',
    lineHeight: '1.6'
  }
};

