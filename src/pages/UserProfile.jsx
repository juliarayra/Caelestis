
import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';

import {
  User,
  BookMarked,
  Palette,
  Heart,
  Save,
  Check,
  Trash2,
} from 'lucide-react';

import { useAuth } from '../context/useAuth';

const LITERARY_GENRES = [
  'Ficção',
  'Fantasia',
  'Romance',
  'Suspense',
  'Terror',
  'Não ficção',
  'Infantojuvenil',
  'Clássicos'
];

const formatCEP = (value) => {
  return value
    .replace(/\D/g, '')
    .slice(0, 8)
    .replace(/^(\d{5})(\d)/, '$1-$2');
};

export function UserProfile() {
  const { user, isAuthenticated, updateProfile } = useAuth();

  const [saved, setSaved] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [profile, setProfile] = useState(() => ({
    name: user?.name || '',
    username: user?.username || '',
    email: user?.email || '',
    bio: user?.bio || 'Explorando mundos de fantasia e ficção científica.',
    accentColor: user?.accentColor || '#D9AA55',
    favoriteGenre: user?.favoriteGenre || 'Fantasia',
    avatarUrl: user?.avatarUrl || ''
  }));

  const [myShelf, setMyShelf] = useState([]);
  const [loadingShelf, setLoadingShelf] = useState(true);
  const [shelfError, setShelfError] = useState('');
  const [address, setAddress] = useState({
    tipoEndereco: 'RESIDENCIAL',
    rua: '',
    numero: '',
    complemento: '',
    cidade: '',
    estado: '',
    cep: '',
    pontoReferencia: ''
  });

  const [addressLoading, setAddressLoading] = useState(false);
  const [addressSaved, setAddressSaved] = useState(false);
  const [addressError, setAddressError] = useState('');

  const loadShelf = async () => {
    try {
      setLoadingShelf(true);
      setShelfError('');

      const response = await fetch(
        'http://localhost:8080/api/estante',
        {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Não foi possível carregar sua estante.');
      }

      const data = await response.json();
      setMyShelf(data);
    } catch (error) {
      setShelfError(error.message);
    } finally {
      setLoadingShelf(false);
    }
  };

  const handleStatusChange = async (idLivro, novoStatus) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/estante/${idLivro}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`
          },
          body: JSON.stringify({
            statusLeitura: novoStatus
          })
        }
      );

      if (!response.ok) {
        throw new Error('Não foi possível atualizar o status.');
      }

      setMyShelf(prev =>
        prev.map(item =>
          item.idLivro === idLivro
            ? { ...item, statusLeitura: novoStatus }
            : item
        )
      );

    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  const handleRemoveFromShelf = async (idLivro) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/estante/${idLivro}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Não foi possível remover o livro da estante.');
      }

      setMyShelf(prev =>
        prev.filter(item => item.idLivro !== idLivro)
      );

    } catch (error) {
      console.error('Erro ao remover livro:', error);
    }
  };

  useEffect(() => {
    if (!user) return;

    setProfile(current => ({
      ...current,
      name: user.name || '',
      username: user.username || '',
      email: user.email || '',
      bio: user.bio || 'Explorando mundos de fantasia e ficção científica.',
      accentColor: user.accentColor || '#D9AA55',
      favoriteGenre: user.favoriteGenre || 'Fantasia',
      avatarUrl: user.avatarUrl ||
        (user.imagem
          ? user.imagem.startsWith('http')
            ? user.imagem
            : `http://localhost:8080${user.imagem}`
          : '')
    }));
  }, [user]);

  useEffect(() => {
    const carregarEndereco = async () => {
      if (!user?.token) return;

      try {
        const response = await fetch(
          'http://localhost:8080/api/usuarios/endereco',
          {
            headers: {
              Authorization: `Bearer ${user.token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error('Não foi possível carregar o endereço.');
        }

        const texto = await response.text();

        const data = texto ? JSON.parse(texto) : null;

        if (data) {
          setShowAddressForm(false);

          setAddress({
            tipoEndereco: data.tipoEndereco || 'RESIDENCIAL',
            rua: data.rua || '',
            numero: data.numero || '',
            complemento: data.complemento || '',
            cidade: data.cidade || '',
            estado: data.estado || '',
            cep: data.cep || '',
            pontoReferencia: data.pontoReferencia || ''
          });
        }
      } catch (error) {
        console.error('Erro ao carregar endereço:', error);
        setAddressError('Não foi possível carregar o endereço.');
      }
    };

    carregarEndereco();
  }, [user?.token]);


  useEffect(() => {
    if (user?.token) {
      loadShelf();
    }
  }, [user?.token]);

  const accentOptions = [
    { label: 'Ouro Celestial', value: '#D9AA55' },
    { label: 'Nebulosa Violeta', value: '#b455d9' },
    { label: 'Safira Cósmica', value: '#5599d9' }
  ];

  const handleSave = async (e) => {
    e.preventDefault();
    setUploading(true);
    setErrorMessage('');

    try {
      let imagem = user?.imagem || null;
      let avatarUrl = user?.avatarUrl || '';

      if (avatarFile) {
        const formData = new FormData();
        formData.append('imagem', avatarFile);

        const response = await fetch(
          'http://localhost:8080/api/upload/perfil',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${user.token}`
            },
            body: formData
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.mensagem || 'Erro ao enviar a foto.');
        }

        imagem = data.imagem;
        avatarUrl = `http://localhost:8080${data.imagem}`;
      }

      const result = await updateProfile({
        name: profile.name.trim(),
        username: profile.username.trim(),
        bio: profile.bio,
        accentColor: profile.accentColor,
        favoriteGenre: profile.favoriteGenre,
        imagem,
        avatarUrl
      });

      if (!result.success) {
        throw new Error('Não foi possível atualizar o perfil.');
      }

      setProfile(current => ({
        ...current,
        avatarUrl
      }));

      setAvatarFile(null);
      setSaved(true);

      setTimeout(() => setSaved(false), 2500);

    } catch (error) {
      setErrorMessage(error.message || 'Erro ao salvar o perfil.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();

    setAddressLoading(true);
    setAddressError('');
    setAddressSaved(false);

    try {
      const response = await fetch(
        'http://localhost:8080/api/usuarios/endereco',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`
          },
          body: JSON.stringify(address)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Não foi possível salvar o endereço.');
      }

      setAddress(data);
      setAddressSaved(true);
      setShowAddressForm(false);

    } catch (error) {
      setAddressError(error.message);
    } finally {
      setAddressLoading(false);
    }
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div style={styles.container}>

      <div
        style={{
          ...styles.bannerCard,
          borderColor: profile.accentColor
        }}
      >
        <div
          style={{
            ...styles.avatarCircle,
            borderColor: profile.accentColor
          }}
        >
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt="Avatar do usuário"
              style={styles.avatarImg}
            />
          ) : (
            <User
              size={44}
              color={profile.accentColor}
            />
          )}
        </div>

        <div style={styles.userInfo}>
          <span
            style={{
              ...styles.badge,
              color: profile.accentColor
            }}
          >
            Gênero Favorito: {profile.favoriteGenre}
          </span>

          <h1 style={styles.userName}>
            {profile.username}
          </h1>

          <p style={styles.userBio}>
            {profile.bio}
          </p>
        </div>
      </div>

      <div style={styles.contentGrid}>
        <div style={styles.profileColumn}>
          <form onSubmit={handleSave} style={styles.cardBox}>
            <h2
              style={{
                ...styles.sectionTitle,
                borderLeftColor: profile.accentColor
              }}
            >
              <Palette
                size={18}
                color={profile.accentColor}
              />
              Personalizar Perfil
            </h2>
            <label style={styles.label}>
              Nome
            </label>

            <input
              type="text"
              value={profile.name}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  name: e.target.value
                })
              }
              required
              style={styles.input}
            />

            <label style={styles.label}>
              Nome de Usuário
            </label>

            <input
              type="text"
              value={profile.username}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  username: e.target.value
                })
              }
              required
              style={styles.input}
            />

            <label style={styles.label}>
              E-mail
            </label>

            <input
              type="email"
              value={profile.email}
              readOnly
              style={{
                ...styles.input,
                opacity: 0.65,
                cursor: 'not-allowed'
              }}
            />

            <label style={styles.label}>
              Biografia Literária
            </label>

            <textarea
              rows="3"
              value={profile.bio}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  bio: e.target.value
                })
              }
              style={styles.textarea}
            />

            <label style={styles.label}>
              Foto de Perfil
            </label>

            <div style={styles.avatarUploadContainer}>
              <img
                src={profile.avatarUrl || '/placeholder-avatar.png'}
                alt="Prévia da foto de perfil"
                style={styles.avatarPreview}
              />

              <div style={{ flex: 1, minWidth: 0 }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];

                    if (!file) return;

                    setAvatarFile(file);
                    setProfile(current => ({
                      ...current,
                      avatarUrl: URL.createObjectURL(file)
                    }));
                  }}
                  style={styles.input}
                />

              </div>
            </div>
            {errorMessage && (
              <p style={{ color: '#E58AAB', fontSize: '0.85rem' }}>
                {errorMessage}
              </p>
            )}


            <label style={styles.label}>
              Gênero Literário Preferido
            </label>

            <select
              value={profile.favoriteGenre}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  favoriteGenre: e.target.value
                })
              }
              style={styles.input}
            >
              {LITERARY_GENRES.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>

            <label style={styles.label}>
              Aura do Perfil (Cor de Destaque)
            </label>

            <div style={styles.colorSelector}>
              {accentOptions.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() =>
                    setProfile({
                      ...profile,
                      accentColor: opt.value
                    })
                  }
                  style={{
                    ...styles.colorOption,
                    borderColor:
                      profile.accentColor === opt.value
                        ? opt.value
                        : '#281952',
                    backgroundColor:
                      profile.accentColor === opt.value
                        ? '#281952'
                        : '#0F0826'
                  }}
                >
                  <span
                    style={{
                      ...styles.colorDot,
                      backgroundColor: opt.value
                    }}
                  />

                  {opt.label}

                  {profile.accentColor === opt.value && (
                    <Check
                      size={14}
                      color={opt.value}
                    />
                  )}
                </button>
              ))}
            </div>

            <button
              type="submit"
              style={{
                ...styles.saveBtn,
                backgroundColor: profile.accentColor
              }}
            >
              {saved ? (
                <Check size={18} />
              ) : (
                <Save size={18} />
              )}
              {uploading
                ? 'Enviando foto...'
                : saved
                  ? 'Preferências Salvas!'
                  : 'Salvar Alterações'}
            </button>
          </form>
        </div>

        <div style={{
          ...styles.cardBox,
          height: '100%',
          minWidth: 0,
          boxSizing: 'border-box'
        }}>
          <h2
            style={{
              ...styles.sectionTitle,
              borderLeftColor: profile.accentColor
            }}
          >
            <BookMarked
              size={18}
              color={profile.accentColor}
            />
            Minha Estante Celestial
          </h2>

          <div style={styles.shelfList}>
            {loadingShelf ? (
              <p style={styles.emptyMessage}>
                Carregando sua estante...
              </p>
            ) : shelfError ? (
              <p style={styles.errorMessage}>
                {shelfError}
              </p>
            ) : myShelf.length === 0 ? (
              <p style={styles.emptyMessage}>
                Sua estante ainda está vazia. Explore o catálogo e adicione seus primeiros livros!
              </p>
            ) : (
              myShelf.map(book => (
                <div key={book.idEstante} style={styles.shelfItem}>
                  <div style={styles.shelfBookInfo}>
                    <img
                      src={
                        book.livro?.imagem
                          ? `http://localhost:8080${book.livro.imagem}`
                          : '/placeholder-book.png'
                      }
                      alt={`Capa de ${book.livro?.titulo || 'livro'}`}
                      style={styles.shelfBookCover}
                    />

                    <div>
                      <h4>{book.livro?.titulo || 'Livro sem título'}</h4>
                      <span>{book.livro?.autor?.nome || 'Autor não informado'}</span>
                    </div>
                  </div>

                  <div style={styles.shelfActions}>
                    <select
                      value={book.statusLeitura}
                      onChange={(e) =>
                        handleStatusChange(book.idLivro, e.target.value)
                      }
                      style={{
                        ...styles.statusTag,
                        backgroundColor: '#150B33',
                        borderColor: profile.accentColor,
                        color: profile.accentColor,
                        cursor: 'pointer',
                        outline: 'none'
                      }}
                    >
                      <option value="QUERO_LER">Quero Ler</option>
                      <option value="LENDO">Lendo</option>
                      <option value="CONCLUIDO">Concluído</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleRemoveFromShelf(book.idLivro)}
                      style={styles.removeShelfButton}
                      title="Remover da estante"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                </div>
              ))
            )}
          </div>

          <div style={styles.statsFooter}>
            <div style={styles.statBox}>
              <Heart
                size={16}
                color={profile.accentColor}
              />
              <span>{myShelf.length} na Estante</span>
            </div>

            <div style={styles.statBox}>
              <BookMarked
                size={16}
                color={profile.accentColor}
              />
              <span>
                {myShelf.length} na Estante
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            ...styles.cardBox,
            gridColumn: '1 / -1',
            width: '100%',
            boxSizing: 'border-box'
          }}
        >
          <h2
            style={{
              ...styles.sectionTitle,
              borderLeftColor: profile.accentColor
            }}
          >
            Endereço
          </h2>

          {addressError && (
            <p style={{ color: '#E58AAB', fontSize: '0.85rem' }}>
              {addressError}
            </p>
          )}

          {address.rua ? (
            <>
              {!showAddressForm && (
                <>
                  <div style={styles.addressInfo}>
                    <p><strong>Rua: </strong>{address.rua}, {address.numero}</p>
                    <p><strong>Cidade: </strong>{address.cidade} - {address.estado}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAddressForm(true)}
                    style={{
                      ...styles.saveBtn,
                      backgroundColor: profile.accentColor
                    }}
                  >
                    Editar endereço
                  </button>
                </>
              )}
            </>
          ) : (
            !showAddressForm && (
              <button
                type="button"
                onClick={() => setShowAddressForm(true)}
                style={{
                  ...styles.saveBtn,
                  backgroundColor: profile.accentColor
                }}
              >
                + Adicionar endereço
              </button>
            )
          )}

          {showAddressForm && (
            <form onSubmit={handleSaveAddress} style={{
              width: '100%',
              boxSizing: 'border-box'
            }}>

              <div style={styles.addressFormGrid}>

                <div style={styles.addressField}>
                  <label style={styles.label}>Tipo de Endereço</label>
                  <select
                    value={address.tipoEndereco}
                    onChange={(e) => setAddress({ ...address, tipoEndereco: e.target.value })}
                    style={styles.input}
                  >
                    <option value="RESIDENCIAL">Residencial</option>
                    <option value="COMERCIAL">Comercial</option>
                    <option value="OUTRO">Outro</option>
                  </select>
                </div>

                <div style={styles.addressField}>
                  <label style={styles.label}>CEP</label>
                  <input
                    type="text"
                    value={address.cep}
                    onChange={(e) =>
                      setAddress({
                        ...address,
                        cep: formatCEP(e.target.value)
                      })
                    }
                    placeholder="00000-000"
                    maxLength={9}
                    style={styles.input}
                  />
                </div>

                <div style={styles.addressField}>
                  <label style={styles.label}>Rua</label>
                  <input
                    value={address.rua}
                    onChange={(e) => setAddress({ ...address, rua: e.target.value })}
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.addressField}>
                  <label style={styles.label}>Número</label>
                  <input
                    value={address.numero}
                    onChange={(e) => setAddress({ ...address, numero: e.target.value })}
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.addressField}>
                  <label style={styles.label}>Complemento</label>
                  <input
                    value={address.complemento}
                    onChange={(e) => setAddress({ ...address, complemento: e.target.value })}
                    style={styles.input}
                  />
                </div>

                <div style={styles.addressField}>
                  <label style={styles.label}>Cidade</label>
                  <input
                    value={address.cidade}
                    onChange={(e) => setAddress({ ...address, cidade: e.target.value })}
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.addressField}>
                  <label style={styles.label}>Estado</label>
                  <input
                    value={address.estado}
                    onChange={(e) => setAddress({ ...address, estado: e.target.value })}
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.addressField}>
                  <label style={styles.label}>Ponto de Referência</label>
                  <input
                    value={address.pontoReferencia}
                    onChange={(e) => setAddress({ ...address, pontoReferencia: e.target.value })}
                    style={styles.input}
                  />
                </div>

              </div>

              {addressSaved && (
                <p style={{ color: '#8BC9A0', fontSize: '0.85rem' }}>
                  Endereço salvo com sucesso!
                </p>
              )}

              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '1rem',
                marginTop: '1rem',
                width: '100%',
              }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddressForm(false);
                    setAddressError('');
                  }}
                  style={styles.saveBtn}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={addressLoading}
                  style={{
                    ...styles.saveBtn,
                    backgroundColor: profile.accentColor
                  }}
                >
                  <Save size={18} />
                  {addressLoading ? 'Salvando...' : 'Salvar Endereço'}
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
const styles = {
  container: {
    minHeight: '100vh',
    padding: '1rem 2rem',
    color: '#F3EDFA',
    maxWidth: '1300px',
    margin: '0 auto'
  },

  bannerCard: {
    backgroundColor: '#150B33',
    border: '1px solid #D9AA55',
    borderRadius: '16px',
    padding: '2rem',
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
    marginBottom: '2.5rem',
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.3)'
  },

  avatarCircle: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    border: '3px solid #D9AA55',
    backgroundColor: '#0F0826',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0
  },

  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },

  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem'
  },

  badge: {
    fontSize: '0.75rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },

  userName: {
    fontSize: '1.8rem',
    fontFamily: 'serif',
    margin: 0
  },

  userBio: {
    fontSize: '0.95rem',
    color: '#8E82B2',
    margin: 0
  },

  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
    gap: '2rem',
    alignItems: 'stretch',
    width: '100%'
  },

  profileColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
    minWidth: 0,
    height: '100%'
  },

  shelfColumn: {
    minWidth: 0
  },

  cardBox: {
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '16px',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    alignItems: 'stretch'
  },

  sectionTitle: {
    fontSize: '1.2rem',
    fontFamily: 'serif',
    borderLeft: '3px solid #D9AA55',
    paddingLeft: '10px',
    margin: '0 0 0.5rem 0',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },

  label: {
    fontSize: '0.85rem',
    color: '#8E82B2',
    marginBottom: '-0.5rem'
  },

  input: {
    backgroundColor: '#0F0826',
    boxSizing: 'border-box',
    border: '1px solid #281952',
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    color: '#F3EDFA',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%'
  },

  textarea: {
    backgroundColor: '#0F0826',
    border: '1px solid #281952',
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    color: '#F3EDFA',
    fontSize: '0.9rem',
    outline: 'none',
    resize: 'vertical',
    width: '100%'
  },

  colorSelector: {
    display: 'flex',
    gap: '0.8rem',
    flexWrap: 'wrap'
  },

  colorOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '0.5rem 0.9rem',
    borderRadius: '8px',
    border: '1px solid #281952',
    color: '#F3EDFA',
    cursor: 'pointer',
    fontSize: '0.8rem'
  },

  colorDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%'
  },

  saveBtn: {
    marginTop: '0.5rem',
    border: 'none',
    borderRadius: '8px',
    padding: '0.85rem',
    color: '#33174d',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontSize: '0.95rem'
  },

  shelfList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },

  shelfItem: {
    backgroundColor: '#0F0826',
    border: '1px solid #281952',
    borderRadius: '10px',
    padding: '1rem 1.2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },

  bookTitle: {
    margin: '0 0 0.25rem 0',
    fontSize: '0.95rem',
    color: '#F3EDFA'
  },

  bookAuthor: {
    fontSize: '0.8rem',
    color: '#8E82B2'
  },

  statusTag: {
    fontSize: '0.75rem',
    border: '1px solid',
    padding: '3px 10px',
    borderRadius: '12px'
  },

  statsFooter: {
    marginTop: 'auto',
    paddingTop: '1rem',
    borderTop: '1px solid #281952',
    display: 'flex',
    gap: '1.5rem'
  },

  statBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.85rem',
    color: '#8E82B2'
  },
  emptyMessage: {
    color: '#8E82B2',
    fontSize: '0.85rem',
    textAlign: 'center',
    padding: '1.5rem 0',
    lineHeight: 1.6
  },

  errorMessage: {
    color: '#E58AAB',
    fontSize: '0.85rem',
    textAlign: 'center'
  },
  shelfBookInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    minWidth: 0,
  },

  shelfBookCover: {
    width: '48px',
    height: '68px',
    objectFit: 'cover',
    borderRadius: '4px',
    flexShrink: 0,
    border: '1px solid #39296C',
  },
  shelfActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexShrink: 0
  },

  removeShelfButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '7px',
    backgroundColor: 'transparent',
    border: '1px solid #39296C',
    borderRadius: '8px',
    color: '#E58AAB',
    cursor: 'pointer',
    transition: '0.2s'
  },
  avatarUploadContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '18px',
  },

  avatarPreview: {
    width: '76px',
    height: '76px',
    borderRadius: '12px',
    objectFit: 'cover',
    border: '2px solid #281952',
    flexShrink: 0,
  },

  avatarHint: {
    color: '#8E82B2',
    fontSize: '0.75rem',
    marginTop: '7px',
  },

  addressFormGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: '0.6rem',
    width: '100%',
    alignSelf: 'stretch',
    boxSizing: 'border-box'
  },

  addressField: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: '0.5rem',
    minWidth: 0,
    width: '100%'
  },
  addressInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
    color: '#B9ACD8',
    fontSize: '0.88rem',
    lineHeight: 1.4
  }

};
