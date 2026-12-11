import { API_URL } from "../api.js";

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, BookOpen } from 'lucide-react';
import { BookCard } from '../components/BookCard';
import { imagemUrl } from '../utils/imagemUrl';

export function AuthorDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [author, setAuthor] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const [authorResponse, booksResponse] = await Promise.all([
          fetch(`${API_URL}/api/autores/${id}`),
          fetch(API_URL + '/api/livros')
        ]);

        if (!authorResponse.ok || !booksResponse.ok) {
          throw new Error('Erro ao carregar os dados do autor.');
        }

        const authorData = await authorResponse.json();
        const booksData = await booksResponse.json();

        setAuthor(authorData);

        setBooks(
          booksData.filter(
            book => book.autor?.idAutor === Number(id)
          )
        );
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    carregarDados();
  }, [id]);

  if (loading) {
    return <p style={styles.message}>Carregando autor...</p>;
  }

  if (!author) {
    return <p style={styles.message}>Autor não encontrado.</p>;
  }

  return (
    <div style={styles.container}>
      <button onClick={() => navigate('/autores')} style={styles.backBtn}>
        <ArrowLeft size={18} /> Voltar aos autores
      </button>

      <section style={styles.profile}>
        <div style={styles.avatar}>
          {author.imagem ? (
            <img
              src={imagemUrl(author.imagem)}
              alt={author.nome}
              style={styles.avatarImg}
            />
          ) : (
            <User size={55} color="#D9AA55" />
          )}
        </div>

        <h1 style={styles.name}>{author.nome}</h1>

        {author.biografia && (
          <p style={styles.biography}>{author.biografia}</p>
        )}
      </section>

      <section style={styles.booksSection}>
        <h2 style={styles.sectionTitle}>
          Livros de {author.nome}
        </h2>

        {books.length > 0 ? (
          <div style={styles.booksGrid}>
            {books.map(book => (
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
          <p style={styles.message}>
            Ainda não há livros deste autor na plataforma.
          </p>
        )}
      </section>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#0F0826',
    minHeight: '100vh',
    padding: '3rem 4rem',
    width: '100%',
    maxWidth: '1300px',
    margin: '0 auto',
    color: '#F3EDFA'
  },
  backBtn: {
    background: 'none',
    border: 'none',
    color: '#D9AA55',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.9rem'
  },
  profile: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: '3rem 1rem',
    marginBottom: '2rem'
  },
  avatar: {
    width: '180px',
    height: '180px',
    borderRadius: '50%',
    border: '3px solid #D9AA55',
    backgroundColor: '#150B33',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: '1.5rem'
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  name: {
    fontFamily: 'serif',
    fontSize: '2.5rem',
    color: '#F3EDFA',
    margin: 0
  },
  biography: {
    color: '#B8ADCC',
    maxWidth: '700px',
    lineHeight: 1.7,
    marginTop: '1rem'
  },
  booksSection: {
    marginTop: '1rem'
  },
  sectionTitle: {
    fontFamily: 'serif',
    fontSize: '1.8rem',
    marginBottom: '2rem'
  },
  booksGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '1.5rem'
  },
  message: {
    color: '#8E82B2',
    textAlign: 'center',
    padding: '3rem'
  }
};
