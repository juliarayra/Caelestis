import { API_URL } from "../api.js";
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { imagemUrl } from '../utils/imagemUrl';
import {
  BookOpen, Users, Landmark, TrendingUp, Plus, Trash2,
  LogOut, LayoutDashboard, Edit3, ShoppingCart, ArrowRight, Pencil, X, MapPin
} from 'lucide-react';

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
  return value
    .replace(/\D/g, '')
    .slice(0, 11)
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

export function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [categoriesList, setCategoriesList] = useState([]);
  const [publishersList, setPublishersList] = useState([]);
  const [mapaBrasilSvg, setMapaBrasilSvg] = useState('');
  const [estadoSelecionado, setEstadoSelecionado] = useState(null);
  const [periodoSelecionado, setPeriodoSelecionado] = useState('30dias');
  const [pedidos, setPedidos] = useState([]);
  const [clientesAtivos, setClientesAtivos] = useState([]);
  const [error, setError] = useState('');
  const [showPublisherForm, setShowPublisherForm] = useState(false);
  const [editingPublisher, setEditingPublisher] = useState(false);
  const [publisher, setPublisher] = useState(null);

  const [publisherForm, setPublisherForm] = useState({
    nome: '',
    cnpj: '',
    email: '',
    telefone: ''
  });

  const [savingPublisher, setSavingPublisher] = useState(false);

  const [selectedWeek, setSelectedWeek] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [showAddBookForm, setShowAddBookForm] = useState(false);
  const [selectedPublisherImage, setSelectedPublisherImage] = useState(null);
  const [publisherImagePreview, setPublisherImagePreview] = useState('');

  const [books, setBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [booksError, setBooksError] = useState('');
  const [newPublisher, setNewPublisher] = useState({
    nome: '',
    email: '',
    telefone: '',
    cnpj: '',
    senha: '',
    status: 'ATIVO'
  });

  const [authors, setAuthors] = useState([]);

  const publishers = publishersList.map(pub => ({
    id: pub.idEditora,
    name: pub.nome
  }));

  const [dashboardData, setDashboardData] = useState({
    faturamento: 0,
    pedidos: 0,
    clientes: 0,
    editoras: 0,
    livros: 0,
    estoque: 0,
    ticketMedio: 0,
    faturamentoPorMes: [],
    livrosMaisVendidos: []
  });

  const siglasPorNome = {
    'ACRE': 'AC',
    'ALAGOAS': 'AL',
    'AMAPA': 'AP',
    'AMAZONAS': 'AM',
    'BAHIA': 'BA',
    'CEARA': 'CE',
    'DISTRITO FEDERAL': 'DF',
    'ESPIRITO SANTO': 'ES',
    'GOIAS': 'GO',
    'MARANHAO': 'MA',
    'MATO GROSSO': 'MT',
    'MATO GROSSO DO SUL': 'MS',
    'MINAS GERAIS': 'MG',
    'PARA': 'PA',
    'PARAIBA': 'PB',
    'PARANA': 'PR',
    'PERNAMBUCO': 'PE',
    'PIAUI': 'PI',
    'RIO DE JANEIRO': 'RJ',
    'RIO GRANDE DO NORTE': 'RN',
    'RIO GRANDE DO SUL': 'RS',
    'RONDONIA': 'RO',
    'RORAIMA': 'RR',
    'SANTA CATARINA': 'SC',
    'SAO PAULO': 'SP',
    'SERGIPE': 'SE',
    'TOCANTINS': 'TO'
  };
  const [loadingDashboard, setLoadingDashboard] = useState(true);


  useEffect(() => {
    const carregarLivros = async () => {
      try {
        setLoadingBooks(true);
        setBooksError('');

        const token = user?.token;

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [livrosResponse, categoriasResponse, editorasResponse] = await Promise.all([
          fetch(API_URL + '/api/livros', { headers }),
          fetch(API_URL + '/api/categorias', { headers }),
          fetch(API_URL + '/api/editoras', { headers })
        ]);

        if (
          !livrosResponse.ok ||
          !categoriasResponse.ok ||
          !editorasResponse.ok
        ) {
          throw new Error('Erro ao buscar dados do servidor.');
        }

        const livrosData = await livrosResponse.json();
        const categoriasData = await categoriasResponse.json();
        const editorasData = await editorasResponse.json();

        setPublishersList(editorasData);
        setCategoriesList(categoriasData);

        const categorias = {};

        categoriasData.forEach(categoria => {
          categorias[categoria.idCategoria] = categoria.nome;
        });

        const livrosFormatados = livrosData.map(livro => ({
          id: livro.idLivro,
          title: livro.titulo,
          author: livro.autor,
          category: livro.categoria?.nome || 'Sem categoria',
          price: Number(livro.preco).toFixed(2).replace('.', ',')
        }));

        setBooks(livrosFormatados);

      } catch (error) {
        console.error('Erro ao carregar livros:', error);
        setBooksError('Não foi possível carregar os livros.');
      } finally {
        setLoadingBooks(false);
      }
    };

    carregarLivros();
  }, [user]);

  useEffect(() => {
    const carregarAutores = async () => {
      try {
        const response = await fetch(
          API_URL + '/api/autores',
          {
            headers: {
              Authorization: `Bearer ${user?.token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error('Erro ao carregar autores.');
        }

        const autoresData = await response.json();

        setAuthors(autoresData.map(autor => ({
          id: autor.idAutor,
          name: autor.nome,
          biography: autor.biografia || '',
          image: autor.imagem || '',
          booksCount: books.filter(
            book => Number(book.author?.idAutor) === Number(autor.idAutor)
          ).length
        })));

      } catch (error) {
        console.error('Erro ao carregar autores:', error);
      }
    };

    carregarAutores();
  }, [user, books]);


  useEffect(() => {
    const carregarDashboard = async () => {
      try {
        setLoadingDashboard(true);

        const headers = {
          Authorization: `Bearer ${user?.token}`
        };

        const [responseDashboard, responsePedidos, responseUsuarios] =
          await Promise.all([
            fetch(
              `${API_URL}/api/dashboard/indicadores?periodo=${periodoSelecionado}`,
              { headers }
            ),
            fetch(API_URL + '/api/pedidos', { headers }),
            fetch(API_URL + '/api/usuarios', { headers })
          ]);

        if (!responseDashboard.ok) {
          throw new Error('Erro ao carregar indicadores.');
        }

        if (!responsePedidos.ok) {
          throw new Error('Erro ao carregar pedidos.');
        }

        if (!responseUsuarios.ok) {
          throw new Error('Erro ao carregar usuários.');
        }

        const dataDashboard = await responseDashboard.json();
        const dataPedidos = await responsePedidos.json();
        const dataUsuarios = await responseUsuarios.json();

        const usuariosComPedidos = [
          ...new Set(dataPedidos.map(pedido => pedido.idUsuario))
        ];

        const usuariosMap = new Map(
          dataUsuarios.map(usuario => [usuario.idUsuario, usuario])
        );

        const idsEnderecos = [
          ...new Set(
            usuariosComPedidos
              .map(idUsuario => usuariosMap.get(idUsuario)?.idEndereco)
              .filter(Boolean)
          )
        ];

        const enderecosResultados = await Promise.all(
          idsEnderecos.map(async idEndereco => {
            const response = await fetch(
              `${API_URL}/api/enderecos/${idEndereco}`,
              { headers }
            );

            if (!response.ok) {
              console.error(`Erro ao buscar endereço ${idEndereco}`);
              return null;
            }

            return response.json();
          })
        );

        const enderecosMap = new Map(
          enderecosResultados
            .filter(Boolean)
            .map(endereco => [endereco.idEndereco, endereco])
        );

        const pedidosComEstado = dataPedidos.map(pedido => {
          const usuario = usuariosMap.get(pedido.idUsuario);
          const endereco = usuario
            ? enderecosMap.get(usuario.idEndereco)
            : null;

          return {
            ...pedido,
            estado: endereco?.estado?.toUpperCase() || null
          };
        });

        setDashboardData(dataDashboard);
        setPedidos(pedidosComEstado);

        setClientesAtivos(
          dataUsuarios.filter(usuario =>
            usuario.idPerfil === 2 && usuario.status === 'ATIVO'
          )
        );

        console.log('Pedidos com estado:', pedidosComEstado);

      } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
      } finally {
        setLoadingDashboard(false);
      }
    };

    if (user?.token) {
      carregarDashboard();
    }
  }, [user, periodoSelecionado]);

  useEffect(() => {
    fetch('/mapa-brasil.svg')
      .then(response => {
        if (!response.ok) {
          throw new Error('Erro ao carregar o mapa.');
        }
        return response.text();
      })
      .then(svg => {
        const parser = new DOMParser();
        const documento = parser.parseFromString(svg, 'image/svg+xml');

        const svgRaiz = documento.documentElement;

        svgRaiz.setAttribute('width', '100%');
        svgRaiz.setAttribute('height', '100%');
        svgRaiz.setAttribute('preserveAspectRatio', 'xMidYMid meet');

        svgRaiz.style.maxWidth = '400px';
        svgRaiz.style.maxHeight = '260px';
        svgRaiz.style.display = 'block';

        const estados = documento.querySelectorAll('a.estado');

        estados.forEach(estado => {
          const nome = estado.getAttribute('name');
          const codigo = estado.getAttribute('code');
          const path = estado.querySelector('path');

          if (!path) return;

          path.style.fill = '#281952';
          path.style.cursor = 'pointer';
          path.style.transition = 'fill 0.2s';

          estado.addEventListener('click', event => {
            event.preventDefault();

            setEstadoSelecionado({
              nome,
              codigo
            });
          });
        });

        const svgAjustado = new XMLSerializer().serializeToString(documento);

        setMapaBrasilSvg(svgAjustado);
      })
      .catch(error => console.error('Erro no mapa:', error));
  }, []);

  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    category: '',
    price: '',
    quantity: '',
    isbn: '',
    description: '',
    publisher: '',
    image: ''
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [editingBook, setEditingBook] = useState(null);
  const [editBookData, setEditBookData] = useState({
    title: '',
    author: '',
    category: '',
    price: '',
    quantity: '',
    isbn: '',
    description: '',
    publisher: ''
  });

  const [newAuthor, setNewAuthor] = useState({
    nome: '',
    biografia: ''
  });
  const [editingAuthor, setEditingAuthor] = useState(null);

  const [selectedAuthorImage, setSelectedAuthorImage] = useState(null);
  const [authorImagePreview, setAuthorImagePreview] = useState('');
  const [showAuthorForm, setShowAuthorForm] = useState(false);

  const handlePriceChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');

    value = (Number(value) / 100).toFixed(2);

    setNewBook({
      ...newBook,
      price: value.replace('.', ',')
    });
  };

  const uploadBookImage = async (image) => {
    if (!image) return '';

    const formData = new FormData();
    formData.append('imagem', image);

    const response = await fetch(API_URL + '/api/upload/livro', {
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

    if (
      !newBook.title.trim() ||
      !newBook.author.trim() ||
      !newBook.isbn.trim() ||
      !newBook.category ||
      !newBook.price.trim() ||
      !newBook.quantity.trim() ||
      !newBook.publisher
    ) {
      alert('Preencha todos os campos obrigatórios.');
      return;
    }

    try {
      const imagem = await uploadBookImage(selectedImage);

      const response = await fetch(API_URL + '/api/livros', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify({
          titulo: newBook.title.trim(),
          autor: newBook.author.trim(),
          isbn: newBook.isbn.trim(),
          descricao: newBook.description.trim(),
          preco: newBook.price.replace(',', '.'),
          idEditora: Number(newBook.publisher),
          idCategoria: Number(newBook.category),
          quantidade: Number(newBook.quantity),
          imagem: imagem
        })
      });

      if (!response.ok) {
        throw new Error('Não foi possível cadastrar o livro.');
      }

      const livroSalvo = await response.json();

      const categoria = categoriesList.find(
        item => String(item.idCategoria) === String(newBook.category)
      );

      setBooks(prev => [
        {
          id: livroSalvo.idLivro,
          title: livroSalvo.titulo,
          author: livroSalvo.autor,
          category: categoria?.nome || 'Sem categoria',
          price: Number(livroSalvo.preco).toFixed(2).replace('.', ','),
          image: livroSalvo.imagem || imagem
        },
        ...prev
      ]);

      setNewBook({
        title: '',
        author: '',
        category: '',
        price: '',
        quantity: '',
        isbn: '',
        description: '',
        publisher: '',
        image: ''
      });

      setSelectedImage(null);
      setImagePreview('');
      setShowAddBookForm(false);

      alert('Livro cadastrado com sucesso!');

    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  const handleRemoveBook = async (id) => {
    if (window.confirm('Deseja remover este livro?')) {
      try {
        const response = await fetch(
          `${API_URL}/api/livros/${id}`,
          {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${user?.token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error('Não foi possível excluir o livro.');
        }

        setBooks(prevBooks => prevBooks.filter(book => book.id !== id));

        alert('Livro excluído com sucesso!');

      } catch (error) {
        console.error(error);
        alert('Erro ao excluir o livro.');
      }
    }
  };

  const handleStartEdit = async (book) => {
    console.log("TOKEN:", user?.token);
    console.log("ID DO LIVRO:", book.id);
    try {
      const [livroResponse, estoqueResponse] = await Promise.all([
        fetch(`${API_URL}/api/livros/${book.id}`, {
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        }),
        fetch(`${API_URL}/api/estoques/livro/${book.id}`, {
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        })
      ]);

      if (!livroResponse.ok || !estoqueResponse.ok) {
        throw new Error('Não foi possível carregar os dados do livro.');
      }

      const livro = await livroResponse.json();
      const estoque = estoqueResponse.ok
        ? await estoqueResponse.json()
        : { quantidade: 0 };

      setEditBookData({
        title: livro.titulo || '',
        author: livro.autor?.nome || '',
        category: String(
          livro.categoria?.idCategoria || livro.idCategoria || ''
        ),
        price: String(livro.preco || '').replace('.', ','),
        quantity: String(estoque.quantidade ?? 0),
        isbn: livro.isbn || '',
        description: livro.descricao || '',
        publisher: String(livro.idEditora || '')
      });

      setSelectedImage(null);
      setImagePreview(
        livro.imagem
          ? imagemUrl(livro.imagem)
          : ''
      );

      setShowAddBookForm(false);
      setEditingBook(book.id);
      setActiveTab('books');

    } catch (error) {
      console.error(error);
      alert('Não foi possível carregar os dados para edição.');
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();

    try {
      const imagem = selectedImage
        ? await uploadBookImage(selectedImage)
        : null;
      const response = await fetch(
        `${API_URL}/api/livros/${editingBook}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user?.token}`
          },
          body: JSON.stringify({
            titulo: editBookData.title,
            autor: editBookData.author,
            idCategoria: Number(editBookData.category),
            idEditora: Number(editBookData.publisher),
            preco: editBookData.price.replace(',', '.'),
            quantidade: Number(editBookData.quantity),
            isbn: editBookData.isbn,
            imagem: imagem,
            descricao: editBookData.description
          })
        }
      );

      if (!response.ok) {
        throw new Error('Não foi possível atualizar o livro.');
      }

      setEditingBook(null);
      setSelectedImage(null);
      setImagePreview('');

      const livrosResponse = await fetch(
        API_URL + '/api/livros',
        {
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        }
      );

      if (!livrosResponse.ok) {
        throw new Error('Livro atualizado, mas não foi possível recarregar a lista.');
      }

      const livrosAtualizados = await livrosResponse.json();

      setBooks(livrosAtualizados.map(livro => ({
        id: livro.idLivro,
        title: livro.titulo,
        author: livro.autor,
        category: categoriesList.find(
          categoria => categoria.idCategoria === livro.idCategoria
        )?.nome || 'Sem categoria',
        price: Number(livro.preco).toFixed(2).replace('.', ',')
      })));

      alert('Livro atualizado com sucesso!');
    } catch (error) {
      console.error('ERRO AO EDITAR:', error);
      alert('Erro ao atualizar o livro.');
    }
  };

  const uploadPublisherImage = async (image) => {
    if (!image) return '';

    const formData = new FormData();
    formData.append('imagem', image);

    const response = await fetch(API_URL + '/api/upload/editora', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${user?.token}`
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error('Erro ao enviar a imagem da editora.');
    }

    const data = await response.json();
    return data.imagem;
  };

  const handleAddPublisher = async (e) => {
    e.preventDefault();

    if (!newPublisher.nome.trim()) return;

    try {
      let imagem = '';

      if (selectedPublisherImage) {
        imagem = await uploadPublisherImage(selectedPublisherImage);
      }

      const response = await fetch(API_URL + '/api/editoras', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify({
          nome: newPublisher.nome,
          email: newPublisher.email,
          telefone: newPublisher.telefone,
          cnpj: newPublisher.cnpj,
          senha: newPublisher.senha,
          status: newPublisher.status,
          imagem
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Não foi possível cadastrar a editora.');
      }

      const editoraSalva = await response.json();

      setPublishersList(prev => [editoraSalva, ...prev]);

      alert('Editora cadastrada com sucesso!');
      setShowPublisherForm(false);

      setNewPublisher({
        nome: '',
        email: '',
        telefone: '',
        cnpj: '',
        senha: '',
        status: 'ATIVO'
      });
      setSelectedPublisherImage(null);
      setPublisherImagePreview('');
      setError('');

    } catch (error) {
      setError(error.message);
      alert(error.message);
    }
  };


  const handleAddAuthor = async (e) => {
    e.preventDefault();

    try {
      let imagem = editingAuthor?.image || '';

      if (selectedAuthorImage) {
        const formData = new FormData();
        formData.append('imagem', selectedAuthorImage);

        const uploadResponse = await fetch(
          API_URL + '/api/upload/autor',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${user?.token}`
            },
            body: formData
          }
        );

        if (!uploadResponse.ok) {
          throw new Error('Erro ao enviar a imagem do autor.');
        }

        const uploadData = await uploadResponse.json();
        imagem = uploadData.imagem;
      }

      const editando = editingAuthor !== null;

      const response = await fetch(
        editando
          ? `${API_URL}/api/autores/${editingAuthor.id}`
          : API_URL + '/api/autores',
        {
          method: editando ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user?.token}`
          },
          body: JSON.stringify({
            nome: newAuthor.nome,
            biografia: newAuthor.biografia,
            imagem
          })
        }
      );

      const autorSalvo = await response.json();

      if (!response.ok) {
        throw new Error(
          autorSalvo.detail || 'Erro ao salvar autor.'
        );
      }

      const autorAtualizado = {
        id: autorSalvo.idAutor,
        name: autorSalvo.nome,
        biography: autorSalvo.biografia || '',
        image: autorSalvo.imagem || '',
        booksCount: editando
          ? editingAuthor.booksCount
          : 0
      };

      if (editando) {
        setAuthors(prev =>
          prev.map(author =>
            author.id === editingAuthor.id
              ? autorAtualizado
              : author
          )
        );
      } else {
        setAuthors(prev => [...prev, autorAtualizado]);
      }

      setNewAuthor({ nome: '', biografia: '' });
      setSelectedAuthorImage(null);
      setAuthorImagePreview('');
      setEditingAuthor(null);
      setShowAuthorForm(false);

      alert(
        editando
          ? 'Autor atualizado com sucesso!'
          : 'Autor cadastrado com sucesso!'
      );

    } catch (error) {
      console.error('Erro ao salvar autor:', error);
      alert(error.message);
    }
  };


  const handleRemovePublisher = async (id) => {
    if (!window.confirm('Deseja remover esta editora?')) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/editoras/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        }
      );

      if (!response.ok) {
        const erro = await response.text();
        throw new Error(erro || 'Erro ao excluir editora.');
      }

      setPublishersList(prev =>
        prev.filter(p => p.idEditora !== id)
      );

      alert('Editora excluída com sucesso!');
    } catch (error) {
      console.error('Erro ao excluir editora:', error);
      alert(error.message);
    }
  };


  const handleRemoveAuthor = async (id) => {
    if (!window.confirm('Deseja remover este autor?')) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/autores/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${user?.token}`
          }
        }
      );

      if (!response.ok) {
        const erro = await response.text();
        throw new Error(
          erro || 'Erro ao excluir autor.'
        );
      }

      setAuthors(prev =>
        prev.filter(author => author.id !== id)
      );

      alert('Autor excluído com sucesso!');

    } catch (error) {
      console.error('Erro ao excluir autor:', error);
      alert(error.message);
    }
  };



  const handleUpdatePublisher = async (e) => {
    e.preventDefault();

    if (!publisherForm.nome.trim() || !publisherForm.cnpj.trim() || !publisherForm.email.trim() || !publisherForm.telefone.trim()) {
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
      const imagem = selectedPublisherImage
        ? await uploadPublisherImage(selectedPublisherImage)
        : null;

      const response = await fetch(`${API_URL}/api/editoras/${publisher.idEditora}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify({
          ...publisherForm,
          imagem
        })
      });

      if (!response.ok) {
        const mensagem = await response.text();
        throw new Error(mensagem || 'Não foi possível atualizar os dados da editora.');
      }

      const updatedPublisher = await response.json();

      setPublishersList(prev => prev.map(item =>
        String(item.idEditora) === String(updatedPublisher.idEditora)
          ? updatedPublisher
          : item
      ));

      setPublisher(updatedPublisher);
      setPublisherForm({
        nome: updatedPublisher.nome || '',
        cnpj: updatedPublisher.cnpj || '',
        email: updatedPublisher.email || '',
        telefone: updatedPublisher.telefone || ''
      });

      setSelectedPublisherImage(null);
      setPublisherImagePreview(
        updatedPublisher.imagem
          ? imagemUrl(updatedPublisher.imagem)
          : ''
      );

      setEditingPublisher(false);

    } catch (error) {
      setError(error.message);
    } finally {
      setSavingPublisher(false);
    }
  };


  const handleLogout = () => {
    localStorage.removeItem('isAdminAuthenticated');
    navigate('/login');
  };

  const totalBooks = books.length;
  const totalAuthors = authors.length;
  const totalPublishers = publishers.length;

  const dadosMensais = dashboardData.faturamentoPorMes || [];

  const dadosGrafico = periodoSelecionado === 'ano'
    ? Array.from({ length: 12 }, (_, index) => {
      const data = new Date();
      data.setMonth(index);
      data.setDate(1);

      const ano = data.getFullYear();
      const mes = index + 1;

      const registro = dadosMensais.find(
        item => Number(item[0]) === ano && Number(item[1]) === mes
      );

      return {
        chave: `${ano}-${mes}`,
        nome: data.toLocaleDateString('pt-BR', { month: 'short' }),
        ano,
        valor: registro ? Number(registro[2]) : 0
      };
    })
    : Array.from({ length: periodoSelecionado === '7dias' ? 7 : 30 }, (_, index) => {
      const data = new Date();
      data.setHours(0, 0, 0, 0);
      data.setDate(data.getDate() - (
        (periodoSelecionado === '7dias' ? 6 : 29) - index
      ));

      const ano = data.getFullYear();
      const mes = data.getMonth() + 1;
      const dia = data.getDate();

      const registro = dadosMensais.find(
        item =>
          Number(item[0]) === ano &&
          Number(item[1]) === mes &&
          Number(item[2]) === dia
      );

      return {
        chave: `${ano}-${mes}-${dia}`,
        nome: `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}`,
        ano,
        mes,
        valor: registro ? Number(registro[3] || 0) : 0
      };
    });

  const maiorFaturamento = Math.max(
    ...dadosGrafico.map(item => item.valor),
    1000
  );

  const escalaGrafico = Math.ceil(maiorFaturamento / 1000) * 1000;

  const pontosGrafico = dadosGrafico.map((item, index) => ({
    ...item,
    x: dadosGrafico.length > 1
      ? 60 + index * (480 / (dadosGrafico.length - 1))
      : 300,
    y: 180 - (item.valor / escalaGrafico) * 160
  }));

  const caminhoGrafico = pontosGrafico
    .map((ponto, index) =>
      `${index === 0 ? 'M' : 'L'} ${ponto.x},${ponto.y}`
    )
    .join(' ');

  const areaGrafico = pontosGrafico.length
    ? `${caminhoGrafico} L 540,180 L 60,180 Z`
    : '';

  const vendasPorCategoria = dashboardData.vendasPorCategoria || [];

  const vendasPorEstado = Object.entries(
    pedidos.reduce((acumulado, pedido) => {
      if (!pedido.estado) return acumulado;

      acumulado[pedido.estado] =
        (acumulado[pedido.estado] || 0) + 1;

      return acumulado;
    }, {})
  );

  const totalVendasEstados = vendasPorEstado.reduce(
    (total, estado) => total + Number(estado[1] || 0),
    0
  );

  const estadosFormatados = vendasPorEstado.map(estado => ({
    nome: estado[0],
    quantidade: Number(estado[1] || 0),
    porcentagem: totalVendasEstados > 0
      ? Number(estado[1] || 0) / totalVendasEstados * 100
      : 0
  }));

  const siglaSelecionada = estadoSelecionado?.nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();

  const estadoEncontrado = estadosFormatados.find(
    estado => estado.nome.toUpperCase() === siglasPorNome[siglaSelecionada]
  );


  const totalVendasCategorias = vendasPorCategoria.reduce(
    (total, categoria) => total + Number(categoria[1] || 0),
    0
  );

  const coresCategorias = [
    '#772baa',
    '#b455d9',
    '#622ba1',
    '#592887',
    '#9148c7',
    '#a66bd1',
    '#4b237a',
    '#c58be5'
  ];

  const categoriasFormatadas = vendasPorCategoria.map((categoria, index) => ({
    nome: categoria[0],
    quantidade: Number(categoria[1] || 0),
    porcentagem: totalVendasCategorias > 0
      ? (Number(categoria[1] || 0) / totalVendasCategorias) * 100
      : 0,
    cor: coresCategorias[index % coresCategorias.length]
  }));

  const gradienteCategorias = categoriasFormatadas.length > 0
    ? categoriasFormatadas.reduce((gradiente, categoria, index) => {
      const inicio = categoriasFormatadas
        .slice(0, index)
        .reduce((soma, item) => soma + item.porcentagem, 0);

      const fim = inicio + categoria.porcentagem;

      return `${gradiente}${categoria.cor} ${inicio}% ${fim}%, `;
    }, '').slice(0, -2)
    : '#281952 0% 100%';

  const livrosMaisVendidos = dashboardData.livrosMaisVendidos || [];

  const livrosTopFormatados = livrosMaisVendidos
    .slice(0, 4)
    .map(item => {
      const livro = books.find(b => b.id === Number(item[0]));

      return {
        id: item[0],
        titulo: livro?.title || `Livro #${item[0]}`,
        quantidade: Number(item[1] || 0)
      };
    });

  return (
    <div style={styles.container}>

      <aside style={styles.sidebar}>
        <div style={styles.logoArea}>
          <h2 style={styles.logoText}>Caelestis</h2>
          <span style={styles.adminBadge}>ADMIN DASHBOARD</span>
        </div>

        <nav style={styles.navMenu}>
          <button
            onClick={() => { setActiveTab('dashboard'); setSelectedDetail(null); }}
            style={{ ...styles.navItem, backgroundColor: activeTab === 'dashboard' ? '#281952' : 'transparent' }}
          >
            <LayoutDashboard size={18} color="#D9AA55" /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab('books')}
            style={{ ...styles.navItem, backgroundColor: activeTab === 'books' ? '#281952' : 'transparent' }}
          >
            <BookOpen size={18} color="#D9AA55" /> Livros ({totalBooks})
          </button>
          <button
            onClick={() => setActiveTab('authors')}
            style={{ ...styles.navItem, backgroundColor: activeTab === 'authors' ? '#281952' : 'transparent' }}
          >
            <Edit3 size={18} color="#D9AA55" /> Autores ({totalAuthors})
          </button>
          <button
            onClick={() => setActiveTab('publishers')}
            style={{ ...styles.navItem, backgroundColor: activeTab === 'publishers' ? '#281952' : 'transparent' }}
          >
            <Landmark size={18} color="#D9AA55" /> Editoras ({totalPublishers})
          </button>
        </nav>

        <button onClick={handleLogout} style={styles.logoutBtn}>
          <LogOut size={18} /> Sair
        </button>
      </aside>

      <main style={styles.mainContent}>

        {activeTab === 'dashboard' && !selectedDetail && (
          <div>
            <div style={styles.dashboardHeader}>
              <div>
                <span style={styles.topSubhead}>Área do administrador</span>
                <h1 style={styles.pageTitle}>Dashboard de Vendas</h1>
              </div>
              <select
                style={styles.timeSelect}
                value={periodoSelecionado}
                onChange={e => setPeriodoSelecionado(e.target.value)}
              >
                <option value="30dias">Últimos 30 dias</option>
                <option value="7dias">Últimos 7 dias</option>
                <option value="ano">Ano Atual</option>
              </select>
            </div>

            <div style={styles.summaryGrid}>
              <div style={styles.summaryCard} onClick={() => setSelectedDetail('sales')}>
                <span style={styles.summaryValue}>
                  {Number(dashboardData.faturamento || 0).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  })}
                </span>
                <span style={styles.summaryLabel}>Faturamento <ArrowRight size={12} /></span>
              </div>

              <div style={styles.summaryCard} onClick={() => setSelectedDetail('orders')}>
                <span style={styles.summaryValue}>
                  {dashboardData.pedidos ?? 0}
                </span>
                <span style={styles.summaryLabel}>Pedidos <ArrowRight size={12} /></span>
              </div>

              <div style={styles.summaryCard} onClick={() => setSelectedDetail('ticket')}>
                <span style={styles.summaryValue}>
                  {Number(dashboardData.ticketMedio || 0).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  })}
                </span>
                <span style={styles.summaryLabel}>Ticket Médio <ArrowRight size={12} /></span>
              </div>

              <div style={styles.summaryCard} onClick={() => setSelectedDetail('clients')}>
                <span style={styles.summaryValue}>
                  {dashboardData.clientes ?? 0}
                </span>
                <span style={styles.summaryLabel}>Clientes <ArrowRight size={12} /></span>
              </div>
            </div>

            <div style={styles.chartBox}>
              <h3 style={styles.boxTitle}>Faturamento ao longo do tempo</h3>

              <div style={styles.lineChartArea}>
                <svg
                  viewBox="0 0 600 220"
                  style={{ width: '100%', height: '210px', overflow: 'visible' }}
                >
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#b455d9" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#0F0826" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {[0, 1, 2, 3, 4].map(nivel => {
                    const y = 20 + nivel * 40;
                    const valor = escalaGrafico * (1 - nivel / 4);

                    return (
                      <g key={nivel}>
                        <line
                          x1="50"
                          y1={y}
                          x2="570"
                          y2={y}
                          stroke="#281952"
                          strokeWidth="1"
                        />

                        <text
                          x="10"
                          y={y + 4}
                          fill="#8E82B2"
                          fontSize="10"
                        >
                          {valor.toLocaleString('pt-BR', {
                            notation: 'compact',
                            style: 'currency',
                            currency: 'BRL'
                          })}
                        </text>
                      </g>
                    );
                  })}

                  <path
                    d={areaGrafico}
                    fill="url(#chartGradient)"
                  />

                  <path
                    d={caminhoGrafico}
                    fill="none"
                    stroke="#b455d9"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />

                  {pontosGrafico.map((ponto, index) => {
                    const mostrarPonto =
                      periodoSelecionado === 'ano' ||
                      pontosGrafico.length <= 7 ||
                      index % 5 === 0 ||
                      index === pontosGrafico.length - 1;

                    if (!mostrarPonto) return null;

                    return (
                      <g key={ponto.chave}>
                        <circle
                          cx={ponto.x}
                          cy={ponto.y}
                          r="5"
                          fill="#b455d9"
                          stroke="#F3EDFA"
                          strokeWidth="2"
                          style={{ cursor: 'pointer' }}
                          onClick={() =>
                            setSelectedWeek(
                              `${ponto.nome}/${ponto.ano}: ${ponto.valor.toLocaleString(
                                'pt-BR',
                                { style: 'currency', currency: 'BRL' }
                              )}`
                            )
                          }
                        />

                        <text
                          x={ponto.x}
                          y="212"
                          fill="#8E82B2"
                          fontSize="11"
                          textAnchor="middle"
                        >
                          {ponto.nome}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {selectedWeek && (
                  <div style={{
                    backgroundColor: '#0F0826',
                    padding: '0.8rem',
                    borderRadius: '8px',
                    border: '1px solid #b455d9',
                    marginTop: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ color: '#F3EDFA', fontSize: '0.85rem' }}>
                      Detalhe: <strong>{selectedWeek}</strong>
                    </span>

                    <button
                      onClick={() => setSelectedWeek(null)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#b455d9',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                      }}
                    >
                      Fechar
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div style={styles.sectionBox}>
              <h3 style={styles.boxTitle}>Livros Mais Vendidos</h3>

              <ol style={styles.topList}>
                {livrosTopFormatados.length > 0 ? (
                  livrosTopFormatados.map((livro, idx) => (
                    <li key={livro.id} style={styles.topListItem}>
                      <span>
                        {idx + 1}. {livro.titulo}
                      </span>

                      <span style={styles.itemPrice}>
                        {livro.quantidade} vendidos
                      </span>
                    </li>
                  ))
                ) : (
                  <li style={styles.topListItem}>
                    <span>Nenhuma venda registrada.</span>
                    <span style={styles.itemPrice}>0 vendidos</span>
                  </li>
                )}
              </ol>
            </div>

            <div style={{ ...styles.sectionBox, marginTop: '1.5rem' }}>
              <h3 style={styles.boxTitle}>Distribuição Geográfica de Vendas por Estado</h3>
              <div style={styles.geoMapContainer}>

                <div style={styles.realMapWrapper}>
                  <div
                    style={styles.brazilMap}
                    dangerouslySetInnerHTML={{ __html: mapaBrasilSvg }}
                    onClick={(event) => {
                      const estado = event.target.closest('a.estado');

                      if (!estado) return;

                      event.preventDefault();

                      setEstadoSelecionado({
                        nome: estado.getAttribute('name'),
                        codigo: estado.getAttribute('code')
                      });
                    }}
                  />
                  <span style={styles.mapHint}>Clique para inspecionar</span>
                </div>

                <div style={styles.regionList}>
                  {estadosFormatados.length > 0 ? (
                    estadosFormatados.map((estado, index) => (
                      <div
                        key={estado.nome}
                        onClick={() =>
                          setSelectedRegion(
                            `${estado.nome} - ${estado.porcentagem.toFixed(1)}% das vendas (${estado.quantidade} pedidos)`
                          )
                        }
                        style={{
                          ...styles.regionRow,
                          cursor: 'pointer',
                          padding: '6px',
                          borderRadius: '4px',
                          backgroundColor: selectedRegion?.includes(estado.nome)
                            ? '#281952'
                            : 'transparent'
                        }}
                      >
                        <span>{estado.nome}</span>
                        <strong>{estado.porcentagem.toFixed(1)}%</strong>
                      </div>
                    ))
                  ) : (
                    <div style={styles.regionRow}>
                      <span>Nenhuma venda registrada.</span>
                      <strong>0%</strong>
                    </div>
                  )}

                  {estadoSelecionado && (
                    <div style={styles.regionDetailBox}>
                      <span style={{ color: '#D9AA55', fontSize: '0.85rem' }}>
                        {estadoSelecionado.nome} ({estadoSelecionado.codigo})
                      </span>

                      <div style={styles.regionRow}>
                        <span>Pedidos registrados</span>
                        <strong>{(estadoEncontrado?.porcentagem || 0).toFixed(1)}%</strong>
                      </div>

                      <div style={styles.regionRow}>
                        <span>Quantidade de pedidos</span>
                        <strong>{estadoEncontrado?.quantidade || 0}</strong>
                      </div>

                      <button
                        onClick={() => setEstadoSelecionado(null)}
                        style={styles.clearMapBtn}
                      >
                        Limpar seleção
                      </button>
                    </div>
                  )}


                  {selectedRegion && (
                    <div style={styles.regionDetailBox}>
                      <span style={{ fontSize: '0.75rem', color: '#D9AA55' }}>
                        {selectedRegion}
                      </span>
                      <button
                        onClick={() => setSelectedRegion(null)}
                        style={styles.clearMapBtn}
                      >
                        Limpar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

        {activeTab === 'dashboard' && selectedDetail && (
          <div style={styles.detailContainer}>
            <div style={styles.detailHeader}>
              <h2 style={styles.pageTitle}>
                {selectedDetail === 'sales' && 'Relatório Detalhado de Faturamento'}
                {selectedDetail === 'orders' && 'Relatório de Pedidos Efetuados'}
                {selectedDetail === 'ticket' && 'Análise de Ticket Médio'}
                {selectedDetail === 'clients' && 'Base de Clientes Ativos'}
              </h2>
              <button onClick={() => setSelectedDetail(null)} style={styles.closeDetailBtn}>
                <X size={20} /> Voltar
              </button>
            </div>



            {selectedDetail === 'sales' && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '22px'
              }}>

                <div>

                  <p style={{
                    color: '#8E82B2',
                    fontSize: '0.85rem',
                    margin: 0
                  }}>
                    Acompanhe o desempenho financeiro da Caelestis no período selecionado.
                  </p>
                </div>

                <div style={{
                  background: 'linear-gradient(135deg, #1C103B, #302052)',
                  border: '1px solid #49316F',
                  borderRadius: '14px',
                  padding: '26px'
                }}>
                  <p style={{
                    color: '#B9ACD5',
                    fontSize: '0.85rem',
                    margin: '0 0 12px'
                  }}>
                    Faturamento total
                  </p>

                  <strong style={{
                    color: '#D9AA55',
                    fontSize: '2.3rem',
                    fontFamily: 'Georgia, serif',
                    fontWeight: 'normal'
                  }}>
                    {Number(dashboardData.faturamento || 0).toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL'
                    })}
                  </strong>

                  <p style={{
                    color: '#B9ACD5',
                    fontSize: '0.78rem',
                    margin: '12px 0 0'
                  }}>
                    Resultado dos pedidos aprovados, enviados e entregues.
                  </p>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: '14px'
                }}>
                  <div style={{
                    background: '#150B33',
                    border: '1px solid #281952',
                    borderRadius: '12px',
                    padding: '20px'
                  }}>
                    <p style={{
                      color: '#8E82B2',
                      fontSize: '0.8rem',
                      margin: '0 0 10px'
                    }}>
                      Pedidos considerados
                    </p>
                    <strong style={{
                      color: '#F3EDFA',
                      fontSize: '1.5rem',
                      fontFamily: 'Georgia, serif'
                    }}>
                      {dashboardData.pedidos || 0}
                    </strong>
                  </div>

                  <div style={{
                    background: '#150B33',
                    border: '1px solid #281952',
                    borderRadius: '12px',
                    padding: '20px'
                  }}>
                    <p style={{
                      color: '#8E82B2',
                      fontSize: '0.8rem',
                      margin: '0 0 10px'
                    }}>
                      Ticket médio
                    </p>
                    <strong style={{
                      color: '#F3EDFA',
                      fontSize: '1.35rem',
                      fontFamily: 'Georgia, serif'
                    }}>
                      {Number(dashboardData.ticketMedio || 0).toLocaleString('pt-BR', {
                        style: 'currency',
                        currency: 'BRL'
                      })}
                    </strong>
                  </div>
                </div>

                <div style={{
                  background: '#150B33',
                  border: '1px solid #281952',
                  borderRadius: '12px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    padding: '18px 20px',
                    borderBottom: '1px solid #281952'
                  }}>
                    <strong style={{
                      color: '#F3EDFA',
                      fontSize: '0.95rem'
                    }}>
                      Detalhamento do faturamento
                    </strong>
                    <p style={{
                      color: '#8E82B2',
                      fontSize: '0.78rem',
                      margin: '6px 0 0'
                    }}>
                      Valores agrupados conforme o período selecionado.
                    </p>
                  </div>

                  {dadosMensais.length === 0 ? (
                    <div style={{
                      padding: '40px 20px',
                      textAlign: 'center',
                      color: '#8E82B2',
                      fontSize: '0.88rem'
                    }}>
                      Nenhum faturamento registrado neste período.
                    </div>
                  ) : (
                    <div style={{ width: '100%', overflowX: 'auto' }}>
                      <table style={{
                        width: '100%',
                        minWidth: '400px',
                        borderCollapse: 'collapse',
                        textAlign: 'left'
                      }}>
                        <thead>
                          <tr style={{ background: '#1B1038' }}>
                            <th style={{
                              padding: '15px 20px',
                              color: '#A99BC8',
                              fontSize: '0.75rem',
                              fontWeight: '600'
                            }}>
                              {periodoSelecionado === 'ano' ? 'Mês' : 'Data'}
                            </th>
                            <th style={{
                              padding: '15px 20px',
                              color: '#A99BC8',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              textAlign: 'right'
                            }}>
                              Faturamento
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {dadosMensais.map((item, index) => {
                            const data = periodoSelecionado === 'ano'
                              ? `${String(item[1]).padStart(2, '0')}/${item[0]}`
                              : `${String(item[2]).padStart(2, '0')}/${String(item[1]).padStart(2, '0')}/${item[0]}`;

                            const valor = periodoSelecionado === 'ano'
                              ? item[2]
                              : item[3];

                            return (
                              <tr key={`${data}-${index}`} style={{
                                borderTop: '1px solid #281952',
                                background: index % 2 === 0 ? '#150B33' : '#190F36'
                              }}>
                                <td style={{
                                  padding: '16px 20px',
                                  color: '#B9ACD5',
                                  fontSize: '0.84rem'
                                }}>
                                  {data}
                                </td>
                                <td style={{
                                  padding: '16px 20px',
                                  color: '#D9AA55',
                                  fontSize: '0.85rem',
                                  fontWeight: '600',
                                  textAlign: 'right',
                                  whiteSpace: 'nowrap'
                                }}>
                                  {Number(valor || 0).toLocaleString('pt-BR', {
                                    style: 'currency',
                                    currency: 'BRL'
                                  })}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

              </div>
            )}



            {selectedDetail === 'orders' && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '22px'
              }}>

                <div>

                  <p style={{
                    color: '#8E82B2',
                    fontSize: '0.85rem',
                    margin: '0.5rem'
                  }}>
                    Acompanhe os pedidos registrados e seus respectivos status.
                  </p>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: '14px'
                }}>
                  <div style={{
                    background: '#1C103B',
                    border: '1px solid #49316F',
                    borderRadius: '12px',
                    padding: '20px'
                  }}>
                    <p style={{
                      color: '#B9ACD5',
                      fontSize: '0.8rem',
                      margin: '0 0 9px'
                    }}>
                      Total de pedidos
                    </p>
                    <strong style={{
                      color: '#F3EDFA',
                      fontSize: '1.8rem',
                      fontFamily: 'Georgia, serif'
                    }}>
                      {pedidos.length}
                    </strong>
                  </div>

                  <div style={{
                    background: '#1C103B',
                    border: '1px solid #49316F',
                    borderRadius: '12px',
                    padding: '20px'
                  }}>
                    <p style={{
                      color: '#B9ACD5',
                      fontSize: '0.8rem',
                      margin: '0 0 9px'
                    }}>
                      Valor total registrado
                    </p>
                    <strong style={{
                      color: '#D9AA55',
                      fontSize: '1.5rem',
                      fontFamily: 'Georgia, serif'
                    }}>
                      {pedidos.reduce(
                        (total, pedido) => total + Number(pedido.valorTotal || 0),
                        0
                      ).toLocaleString('pt-BR', {
                        style: 'currency',
                        currency: 'BRL'
                      })}
                    </strong>
                  </div>
                </div>

                <div style={{
                  background: '#150B33',
                  border: '1px solid #281952',
                  borderRadius: '12px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    padding: '17px 20px',
                    borderBottom: '1px solid #281952',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <strong style={{ color: '#F3EDFA', fontSize: '0.95rem' }}>
                      Histórico de pedidos
                    </strong>
                    <span style={{ color: '#8E82B2', fontSize: '0.78rem' }}>
                      {pedidos.length} registros
                    </span>
                  </div>

                  {pedidos.length === 0 ? (
                    <div style={{
                      padding: '40px 20px',
                      textAlign: 'center',
                      color: '#8E82B2',
                      fontSize: '0.88rem'
                    }}>
                      Nenhum pedido registrado.
                    </div>
                  ) : (
                    <div style={{ width: '100%', overflowX: 'auto' }}>
                      <table style={{
                        width: '100%',
                        minWidth: '700px',
                        borderCollapse: 'collapse',
                        textAlign: 'left'
                      }}>
                        <thead>
                          <tr style={{ background: '#1B1038' }}>
                            {['Número', 'Data', 'Cliente', 'Valor total', 'Status'].map(titulo => (
                              <th key={titulo} style={{
                                padding: '15px 18px',
                                color: '#A99BC8',
                                fontSize: '0.75rem',
                                fontWeight: '600',
                                whiteSpace: 'nowrap'
                              }}>
                                {titulo}
                              </th>
                            ))}
                          </tr>
                        </thead>

                        <tbody>
                          {[...pedidos]
                            .sort((a, b) => b.idPedido - a.idPedido)
                            .map((pedido, index) => {
                              const status = (pedido.status || '').toUpperCase();

                              const statusStyle = {
                                APROVADO: { background: '#173D32', color: '#78D6A8' },
                                ENVIADO: { background: '#192F4D', color: '#82B9F0' },
                                ENTREGUE: { background: '#253B35', color: '#A5D6A7' },
                                CANCELADO: { background: '#49202B', color: '#F08B9B' },
                                PENDENTE: { background: '#493A20', color: '#E9C477' }
                              };

                              const cores = statusStyle[status] || {
                                background: '#30234A',
                                color: '#B9ACD5'
                              };

                              return (
                                <tr key={pedido.idPedido} style={{
                                  borderTop: '1px solid #281952',
                                  background: index % 2 === 0 ? '#150B33' : '#190F36'
                                }}>
                                  <td style={{
                                    padding: '16px 18px',
                                    color: '#D9AA55',
                                    fontWeight: '600',
                                    fontSize: '0.84rem'
                                  }}>
                                    #{pedido.idPedido}
                                  </td>

                                  <td style={{
                                    padding: '16px 18px',
                                    color: '#B9ACD5',
                                    fontSize: '0.83rem',
                                    whiteSpace: 'nowrap'
                                  }}>
                                    {pedido.dataPedido
                                      ? new Date(pedido.dataPedido).toLocaleDateString('pt-BR')
                                      : '-'}
                                  </td>

                                  <td style={{
                                    padding: '16px 18px',
                                    color: '#B9ACD5',
                                    fontSize: '0.83rem'
                                  }}>
                                    {pedido.idUsuario || '-'}
                                  </td>

                                  <td style={{
                                    padding: '16px 18px',
                                    color: '#F3EDFA',
                                    fontSize: '0.84rem',
                                    fontWeight: '600',
                                    whiteSpace: 'nowrap'
                                  }}>
                                    {Number(pedido.valorTotal || 0).toLocaleString('pt-BR', {
                                      style: 'currency',
                                      currency: 'BRL'
                                    })}
                                  </td>

                                  <td style={{ padding: '16px 18px' }}>
                                    <span style={{
                                      display: 'inline-block',
                                      padding: '5px 10px',
                                      borderRadius: '20px',
                                      background: cores.background,
                                      color: cores.color,
                                      fontSize: '0.72rem',
                                      fontWeight: '600',
                                      whiteSpace: 'nowrap'
                                    }}>
                                      {pedido.status || 'Não informado'}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}



            {selectedDetail === 'ticket' && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '22px'
              }}>

                <div>

                  <p style={{
                    color: '#8E82B2',
                    fontSize: '0.85rem',
                    margin: '0.5rem'
                  }}>
                    Acompanhe o valor médio das compras realizadas na plataforma.
                  </p>
                </div>

                <div style={{
                  background: 'linear-gradient(135deg, #1C103B, #302052)',
                  border: '1px solid #49316F',
                  borderRadius: '14px',
                  padding: '26px',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <p style={{
                    color: '#B9ACD5',
                    fontSize: '0.85rem',
                    margin: '0 0 12px'
                  }}>
                    Valor médio por pedido
                  </p>

                  <strong style={{
                    display: 'block',
                    color: '#D9AA55',
                    fontSize: '2.3rem',
                    fontFamily: 'Georgia, serif',
                    fontWeight: 'normal'
                  }}>
                    {Number(dashboardData.ticketMedio || 0).toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL'
                    })}
                  </strong>

                  <p style={{
                    color: '#B9ACD5',
                    fontSize: '0.78rem',
                    margin: '12px 0 0'
                  }}>
                    Média calculada com base nos pedidos válidos do período.
                  </p>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: '14px'
                }}>
                  <div style={{
                    background: '#150B33',
                    border: '1px solid #281952',
                    borderRadius: '12px',
                    padding: '20px'
                  }}>
                    <p style={{
                      color: '#8E82B2',
                      fontSize: '0.8rem',
                      margin: '0 0 10px'
                    }}>
                      Faturamento total
                    </p>
                    <strong style={{
                      color: '#F3EDFA',
                      fontSize: '1.35rem',
                      fontFamily: 'Georgia, serif'
                    }}>
                      {Number(dashboardData.faturamento || 0).toLocaleString('pt-BR', {
                        style: 'currency',
                        currency: 'BRL'
                      })}
                    </strong>
                  </div>

                  <div style={{
                    background: '#150B33',
                    border: '1px solid #281952',
                    borderRadius: '12px',
                    padding: '20px'
                  }}>
                    <p style={{
                      color: '#8E82B2',
                      fontSize: '0.8rem',
                      margin: '0 0 10px'
                    }}>
                      Pedidos considerados
                    </p>
                    <strong style={{
                      color: '#F3EDFA',
                      fontSize: '1.35rem',
                      fontFamily: 'Georgia, serif'
                    }}>
                      {dashboardData.pedidos || 0}
                    </strong>
                  </div>
                </div>

                {Number(dashboardData.pedidos || 0) === 0 && (
                  <div style={{
                    padding: '18px',
                    borderRadius: '10px',
                    border: '1px dashed #49316F',
                    color: '#A99BC8',
                    fontSize: '0.84rem',
                    textAlign: 'center'
                  }}>
                    Não há pedidos suficientes para analisar o ticket médio neste período.
                  </div>
                )}

              </div>
            )}



            {selectedDetail === 'clients' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>

                <div>
                  <p style={{ color: '#8E82B2', fontSize: '0.85rem', margin: '0.5rem' }}>
                    Consulte os dados dos clientes cadastrados na plataforma.
                  </p>
                </div>

                <div style={{
                  background: '#150B33',
                  border: '1px solid #281952',
                  borderRadius: '12px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    padding: '17px 20px',
                    borderBottom: '1px solid #281952',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <strong style={{ color: '#F3EDFA', fontSize: '0.95rem' }}>
                      Clientes cadastrados
                    </strong>
                    <span style={{ color: '#8E82B2', fontSize: '0.78rem' }}>
                      {clientesAtivos.length} registros
                    </span>
                  </div>

                  {clientesAtivos.length === 0 ? (
                    <div style={{
                      padding: '40px 20px',
                      textAlign: 'center',
                      color: '#8E82B2',
                      fontSize: '0.88rem'
                    }}>
                      Nenhum cliente ativo cadastrado.
                    </div>
                  ) : (
                    <div style={{ width: '100%', overflowX: 'auto' }}>
                      <table style={{
                        width: '100%',
                        minWidth: '750px',
                        borderCollapse: 'collapse',
                        textAlign: 'left'
                      }}>
                        <thead>
                          <tr style={{ background: '#1B1038' }}>
                            {['Nome', 'Nome de usuário', 'E-mail', 'Telefone', 'Status'].map(titulo => (
                              <th key={titulo} style={{
                                padding: '15px 18px',
                                color: '#A99BC8',
                                fontSize: '0.75rem',
                                fontWeight: '600',
                                whiteSpace: 'nowrap'
                              }}>
                                {titulo}
                              </th>
                            ))}
                          </tr>
                        </thead>

                        <tbody>
                          {clientesAtivos.map((cliente, index) => (
                            <tr key={cliente.idUsuario} style={{
                              borderTop: '1px solid #281952',
                              background: index % 2 === 0 ? '#150B33' : '#190F36'
                            }}>
                              <td style={{
                                padding: '16px 18px',
                                color: '#F3EDFA',
                                fontSize: '0.85rem',
                                fontWeight: '600'
                              }}>
                                {cliente.nome || '-'}
                              </td>

                              <td style={{
                                padding: '16px 18px',
                                color: '#B9ACD5',
                                fontSize: '0.83rem'
                              }}>
                                {cliente.nomeUsuario || '-'}
                              </td>

                              <td style={{
                                padding: '16px 18px',
                                color: '#B9ACD5',
                                fontSize: '0.83rem'
                              }}>
                                {cliente.email || '-'}
                              </td>

                              <td style={{
                                padding: '16px 18px',
                                color: '#B9ACD5',
                                fontSize: '0.83rem',
                                whiteSpace: 'nowrap'
                              }}>
                                {cliente.telefone || '-'}
                              </td>

                              <td style={{ padding: '16px 18px' }}>
                                <span style={{
                                  display: 'inline-block',
                                  padding: '5px 10px',
                                  borderRadius: '20px',
                                  background: '#173D32',
                                  color: '#78D6A8',
                                  fontSize: '0.72rem',
                                  fontWeight: '600'
                                }}>
                                  {cliente.status || 'ATIVO'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'books' && (
          <div>
            <span style={styles.topSubhead}>Área do administrador</span>
            <h1 style={styles.pageTitle}>Gestão de Livros</h1>

            <button
              type="button"
              onClick={() => {
                setEditingBook(null);

                setNewBook({
                  title: '',
                  author: '',
                  category: '',
                  publisher: '',
                  price: '',
                  quantity: '',
                  isbn: '',
                  description: ''
                });

                setSelectedImage(null);
                setImagePreview('');
                setShowAddBookForm(true);
              }}
              style={styles.addButton}
            >
              + Cadastrar livro
            </button>

            <div>

              {showAddBookForm && (
                <div style={styles.sectionBox}>
                  <form onSubmit={handleAddBook} style={styles.formGrid}>

                    <input
                      placeholder="Título do livro"
                      value={newBook.title}
                      onChange={e => setNewBook({ ...newBook, title: e.target.value })}
                      style={styles.formInput}
                      required
                    />

                    <input
                      placeholder="Nome do autor"
                      value={newBook.author}
                      onChange={e => setNewBook({ ...newBook, author: e.target.value })}
                      style={styles.formInput}
                      required
                    />

                    <select
                      value={newBook.category}
                      onChange={e => setNewBook({ ...newBook, category: e.target.value })}
                      style={styles.formInput}
                      required
                    >
                      <option value="">Selecione uma categoria</option>
                      {categoriesList.map(categoria => (
                        <option key={categoria.idCategoria} value={categoria.idCategoria}>
                          {categoria.nome}
                        </option>
                      ))}
                    </select>

                    <select
                      value={newBook.publisher}
                      onChange={e => setNewBook({ ...newBook, publisher: e.target.value })}
                      style={styles.formInput}
                      required
                    >
                      <option value="">Selecione uma editora</option>
                      {publishersList.map(editora => (
                        <option key={editora.idEditora} value={editora.idEditora}>
                          {editora.nome}
                        </option>
                      ))}
                    </select>

                    <input
                      placeholder="Preço (ex: 49,90)"
                      value={newBook.price}
                      onChange={handlePriceChange}
                      style={styles.formInput}
                      required
                    />

                    <input
                      type="number"
                      placeholder="Quantidade inicial em estoque"
                      value={newBook.quantity}
                      onChange={e => setNewBook({ ...newBook, quantity: e.target.value })}
                      style={styles.formInput}
                      min="0"
                      required
                    />

                    <input
                      type="text"
                      placeholder="ISBN"
                      value={newBook.isbn}
                      onChange={e => setNewBook({
                        ...newBook,
                        isbn: formatISBN(e.target.value)
                      })}
                      style={styles.formInput}
                      required
                    />


                    <div style={{
                      gridColumn: '1 / -1',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px'
                    }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ color: '#8E82B2', fontSize: '14px' }}>
                          Capa do livro
                        </label>

                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp"
                          style={styles.formInput}
                          onChange={(e) => {
                            const file = e.target.files[0];

                            if (file) {
                              setSelectedImage(file);
                              setImagePreview(URL.createObjectURL(file));
                            }
                          }}
                        />
                      </div>

                      {imagePreview && (
                        <img
                          src={imagePreview}
                          alt="Prévia da capa"
                          style={{
                            width: '120px',
                            height: '160px',
                            objectFit: 'cover',
                            borderRadius: '8px'
                          }}
                        />
                      )}
                    </div>

                    <textarea
                      placeholder="Descrição do livro (opcional)"
                      value={newBook.description}
                      onChange={e => setNewBook({ ...newBook, description: e.target.value })}
                      style={{
                        ...styles.formInput,
                        gridColumn: '1 / -1',
                        resize: 'vertical'
                      }}
                      rows="3"
                    />


                    <div style={styles.formActions}>
                      <button
                        type="button"
                        onClick={() => setShowAddBookForm(false)}
                        style={styles.cancelButton}
                      >
                        Cancelar
                      </button>

                      <button type="submit" style={styles.saveButton}>
                        Cadastrar livro
                      </button>
                    </div>

                  </form>
                </div>
              )}
            </div>


            {editingBook !== null && (
              <div style={styles.sectionBox}>
                <form onSubmit={handleSaveEdit} style={styles.formGrid}>

                  <input
                    placeholder="Título do livro"
                    value={editBookData.title}
                    onChange={e => setEditBookData({
                      ...editBookData,
                      title: e.target.value
                    })}
                    style={styles.formInput}
                    required
                  />

                  <input
                    placeholder="Nome do autor"
                    value={editBookData.author}
                    onChange={e => setEditBookData({
                      ...editBookData,
                      author: e.target.value
                    })}
                    style={styles.formInput}
                    required
                  />

                  <select
                    value={editBookData.category}
                    onChange={e => setEditBookData({
                      ...editBookData,
                      category: e.target.value
                    })}
                    style={styles.formInput}
                    required
                  >
                    <option value="">Selecione uma categoria</option>
                    {categoriesList.map(categoria => (
                      <option
                        key={categoria.idCategoria}
                        value={String(categoria.idCategoria)}
                      >
                        {categoria.nome}
                      </option>
                    ))}
                  </select>

                  <select
                    value={editBookData.publisher}
                    onChange={e => setEditBookData({
                      ...editBookData,
                      publisher: e.target.value
                    })}
                    style={styles.formInput}
                    required
                  >
                    <option value="">Selecione uma editora</option>
                    {publishersList.map(editora => (
                      <option
                        key={editora.idEditora}
                        value={String(editora.idEditora)}
                      >
                        {editora.nome}
                      </option>
                    ))}
                  </select>

                  <input
                    placeholder="Preço (ex: 49,90)"
                    value={editBookData.price}
                    onChange={e => {
                      let value = e.target.value.replace(/\D/g, '');

                      value = (Number(value) / 100).toFixed(2);

                      setEditBookData({
                        ...editBookData,
                        price: value.replace('.', ',')
                      });
                    }}
                    style={styles.formInput}
                    required
                  />

                  <input
                    type="number"
                    placeholder="Quantidade em estoque"
                    value={editBookData.quantity}
                    onChange={e => setEditBookData({
                      ...editBookData,
                      quantity: e.target.value
                    })}
                    style={styles.formInput}
                    min="0"
                    required
                  />

                  <input
                    type="text"
                    placeholder="ISBN"
                    value={editBookData.isbn}
                    onChange={e => setEditBookData({
                      ...editBookData,
                      isbn: formatISBN(e.target.value)
                    })}
                    style={styles.formInput}
                    required
                  />

                  <div style={{
                    gridColumn: '1 / -1',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px'
                  }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ color: '#8E82B2', fontSize: '14px' }}>
                        Capa do livro
                      </label>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        style={styles.formInput}
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setSelectedImage(file);
                            setImagePreview(URL.createObjectURL(file));
                          }
                        }}
                      />
                    </div>

                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt="Prévia da capa"
                        style={{
                          width: '75px',
                          height: '105px',
                          objectFit: 'cover',
                          borderRadius: '6px'
                        }}
                      />
                    )}
                  </div>

                  <textarea
                    placeholder="Descrição do livro (opcional)"
                    value={editBookData.description}
                    onChange={e => setEditBookData({
                      ...editBookData,
                      description: e.target.value
                    })}
                    style={{
                      ...styles.formInput,
                      gridColumn: '1 / -1',
                      resize: 'vertical'
                    }}
                    rows="3"
                  />

                  <div style={styles.formActions}>
                    <button
                      type="button"
                      onClick={() => setEditingBook(null)}
                      style={styles.cancelButton}
                    >
                      Cancelar
                    </button>

                    <button type="submit" style={styles.saveButton}>
                      Salvar alterações
                    </button>
                  </div>

                </form>
              </div>
            )}


            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Título</th>
                    <th style={styles.th}>Categoria</th>
                    <th style={styles.th}>Preço</th>
                    <th style={styles.th}>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map(book => (
                    <tr key={book.id} style={styles.tr}>
                      <td style={styles.td}>{book.title}</td>
                      <td style={styles.td}>{book.category}</td>
                      <td style={styles.td}>R$ {book.price}</td>
                      <td style={styles.td}>
                        <button
                          onClick={() => handleStartEdit(book)}
                          style={styles.editBtn}
                          title="Editar livro"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleRemoveBook(book.id)}
                          style={styles.deleteBtn}
                          title="Excluir livro"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
        }

        {
          activeTab === 'authors' && (
            <div>
              <span style={styles.topSubhead}>Área do administrador</span>
              <h1 style={styles.pageTitle}>Gestão de Autores</h1>

              <button
                type="button"
                onClick={() => {
                  setEditingAuthor(null);
                  setNewAuthor({
                    nome: '',
                    biografia: ''
                  });
                  setSelectedAuthorImage(null);
                  setAuthorImagePreview('');
                  setShowAuthorForm(true);
                }}
                style={styles.addButton}
              >
                + Cadastrar autor
              </button>

              {showAuthorForm && (
                <div style={styles.sectionBox}>
                  <form onSubmit={handleAddAuthor} style={styles.publisherFormGrid}>

                    <input
                      type="text"
                      placeholder="Nome do autor"
                      value={newAuthor.nome}
                      onChange={e => setNewAuthor({
                        ...newAuthor,
                        nome: e.target.value
                      })}
                      style={styles.formInput}
                      required
                    />

                    <textarea
                      placeholder="Biografia do autor"
                      value={newAuthor.biografia}
                      onChange={e => setNewAuthor({
                        ...newAuthor,
                        biografia: e.target.value
                      })}
                      style={{
                        ...styles.formInput,
                        resize: 'none'
                      }}
                    />

                    <div style={{
                      gridColumn: '1 / -1',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px'
                    }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ color: '#8E82B2', fontSize: '14px' }}>
                          Foto do autor
                        </label>

                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp"
                          style={styles.formInput}
                          onChange={e => {
                            const file = e.target.files[0];

                            if (file) {
                              setSelectedAuthorImage(file);
                              setAuthorImagePreview(URL.createObjectURL(file));
                            }
                          }}
                        />
                      </div>

                      {authorImagePreview && (
                        <img
                          src={authorImagePreview}
                          alt="Prévia da imagem do autor"
                          style={{
                            width: '75px',
                            height: '75px',
                            objectFit: 'cover',
                            borderRadius: '50%',
                            border: '1px solid #281952'
                          }}
                        />
                      )}
                    </div>

                    <div style={styles.formActions}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAuthorForm(false);
                          setNewAuthor({ nome: '', biografia: '' });
                          setSelectedAuthorImage(null);
                          setAuthorImagePreview('');
                          setEditingAuthor(null);
                        }}
                        style={styles.cancelButton}
                      >
                        Cancelar
                      </button>

                      <button type="submit" style={styles.saveButton}>
                        {editingAuthor ? 'Salvar alterações' : 'Cadastrar autor'}
                      </button>
                    </div>

                  </form>
                </div>
              )}

              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Nome</th>
                      <th style={styles.th}>Livros Publicados</th>
                      <th style={styles.th}>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {authors.map(author => (
                      <tr key={author.id} style={styles.tr}>
                        <td style={styles.td}>{author.name}</td>
                        <td style={styles.td}>{author.booksCount}</td>
                        <td style={styles.td}>
                          <button
                            onClick={() => {
                              setEditingAuthor(author);
                              setNewAuthor({
                                nome: author.name,
                                biografia: author.biography || ''
                              });

                              setSelectedAuthorImage(null);
                              setAuthorImagePreview(
                                author.image
                                  ? imagemUrl(author.image)
                                  : ''
                              );

                              setShowAuthorForm(true);
                            }}
                            style={styles.editBtn}
                            title="Editar autor"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleRemoveAuthor(author.id)}
                            style={styles.deleteBtn}
                            title="Excluir autor"
                          >
                            <Trash2 size={16} />
                          </button>

                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        }

        {
          activeTab === 'publishers' && (
            <div>
              <span style={styles.topSubhead}>Área do administrador</span>
              <h1 style={styles.pageTitle}>Gestão de Editoras</h1>

              <button
                type="button"
                onClick={() => {
                  setEditingPublisher(null);

                  setNewPublisher({
                    nome: '',
                    email: '',
                    telefone: '',
                    cnpj: '',
                    senha: '',
                    status: 'ATIVO'
                  });

                  setSelectedPublisherImage(null);
                  setPublisherImagePreview('');
                  setShowPublisherForm(true);
                }}
                style={styles.addButton}
              >
                + Cadastrar editora
              </button>

              {showPublisherForm && (
                <div style={styles.sectionBox}>
                  <form onSubmit={handleAddPublisher} style={styles.publisherFormGrid}>

                    <input
                      type="text"
                      placeholder="Nome da editora"
                      value={newPublisher.nome}
                      onChange={e => setNewPublisher({
                        ...newPublisher,
                        nome: e.target.value
                      })}
                      style={styles.formInput}
                      required
                    />

                    <input
                      type="email"
                      placeholder="E-mail"
                      value={newPublisher.email}
                      onChange={e => setNewPublisher({
                        ...newPublisher,
                        email: e.target.value
                      })}
                      style={styles.formInput}
                      required
                    />

                    <input
                      type="text"
                      placeholder="Telefone"
                      value={newPublisher.telefone}
                      onChange={e => setNewPublisher({
                        ...newPublisher,
                        telefone: formatPhone(e.target.value)
                      })}
                      style={styles.formInput}
                      required
                    />

                    <input
                      type="text"
                      placeholder="CNPJ"
                      value={newPublisher.cnpj}
                      onChange={e => setNewPublisher({
                        ...newPublisher,
                        cnpj: formatCNPJ(e.target.value)
                      })}
                      style={styles.formInput}
                      required
                    />

                    <input
                      type="password"
                      placeholder="Senha provisória"
                      value={newPublisher.senha}
                      onChange={e => setNewPublisher({
                        ...newPublisher,
                        senha: e.target.value
                      })}
                      style={styles.formInput}
                      minLength={8}
                      required
                    />

                    <div style={{
                      gridColumn: '1 / -1',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px'
                    }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ color: '#8E82B2', fontSize: '14px' }}>
                          Logo da editora
                        </label>

                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp"
                          style={styles.formInput}
                          onChange={e => {
                            const file = e.target.files[0];

                            if (file) {
                              setSelectedPublisherImage(file);
                              setPublisherImagePreview(URL.createObjectURL(file));
                            }
                          }}
                        />
                      </div>

                      {publisherImagePreview && (
                        <img
                          src={publisherImagePreview}
                          alt="Prévia da imagem da editora"
                          style={{
                            width: '75px',
                            height: '75px',
                            objectFit: 'cover',
                            borderRadius: '50%',
                            border: '1px solid #281952'
                          }}
                        />
                      )}
                    </div>

                    <div style={styles.formActions}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowPublisherForm(false);
                          setNewPublisher({
                            nome: '',
                            email: '',
                            telefone: '',
                            cnpj: '',
                            status: 'ATIVO'
                          });
                          setSelectedPublisherImage(null);
                          setPublisherImagePreview('');
                        }}
                        style={styles.cancelButton}
                      >
                        Cancelar
                      </button>

                      <button type="submit" style={styles.saveButton}>
                        Cadastrar editora
                      </button>
                    </div>

                  </form>
                </div>
              )}

              {editingPublisher && publisher && (
                <div style={styles.sectionBox}>
                  <form onSubmit={handleUpdatePublisher} style={styles.publisherFormGrid}>

                    <input
                      type="text"
                      placeholder="Nome da editora"
                      value={publisherForm.nome}
                      onChange={e => setPublisherForm({
                        ...publisherForm,
                        nome: e.target.value
                      })}
                      style={styles.formInput}
                      required
                    />

                    <input
                      type="text"
                      placeholder="CNPJ"
                      value={publisherForm.cnpj}
                      onChange={e => setPublisherForm({
                        ...publisherForm,
                        cnpj: formatCNPJ(e.target.value)
                      })}
                      style={styles.formInput}
                      required
                    />

                    <input
                      type="email"
                      placeholder="E-mail"
                      value={publisherForm.email}
                      onChange={e => setPublisherForm({
                        ...publisherForm,
                        email: e.target.value
                      })}
                      style={styles.formInput}
                      required
                    />

                    <input
                      type="text"
                      placeholder="Telefone"
                      value={publisherForm.telefone}
                      onChange={e => setPublisherForm({
                        ...publisherForm,
                        telefone: formatPhone(e.target.value)
                      })}
                      style={styles.formInput}
                      required
                    />

                    <div style={{
                      gridColumn: '1 / -1',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px'
                    }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ color: '#8E82B2', fontSize: '14px' }}>
                          Logo da editora
                        </label>

                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp"
                          style={styles.formInput}
                          onChange={e => {
                            const file = e.target.files[0];

                            if (file) {
                              setSelectedPublisherImage(file);
                              setPublisherImagePreview(URL.createObjectURL(file));
                            }
                          }}
                        />
                      </div>

                      {publisherImagePreview && (
                        <img
                          src={publisherImagePreview}
                          alt="Prévia da logo"
                          style={{
                            width: '90px',
                            height: '90px',
                            objectFit: 'contain',
                            borderRadius: '6px',
                            border: '1px solid #38245C'
                          }}
                        />
                      )}
                    </div>

                    {error && (
                      <p style={{ color: '#E74C3C', gridColumn: '1 / -1' }}>
                        {error}
                      </p>
                    )}

                    <div style={styles.formActions}>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPublisher(false);
                          setPublisher(null);
                          setError('');
                          setSelectedPublisherImage(null);
                          setPublisherImagePreview('');
                        }}
                        style={styles.cancelButton}
                      >
                        Cancelar
                      </button>

                      <button
                        type="submit"
                        style={styles.saveButton}
                        disabled={savingPublisher}
                      >
                        {savingPublisher ? 'Salvando...' : 'Salvar alterações'}
                      </button>
                    </div>

                  </form>
                </div>
              )}

              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Nome</th>
                      <th style={styles.th}>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {publishers.map(pub => (
                      <tr key={pub.id} style={styles.tr}>
                        <td style={styles.td}>{pub.name}</td>
                        <td style={styles.td}>
                          <button
                            onClick={() => {
                              const editora = publishersList.find(
                                item => String(item.idEditora) === String(pub.id)
                              );

                              if (!editora) return;

                              setPublisher(editora);

                              setPublisherForm({
                                nome: editora.nome || '',
                                cnpj: editora.cnpj || '',
                                email: editora.email || '',
                                telefone: editora.telefone || ''
                              });

                              setError('');
                              setShowPublisherForm(false);
                              setSelectedPublisherImage(null);
                              setPublisherImagePreview(
                                editora.imagem
                                  ? imagemUrl(editora.imagem)
                                  : ''
                              );
                              setEditingPublisher(true);
                            }}
                            style={styles.editBtn}
                            title="Editar editora"
                          >
                            <Pencil size={16} />
                          </button>

                          <button onClick={() => handleRemovePublisher(pub.id)} style={styles.deleteBtn}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        }

      </main >
    </div >
  );
}

const styles = {
  container: { display: 'flex', minHeight: '100vh', backgroundColor: '#0F0826', color: '#F3EDFA' },
  sidebar: { width: '250px', backgroundColor: '#150B33', borderRight: '1px solid #281952', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column' },
  logoArea: { marginBottom: '2.5rem' },
  logoText: { fontSize: '1.6rem', fontFamily: 'serif', color: '#F3EDFA', margin: 0 },
  adminBadge: { fontSize: '0.65rem', color: '#D9AA55', letterSpacing: '2px', fontWeight: 'bold' },
  navMenu: { display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '0.8rem 1rem', borderRadius: '8px', border: 'none', color: '#F3EDFA', cursor: 'pointer', textAlign: 'left', fontSize: '0.9rem' },
  logoutBtn: { display: 'flex', alignItems: 'center', gap: '10px', padding: '0.8rem 1rem', borderRadius: '8px', border: '1px solid #281952', backgroundColor: 'transparent', color: '#E74C3C', cursor: 'pointer', marginTop: 'auto' },
  mainContent: { flex: 1, padding: '2.5rem 3rem', overflowY: 'auto' },
  dashboardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' },
  topSubhead: { fontSize: '0.8rem', color: '#8E82B2' },
  pageTitle: { fontSize: '2rem', fontFamily: 'serif', margin: 0 },
  timeSelect: { backgroundColor: '#150B33', color: '#F3EDFA', border: '1px solid #281952', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' },
  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' },
  summaryCard: { backgroundColor: '#150B33', border: '1px solid #281952', borderRadius: '12px', padding: '1.2rem', display: 'flex', flexDirection: 'column', cursor: 'pointer' },
  summaryValue: { fontSize: '1.6rem', fontWeight: 'bold', color: '#F3EDFA', fontFamily: 'serif' },
  summaryLabel: { fontSize: '0.8rem', color: '#8E82B2', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '4px' },
  chartBox: { backgroundColor: '#150B33', border: '1px solid #281952', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', position: 'relative' },
  boxTitle: { fontSize: '1rem', color: '#F3EDFA', marginBottom: '1rem', fontFamily: 'serif' },
  lineChartArea: { position: 'relative', width: '100%' },
  chartXLabels: { display: 'flex', justifyContent: 'space-between', color: '#8E82B2', fontSize: '0.8rem', marginTop: '0.5rem' },
  twoColumnGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' },
  sectionBox: { backgroundColor: '#150B33', border: '1px solid #281952', borderRadius: '12px', padding: '0.6rem', marginBottom: '1.5rem' },
  donutContainer: { display: 'flex', alignItems: 'center', gap: '2rem' },
  donutChart: { width: '110px', height: '110px', borderRadius: '50%', background: 'conic-gradient(#772baa 0% 35%, #b455d9 35% 60%, #622ba1 60% 80%, #592887 80% 100%)' },
  donutLegend: { display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '8px', color: '#F3EDFA' },
  colorDot: { width: '10px', height: '10px', borderRadius: '50%' },
  topList: { margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.8rem' },
  topListItem: { display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#F3EDFA', borderBottom: '1px solid #281952', paddingBottom: '0.5rem' },
  itemPrice: { color: '#D9AA55', fontWeight: 'bold' },
  geoMapContainer: { display: 'flex', gap: '2rem', alignItems: 'center' },
  realMapWrapper: { flex: 1, backgroundColor: '#0F0826', border: '1px solid #281952', height: '220px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  mapHint: { fontSize: '0.7rem', color: '#8E82B2', marginTop: '4px' },
  regionList: { width: '220px', display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  regionRow: { display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#F3EDFA', transition: 'background 0.2s' },
  regionDetailBox: { backgroundColor: '#0F0826', border: '1px solid #D9AA55', borderRadius: '6px', padding: '0.5rem', marginTop: '0.4rem', display: 'flex', flexDirection: 'column', gap: '4px' },
  clearMapBtn: { background: 'none', border: 'none', color: '#D9AA55', cursor: 'pointer', fontSize: '0.75rem', textAlign: 'left', padding: 0, textDecoration: 'underline' },
  addForm: { display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' },
  input: { flex: 1, minWidth: '180px', backgroundColor: '#150B33', border: '1px solid #281952', borderRadius: '8px', padding: '0.8rem', color: '#F3EDFA', outline: 'none' },
  addBtn: { backgroundColor: '#D9AA55', color: '#0F0826', border: 'none', borderRadius: '8px', padding: '0.8rem 1.5rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' },
  tableWrapper: { backgroundColor: '#150B33', border: '1px solid #281952', borderRadius: '12px', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  th: { padding: '1rem', borderBottom: '1px solid #281952', color: '#D9AA55', fontSize: '0.85rem' },
  td: { padding: '1rem', borderBottom: '1px solid #281952', fontSize: '0.9rem' },
  tr: { transition: 'background 0.2s' },
  editBtn: { backgroundColor: 'transparent', border: 'none', color: '#d294eb', cursor: 'pointer', marginRight: '9px' },
  deleteBtn: { backgroundColor: 'transparent', border: 'none', color: '#E74C3C', cursor: 'pointer' },
  detailContainer: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  closeDetailBtn: { backgroundColor: '#281952', color: '#F3EDFA', border: '1px solid #D9AA55', borderRadius: '8px', padding: '0.5rem 1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' },
  recentList: { listStyle: 'none', padding: 0, margin: '1rem 0 0 0', display: 'flex', flexDirection: 'column', gap: '0.8rem' },
  recentItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid #281952', fontSize: '0.9rem' },
  brazilMap: {
    width: '100%',
    height: '260px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden'
  },
  addButton: {
    backgroundColor: '#D9AA55',
    color: '#150B33',
    border: 'none',
    borderRadius: '8px',
    padding: '0.8rem 1.2rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginBottom: '1.5rem',
    marginTop: '2rem'
  },

  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '0.7rem',
    marginTop: '0.8rem'
  },

  formInput: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '0.35rem 0.6rem',
    height: '38px',
    backgroundColor: '#0F0826',
    border: '1px solid #281952',
    borderRadius: '7px',
    color: '#F3EDFA',
    fontSize: '0.82rem',
    outline: 'none'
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

  publisherFormGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: '0.7rem',
    marginTop: '0.8rem',
    marginBottom: '0'
  }
};