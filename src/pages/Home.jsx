import { API_URL } from "../api.js";
import { Sparkles, BookOpen, Heart, Eye, Moon, Layers, Smile, Landmark, ChevronRight, ArrowRight } from 'lucide-react';
import { BookCard } from '../components/BookCard';
import { AuthorsRow } from '../components/AuthorsRow';
import { PublishersRow } from '../components/PublishersRow';
import { Link } from 'react-router-dom';
import logoMoonImg from '../assets/caelestis_bookclub.png';
import backgroundImg from '../assets/background_image_login.png';
import { imagemUrl } from '../utils/imagemUrl';
import { useEffect, useState } from 'react';

const categories = [
  { id: 'ficcao', name: 'Ficção', icon: <BookOpen size={24} color="#D9AA55" /> },
  { id: 'fantasia', name: 'Fantasia', icon: <Sparkles size={24} color="#D9AA55" /> },
  { id: 'romance', name: 'Romance', icon: <Heart size={24} color="#D9AA55" /> },
  { id: 'suspense', name: 'Suspense', icon: <Eye size={24} color="#D9AA55" /> },
  { id: 'terror', name: 'Terror', icon: <Moon size={24} color="#D9AA55" /> },
  { id: 'nao-ficcao', name: 'Não ficção', icon: <Layers size={24} color="#D9AA55" /> },
  { id: 'infantojuvenil', name: 'Infantojuvenil', icon: <Smile size={24} color="#D9AA55" /> },
  { id: 'classicos', name: 'Clássicos', icon: <Landmark size={24} color="#D9AA55" /> },
];

