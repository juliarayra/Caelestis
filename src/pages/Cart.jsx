import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Minus, Plus, BookOpen } from 'lucide-react';
import { useAuth } from '../context/useAuth';

export function Cart() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem('caelestis_cart') || '[]');
  });
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  useEffect(() => {
    const updateCart = () => {
      setCart(JSON.parse(localStorage.getItem('caelestis_cart') || '[]'));
    };

    window.addEventListener('storage', updateCart);
    window.addEventListener('cartUpdated', updateCart);

    return () => {
      window.removeEventListener('storage', updateCart);
      window.removeEventListener('cartUpdated', updateCart);
    };
  }, []);

  function saveCart(updatedCart) {
    localStorage.setItem('caelestis_cart', JSON.stringify(updatedCart));
    setCart(updatedCart);
    window.dispatchEvent(new Event('cartUpdated'));
  }

  function updateQuantity(id, amount) {
    const updatedCart = cart
      .map(book =>
        book.id === id
          ? { ...book, quantity: book.quantity + amount }
          : book
      )
      .filter(book => book.quantity > 0);

    saveCart(updatedCart);
  }

  function removeBook(id) {
    saveCart(cart.filter(book => book.id !== id));
  }

  function clearCart() {
    saveCart([]);
  }

 
function parsePrice(price) {
  if (typeof price === 'number') {
    return Number.isFinite(price) ? price : 0;
  }

  const value = String(price)
    .replace(/R\$/g, '')
    .replace(/\s/g, '')
    .trim();

  if (value.includes(',')) {
    return Number(
      value.replace(/\./g, '').replace(',', '.')
    ) || 0;
  }

  return Number(value) || 0;
}


  const total = cart.reduce(
    (sum, book) => sum + parsePrice(book.price) * book.quantity,
    0
  );

  const formatPrice = value =>
    value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });


  async function handleCheckout() {
    if (!user) {
      navigate('/login');
      return;
    }

    if (cart.length === 0) {
      alert('Seu carrinho está vazio.');
      return;
    }

    const pendingOrderKey = `caelestis_pedido_pendente_${user.id}`;

    setIsCheckingOut(true);

    try {
      let pedidoId = localStorage.getItem(pendingOrderKey);

      // Verifica se já existe um pedido pendente
      if (pedidoId) {
        const pendingResponse = await fetch(
          `http://localhost:8080/api/pedidos/${pedidoId}`,
          {
            headers: {
              Authorization: `Bearer ${user.token}`
            }
          }
        );

        if (pendingResponse.ok) {
          const pedidoPendente = await pendingResponse.json();

          if (
            Number(pedidoPendente.idUsuario) !== Number(user.id) ||
            pedidoPendente.status !== 'PENDENTE'
          ) {
            pedidoId = null;
            localStorage.removeItem(pendingOrderKey);
          }
        } else {
          pedidoId = null;
          localStorage.removeItem(pendingOrderKey);
        }
      }

      // Cria um pedido caso não exista um pendente
      if (!pedidoId) {
        const pedidoResponse = await fetch(
          'http://localhost:8080/api/pedidos',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${user.token}`
            },
            body: JSON.stringify({
              valorTotal: 0,
              idUsuario: user.id
            })
          }
        );

        if (!pedidoResponse.ok) {
          throw new Error('Não foi possível criar o pedido.');
        }

        const pedido = await pedidoResponse.json();

        pedidoId = pedido.idPedido;

        localStorage.setItem(pendingOrderKey, pedidoId);
      }

      // Sincroniza todos os livros e quantidades do carrinho
      const itens = cart.map(book => ({
        idLivro: book.id,
        quantidade: book.quantity
      }));

      const syncResponse = await fetch(
        `http://localhost:8080/api/livros-pedidos/pedido/${pedidoId}/sincronizar`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`
          },
          body: JSON.stringify(itens)
        }
      );

      if (!syncResponse.ok) {
        throw new Error(
          'Não foi possível atualizar os livros do pedido.'
        );
      }

      navigate(`/pagamento/${pedidoId}`);

    } catch (error) {
      alert(error.message);
    } finally {
      setIsCheckingOut(false);
    }
  }


  return (
    <div style={styles.container}>
      <h1 style={styles.title}>
        <ShoppingBag size={27} />
        Meu carrinho
      </h1>

      {cart.length === 0 ? (
        <div style={styles.emptyCart}>
          <BookOpen size={48} color="#D9AA55" />
          <h2>Seu carrinho está vazio</h2>
          <p>Existem muitas histórias esperando por você.</p>
          <Link to="/" style={styles.continueButton}>
            Explorar livros
          </Link>
        </div>
      ) : (
        <div style={styles.content}>
          <div style={styles.bookList}>
            {cart.map(book => (
              <div key={book.id} style={styles.bookItem}>
                <div style={styles.bookImage}>
                  {book.imagem ? (
                    <img
                      src={`http://localhost:8080${book.imagem}`}
                      alt={`Capa de ${book.title}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: '6px'
                      }}
                    />
                  ) : (
                    <BookOpen size={35} color="#D9AA55" />
                  )}
                </div>

                <div style={styles.bookInfo}>
                  <h3>{book.title}</h3>
                  <p>{book.author}</p>
                  <strong>{formatPrice(parsePrice(book.price))}</strong>

                  <div style={styles.quantity}>
                    <button onClick={() => updateQuantity(book.id, -1)}>
                      <Minus size={15} />
                    </button>

                    <span>{book.quantity}</span>

                    <button onClick={() => updateQuantity(book.id, 1)}>
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                <button
                  style={styles.removeButton}
                  onClick={() => removeBook(book.id)}
                  title="Remover livro"
                >
                  <Trash2 size={19} />
                </button>
              </div>
            ))}
          </div>

          <aside style={styles.summary}>
            <h2>Resumo do pedido</h2>

            <div style={styles.summaryRow}>
              <span>Subtotal</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <div style={styles.summaryRow}>
              <span>Quantidade de livros</span>
              <strong>
                {cart.reduce((sum, book) => sum + book.quantity, 0)}
              </strong>
            </div>

            <div style={styles.totalRow}>
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <button
              style={styles.checkoutButton}
              onClick={handleCheckout}
              disabled={isCheckingOut}
            >
              {isCheckingOut ? 'Processando...' : 'Finalizar compra'}
            </button>

            <button style={styles.clearButton} onClick={clearCart}>
              Limpar carrinho
            </button>

            <Link to="/" style={styles.continueLink}>
              Continuar comprando
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '3rem 1.5rem',
    color: '#F3EDFA',
    minHeight: '70vh'
  },
  title: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.8rem',
    fontFamily: 'serif',
    marginBottom: '2rem'
  },
  emptyCart: {
    textAlign: 'center',
    backgroundColor: '#1A113C',
    border: '1px solid #2F2161',
    borderRadius: '12px',
    padding: '3rem 1rem'
  },
  continueButton: {
    display: 'inline-block',
    marginTop: '1rem',
    padding: '0.8rem 1.5rem',
    backgroundColor: '#D9AA55',
    color: '#120A2A',
    textDecoration: 'none',
    borderRadius: '6px',
    fontWeight: 'bold'
  },
  content: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)',
    gap: '2rem',
    alignItems: 'start'
  },
  bookList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  bookItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    backgroundColor: '#1A113C',
    border: '1px solid #2F2161',
    borderRadius: '10px',
    padding: '1rem'
  },
  bookImage: {
    width: '85px',
    height: '110px',
    backgroundColor: '#281C4C',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '6px',
    flexShrink: 0
  },
  bookInfo: {
    flex: 1
  },
  quantity: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginTop: '0.8rem'
  },
  removeButton: {
    background: 'none',
    border: 'none',
    color: '#D98B8B',
    cursor: 'pointer'
  },
  summary: {
    backgroundColor: '#1A113C',
    border: '1px solid #2F2161',
    borderRadius: '10px',
    padding: '1.5rem'
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '1rem',
    margin: '1rem 0',
    color: '#B9ACD4'
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    borderTop: '1px solid #49377A',
    paddingTop: '1rem',
    marginTop: '1rem',
    fontSize: '1.1rem'
  },
  checkoutButton: {
    width: '100%',
    marginTop: '1.5rem',
    padding: '0.9rem',
    backgroundColor: '#D9AA55',
    border: 'none',
    borderRadius: '6px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  clearButton: {
    width: '100%',
    marginTop: '0.8rem',
    padding: '0.7rem',
    background: 'transparent',
    border: '1px solid #49377A',
    color: '#F3EDFA',
    borderRadius: '6px',
    cursor: 'pointer'
  },
  continueLink: {
    display: 'block',
    textAlign: 'center',
    marginTop: '1rem',
    color: '#D9AA55',
    textDecoration: 'none'
  }
};
