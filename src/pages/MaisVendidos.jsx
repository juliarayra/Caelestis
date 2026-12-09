import { API_URL } from "../api.js";

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, ArrowLeft, BookOpen } from 'lucide-react';

export function MaisVendidos() {
    const [ranking, setRanking] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const carregarRanking = async () => {
            try {
                const response = await fetch(
                    API_URL + '/api/livros/mais-vendidos'
                );

                if (!response.ok) {
                    throw new Error('Não foi possível carregar o ranking.');
                }

                const data = await response.json();
                setRanking(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        carregarRanking();
    }, []);

    const formatarPreco = (preco) =>
        Number(preco).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });

    return (
        <div style={styles.container}>
            <button style={styles.backButton} onClick={() => navigate(-1)}>
                <ArrowLeft size={17} /> Voltar
            </button>

            <header style={styles.header}>
                <Trophy size={35} color="#D9AA55" />
                <h1 style={styles.title}>Livros mais vendidos</h1>
                <p style={styles.subtitle}>
                    Os livros favoritos dos leitores Caelestis.
                </p>
            </header>

            {loading ? (
                <p style={styles.message}>Carregando ranking...</p>
            ) : error ? (
                <p style={styles.error}>{error}</p>
            ) : ranking.length > 0 ? (
                <div style={styles.list}>
                    {ranking.map((item) => {
                        const livro = item.livro;

                        return (
                            <article key={livro.idLivro} style={styles.card}>
                                <div style={styles.position}>
                                    {item.posicao}
                                </div>

                                <img
                                    src={
                                        livro.imagem
                                            ? `${API_URL}${livro.imagem}`
                                            : ''
                                    }
                                    alt={livro.titulo}
                                    style={styles.cover}
                                />

                                <div style={styles.info}>
                                    <h2 style={styles.bookTitle}>{livro.titulo}</h2>
                                    <p style={styles.author}>
                                        {livro.autor?.nome || 'Autor desconhecido'}
                                    </p>
                                    <p style={styles.sales}>
                                        <BookOpen size={15} />
                                        {item.quantidadeVendida} unidades vendidas
                                    </p>
                                    <strong style={styles.price}>
                                        {formatarPreco(livro.preco)}
                                    </strong>
                                </div>

                                <button
                                    style={styles.detailsButton}
                                    onClick={() => navigate(`/livro/${livro.idLivro}`)}
                                >
                                    Ver livro
                                </button>
                            </article>
                        );
                    })}
                </div>
            ) : (
                <p style={styles.message}>
                    Ainda não há livros vendidos.
                </p>
            )}
        </div>
    );
}

const styles = {
    container: {
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '2rem 1.5rem 4rem',
        color: '#F3EDFA',
    },
    backButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        background: 'none',
        border: 'none',
        color: '#D9AA55',
        cursor: 'pointer',
        fontSize: '0.9rem',
        marginBottom: '2rem',
    },
    header: {
        textAlign: 'center',
        marginBottom: '3rem',
    },
    title: {
        fontFamily: 'Georgia, serif',
        fontSize: '2.2rem',
        margin: '0.8rem 0',
    },
    subtitle: {
        color: '#9E92C0',
        fontSize: '0.95rem',
    },
    list: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
    },
    card: {
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem',
        padding: '1.2rem',
        backgroundColor: '#1A113C',
        border: '1px solid #2F2161',
        borderRadius: '12px',
    },
    position: {
        minWidth: '38px',
        fontFamily: 'Georgia, serif',
        fontSize: '1.6rem',
        color: '#D9AA55',
        textAlign: 'center',
    },
    cover: {
        width: '85px',
        height: '125px',
        objectFit: 'cover',
        borderRadius: '6px',
        backgroundColor: '#0F0826',
    },
    info: {
        flex: 1,
        minWidth: 0,
    },
    bookTitle: {
        fontFamily: 'Georgia, serif',
        fontSize: '1.15rem',
        margin: '0 0 0.4rem',
    },
    author: {
        color: '#9E92C0',
        fontSize: '0.88rem',
        margin: '0 0 0.7rem',
    },
    sales: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        color: '#D9AA55',
        fontSize: '0.82rem',
        margin: '0 0 0.7rem',
    },
    price: {
        fontSize: '1rem',
    },
    detailsButton: {
        backgroundColor: '#D9AA55',
        color: '#120A2A',
        border: 'none',
        padding: '0.7rem 1.1rem',
        borderRadius: '6px',
        fontWeight: 'bold',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
    },
    message: {
        textAlign: 'center',
        color: '#9E92C0',
        padding: '3rem 0',
    },
    error: {
        textAlign: 'center',
        color: '#ff7777',
        padding: '2rem 0',
    },
};
