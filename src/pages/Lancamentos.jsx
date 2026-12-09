import { API_URL } from "../api.js";
import { useEffect, useState } from 'react';
import { BookCard } from '../components/BookCard';

export function Releases() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const carregarLancamentos = async () => {
            try {
                const response = await fetch(API_URL + '/api/livros');

                if (!response.ok) {
                    throw new Error('Não foi possível carregar os lançamentos.');
                }

                const data = await response.json();

                const ordenados = [...data].sort(
                    (a, b) => new Date(b.dataCadastro) - new Date(a.dataCadastro)
                );

                setBooks(ordenados);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        carregarLancamentos();
    }, []);

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <span style={styles.tag}>NOVIDADES CAELESTIS</span>
                <h1 style={styles.title}>Últimos lançamentos</h1>
                <p style={styles.subtitle}>
                    Descubra as histórias que acabaram de chegar.
                </p>
            </header>

            {loading ? (
                <p style={styles.message}>Carregando lançamentos...</p>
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
                <p style={styles.message}>Nenhum lançamento cadastrado.</p>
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
        color: '#9E92C0',
        fontSize: '0.95rem'
    },
    booksGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1.5rem'
    },
    message: {
        textAlign: 'center',
        color: '#9E92C0',
        padding: '3rem 0'
    },
    error: {
        textAlign: 'center',
        color: '#ff7777'
    }
};