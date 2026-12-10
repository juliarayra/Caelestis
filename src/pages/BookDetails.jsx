import { API_URL } from "../api.js";

import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Zap, Check, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { imagemUrl } from '../utils/imagemUrl';

export function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);
  const [inShelf, setInShelf] = useState(false);
  const [addingToShelf, setAddingToShelf] = useState(false);
  const [shelfMessage, setShelfMessage] = useState('');
  const [shelfError, setShelfError] = useState(false);

  useEffect(() => {
    const carregarLivro = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/livros/${id}`
        );

        if (!response.ok) {
          throw new Error('Não foi possível carregar este livro.');
        }

        setBook(await response.json());
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    carregarLivro();
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated || !user?.token || !book) return;

    const verificarEstante = async () => {
      try {
        const response = await fetch(
          API_URL + '/api/estante',
          {
            headers: {
              Authorization: `Bearer ${user.token}`
            }
          }
        );

        if (!response.ok) return;

        const data = await response.json();

        setInShelf(
          data.some(
            item => Number(item.idLivro) === Number(book.idLivro)
          )
        );
      } catch (error) {
        console.error('Erro ao verificar estante:', error);
      }
    };

    verificarEstante();
  }, [isAuthenticated, user?.token, book]);

  function adicionarAoCarrinho() {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: `/livro/${id}` }
      });
      return false;
    }

    const cart = JSON.parse(
      localStorage.getItem('caelestis_cart') || '[]'
    );

    const existingBook = cart.find(
      item => Number(item.id) === Number(book.idLivro)
    );

    const updatedCart = existingBook
      ? cart.map(item =>
        Number(item.id) === Number(book.idLivro)
          ? { ...item, quantity: (item.quantity || 1) + 1 }
          : item
      )
      : [
        ...cart,
        {
          id: book.idLivro,
          title: book.titulo,
          author: book.autor?.nome || 'Autor não informado',
          price: book.preco,
          imagem: book.imagem,
          quantity: 1
        }
      ];

    localStorage.setItem(
      'caelestis_cart',
      JSON.stringify(updatedCart)
    );

    window.dispatchEvent(new Event('cartUpdated'));

    return true;
  }

  function handleAddToCart() {
    if (adicionarAoCarrinho()) {
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  }

  function handleBuyNow() {
    if (adicionarAoCarrinho()) {
      navigate('/carrinho');
    }
  }

  async function handleAddToShelf() {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: `/livro/${id}` }
      });
      return;
    }

    if (inShelf || addingToShelf) return;

    try {
      setAddingToShelf(true);
      setShelfMessage('');
      setShelfError(false);

      const response = await fetch(
        API_URL + '/api/estante',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`
          },
          body: JSON.stringify({
            idLivro: book.idLivro
          })
        }
      );

      if (response.status === 409) {
        setInShelf(true);
        setShelfMessage('Este livro já está na sua estante.');
        return;
      }

      if (!response.ok) {
        throw new Error('Não foi possível adicionar o livro à estante.');
      }

      setInShelf(true);
      setShelfMessage('Livro adicionado à sua estante!');
    } catch (error) {
      setShelfError(true);
      setShelfMessage(error.message);
    } finally {
      setAddingToShelf(false);
    }
  }

  if (loading) {
    return <div style={styles.message}>Carregando livro...</div>;
  }

  if (error || !book) {
    return (
      <div style={styles.message}>
        {error || 'Livro não encontrado.'}
      </div>
    );
  }

  const preco = Number(book.preco || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });

  return (
    <div style={styles.page}>
      <div style={styles.layout}>

        <section style={styles.imageSection}>
          <div style={styles.imageBackdrop} />

          <div style={styles.imageFrame}>
            {book.imagem ? (
              <img
                src={imagemUrl(book.imagem)}
                alt={`Capa de ${book.titulo}`}
                style={styles.image}
              />
            ) : (
              <BookOpen size={75} color="#9E92C0" />
            )}
          </div>
        </section>

        <section style={styles.information}>
          <div style={styles.breadcrumb}>
            <Link to="/" style={styles.breadcrumbLink}>
              Início
            </Link>
            <span>›</span>
            <span>{book.titulo}</span>
          </div>

          <h1 style={styles.title}>
            {book.titulo}
          </h1>

          <p style={styles.author}>
            AUTOR:{' '}
            <span>{book.autor?.nome || 'Não informado'}</span>
          </p>

          <div style={styles.divider} />

          <div style={styles.synopsisHeading}>
            <BookOpen size={21} />
            <h3>Sinopse</h3>
          </div>

          <p style={styles.description}>
            {book.descricao || 'Nenhuma descrição disponível para este livro.'}
          </p>

          <div style={styles.extraInformation}>
            <div>
              <span>ISBN: </span>
              <strong>{book.isbn || 'Não informado'}</strong>
            </div>

            {book.categoria?.nome && (
              <div>
                <span>Categoria: </span>
                <strong>{book.categoria.nome}</strong>
              </div>
            )}

            <button
              type="button"
              onClick={handleAddToShelf}
              disabled={inShelf || addingToShelf}
              style={{
                ...styles.shelfButton,
                opacity: inShelf || addingToShelf ? 0.7 : 1
              }}
            >
              {inShelf ? <Check size={18} /> : <BookOpen size={18} />}
              {addingToShelf
                ? 'Adicionando...'
                : inShelf
                  ? 'Na minha estante'
                  : 'Adicionar à minha estante'}
            </button>

            {shelfMessage && (
              <p
                style={{
                  ...styles.shelfMessage,
                  color: shelfError ? '#E58AAB' : '#8E82B2'
                }}
              >
                {shelfMessage}
              </p>
            )}
          </div>
        </section>

        <aside style={styles.purchaseCard}>
          <span style={styles.price}>{preco}</span>

          <button
            type="button"
            onClick={handleBuyNow}
            style={styles.buyButton}
          >
            <Zap size={18} />
            Comprar agora
          </button>

          <button
            type="button"
            onClick={handleAddToCart}
            style={{
              ...styles.cartButton,
              backgroundColor: added ? '#3C805D' : 'transparent',
              borderColor: added ? '#3C805D' : '#D9AA55',
              color: added ? '#FFFFFF' : '#D9AA55'
            }}
          >
            {added ? <Check size={18} /> : <ShoppingCart size={18} />}
            {added ? 'Adicionado!' : 'Adicionar ao carrinho'}
          </button>
        </aside>

      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '85vh',
    backgroundColor: '#0F0826',
    color: '#F3EDFA',
    padding: '2.5rem 3rem',
    boxSizing: 'border-box'
  },

  layout: {
    maxWidth: '1600px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '3rem',
    flexWrap: 'wrap'
  },

  message: {
    minHeight: '60vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F0826',
    color: '#F3EDFA'
  },

  imageSection: {
    position: 'relative',
    width: '390px',
    height: '700px',
    flex: '0 0 390px',
    display: 'flex',
    alignItems: 'center'
  },

  imageBackdrop: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '75%',
    height: '100%',
    background: 'linear-gradient(145deg, #281952, #150B33, #35265F)',
    borderRadius: '10px'
  },

  imageFrame: {
    position: 'relative',
    marginLeft: '85px',
    width: '310px',
    minHeight: '410px',
    padding: '25px',
    backgroundColor: '#1A113C',
    border: '1px solid #39296C',
    borderRadius: '20px',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 12px 35px rgba(0,0,0,0.3)'
  },

  image: {
    width: '100%',
    maxHeight: '430px',
    borderRadius: '10px',
    objectFit: 'contain'
  },

  information: {
    flex: '1 1 430px',
    minWidth: '300px',
    paddingTop: '0.5rem'
  },

  breadcrumb: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    color: '#9E92C0',
    fontSize: '0.85rem',
    marginBottom: '1.5rem'
  },

  breadcrumbLink: {
    color: '#D9AA55',
    textDecoration: 'none'
  },

  title: {
    fontFamily: 'Georgia, serif',
    fontSize: '2.5rem',
    lineHeight: 1.2,
    fontWeight: 'normal',
    color: '#F3EDFA',
    margin: '0 0 1.5rem'
  },

  author: {
    fontSize: '0.8rem',
    letterSpacing: '0.5px',
    color: '#9E92C0',
    margin: 0
  },

  divider: {
    height: '1px',
    backgroundColor: '#35265F',
    margin: '1.5rem 0'
  },

  synopsisHeading: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    color: '#D9AA55',
    marginBottom: '1.5rem'
  },

  synopsisHeadingText: {
    fontSize: '1rem'
  },

  description: {
    color: '#C5BBD8',
    fontSize: '0.95rem',
    lineHeight: 1.9,
    whiteSpace: 'pre-line'
  },

  extraInformation: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2rem',
    marginTop: '2rem',
    paddingTop: '1.5rem',
    borderTop: '1px solid #35265F'
  },

  extraItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '7px'
  },

  purchaseCard: {
    flex: '0 1 320px',
    minWidth: '260px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    padding: '2rem',
    marginTop: '0.5rem',
    backgroundColor: '#1A113C',
    border: '1px solid #2F2161',
    borderRadius: '8px',
    boxSizing: 'border-box'
  },

  price: {
    fontFamily: 'Georgia, serif',
    fontSize: '1.8rem',
    fontWeight: 'bold',
    color: '#D9AA55',
    marginBottom: '0.5rem'
  },

  buyButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '9px',
    padding: '0.9rem 0.5rem',
    backgroundColor: '#D9AA55',
    color: '#120A2A',
    border: '1px solid #D9AA55',
    borderRadius: '5px',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    cursor: 'pointer'
  },

  cartButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '9px',
    padding: '0.9rem 0.5rem',
    border: '1px solid #D9AA55',
    borderRadius: '5px',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  shelfButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '9px',
    padding: '0.9rem 0.5rem',
    backgroundColor: 'transparent',
    border: '1px solid #39296C',
    borderRadius: '5px',
    color: '#D9AA55',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    cursor: 'pointer',
  },

  shelfMessage: {
    textAlign: 'center',
    fontSize: '0.8rem',
    margin: 0,
  },
};
