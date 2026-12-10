import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Check } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api.js';
import { imagemUrl } from '../utils/imagemUrl';

export function BookCard({ book }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [added, setAdded] = useState(false);

  function handleAddToCart() {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: '/' }
      });
      return;
    }

    const cart = JSON.parse(
      localStorage.getItem('caelestis_cart') || '[]'
    );

    const existingBook = cart.find(
      item => item.id === book.id
    );

    let updatedCart;

    if (existingBook) {
      updatedCart = cart.map(item =>
        item.id === book.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      updatedCart = [
        ...cart,
        { ...book, quantity: 1 }
      ];
    }

    localStorage.setItem(
      'caelestis_cart',
      JSON.stringify(updatedCart)
    );

    window.dispatchEvent(new Event('cartUpdated'));

    setAdded(true);

    setTimeout(() => setAdded(false), 2000);
  }


  return (
    <div style={styles.card}>
      <div style={styles.imagePlaceholder}>
        {book.imagem ? (
          <img
            src={imagemUrl(book.imagem)}
            alt={`Capa de ${book.title}`}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '4px'
            }}
          />
        ) : (
          <span>📖</span>
        )}
      </div>

      <h4 style={styles.title}>{book.title}</h4>

      <div style={styles.bottomContent}>
        <p style={styles.author}>{book.author}</p>

        {book.rating && (
          <div style={styles.rating}>
            <span>⭐⭐⭐⭐⭐</span>
            <span style={styles.ratingScore}>{book.rating}</span>
          </div>
        )}

        <p style={styles.price}>{book.price}</p>

        <button
          type="button"
          onClick={handleAddToCart}
          style={{
            ...styles.cartButton,
            backgroundColor: added ? '#3C805D' : '#D9AA55'
          }}
        >
          {added ? 'Adicionado!' : 'Carrinho'}
          {added ? <Check size={16} /> : <ShoppingCart size={16} />}
        </button>

        <Link to={`/livro/${book.id}`} style={styles.buyButton}>
          Ver livro
        </Link>
      </div>
    </div>
  );

}

const styles = {
  card: {
    backgroundColor: '#1A113C',
    border: '1px solid #2F2161',
    borderRadius: '8px',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '0.5rem',
    height: '100%',
    boxSizing: 'border-box'
  },

  imagePlaceholder: {
    width: '130px',
    height: '180px',
    backgroundColor: '#25194D',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '2rem',
    marginBottom: '0.5rem'
  },

  title: {
    fontSize: '0.95rem',
    color: '#F3EDFA',
    fontWeight: '600',
    minHeight: '2.4rem',
    width: '100%',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },

  author: {
    fontSize: '0.8rem',
    color: '#9E92C0'
  },

  rating: {
    fontSize: '0.75rem',
    color: '#D9AA55',
    display: 'flex',
    gap: '4px',
    alignItems: 'center'
  },

  ratingScore: {
    color: '#F3EDFA'
  },

  price: {
    fontSize: '1rem',
    fontWeight: 'bold',
    color: '#D9AA55',
    margin: '0.3rem 0'
  },

  cartButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '7px',
    border: 'none',
    borderRadius: '4px',
    padding: '0.65rem 0.3rem',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    color: '#120A2A',
    cursor: 'pointer'
  },

  buyButton: {
    width: '100%',
    backgroundColor: 'transparent',
    color: '#D9AA55',
    border: '1px solid #D9AA55',
    borderRadius: '4px',
    padding: '0.5rem 0',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    textDecoration: 'none',
    cursor: 'pointer',
    boxSizing: 'border-box'
  },
  bottomContent: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginTop: 'auto',
    gap: '0.5rem'
  },

};
