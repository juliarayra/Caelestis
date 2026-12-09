import { API_URL } from "../api.js";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/useAuth';

export function MeusPedidos() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [pedidos, setPedidos] = useState([]);
    const [itensPorPedido, setItensPorPedido] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function carregarPedidos() {
            try {
                const response = await fetch(
                    API_URL + '/api/pedidos',
                    {
                        headers: {
                            Authorization: `Bearer ${user.token}`
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error('Não foi possível carregar seus pedidos.');
                }
                const data = await response.json();
                setPedidos(data);

                const itensPromises = data.map(async (pedido) => {
                    const itensResponse = await fetch(
                        `${API_URL}/api/livros-pedidos/pedido/${pedido.idPedido}`,
                        {
                            headers: {
                                Authorization: `Bearer ${user.token}`
                            }
                        }
                    );

                    if (!itensResponse.ok) {
                        throw new Error(
                            `Não foi possível carregar os livros do pedido #${pedido.idPedido}.`
                        );
                    }

                    const itens = await itensResponse.json();

                    return [pedido.idPedido, itens];
                });

                const itensCarregados = await Promise.all(itensPromises);

                setItensPorPedido(Object.fromEntries(itensCarregados));


            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        if (user?.token) {
            carregarPedidos();
        }
    }, [user?.token]);

    async function cancelarPedido(idPedido) {
        const confirmar = window.confirm(
            'Tem certeza de que deseja cancelar este pedido?'
        );

        if (!confirmar) return;

        try {
            const response = await fetch(
                `${API_URL}/api/pedidos/${idPedido}/cancelar`,
                {
                    method: 'PATCH',
                    headers: {
                        Authorization: `Bearer ${user.token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Não foi possível cancelar o pedido.');
            }

            setPedidos(prev =>
                prev.map(pedido =>
                    pedido.idPedido === idPedido
                        ? { ...pedido, status: 'CANCELADO' }
                        : pedido
                )
            );

        } catch (err) {
            alert(err.message);
        }
    }

    return (
        <div style={styles.container}>
            <div style={styles.content}>
                <button
                    style={styles.backButton}
                    onClick={() => navigate(-1)}
                >
                    <ArrowLeft size={18} />
                    Voltar
                </button>

                <h1 style={styles.title}>Meus pedidos</h1>

                <p style={styles.subtitle}>
                    Acompanhe suas compras no Caelestis.
                </p>

                {loading ? (
                    <p style={styles.message}>Carregando pedidos...</p>
                ) : error ? (
                    <p style={styles.error}>{error}</p>
                ) : pedidos.length === 0 ? (
                    <div style={styles.empty}>
                        <Package size={48} color="#D9AA55" />
                        <h2>Nenhum pedido encontrado</h2>
                        <p>Suas compras aparecerão aqui.</p>

                        <button
                            style={styles.button}
                            onClick={() => navigate('/')}
                        >
                            Explorar livros
                        </button>
                    </div>
                ) : (
                    <div style={styles.list}>
                        {pedidos.map(pedido => (
                            <div key={pedido.idPedido} style={styles.orderCard}>
                                <div style={styles.orderHeader}>
                                    <div>
                                        <strong>
                                            Pedido #{pedido.idPedido}
                                        </strong>

                                        <p>
                                            {pedido.dataPedido
                                                ? new Date(pedido.dataPedido).toLocaleDateString('pt-BR')
                                                : 'Data não disponível'}
                                        </p>
                                    </div>

                                    <span style={styles.status}>
                                        {pedido.status}
                                    </span>
                                </div>

                                <div style={styles.itemsPreview}>
                                    {(itensPorPedido[pedido.idPedido] || []).map(item => (
                                        <div key={item.idLivroPedido} style={styles.itemPreview}>
                                            <span style={styles.itemName}>
                                                {item.livro?.titulo || `Livro #${item.idLivro}`}
                                            </span>

                                            <span style={styles.itemQuantity}>
                                                Qtd.: {item.quantidade}
                                            </span>
                                        </div>
                                    ))}

                                    <span style={styles.totalItems}>
                                        {(itensPorPedido[pedido.idPedido] || []).reduce(
                                            (total, item) => total + item.quantidade,
                                            0
                                        )} livro(s) no pedido
                                    </span>
                                </div>

                                <div style={styles.orderFooter}>
                                    <strong>
                                        {Number(pedido.valorTotal).toLocaleString('pt-BR', {
                                            style: 'currency',
                                            currency: 'BRL'
                                        })}
                                    </strong>

                                    <button
                                        style={styles.detailsButton}
                                        onClick={() => navigate(`/pedido/${pedido.idPedido}`)}
                                    >
                                        Ver detalhes
                                    </button>

                                    {pedido.status === 'PENDENTE' && (
                                        <button
                                            style={styles.cancelButton}
                                            onClick={() => cancelarPedido(pedido.idPedido)}
                                        >
                                            Cancelar pedido
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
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
    title: {
        fontFamily: 'Georgia, serif',
        fontSize: '2.2rem',
        color: '#D9AA55',
        marginBottom: '0.5rem'
    },
    subtitle: {
        color: '#C5BBD6',
        marginBottom: '2rem'
    },
    message: {
        color: '#C5BBD6',
        textAlign: 'center',
        padding: '3rem'
    },
    error: {
        color: '#FF7777',
        textAlign: 'center'
    },
    empty: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1rem',
        padding: '3rem',
        border: '1px solid #281952',
        borderRadius: '12px',
        backgroundColor: '#150B33',
        textAlign: 'center'
    },
    button: {
        padding: '0.8rem 1.5rem',
        border: 'none',
        borderRadius: '7px',
        backgroundColor: '#D9AA55',
        color: '#0F0826',
        fontWeight: 'bold',
        cursor: 'pointer'
    },
    list: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
    },
    orderCard: {
        padding: '1.5rem',
        border: '1px solid #281952',
        borderRadius: '12px',
        backgroundColor: '#150B33'
    },
    orderHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '1.5rem'
    },
    status: {
        padding: '0.4rem 0.8rem',
        borderRadius: '20px',
        backgroundColor: '#21143D',
        color: '#D9AA55',
        fontSize: '0.8rem'
    },
    itemsPreview: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.7rem',
        padding: '1rem 0',
        marginBottom: '1rem',
        borderTop: '1px solid #281952'
    },
    itemPreview: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem'
    },
    itemName: {
        color: '#F3EDFA',
        fontSize: '0.9rem'
    },
    itemQuantity: {
        color: '#A99CBD',
        fontSize: '0.82rem',
        whiteSpace: 'nowrap'
    },
    totalItems: {
        color: '#D9AA55',
        fontSize: '0.82rem',
        fontWeight: 'bold',
        marginTop: '0.3rem'
    },

    orderFooter: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        paddingTop: '1rem',
        borderTop: '1px solid #281952'
    },
    detailsButton: {
        padding: '0.7rem 1rem',
        border: '1px solid #D9AA55',
        borderRadius: '7px',
        backgroundColor: 'transparent',
        color: '#D9AA55',
        fontWeight: 'bold',
        cursor: 'pointer'
    },
    cancelButton: {
        padding: '0.7rem 1rem',
        border: '1px solid #B94B5A',
        borderRadius: '7px',
        backgroundColor: 'transparent',
        color: '#FF7777',
        cursor: 'pointer'
    }
};