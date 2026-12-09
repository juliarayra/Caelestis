import { API_URL } from "../api.js";
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Package } from 'lucide-react';
import { useAuth } from '../context/useAuth';

export function PedidoDetalhes() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [pedido, setPedido] = useState(null);
    const [itens, setItens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function carregarDetalhes() {
            try {
                const headers = {
                    Authorization: `Bearer ${user.token}`
                };

                const [pedidoResponse, itensResponse] = await Promise.all([
                    fetch(`${API_URL}/api/pedidos/${id}`, {
                        headers
                    }),
                    fetch(`${API_URL}/api/livros-pedidos/pedido/${id}`, {
                        headers
                    })
                ]);

                if (!pedidoResponse.ok || !itensResponse.ok) {
                    throw new Error('Não foi possível carregar os detalhes do pedido.');
                }

                const pedidoData = await pedidoResponse.json();
                const itensData = await itensResponse.json();

                setPedido(pedidoData);
                setItens(itensData);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        if (user?.token) {
            carregarDetalhes();
        }
    }, [id, user?.token]);

    const formatarMoeda = valor =>
        Number(valor || 0).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });

    const formatarImagem = imagem => {
        if (!imagem) return null;

        return imagem.startsWith('http')
            ? imagem
            : `${API_URL}${imagem.startsWith('/') ? '' : '/'}${imagem}`;
    };

    const totalUnidades = itens.reduce(
        (total, item) => total + item.quantidade,
        0
    );

    if (loading) {
        return (
            <div style={styles.container}>
                <p style={styles.message}>Carregando detalhes do pedido...</p>
            </div>
        );
    }

    if (error || !pedido) {
        return (
            <div style={styles.container}>
                <p style={styles.error}>
                    {error || 'Pedido não encontrado.'}
                </p>

                <button
                    style={styles.backButton}
                    onClick={() => navigate('/meus-pedidos')}
                >
                    Voltar aos pedidos
                </button>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.content}>

                <button
                    style={styles.backButton}
                    onClick={() => navigate('/meus-pedidos')}
                >
                    <ArrowLeft size={18} />
                    Voltar aos pedidos
                </button>

                <div style={styles.header}>
                    <div>
                        <h1 style={styles.title}>
                            Pedido #{pedido.idPedido}
                        </h1>

                        <p style={styles.subtitle}>
                            Realizado em{' '}
                            {pedido.dataPedido
                                ? new Date(pedido.dataPedido).toLocaleDateString('pt-BR')
                                : 'Data não disponível'}
                        </p>
                    </div>

                    <span style={styles.status}>
                        {pedido.status}
                    </span>
                </div>

                <h2 style={styles.sectionTitle}>
                    <Package size={21} />
                    Livros do pedido
                </h2>

                <div style={styles.itemsList}>
                    {itens.map(item => {
                        const livro = item.livro;
                        const subtotal = item.quantidade * Number(item.precoUnitario);

                        return (
                            <div
                                key={item.idLivroPedido}
                                style={styles.itemCard}
                            >
                                <div style={styles.bookInfo}>
                                    <div style={styles.coverContainer}>
                                        {livro?.imagem ? (
                                            <img
                                                src={formatarImagem(livro.imagem)}
                                                alt={livro.titulo}
                                                style={styles.cover}
                                            />
                                        ) : (
                                            <div style={styles.noCover}>
                                                <Package size={28} />
                                            </div>
                                        )}
                                    </div>

                                    <div style={styles.bookDetails}>
                                        <h3 style={styles.bookTitle}>
                                            {livro?.titulo || `Livro #${item.idLivro}`}
                                        </h3>

                                        <p style={styles.bookAuthor}>
                                            {livro?.autor?.nome || 'Autor não informado'}
                                        </p>

                                        <p style={styles.quantity}>
                                            Quantidade: {item.quantidade}
                                        </p>
                                    </div>
                                </div>

                                <div style={styles.priceInfo}>
                                    <span style={styles.unitPrice}>
                                        {formatarMoeda(item.precoUnitario)} / unidade
                                    </span>

                                    <strong style={styles.subtotal}>
                                        {formatarMoeda(subtotal)}
                                    </strong>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div style={styles.summary}>
                    <div style={styles.summaryRow}>
                        <span>Quantidade de unidades</span>
                        <strong>{totalUnidades}</strong>
                    </div>

                    <div style={styles.summaryRow}>
                        <span>Itens diferentes</span>
                        <strong>{itens.length}</strong>
                    </div>

                    <div style={styles.totalRow}>
                        <span>Total do pedido</span>
                        <strong>{formatarMoeda(pedido.valorTotal)}</strong>
                    </div>
                </div>

            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '80vh',
        padding: '3rem 2rem',
        backgroundColor: '#0F0826',
        color: '#F3EDFA'
    },
    content: {
        maxWidth: '1000px',
        margin: '0 auto'
    },
    backButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        border: 'none',
        background: 'transparent',
        color: '#C5BBD6',
        cursor: 'pointer',
        marginBottom: '2rem'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2.5rem'
    },
    title: {
        fontFamily: 'Georgia, serif',
        fontSize: '2.2rem',
        color: '#D9AA55',
        margin: 0
    },
    subtitle: {
        color: '#A99CBD',
        marginTop: '0.7rem'
    },
    status: {
        padding: '0.5rem 1rem',
        borderRadius: '20px',
        backgroundColor: '#21143D',
        color: '#D9AA55',
        fontSize: '0.85rem'
    },
    sectionTitle: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.7rem',
        fontSize: '1.2rem',
        marginBottom: '1.2rem'
    },
    itemsList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
    },
    itemCard: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem',
        padding: '1.2rem',
        border: '1px solid #281952',
        borderRadius: '12px',
        backgroundColor: '#150B33'
    },
    bookInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '1.2rem',
        flex: 1,
        minWidth: '220px'
    },
    coverContainer: {
        width: '85px',
        height: '125px',
        flexShrink: 0,
        borderRadius: '7px',
        overflow: 'hidden',
        backgroundColor: '#21143D'
    },
    cover: {
        width: '100%',
        height: '100%',
        objectFit: 'cover'
    },
    noCover: {
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#D9AA55'
    },
    bookDetails: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem'
    },
    bookTitle: {
        fontFamily: 'Georgia, serif',
        fontSize: '1.05rem',
        margin: 0
    },
    bookAuthor: {
        color: '#A99CBD',
        fontSize: '0.85rem',
        margin: 0
    },
    quantity: {
        color: '#C5BBD6',
        fontSize: '0.85rem',
        margin: 0
    },
    priceInfo: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '0.5rem'
    },
    unitPrice: {
        color: '#A99CBD',
        fontSize: '0.82rem'
    },
    subtotal: {
        color: '#D9AA55',
        fontSize: '1.05rem'
    },
    summary: {
        width: '100%',
        boxSizing: 'border-box',
        marginTop: '2rem',
        padding: '1.5rem',
        border: '1px solid #281952',
        borderRadius: '12px',
        backgroundColor: '#150B33'
    },
    summaryRow: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '1rem',
        color: '#C5BBD6',
        fontSize: '0.9rem'
    },
    totalRow: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '1rem',
        paddingTop: '1rem',
        borderTop: '1px solid #281952',
        fontWeight: 'bold',
        color: '#D9AA55',
        fontSize: '1.1rem'
    },
    message: {
        textAlign: 'center',
        color: '#C5BBD6',
        padding: '3rem'
    },
    error: {
        color: '#FF7777',
        textAlign: 'center',
        marginBottom: '1.5rem'
    }
};