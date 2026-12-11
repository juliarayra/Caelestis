import { API_URL } from "../api.js";
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Landmark } from 'lucide-react';
import { BookCard } from '../components/BookCard';
import { imagemUrl } from '../utils/imagemUrl';

export function PublisherDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [publisher, setPublisher] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const [publisherResponse, booksResponse] = await Promise.all([
          fetch(`${API_URL}/api/editoras/publicas/${id}`),
          fetch(API_URL + '/api/livros')
        ]);

        if (!publisherResponse.ok || !booksResponse.ok) {
          throw new Error('Erro ao carregar os dados da editora.');
        }

        const publisherData = await publisherResponse.json();
        const booksData = await booksResponse.json();

        setPublisher(publisherData);

        setBooks(
          booksData.filter(
            book => Number(book.idEditora) === Number(id)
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
    return <p style={styles.message}>Carregando editora...</p>;
  }

  if (!publisher) {
    return <p style={styles.message}>Editora não encontrada.</p>;
  }

  return (
    <div style={styles.container}>
      <button onClick={() => navigate('/editoras')} style={styles.backBtn}>
        <ArrowLeft size={18} /> Voltar às editoras
      </button>

      <section style={styles.profile}>
        <div style={styles.avatar}>
          {publisher.imagem ? (
            <img
              src={imagemUrl(publisher.imagem)}
              alt={publisher.nome}
              style={styles.avatarImg}
            />
          ) : (
            <Landmark size={55} color="#D9AA55" />
          )}
        </div>

        <h1 style={styles.name}>{publisher.nome}</h1>
      </section>

      <section style={styles.booksSection}>
        <h2 style={styles.sectionTitle}>
          Livros publicados por {publisher.nome}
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
            Ainda não há livros desta editora na plataforma.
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
    width: '100%',
    maxWidth: '1300px',
    margin: '0 auto',
    padding: '3rem 4rem',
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
    objectFit: 'cover',
    borderRadius: '50%'
  },
  name: {
    fontFamily: 'serif',
    fontSize: '2.5rem',
    color: '#F3EDFA',
    margin: 0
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
