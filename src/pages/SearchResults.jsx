import { API_URL } from "../api.js";

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookCard } from '../components/BookCard';

export default function SearchResults() {
    const [searchParams] = useSearchParams();
    const searchTerm = searchParams.get('q') || '';

    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const pesquisarLivros = async () => {
            if (!searchTerm.trim()) {
                setBooks([]);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError('');

                const response = await fetch(
                    `${API_URL}/api/livros/pesquisar?termo=${encodeURIComponent(searchTerm)}`
                );

                if (!response.ok) {
                    throw new Error('Não foi possível realizar a busca.');
                }

                const data = await response.json();
                setBooks(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        pesquisarLivros();
    }, [searchTerm]);

    const styles = {
        sectionTitle: {
            fontFamily: "'Georgia', 'Times New Roman', serif",
            fontSize: '1.8rem',
            fontWeight: '600',
            color: '#F3EDFA',
            textAlign: 'center',
            marginBottom: '0.3rem'
        },

        sectionSub: {
            color: '#9E92C0',
            fontSize: '0.9rem',
            marginBottom: '1rem',
            textAlign: 'center'
        },
    };

    return (
        <main style={{ padding: '40px 6%', minHeight: '70vh', color: '#F3EDFA' }}>
            <p style={styles.sectionSub}>
                Resultados para: <strong>{searchTerm}</strong>
            </p>

            {loading ? (
                <p>Carregando livros...</p>
            ) : error ? (
                <p>{error}</p>
            ) : books.length > 0 ? (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                    gap: '1.5rem',
                    maxWidth: '1100px',
                    margin: '30px auto 0'
                }}>
                    {books.map((book) => (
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
                <p style={styles.sectionSub}>Infelizmente não encontramos nenhum resultado</p>
            )}
        </main>
    );
}
