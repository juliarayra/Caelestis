import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    BookOpen,
    Package,
    Landmark,
    Building2,
    Save,
    X,
    FileText,
    LogOut,
    Pencil,
    Trash2,
    Tags,
    AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/useAuth';


const formatCNPJ = (value) => {
    return value
        .replace(/\D/g, '')
        .slice(0, 14)
        .replace(/^(\d{2})(\d)/, '$1.$2')
        .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d)/, '.$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2');
};


const formatPhone = (value) => {
    const numbers = value.replace(/\D/g, '').slice(0, 11);

    if (numbers.length <= 10) {
        return numbers
            .replace(/^(\d{2})(\d)/, '($1) $2')
            .replace(/(\d{4})(\d)/, '$1-$2');
    }

    return numbers
        .replace(/^(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2');
};

const formatISBN = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 13);

    return digits.replace(
        /^(\d{3})(\d{2})(\d{5})(\d{2})(\d{1})$/,
        '$1-$2-$3-$4-$5'
    );
};

export function PublisherDashboard() {

    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 768);
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const [activeTab, setActiveTab] = useState('dashboard');
    const [books, setBooks] = useState([]);
    const [loadingBooks, setLoadingBooks] = useState(true);
    const [error, setError] = useState('');
    const [categories, setCategories] = useState([]);
    const [showBookForm, setShowBookForm] = useState(false);
    const [stocks, setStocks] = useState([]);
    const [publisher, setPublisher] = useState(null);
    const [editingBookId, setEditingBookId] = useState(null);
    const [selectedBookImage, setSelectedBookImage] = useState(null);
    const [bookImagePreview, setBookImagePreview] = useState('');
    const [selectedPublisherImage, setSelectedPublisherImage] = useState(null);

    const [editingPublisher, setEditingPublisher] = useState(false);

    const [publisherForm, setPublisherForm] = useState({
        nome: '',
        cnpj: '',
        email: '',
        telefone: ''
    });

    const [savingPublisher, setSavingPublisher] = useState(false);

    const [newBook, setNewBook] = useState({
        titulo: '',
        autor: '',
        idCategoria: '',
        preco: '',
        quantidade: '',
        isbn: '',
        descricao: ''
    });

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const uploadPublisherImage = async (file) => {
        const formData = new FormData();
        formData.append('imagem', file);

        const response = await fetch('http://localhost:8080/api/upload/editora', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${user?.token}`
            },
            body: formData
        });

        if (!response.ok) {
            throw new Error('Não foi possível enviar a foto da editora.');
        }

        const data = await response.json();
        console.log('Retorno do upload:', data);
        return data.imagem;
    };


    const handleUpdatePublisher = async (e) => {
        e.preventDefault();

        if (
            !publisherForm.nome.trim() ||
            !publisherForm.cnpj.trim() ||
            !publisherForm.email.trim() ||
            !publisherForm.telefone.trim()
        ) {
            setError('Preencha todos os campos antes de salvar.');
            return;
        }

        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(publisherForm.email);

        if (!emailValido) {
            setError('Digite um endereço de e-mail válido.');
            return;
        }

        const cnpjNumeros = publisherForm.cnpj.replace(/\D/g, '');
        const telefoneNumeros = publisherForm.telefone.replace(/\D/g, '');

        if (cnpjNumeros.length !== 14) {
            setError('O CNPJ deve conter 14 números.');
            return;
        }

        if (telefoneNumeros.length !== 10 && telefoneNumeros.length !== 11) {
            setError('Digite um telefone válido com DDD.');
            return;
        }

        setSavingPublisher(true);
        setError('');

        try {
            let imagem = publisher?.imagem || '';

            if (selectedPublisherImage) {
                imagem = await uploadPublisherImage(selectedPublisherImage);
            }

            const response = await fetch(
                `http://localhost:8080/api/editoras/${publisher.idEditora}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${user?.token}`
                    },
                    body: JSON.stringify({
                        ...publisherForm,
                        imagem
                    })
                }
            );

            if (!response.ok) {
                const mensagem = await response.text();
                throw new Error(
                    mensagem || 'Não foi possível atualizar os dados da editora.'
                );
            }

            const updatedPublisher = await response.json();
            console.log('Editora atualizada:', updatedPublisher);

            setPublisher(updatedPublisher);
            setSelectedPublisherImage(null);

            setPublisherForm({
                nome: updatedPublisher.nome || '',
                cnpj: updatedPublisher.cnpj || '',
                email: updatedPublisher.email || '',
                telefone: updatedPublisher.telefone || ''
            });

            setEditingPublisher(false);
        } catch (error) {
            setError(error.message);
        } finally {
            setSavingPublisher(false);
        }
    };


    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    useEffect(() => {

        const carregarLivros = async () => {
            try {
                const headers = {
                    Authorization: `Bearer ${user?.token}`
                };

                const [livrosResponse, categoriasResponse, estoqueResponse, editoraResponse] = await Promise.all([
                    fetch('http://localhost:8080/api/livros', { headers }),
                    fetch('http://localhost:8080/api/categorias', { headers }),
                    fetch('http://localhost:8080/api/estoques', { headers }),
                    fetch('http://localhost:8080/api/editoras/minha-editora', { headers })
                ]);

                if (
                    !livrosResponse.ok ||
                    !categoriasResponse.ok ||
                    !estoqueResponse.ok ||
                    !editoraResponse.ok
                ) {
                    throw new Error('Não foi possível carregar os dados.');
                }

                const livrosData = await livrosResponse.json();
                const categoriasData = await categoriasResponse.json();
                const estoqueData = await estoqueResponse.json();
                const editoraData = await editoraResponse.json();

                setBooks(
                    livrosData.filter(
                        livro => Number(livro.idEditora) === Number(editoraData.idEditora)
                    )
                );
                setCategories(categoriasData);
                setStocks(estoqueData);
                setPublisher(editoraData);
                setPublisherForm({
                    nome: editoraData.nome || '',
                    cnpj: formatCNPJ(editoraData.cnpj || ''),
                    email: editoraData.email || '',
                    telefone: formatPhone(editoraData.telefone || '')
                });

            } catch (error) {
                setError(error.message);
            } finally {
                setLoadingBooks(false);
            }
        };


        if (user?.token) {
            carregarLivros();
        }
    }, [user?.token]);

    const uploadBookImage = async (image) => {
        if (!image) return '';

        const formData = new FormData();
        formData.append('imagem', image);

        const response = await fetch('http://localhost:8080/api/upload/livro', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${user?.token}`
            },
            body: formData
        });

        if (!response.ok) {
            throw new Error('Erro ao enviar a capa do livro.');
        }

        const data = await response.json();
        return data.imagem;
    };

    const handleAddBook = async (e) => {
        e.preventDefault();

        const isEditing = Boolean(editingBookId);

        try {
            let imagem = '';

            if (selectedBookImage) {
                imagem = await uploadBookImage(selectedBookImage);
            } else if (isEditing) {
                const livroAtual = books.find(
                    (book) => book.idLivro === editingBookId
                );

                imagem = livroAtual?.imagem || '';
            }

            const response = await fetch(
                isEditing
                    ? `http://localhost:8080/api/livros/${editingBookId}`
                    : 'http://localhost:8080/api/livros',
                {
                    method: isEditing ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${user?.token}`
                    },
                    body: JSON.stringify({
                        titulo: newBook.titulo,
                        autor: newBook.autor,
                        idCategoria: Number(newBook.idCategoria),
                        preco: Number(newBook.preco.replace(',', '.')),
                        quantidade: Number(newBook.quantidade),
                        isbn: newBook.isbn,
                        descricao: newBook.descricao,
                        imagem
                    })
                }
            );

            if (!response.ok) {
                throw new Error(
                    isEditing
                        ? 'Não foi possível atualizar o livro.'
                        : 'Não foi possível cadastrar o livro.'
                );
            }

            const livrosResponse = await fetch('http://localhost:8080/api/livros', {
                headers: {
                    Authorization: `Bearer ${user?.token}`
                }
            });

            if (!livrosResponse.ok) {
                throw new Error('Não foi possível atualizar a lista.');
            }

            const livrosData = await livrosResponse.json();
            setBooks(
                livrosData.filter(
                    livro => Number(livro.idEditora) === Number(publisher?.idEditora)
                )
            );

            const estoqueResponse = await fetch(
                'http://localhost:8080/api/estoques',
                {
                    headers: {
                        Authorization: `Bearer ${user?.token}`
                    }
                }
            );

            if (!estoqueResponse.ok) {
                throw new Error('Não foi possível atualizar o estoque.');
            }

            const estoqueData = await estoqueResponse.json();
            setStocks(estoqueData);

            setNewBook({
                titulo: '',
                autor: '',
                idCategoria: '',
                preco: '',
                quantidade: '',
                isbn: '',
                descricao: ''
            });

            setSelectedBookImage(null);
            setBookImagePreview('');
            setEditingBookId(null);
            setShowBookForm(false);
            setError('');

            alert(
                isEditing
                    ? 'Livro atualizado com sucesso!'
                    : 'Livro cadastrado com sucesso!'
            );

        } catch (error) {
            setError(error.message);
        }
    };



    const handleEditBook = async (book) => {
        try {
            const response = await fetch(
                `http://localhost:8080/api/estoques/livro/${book.idLivro}`,
                {
                    headers: {
                        Authorization: `Bearer ${user?.token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Não foi possível carregar o estoque do livro.');
            }

            const estoque = await response.json();

            setSelectedBookImage(null);
            setBookImagePreview(
                book.imagem
                    ? `http://localhost:8080${book.imagem}`
                    : ''
            );

            setEditingBookId(book.idLivro);

            setNewBook({
                titulo: book.titulo || '',
                autor: book.autor?.nome || '',
                idCategoria: String(book.categoria?.idCategoria || ''),
                preco: String(book.preco ?? '').replace('.', ','),
                quantidade: String(estoque.quantidade ?? ''),
                isbn: book.isbn || '',
                descricao: book.descricao || ''
            });

            setShowBookForm(true);

        } catch (error) {
            setError(error.message);
        }
    };

    const handleDeleteBook = async (id) => {
        const confirmar = window.confirm('Tem certeza de que deseja excluir este livro?');

        if (!confirmar) return;

        try {
            const response = await fetch(`http://localhost:8080/api/livros/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${user?.token}`
                }
            });

            if (!response.ok) {
                throw new Error('Não foi possível excluir o livro.');
            }

            setBooks(prevBooks =>
                prevBooks.filter(book => book.idLivro !== id)
            );

            setError('');

        } catch (error) {
            setError(error.message);
        }
    };


    const totalBooks = books.length;

    const totalStock = stocks.reduce(
        (total, stock) => total + (Number(stock.quantidade) || 0),
        0
    );

    const totalCategories = new Set(
        books.map(book => book.categoria?.idCategoria).filter(Boolean)
    ).size;

    const lowStock = books.filter(book => {
        const estoque = stocks.find(
            stock => stock.idLivro === book.idLivro
        );

        return (Number(estoque?.quantidade) || 0) <= 20;
    }).length;


    const normalStock = books.length - lowStock;

    const lowStockPercentage = books.length > 0
        ? (lowStock / books.length) * 100
        : 0;

    const normalStockPercentage = books.length > 0
        ? (normalStock / books.length) * 100
        : 0;

    const booksByCategory = categories.map(category => ({
        name: category.nome,
        total: books.filter(
            book => Number(book.categoria?.idCategoria) === Number(category.idCategoria)
        ).length
    }));

    const maxBooksPerCategory = Math.max(
        ...booksByCategory.map(category => category.total),
        1
    );


    const donutColors = [
        '#C05CE8',
        '#8E82B2',
        '#7547C8',
        '#E49BEF',
        '#5B3A9E',
        '#A78BFA',
        '#D68ACF',
        '#49316F'
    ];

    const categoryDonutTotal = booksByCategory.reduce(
        (total, category) => total + category.total,
        0
    );

    let donutOffset = 0;

    const donutSegments = booksByCategory.map((category, index) => {
        const start = donutOffset;
        const percentage = categoryDonutTotal > 0
            ? (category.total / categoryDonutTotal) * 100
            : 0;

        donutOffset += percentage;

        return {
            name: category.name,
            total: category.total,
            color: donutColors[index % donutColors.length],
            start,
            end: donutOffset
        };
    });

    const donutGradient = `conic-gradient(${donutSegments
        .map(segment =>
            `${segment.color} ${segment.start}% ${segment.end}%`
        )
        .join(', ')
        })`;


    const stockByBook = books.map(book => {
        const estoque = stocks.find(
            stock => Number(stock.idLivro) === Number(book.idLivro)
        );

        return {
            name: book.titulo,
            total: Number(estoque?.quantidade) || 0
        };
    });

    const maxStock = Math.max(
        ...stockByBook.map(book => book.total),
        1
    );

    return (
        <div style={{
            ...styles.container,
            flexDirection: isMobile ? 'column' : 'row'
        }}>

            <aside style={{
                ...styles.sidebar,
                width: isMobile ? '100%' : '250px',
                padding: isMobile ? '1rem' : '2rem 1.5rem',
                borderRight: 'none',
                borderBottom: isMobile ? '1px solid #281952' : 'none'
            }}>
                <div style={styles.logoArea}>
                    <h2 style={styles.logoText}>Caelestis</h2>
                    <span style={styles.publisherBadge}>PUBLISHER DASHBOARD</span>
                </div>

                <nav style={styles.navMenu}>
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        style={{
                            ...styles.navItem,
                            backgroundColor: activeTab === 'dashboard' ? '#281952' : 'transparent'
                        }}
                    >
                        <LayoutDashboard size={18} color="#D9AA55" />
                        Dashboard
                    </button>

                    <button
                        onClick={() => setActiveTab('books')}
                        style={{
                            ...styles.navItem,
                            backgroundColor: activeTab === 'books' ? '#281952' : 'transparent'
                        }}
                    >
                        <BookOpen size={18} color="#D9AA55" />
                        Meus livros
                    </button>

                    <button
                        onClick={() => setActiveTab('stock')}
                        style={{
                            ...styles.navItem,
                            backgroundColor: activeTab === 'stock' ? '#281952' : 'transparent'
                        }}
                    >
                        <Package size={18} color="#D9AA55" />
                        Estoque
                    </button>

                    <button
                        onClick={() => setActiveTab('publisher')}
                        style={{
                            ...styles.navItem,
                            backgroundColor: activeTab === 'publisher' ? '#281952' : 'transparent'
                        }}
                    >
                        <Landmark size={18} color="#D9AA55" />
                        Minha editora
                    </button>
                </nav>

                <button onClick={handleLogout} style={styles.logoutBtn}>
                    <LogOut size={18} />
                    Sair
                </button>
            </aside>

            <main style={styles.mainContent}>
                <header style={styles.dashboardHeader}>
                    <div>
                        <span style={styles.topSubhead}>Área da editora</span>
                        <h1 style={styles.pageTitle}>
                            {activeTab === 'dashboard' && 'Dashboard'}
                            {activeTab === 'books' && 'Meus livros'}
                            {activeTab === 'stock' && 'Estoque'}
                            {activeTab === 'publisher' && 'Minha editora'}
                        </h1>
                    </div>
                </header>




                {activeTab === 'dashboard' && (
                    <div>
                        <div style={styles.statsGrid}>
                            <div style={styles.statCard}>
                                <h2 style={styles.statNumber}>{totalBooks}</h2>
                                <p style={styles.statLabel}>Total de livros</p>
                            </div>

                            <div style={styles.statCard}>
                                <h2 style={styles.statNumber}>{totalStock}</h2>
                                <p style={styles.statLabel}>Unidades em estoque</p>
                            </div>

                            <div style={styles.statCard}>
                                <h2 style={styles.statNumber}>{totalCategories}</h2>
                                <p style={styles.statLabel}>Categorias</p>
                            </div>

                            <div style={styles.statCard}>
                                <h2 style={styles.statNumber}>{lowStock}</h2>
                                <p style={styles.statLabel}>Estoque baixo</p>
                            </div>
                        </div>

                        <div style={styles.chartsGrid}>
                            <div style={styles.donutChart}>
                                <h3 style={{
                                    fontFamily: 'serif',
                                    color: '#F3EDFA',
                                    fontSize: '1rem'
                                }}>
                                    Distribuição de livros
                                </h3>

                                <div style={styles.donutContent}>
                                    <div style={{
                                        ...styles.donutVisual,
                                        background: categoryDonutTotal > 0
                                            ? donutGradient
                                            : '#281952'
                                    }}>
                                        <div style={styles.donutCenter}>
                                            <h2 style={styles.statNumber}>{categoryDonutTotal}</h2>
                                            <p style={styles.statLabel}>Livros</p>
                                        </div>
                                    </div>

                                    <div style={styles.donutLegend}>
                                        {donutSegments.map((segment, index) => (
                                            <div key={segment.name} style={styles.donutLegendItem}>
                                                <span style={{
                                                    ...styles.donutColor,
                                                    backgroundColor: segment.color
                                                }} />

                                                <span>{segment.name}</span>

                                                <strong style={{ marginLeft: 'auto' }}>
                                                    {segment.total}
                                                </strong>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div style={styles.stockChart}>
                                <h3 style={{
                                    fontFamily: 'serif',
                                    color: '#F3EDFA',
                                    fontSize: '1.1rem',
                                    marginBottom: '1.5rem'
                                }}>
                                    Situação do estoque
                                </h3>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <div style={styles.stockInfo}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <BookOpen size={17} color="#A78BFA" />
                                            Estoque normal
                                        </span>
                                        <strong>{normalStock} livros</strong>
                                    </div>

                                    <div style={styles.stockTrack}>
                                        <div style={{
                                            ...styles.stockNormalBar,
                                            width: `${normalStockPercentage}%`,
                                            borderRadius: '10px',
                                            transition: 'width 0.5s ease'
                                        }} />
                                    </div>
                                </div>

                                <div>
                                    <div style={styles.stockInfo}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <AlertTriangle size={17} color="#E49BEF" />
                                            Estoque baixo
                                        </span>
                                        <strong>{lowStock} livros</strong>
                                    </div>

                                    <div style={styles.stockTrack}>
                                        <div style={{
                                            ...styles.stockLowBar,
                                            width: `${lowStockPercentage}%`,
                                            borderRadius: '10px',
                                            transition: 'width 0.5s ease'
                                        }} />
                                    </div>

                                    <p style={{
                                        color: '#8E82B2',
                                        fontFamily: 'Segoe UI, sans-serif',
                                        fontSize: '0.78rem',
                                        marginTop: '0.5rem'
                                    }}>
                                        Livros com até 20 unidades disponíveis.
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>
                )}





                {
                    activeTab === 'books' && (
                        <div>
                            <button onClick={() => {
                                setEditingBookId(null);
                                setSelectedBookImage(null);
                                setBookImagePreview('');
                                setNewBook({
                                    titulo: '',
                                    autor: '',
                                    idCategoria: '',
                                    preco: '',
                                    quantidade: '',
                                    isbn: '',
                                    descricao: ''
                                });
                                setShowBookForm(true);
                            }}
                                type="button"
                                style={styles.addButton}
                            >
                                + Cadastrar livro
                            </button>

                            {showBookForm && (
                                <div style={styles.sectionBox}>

                                    <form style={styles.formGrid} onSubmit={handleAddBook}>
                                        <input
                                            style={styles.formInput}
                                            type="text"
                                            placeholder="Título do livro"
                                            value={newBook.titulo}
                                            onChange={(e) => setNewBook({
                                                ...newBook,
                                                titulo: e.target.value
                                            })}
                                        />

                                        <input
                                            style={styles.formInput}
                                            type="text"
                                            placeholder="Autor"
                                            value={newBook.autor}
                                            onChange={(e) => setNewBook({
                                                ...newBook,
                                                autor: e.target.value
                                            })}
                                        />

                                        <select
                                            style={styles.formInput}
                                            value={newBook.idCategoria}
                                            onChange={(e) => setNewBook({
                                                ...newBook,
                                                idCategoria: e.target.value
                                            })}
                                        >
                                            <option value="">Categoria</option>

                                            {categories.map((category) => (
                                                <option
                                                    key={category.idCategoria}
                                                    value={category.idCategoria}
                                                >
                                                    {category.nome}
                                                </option>
                                            ))}
                                        </select>

                                        <input
                                            style={styles.formInput}
                                            type="text"
                                            inputMode="decimal"
                                            placeholder="Preço (ex: 49,90)"
                                            value={newBook.preco}
                                            onChange={(e) => {
                                                let value = e.target.value.replace(/\D/g, '');

                                                value = (Number(value) / 100).toFixed(2);

                                                setNewBook({
                                                    ...newBook,
                                                    preco: value.replace('.', ',')
                                                });
                                            }}
                                        />

                                        <input
                                            style={styles.formInput}
                                            type="number"
                                            placeholder="Quantidade"
                                            min="0"
                                            value={newBook.quantidade}
                                            onChange={(e) => setNewBook({
                                                ...newBook,
                                                quantidade: e.target.value
                                            })}
                                        />

                                        <input
                                            style={styles.formInput}
                                            type="text"
                                            placeholder="ISBN"
                                            value={newBook.isbn}
                                            onChange={(e) => setNewBook({
                                                ...newBook,
                                                isbn: formatISBN(e.target.value)
                                            })}
                                        />

                                        <div style={{
                                            ...styles.formFullWidth,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '16px'
                                        }}>
                                            <div style={{ flex: 1 }}>
                                                <label style={styles.publisherLabel}>
                                                    Capa do livro
                                                </label>

                                                <input
                                                    type="file"
                                                    accept=".jpg,.jpeg,.png,.webp"
                                                    style={styles.formInput}
                                                    onChange={(e) => {
                                                        const file = e.target.files[0];

                                                        if (file) {
                                                            setSelectedBookImage(file);
                                                            setBookImagePreview(URL.createObjectURL(file));
                                                        }
                                                    }}
                                                />
                                            </div>

                                            {bookImagePreview && (
                                                <img
                                                    src={bookImagePreview}
                                                    alt="Prévia da capa"
                                                    style={{
                                                        width: '75px',
                                                        height: '105px',
                                                        objectFit: 'cover',
                                                        borderRadius: '6px',
                                                        border: '1px solid #38245C'
                                                    }}
                                                />
                                            )}
                                        </div>

                                        <textarea
                                            style={{
                                                ...styles.formInput,
                                                ...styles.formFullWidth,
                                                resize: 'vertical'
                                            }}
                                            placeholder="Descrição do livro"
                                            rows="3"
                                            value={newBook.descricao}
                                            onChange={(e) => setNewBook({
                                                ...newBook,
                                                descricao: e.target.value
                                            })}
                                        />

                                        <div style={styles.formActions}>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedBookImage(null);
                                                    setBookImagePreview('');
                                                    setShowBookForm(false);
                                                    setSelectedBookImage(null);
                                                    setBookImagePreview('');
                                                }}
                                                style={styles.cancelButton}
                                            >
                                                Cancelar
                                            </button>

                                            <button
                                                type="submit"
                                                style={styles.saveButton}
                                            >
                                                {editingBookId ? 'Salvar alterações' : 'Cadastrar livro'}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {loadingBooks ? (
                                <p style={{ color: '#8E82B2' }}>Carregando livros...</p>
                            ) : error ? (
                                <p style={{ color: '#E74C3C' }}>{error}</p>
                            ) : books.length === 0 ? (
                                <div style={styles.sectionBox}>
                                    <p style={{ color: '#8E82B2' }}>
                                        Você ainda não possui livros cadastrados.
                                    </p>
                                </div>
                            ) : (
                                <div style={styles.tableWrapper}>
                                    <table style={styles.table}>
                                        <thead>
                                            <tr>
                                                <th style={styles.th}>Título</th>
                                                <th style={styles.th}>Autor</th>
                                                <th style={styles.th}>Categoria</th>
                                                <th style={styles.th}>Preço</th>
                                                <th style={styles.th}>Ação</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {books.map((book) => (
                                                <tr key={book.idLivro} style={styles.tr}>
                                                    <td style={styles.td}>{book.titulo}</td>
                                                    <td style={styles.td}>{book.autor?.nome || 'Sem autor'}</td>
                                                    <td style={styles.td}>
                                                        {book.categoria?.nome || 'Sem categoria'}
                                                    </td>
                                                    <td style={styles.td}>
                                                        {Number(book.preco).toLocaleString('pt-BR', {
                                                            style: 'currency',
                                                            currency: 'BRL'
                                                        })}
                                                    </td>
                                                    <td style={styles.td}>
                                                        <button
                                                            type="button"
                                                            style={styles.editBtn}
                                                            title="Editar livro"
                                                            onClick={() => handleEditBook(book)}
                                                        >
                                                            <Pencil size={16} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            style={styles.deleteBtn}
                                                            title="Excluir livro"
                                                            onClick={() => handleDeleteBook(book.idLivro)}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )
                }



                {
                    activeTab === 'stock' && (
                        <div style={styles.sectionBox}>

                            <p style={{ color: '#8E82B2', marginBottom: '1rem' }}>
                                Acompanhe as quantidades disponíveis.
                            </p>

                            <div style={styles.tableWrapper}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>Livro</th>
                                            <th style={styles.th}>Categoria</th>
                                            <th style={styles.th}>Quantidade</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {books.map((book) => {
                                            const estoque = stocks.find(
                                                stock => stock.idLivro === book.idLivro
                                            );

                                            const categoria = categories.find(
                                                category => Number(category.idCategoria) === Number(book.categoria?.idCategoria)
                                            );

                                            return (
                                                <tr key={book.idLivro} style={styles.tr}>
                                                    <td style={styles.td}>{book.titulo}</td>
                                                    <td style={styles.td}>
                                                        {categoria?.nome || 'Sem categoria'}
                                                    </td>
                                                    <td style={styles.td}>
                                                        {estoque?.quantidade ?? 0} unidades
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )
                }



                {
                    activeTab === 'publisher' && (
                        <div style={styles.publisherProfile}>

                            <div style={styles.publisherBanner}>
                                <div style={styles.publisherAvatar}>
                                    {publisher?.imagem ? (
                                        <img
                                            src={`http://localhost:8080${publisher.imagem}`}
                                            alt={`Logo da ${publisher.nome}`}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                borderRadius: '50%',
                                                objectFit: 'cover'
                                            }}
                                        />
                                    ) : (
                                        <Building2 size={44} color="#D9AA55" />
                                    )}
                                </div>

                                <div style={styles.publisherInfo}>
                                    <span style={styles.publisherBadge}>
                                        Editora • {publisher?.status || 'Carregando'}
                                    </span>

                                    <h1 style={styles.publisherName}>
                                        {publisher?.nome || 'Minha editora'}
                                    </h1>

                                    <p style={styles.publisherDescription}>
                                        Gerencie as informações da sua editora no Caelestis.
                                    </p>
                                </div>
                            </div>

                            <div style={styles.publisherCard}>

                                <div style={styles.publisherHeader}>
                                    <h2 style={styles.publisherTitle}>
                                        <FileText size={18} color="#D9AA55" />
                                        Informações da Editora
                                    </h2>

                                    <div style={styles.publisherActions}>
                                        {!editingPublisher ? (
                                            <button
                                                type="button"
                                                style={styles.publisherEditButton}
                                                onClick={() => setEditingPublisher(true)}
                                            >
                                                <Pencil size={16} />
                                                Editar informações
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                style={styles.publisherCancelButton}
                                                onClick={() => {
                                                    setPublisherForm({
                                                        nome: publisher?.nome || '',
                                                        cnpj: publisher?.cnpj || '',
                                                        email: publisher?.email || '',
                                                        telefone: publisher?.telefone || ''
                                                    });
                                                    setError('');
                                                    setEditingPublisher(false);
                                                    setSelectedPublisherImage(null);
                                                }}
                                            >
                                                <X size={16} />
                                                Cancelar
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {error && (
                                    <p style={styles.publisherError}>
                                        {error}
                                    </p>
                                )}



                                <form onSubmit={handleUpdatePublisher} style={styles.publisherForm}>

                                    <div style={styles.publisherFields}>
                                        <div>
                                            <label style={styles.publisherLabel}>Nome da editora</label>
                                            <input
                                                type="text"
                                                value={editingPublisher ? publisherForm.nome : publisher?.nome || ''}
                                                readOnly={!editingPublisher}
                                                onChange={(e) => setPublisherForm({
                                                    ...publisherForm,
                                                    nome: e.target.value
                                                })}
                                                style={styles.publisherInput}
                                            />
                                        </div>

                                        <div>
                                            <label style={styles.publisherLabel}>CNPJ</label>
                                            <input
                                                type="text"
                                                value={editingPublisher ? publisherForm.cnpj : publisher?.cnpj || ''}
                                                readOnly={!editingPublisher}
                                                onChange={(e) => setPublisherForm({
                                                    ...publisherForm,
                                                    cnpj: formatCNPJ(e.target.value)
                                                })}
                                                style={styles.publisherInput}
                                            />
                                        </div>

                                        <div>
                                            <label style={styles.publisherLabel}>E-mail</label>
                                            <input
                                                type="email"
                                                value={editingPublisher ? publisherForm.email : publisher?.email || ''}
                                                readOnly={!editingPublisher}
                                                onChange={(e) => setPublisherForm({
                                                    ...publisherForm,
                                                    email: e.target.value
                                                })}
                                                style={styles.publisherInput}
                                            />
                                        </div>

                                        <div>
                                            <label style={styles.publisherLabel}>Telefone</label>
                                            <input
                                                type="text"
                                                value={editingPublisher ? publisherForm.telefone : publisher?.telefone || ''}
                                                readOnly={!editingPublisher}
                                                onChange={(e) => setPublisherForm({
                                                    ...publisherForm,
                                                    telefone: formatPhone(e.target.value)
                                                })}
                                                style={styles.publisherInput}
                                            />
                                        </div>

                                        {editingPublisher && (
                                            <div>
                                                <label style={styles.publisherLabel}>Foto da editora</label>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => {
                                                        setSelectedPublisherImage(e.target.files[0] || null);
                                                    }}
                                                    style={styles.publisherInput}
                                                />
                                            </div>
                                        )}
                                    </div>

                                    {editingPublisher && (
                                        <button
                                            type="submit"
                                            disabled={savingPublisher}
                                            style={styles.publisherSaveButton}
                                        >
                                            <Save size={16} />
                                            {savingPublisher ? 'Salvando...' : 'Salvar alterações'}
                                        </button>
                                    )}

                                </form>

                            </div>

                        </div>
                    )
                }


            </main >
        </div >
    );
}

const styles = {

    container: {
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#0F0826',
        color: '#F3EDFA'
    },
    sidebar: {
        width: '250px',
        flexShrink: 0,
        backgroundColor: '#150B33',
        borderRight: '1px solid #281952',
        padding: '2rem 1.5rem',
        display: 'flex',
        flexDirection: 'column'
    },
    addButton: {
        backgroundColor: '#D9AA55',
        color: '#150B33',
        border: 'none',
        borderRadius: '8px',
        padding: '0.8rem 1.2rem',
        fontWeight: 'bold',
        cursor: 'pointer',
        marginBottom: '1.5rem'
    },
    logoArea: {
        marginBottom: '2.5rem'
    },
    logoText: {
        fontSize: '1.6rem',
        fontFamily: 'serif',
        color: '#F3EDFA',
        margin: 0
    },
    publisherBadge: {
        fontSize: '0.65rem',
        color: '#D9AA55',
        letterSpacing: '2px',
        fontWeight: 'bold'
    },
    navMenu: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        flex: 1
    },
    navItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '0.8rem 1rem',
        borderRadius: '8px',
        border: 'none',
        color: '#F3EDFA',
        cursor: 'pointer',
        textAlign: 'left',
        fontSize: '0.9rem'
    },
    logoutBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '0.8rem 1rem',
        borderRadius: '8px',
        border: '1px solid #281952',
        backgroundColor: 'transparent',
        color: '#E74C3C',
        cursor: 'pointer',
        marginTop: 'auto'
    },
    mainContent: {
        minWidth: 0,
        boxSizing: 'border-box',
        flex: 1,
        padding: '2.5rem 3rem',
        overflowY: 'auto'
    },
    formGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: '0.7rem',
        marginTop: '0.8rem',
        marginBottom: '0'
    },
    formInput: {
        width: '100%',
        boxSizing: 'border-box',
        padding: '0.6rem 0.8rem',
        backgroundColor: '#0F0826',
        border: '1px solid #281952',
        borderRadius: '7px',
        color: '#F3EDFA',
        fontSize: '0.82rem',
        outline: 'none'
    },
    formFullWidth: {
        gridColumn: '1 / -1'
    },
    formActions: {
        display: 'flex',
        justifyContent: 'center',
        gap: '0.7rem',
        gridColumn: '1 / -1',
        marginTop: '0.2rem'
    },
    cancelButton: {
        backgroundColor: 'transparent',
        color: '#F3EDFA',
        border: '1px solid #281952',
        borderRadius: '7px',
        padding: '0.55rem 1rem',
        cursor: 'pointer',
        fontSize: '0.82rem'
    },
    saveButton: {
        backgroundColor: '#D9AA55',
        color: '#150B33',
        border: 'none',
        borderRadius: '7px',
        padding: '0.55rem 1rem',
        fontWeight: 'bold',
        cursor: 'pointer',
        fontSize: '0.82rem'
    },
    dashboardHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '2rem'
    },
    topSubhead: {
        fontSize: '0.8rem',
        color: '#8E82B2'
    },
    pageTitle: {
        fontSize: '2rem',
        fontFamily: 'serif',
        margin: 0
    },
    sectionBox: {
        backgroundColor: '#150B33',
        marginBottom: '1.5rem',
        border: '1px solid #281952',
        borderRadius: '12px',
        padding: '0.6rem'
    },
    boxTitle: {
        fontSize: '1rem',
        color: '#F3EDFA',
        marginBottom: '1rem',
        fontFamily: 'serif'
    },

    tableWrapper: {
        backgroundColor: '#150B33',
        border: '1px solid #281952',
        borderRadius: '12px',
        overflow: 'hidden'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        textAlign: 'left',
        tableLayout: 'fixed'
    },
    th: {
        padding: '1rem',
        borderBottom: '1px solid #281952',
        color: '#D9AA55',
        fontSize: '0.85rem'
    },
    td: {
        padding: '1rem',
        borderBottom: '1px solid #281952',
        fontSize: '0.9rem'
    },
    tr: {
        transition: 'background 0.2s'
    },
    editBtn: {
        backgroundColor: 'transparent',
        border: 'none',
        color: '#d294eb',
        cursor: 'pointer',
        marginRight: '9px'
    },
    deleteBtn: {
        backgroundColor: 'transparent',
        border: 'none',
        color: '#E74C3C',
        cursor: 'pointer'
    },

    publisherProfile: {
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem',
    },

    publisherBanner: {
        backgroundColor: '#150B33',
        border: '1px solid #D9AA55',
        borderRadius: '16px',
        padding: '2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '2rem',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
    },

    publisherAvatar: {
        width: '100px',
        height: '100px',
        minWidth: '100px',
        borderRadius: '50%',
        border: '3px solid #D9AA55',
        backgroundColor: '#0F0826',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },

    publisherInfo: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
    },

    publisherBadge: {
        color: '#D9AA55',
        fontSize: '0.75rem',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: '1px',
    },

    publisherName: {
        color: '#F3EDFA',
        fontFamily: 'serif',
        fontSize: '1.8rem',
        margin: 0,
    },

    publisherDescription: {
        color: '#8E82B2',
        margin: 0,
    },

    publisherCard: {
        backgroundColor: '#150B33',
        border: '1px solid #281952',
        borderRadius: '16px',
        padding: '2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
    },

    publisherTitle: {
        color: '#F3EDFA',
        fontFamily: 'serif',
        fontSize: '1.2rem',
        borderLeft: '3px solid #D9AA55',
        paddingLeft: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        margin: '0 0 0.5rem',
    },

    publisherLabel: {
        color: '#8E82B2',
        fontSize: '0.85rem'
    },

    publisherInput: {
        backgroundColor: '#0F0826',
        border: '1px solid #281952',
        borderRadius: '8px',
        padding: '0.75rem 1rem',
        color: '#F3EDFA',
        fontSize: '0.95rem',
        outline: 'none',
        width: '100%',
        boxSizing: 'border-box',
    },

    publisherActions: {
        display: 'flex',
        justifyContent: 'flex-end',
        marginBottom: '0.5rem',
    },

    publisherEditButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        backgroundColor: 'transparent',
        border: '1px solid #D9AA55',
        color: '#D9AA55',
        padding: '0.65rem 1rem',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: 'bold',
    },

    publisherCancelButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        backgroundColor: 'transparent',
        border: '1px solid #8E82B2',
        color: '#8E82B2',
        padding: '0.65rem 1rem',
        borderRadius: '8px',
        cursor: 'pointer',
    },



    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem'
    },

    statCard: {
        backgroundColor: 'rgb(21, 11, 51)',
        border: '1px solid rgb(40, 25, 82)',
        borderRadius: '12px',
        padding: '1.2rem',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box'
    },

    statNumber: {
        fontSize: '1.6rem',
        fontWeight: 'bold',
        color: '#F3EDFA',
        fontFamily: 'serif'
    },

    statLabel: {
        fontSize: '0.8rem',
        color: '#8E82B2',
        marginTop: '0.2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '4px'
    },


    publisherForm: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        padding: '0'
    },

    publisherFields: {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gap: '1.2rem',
    },

    publisherSaveButton: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        alignSelf: 'center',
        backgroundColor: '#D9AA55',
        color: '#0F0826',
        border: 'none',
        borderRadius: '8px',
        padding: '0.8rem 1.4rem',
        fontWeight: 'bold',
        cursor: 'pointer',
    },
    publisherError: {
        color: '#FF7777',
        backgroundColor: 'rgba(255, 119, 119, 0.1)',
        border: '1px solid rgba(255, 119, 119, 0.3)',
        borderRadius: '8px',
        padding: '0.8rem 1rem',
        margin: 0,
        fontSize: '0.9rem',
    },
    publisherHeader: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        flexWrap: 'wrap',
    },

    donutChart: {
        backgroundColor: '#150B33',
        border: '1px solid #281952',
        borderRadius: '12px',
        padding: '1.5rem',
        width: '100%',
        boxSizing: 'border-box'
    },

    donutContent: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        flexWrap: 'wrap',
        gap: '2rem',
        marginTop: '1.5rem'
    },

    donutVisual: {
        width: '190px',
        height: '190px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
    },

    donutCenter: {
        width: '115px',
        height: '115px',
        borderRadius: '50%',
        backgroundColor: '#150B33',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
    },

    donutLegend: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.8rem',
        flex: 1,
        minWidth: '180px'
    },

    donutLegendItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '0.85rem',
        color: '#F3EDFA'
    },

    donutColor: {
        width: '11px',
        height: '11px',
        borderRadius: '3px',
        flexShrink: 0
    },


    chartsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))',
        gap: '1rem',
        marginTop: '1.5rem',
        alignItems: 'stretch'
    },

    stockChart: {
        backgroundColor: '#150B33',
        border: '1px solid #281952',
        borderRadius: '12px',
        padding: '1.5rem',
        width: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column'
    },

    stockInfo: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '1.5rem',
        fontFamily: 'Segoe UI, sans-serif',
        color: '#F3EDFA',
        fontSize: '0.85rem'
    },

    stockTrack: {
        height: '12px',
        backgroundColor: '#281952',
        borderRadius: '10px',
        overflow: 'hidden',
        display: 'flex',
        marginTop: '0.8rem'
    },

    stockNormalBar: {
        height: '100%',
        backgroundColor: '#8E82B2'
    },

    stockLowBar: {
        height: '100%',
        backgroundColor: '#C05CE8'
    }

};