export function Home() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bestSellers, setBestSellers] = useState([]);
  const [loadingBestSellers, setLoadingBestSellers] = useState(true);
  const [errorBestSellers, setErrorBestSellers] = useState('');
  const [authors, setAuthors] = useState([]);
  const [publishers, setPublishers] = useState([]);

  useEffect(() => {
    const carregarLivros = async () => {
      try {
        const response = await fetch(API_URL + '/api/livros');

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
  }, []);

  useEffect(() => {
    const carregarMaisVendidos = async () => {
      try {
        const response = await fetch(
          API_URL + '/api/livros/mais-vendidos'
        );

        if (!response.ok) {
          throw new Error('Não foi possível carregar os mais vendidos.');
        }

        const data = await response.json();
        setBestSellers(data);
      } catch (error) {
        setErrorBestSellers(error.message);
      } finally {
        setLoadingBestSellers(false);
      }
    };

    carregarMaisVendidos();
  }, []);

  useEffect(() => {
    const carregarAutores = async () => {
      try {
        const response = await fetch(API_URL + '/api/autores');

        if (!response.ok) {
          throw new Error('Não foi possível carregar os autores.');
        }

        const data = await response.json();
        setAuthors(data);
      } catch (error) {
        console.error('Erro ao carregar autores:', error);
      }
    };

    carregarAutores();
  }, []);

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

  const featuredAuthors = authors.slice(0, 6).map(author => ({
    id: author.idAutor,
    name: author.nome,
    image: author.imagem
  ? imagemUrl(author.imagem)
  : null,
    booksCount: books.filter(
      book => book.autor?.idAutor === author.idAutor
    ).length
  }));

  const featuredPublishers = publishers.slice(0, 5).map(publisher => ({
    id: publisher.idEditora,
    name: publisher.nome,
    imagem: publisher.imagem
  }));

  return (
    <div style={styles.homeContainer}>
      <section style={styles.heroBanner}>
        <div style={styles.heroContent}>
          <span style={styles.heroSubtitle}>PROMOÇÃO ESPECIAL</span>
          <h1 style={styles.heroTitle}>Grandes histórias,<br />preços especiais.</h1>
          <p style={styles.heroDesc}>Até 30% OFF em livros selecionados.</p>
          <Link to="/ofertas" style={{ textDecoration: 'none' }}>
            <button style={styles.heroButton}>
              Explorar ofertas <ChevronRight size={16} style={{ verticalAlign: 'middle', marginLeft: '4px' }} />
            </button>
          </Link>
        </div>
      </section>

      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2>Categorias</h2>
          <Link to="/categorias" style={{ ...styles.seeAllLink, textDecoration: 'none' }}>
            Ver todas as categorias →
          </Link>
        </div>
        <p style={styles.sectionSub}>Encontre o próximo universo que te espera.</p>

        <div style={styles.categoriesGrid}>
          {categories.map((cat, index) => (
            <Link
              key={index}
              to="/categorias"
              state={{ selectedCategory: cat.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") }}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div style={styles.categoryItem}>
                <div style={styles.categoryCircle}>{cat.icon}</div>
                <span>{cat.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <AuthorsRow title="Autores em destaque" authors={featuredAuthors.slice (0, 5)} />

      <PublishersRow title="Editoras Parceiras" publishers={featuredPublishers.slice (0, 6)} />


      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2>Mais vendidos</h2>
          <Link to="/mais-vendidos" style={styles.seeAll}>
            Ver todos os mais vendidos →
          </Link>
        </div>

        <p style={styles.sectionSub}>
          Os livros que estão conquistando leitores.
        </p>

        {loadingBestSellers ? (
          <p style={styles.sectionSub}>Carregando livros...</p>
        ) : errorBestSellers ? (
          <p style={{ color: '#ff7777' }}>{errorBestSellers}</p>
        ) : bestSellers.length > 0 ? (
          <div style={styles.booksGrid}>
            {bestSellers.slice(0, 5).map((item) => {
              const livro = item.livro;

              return (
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
              );
            })}
          </div>
        ) : (
          <p style={styles.sectionSub}>
            Ainda não há livros vendidos.
          </p>
        )}
      </section>


      <section style={styles.clubBanner}>
        <img
          src={logoMoonImg}
          alt="Clube Caelestis"
          style={styles.clubLogo}
        />
        <span style={styles.clubTag}>CLUBE DO LIVRO</span>
        <h2>Não leia apenas uma história.<br />Faça parte dela.</h2>
        <p>Descubra novas histórias, participe de discussões e compartilhe suas leituras com outros leitores.</p>
        <Link to="/clube" style={{ textDecoration: 'none' }}>
          <button style={styles.clubButton}>
            Conheça o Clube <ArrowRight size={16} style={{ marginLeft: '6px', verticalAlign: 'middle' }} />
          </button>
        </Link>
      </section>

      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2>Novidades</h2>
          <Link to="/lancamentos" style={styles.seeAll}>
            Ver todos os lançamentos →
          </Link>
        </div>
        <p style={styles.sectionSub}>Lançamentos imperdíveis para quem ama ler.</p>

        {loading ? (
          <p style={styles.sectionSub}>Carregando novidades...</p>
        ) : error ? (
          <p style={{ color: '#ff7777' }}>{error}</p>
        ) : books.length > 0 ? (
          <div style={styles.booksGrid}>
            {[...books]
              .sort((a, b) => new Date(b.dataCadastro) - new Date(a.dataCadastro))
              .slice(0, 5)
              .map((livro) => (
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
        ) : (
          <p style={styles.sectionSub}>Ainda não há novidades cadastradas.</p>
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
    gap: '3rem',
  },
  heroBanner: {
    backgroundColor: '#1E124A',
    border: '1px solid #2F2161',
    borderRadius: '12px',
    padding: '3rem 4rem',
    backgroundImage: 'url(' + backgroundImg + ')',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex',
  },
  heroContent: {
    maxWidth: '500px',
  },
  heroSubtitle: {
    color: '#D9AA55',
    fontSize: '0.8rem',
    letterSpacing: '2px',
    fontWeight: 'bold',
  },
  heroTitle: {
    fontSize: '2.5rem',
    color: '#F3EDFA',
    margin: '0.5rem 0',
    lineHeight: '1.2',
  },
  heroDesc: {
    color: '#9E92C0',
    marginBottom: '1.5rem',
  },
  heroButton: {
    backgroundColor: '#D9AA55',
    color: '#120A2A',
    border: 'none',
    padding: '0.7rem 1.5rem',
    borderRadius: '6px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  sectionSub: {
    color: '#9E92C0',
    fontSize: '0.9rem',
    marginBottom: '1rem',
  },
  seeAll: {
    color: '#D9AA55',
    fontSize: '0.85rem',
    textDecoration: 'none',
  },
  seeAllLink: {
    color: '#D9AA55',
    fontSize: '0.85rem',
    textDecoration: 'none',
  },
  categoriesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
    gap: '1.5rem',
    textAlign: 'center',
  },
  categoryItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
    fontSize: '0.9rem',
    color: '#F3EDFA',
  },
  categoryCircle: {
    width: '70px',
    height: '70px',
    borderRadius: '50%',
    backgroundColor: '#1A113C',
    border: '1px solid #D9AA55',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
  },
  booksGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.5rem',
  },
  clubBanner: {
    backgroundImage: 'url(' + backgroundImg + ')',
    border: '1px solid #2F2161',
    borderRadius: '12px',
    padding: '3rem',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
  },
  clubLogo: {
    width: '150px',
    height: 'auto',
    marginBottom: '0.6rem',
    display: 'block',
    objectFit: 'contain',
  },
  clubTag: {
    color: '#D9AA55',
    fontSize: '0.8rem',
    letterSpacing: '2px',
    fontWeight: 'bold',
  },
  clubButton: {
    backgroundColor: '#D9AA55',
    color: '#120A2A',
    border: 'none',
    padding: '0.6rem 1.5rem',
    borderRadius: '6px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '0.5rem',
  }
};