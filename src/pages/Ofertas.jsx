import { API_URL } from "../api.js";

import { useEffect, useState } from 'react';
import { BookCard } from '../components/BookCard';

export function Ofertas() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const carregarOfertas = async () => {
            try {
                const response = await fetch(API_URL + '/api/livros');

                if (!response.ok) {
                    throw new Error('Não foi possível carregar as ofertas.');
                }

                const data = await response.json();

                const livrosEmOferta = data
                    .filter(livro => Number(livro.preco) <= 45.99)
                    .sort((a, b) => Number(a.preco) - Number(b.preco));

                setBooks(livrosEmOferta);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        carregarOfertas();
    }, []);

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <span style={styles.tag}>OFERTAS ESPECIAIS</span>
                <h1 style={styles.title}>Grandes histórias, pequenos preços.</h1>
                <p style={styles.subtitle}>
                    Livros por até R$ 45,99. Não perca a oportunidade!
                </p>
            </div>

            {loading ? (
                <p style={styles.message}>Carregando ofertas...</p>
            ) : error ? (
                <p style={styles.error}>{error}</p>
            ) : books.length > 0 ? (
                <div style={styles.booksGrid}>
                    {books.map(livro => (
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
                <p style={styles.message}>
                    Nenhum livro disponível nesta faixa de preço no momento.
                </p>
            )}
        </div>
    );
}

const styles = {
    container: {
        maxWidth: '1300px',
        margin: '0 auto',
        padding: '3rem 1.5rem',
        minHeight: '60vh',
        color: '#F3EDFA'
    },
    header: {
        textAlign: 'center',
        marginBottom: '3rem'
    },
    tag: {
        color: '#D9AA55',
        fontSize: '0.8rem',
        letterSpacing: '2px',
        fontWeight: 'bold'
    },
    title: {
        fontSize: '2.2rem',
        margin: '0.8rem 0',
        color: '#F3EDFA'
    },
    subtitle: {
        color: '#B9A9CF',
        fontSize: '1rem'
    },
    booksGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1.5rem'
    },
    message: {
        textAlign: 'center',
        color: '#B9A9CF',
        padding: '3rem 0'
    },
    error: {
        textAlign: 'center',
        color: '#ff7777'
    }
};
