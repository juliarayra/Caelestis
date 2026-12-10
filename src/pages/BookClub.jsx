import { API_URL } from "../api.js";
import { useState, useEffect } from 'react';
import {
  MessageCircle,
  Book,
  Sparkles,
  BookOpen,
  Compass,
  Users,
  Heart,
  ArrowRight,
  TextAlignCenter
} from 'lucide-react';
import logoMoonImg from '../assets/caelestis_bookclub.png';
import backgroundImg from '../assets/background_image_login.png';
import { imagemUrl } from '../utils/imagemUrl';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';


function formatRelativeDate(date) {
  if (!date) return '';

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  );

  if (seconds < 60) return 'agora';
  if (seconds < 3600) return `há ${Math.floor(seconds / 60)}min`;
  if (seconds < 86400) return `há ${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `há ${Math.floor(seconds / 86400)} dias`;

  return new Date(date).toLocaleDateString('pt-BR');
}

export function BookClub() {
  const [cloudsOpened, setCloudsOpened] = useState(false);
  const [clube, setClube] = useState(null);
  const [loadingLivro, setLoadingLivro] = useState(true);
  const [erroLivro, setErroLivro] = useState(false);

  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [erroPosts, setErroPosts] = useState(false);

  const [livros, setLivros] = useState([]);

  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      setCloudsOpened(true);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCloudsOpened(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);


  useEffect(() => {
    async function carregarComunidade() {
      try {
        setLoadingPosts(true);
        setErroPosts(false);

        const clubeResponse = await fetch(
          API_URL + '/api/clubes/livro-do-mes'
        );

        if (!clubeResponse.ok) {
          throw new Error('Erro ao carregar livro do mês.');
        }

        const clubeData = await clubeResponse.json();
        setClube(clubeData);

        const [discussoesResponse, livrosResponse] = await Promise.all([
          fetch(API_URL + '/api/discussoes'),
          fetch(API_URL + '/api/livros')
        ]);

        if (!discussoesResponse.ok || !livrosResponse.ok) {
          throw new Error('Erro ao carregar a comunidade.');
        }

        const discussoes = await discussoesResponse.json();
        const livrosData = await livrosResponse.json();

        setLivros(livrosData);

        const discussaoAtual = discussoes.find(
          discussao =>
            Number(discussao.idClube) === Number(clubeData.idClube) &&
            discussao.dataReferencia === clubeData.dataReferencia
        );

        if (!discussaoAtual) {
          setPosts([]);
          return;
        }

        const temas = [
          { slug: 'personagens', nome: 'Personagens e acontecimentos' },
          { slug: 'teorias', nome: 'Teorias e mistérios' },
          { slug: 'finais', nome: 'Finais e expectativas' },
          { slug: 'opinioes', nome: 'Opiniões e recomendações' }
        ];

        const publicacoesPorTema = await Promise.all(
          temas.map(async tema => {
            const response = await fetch(
              `${API_URL}/api/publicacoes-clube/discussao/${discussaoAtual.idDiscussao}?tema=${encodeURIComponent(tema.nome)}`
            );

            if (!response.ok) {
              throw new Error(`Erro ao carregar a sala ${tema.nome}.`);
            }

            const publicacoes = await response.json();

            return publicacoes.map(publicacao => ({
              ...publicacao,
              temaSlug: tema.slug,
              nomeTema: tema.nome
            }));
          })
        );

        const todasPublicacoes = publicacoesPorTema
          .flat()
          .sort(
            (a, b) =>
              new Date(b.dataPublicacao) - new Date(a.dataPublicacao)
          )
          .slice(0, 3);

        const publicacoesComDados = await Promise.all(
          todasPublicacoes.map(async publicacao => {
            try {
              const [comentariosResponse, curtidasResponse] = await Promise.all([
                fetch(
                  `${API_URL}/api/comentarios-publicacao/publicacao/${publicacao.idPublicacao}`
                ),
                fetch(
                  `${API_URL}/api/curtidas-publicacao/${publicacao.idPublicacao}`,
                  {
                    headers: user?.token
                      ? { Authorization: `Bearer ${user.token}` }
                      : {}
                  }
                )
              ]);

              const comentarios = comentariosResponse.ok
                ? await comentariosResponse.json()
                : [];

              const curtidas = curtidasResponse.ok
                ? await curtidasResponse.json()
                : { totalCurtidas: 0, curtiu: false };

              return {
                ...publicacao,
                totalComentarios: comentarios.length,
                totalCurtidas: curtidas.totalCurtidas || 0
              };
            } catch (error) {
              console.error('Erro ao carregar interações:', error);

              return {
                ...publicacao,
                totalComentarios: 0,
                totalCurtidas: 0
              };
            }
          })
        );

        setPosts(publicacoesComDados);

      } catch (error) {
        console.error('Erro ao carregar Clube do Livro:', error);
        setErroLivro(true);
        setErroPosts(true);
      } finally {
        setLoadingLivro(false);
        setLoadingPosts(false);
      }
    }

    carregarComunidade();
  }, [user?.token]);

  return (
    <div style={styles.container}>

      <div style={styles.skyHeroContainer}>

        <div style={styles.skyBackground} />

        <div style={styles.stars}>
          <span style={{ ...styles.star, top: '18%', left: '12%' }}>✦</span>
          <span style={{ ...styles.star, top: '30%', left: '82%' }}>✧</span>
          <span style={{ ...styles.star, top: '65%', left: '18%' }}>✦</span>
          <span style={{ ...styles.star, top: '72%', left: '88%' }}>✧</span>
          <span style={{ ...styles.star, top: '14%', left: '55%' }}>·</span>
          <span style={{ ...styles.star, top: '82%', left: '62%' }}>✦</span>
        </div>

        <div style={styles.skyRevealedContent}>

          <div style={styles.moonGlow} />

          <img
            src={logoMoonImg}
            alt="Caelestis Clube"
            style={styles.moonLogo}
          />

          <h1 style={styles.skyTitle}>
            Clube do Livro Caelestis
          </h1>

          <p style={styles.skySubtitle}>
            Onde as histórias encontram o infinito.
          </p>

        </div>

        <div
          style={{
            ...styles.cloudGroup,
            left: '-8%',
            transform: cloudsOpened
              ? 'translateX(-75%) scale(1.15)'
              : 'translateX(0) scale(1)',
            opacity: cloudsOpened ? 0 : 1,
          }}
        >
          <div style={styles.cloudLarge} />
          <div style={styles.cloudMedium} />
          <div style={styles.cloudSmall} />
          <div style={styles.cloudGlow} />
        </div>

        <div
          style={{
            ...styles.cloudGroup,
            right: '-8%',
            left: 'auto',
            transform: cloudsOpened
              ? 'translateX(75%) scale(1.15)'
              : 'translateX(0) scale(1)',
            opacity: cloudsOpened ? 0 : 1,
          }}
        >
          <div style={styles.cloudLarge} />
          <div style={styles.cloudMedium} />
          <div style={styles.cloudSmall} />
          <div style={styles.cloudGlow} />
        </div>

        <div
          style={{
            ...styles.centerMist,
            opacity: cloudsOpened ? 0 : 1,
            transform: cloudsOpened
              ? 'scale(1.5)'
              : 'scale(1)',
          }}
        />

      </div>

      <div style={{
        ...styles.contentGrid,
        opacity: cloudsOpened ? 1 : 0.15,
        transition: 'opacity 1.8s ease',
      }}>

        <div style={styles.sidebar}>
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <BookOpen size={18} color="#D9AA55" />
              <h3 style={styles.cardTitle}>Livro do Mês</h3>
            </div>

            <div style={styles.featuredBook}>
              {loadingLivro ? (
                <p style={styles.bookAuthor}>Carregando livro do mês...</p>
              ) : erroLivro || !clube?.livroMes ? (
                <p style={styles.bookAuthor}>
                  Não foi possível carregar o livro do mês.
                </p>
              ) : (
                <>
                  <img
                    src={imagemUrl(clube.livroMes.imagem)}
                    alt={`Capa de ${clube.livroMes.titulo}`}
                    style={styles.bookCover}
                  />

                  <div style={styles.bookInfo}>
                    <h4 style={styles.bookName}>
                      {clube.livroMes.titulo}
                    </h4>

                    <p style={styles.bookAuthor}>
                      por {clube.livroMes.autor?.nome || 'Autor desconhecido'}
                    </p>

                    <span style={styles.readingProgress}>
                      Livro escolhido para {new Date(
                        `${clube.dataReferencia}T12:00:00`
                      ).toLocaleDateString('pt-BR', {
                        month: 'long',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                </>
              )}
            </div>

          </div>

          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <Compass size={18} color="#D9AA55" />
              <h3 style={styles.cardTitle}>Temas de Conversa</h3>
            </div>

            <ul style={styles.roomsList}>
              <li
                style={styles.roomItem}
                onClick={() => navigate('/clube/personagens')}
              >
                <BookOpen size={14} color="#D9AA55" />
                <span>Personagens e acontecimentos</span>
              </li>

              <li
                style={styles.roomItem}
                onClick={() => navigate('/clube/teorias')}
              >
                <Sparkles size={14} color="#D9AA55" />
                <span>Teorias e mistérios</span>
              </li>

              <li
                style={styles.roomItem}
                onClick={() => navigate('/clube/finais')}
              >
                <Compass size={14} color="#D9AA55" />
                <span>Finais e expectativas</span>
              </li>

              <li
                style={styles.roomItem}
                onClick={() => navigate('/clube/opinioes')}
              >
                <Book size={14} color="#D9AA55" />
                <span>Opiniões e recomendações</span>
              </li>
            </ul>
          </div>
        </div>

        <div style={styles.mainFeed}>

          <div style={styles.postsList}>

            <div style={styles.recentPostsHeader}>
              <div>
                <h3 style={styles.cardTitle}>Posts mais recentes</h3>
                <p style={styles.recentPostsSubtitle}>
                  Veja o que está acontecendo na comunidade.
                </p>
              </div>
            </div>

            {loadingPosts ? (
              <p style={styles.bookAuthor}>
                Carregando publicações...
              </p>
            ) : erroPosts ? (
              <p style={styles.bookAuthor}>
                Não foi possível carregar as publicações.
              </p>
            ) : posts.length === 0 ? (
              <p style={styles.bookAuthor}>
                Ainda não existem publicações. Seja o primeiro a participar!
              </p>
            ) : (
              posts.map(post => (
                <article
                  key={post.idPublicacao}
                  style={styles.recentPost}
                  onClick={() =>
                    navigate(
                      `/clube/${post.temaSlug}/publicacao/${post.idPublicacao}`
                    )
                  }
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(142, 130, 178, 0.07)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div style={styles.recentPostHeader}>
                    <span style={styles.recentPostRoom}>
                      {post.nomeTema}
                    </span>

                    <span style={styles.recentPostDate}>
                      · {formatRelativeDate(post.dataPublicacao)}
                    </span>
                  </div>

                  <h4 style={styles.recentPostTitle}>
                    {post.titulo}
                  </h4>

                  <p style={styles.recentPostContent}>
                    {post.conteudo}
                  </p>

                  <div style={styles.recentPostFooter}>
                    <span style={styles.recentPostAuthor}>
                      {post.nomeUsuario || 'Leitor'}
                    </span>

                    <span style={styles.recentPostInteraction}>
                      <Heart size={14} />
                      {post.totalCurtidas}
                    </span>

                    <span style={styles.recentPostInteraction}>
                      <MessageCircle size={14} />
                      {post.totalComentarios}
                    </span>
                  </div>
                </article>
              ))
            )}

            <button
              type="button"
              onClick={() => navigate('/clube/personagens')}
              style={styles.exploreRoomsButton}
            >
              Explorar todas as salas
              <ArrowRight size={16} />
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '80vh',
    padding: '0 2rem 3rem 2rem',
    maxWidth: '1200px',
    margin: '0 auto',
    color: '#F3EDFA',
  },
  LogoMoonImg: {
    width: '100px',
    height: 'auto',
    marginBottom: '1rem',
  },
  skyHeroContainer: {
    position: 'relative',
    height: '350px',
    width: '100%',
    backgroundImage: 'url(' + backgroundImg + ')',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    border: '1px solid #281952',
    borderRadius: '16px',
    overflow: 'hidden',
    margin: '2rem 0 3rem 0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    isolation: 'isolate',
  },

  skyBackground: {
    position: 'absolute',
    inset: 0,
    background: `
    radial-gradient(
      circle at 50% 45%,
      rgba(67, 40, 120, 0.28) 0%,
      rgba(25, 12, 60, 0.18) 35%,
      rgba(7, 3, 20, 1) 80%
    )
  `,
    zIndex: 0,
  },

  stars: {
    position: 'absolute',
    inset: 0,
    zIndex: 1,
    pointerEvents: 'none',
  },

  star: {
    position: 'absolute',
    color: 'rgba(217, 170, 85, 0.65)',
    fontSize: '13px',
    textShadow: '0 0 10px rgba(217, 170, 85, 0.8)',
  },

  skyRevealedContent: {
    position: 'absolute',
    zIndex: 2,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '1rem',
  },

  moonGlow: {
    position: 'absolute',
    width: '190px',
    height: '190px',
    background: `
    radial-gradient(
      circle,
      rgba(217, 170, 85, 0.22) 0%,
      rgba(150, 100, 220, 0.10) 40%,
      transparent 70%
    )
  `,
    borderRadius: '50%',
    filter: 'blur(35px)',
    zIndex: -1,
  },

  moonLogo: {
    height: '80px',
    width: 'auto',
    marginBottom: '0.8rem',
    filter: `
    drop-shadow(0 0 10px rgba(217, 170, 85, 0.45))
    drop-shadow(0 0 25px rgba(150, 100, 220, 0.35))
  `,
  },

  skyTitle: {
    fontSize: '2rem',
    fontFamily: 'serif',
    color: '#F3EDFA',
    marginBottom: '0.4rem',
    letterSpacing: '0.5px',
    textShadow: '0 2px 15px rgba(0, 0, 0, 0.7)',
  },

  skySubtitle: {
    color: '#B9ACD8',
    fontSize: '0.9rem',
    marginBottom: '1rem',
    letterSpacing: '0.5px',
  },

  cloudGroup: {
    position: 'absolute',
    top: '-15%',
    width: '70%',
    height: '130%',
    zIndex: 4,
    pointerEvents: 'none',

    transition: `
    transform 1.4s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 1.2s ease
  `,
  },

  cloudLarge: {
    position: 'absolute',
    width: '390px',
    height: '230px',
    top: '28%',
    left: '0',
    borderRadius: '50%',
    background: `
    radial-gradient(
      ellipse,
      rgba(53, 35, 107, 0.98) 0%,
      rgba(35, 20, 75, 0.96) 45%,
      rgba(12, 5, 30, 0.88) 72%,
      transparent 78%
    )
  `,
    filter: 'blur(22px)',
  },

  cloudMedium: {
    position: 'absolute',
    width: '330px',
    height: '190px',
    top: '42%',
    left: '25%',
    borderRadius: '50%',
    background: `
    radial-gradient(
      ellipse,
      rgba(42, 25, 82, 0.98) 0%,
      rgba(22, 10, 48, 0.95) 58%,
      transparent 76%
    )
  `,
    filter: 'blur(26px)',
  },

  cloudSmall: {
    position: 'absolute',
    width: '260px',
    height: '150px',
    top: '55%',
    left: '5%',
    borderRadius: '50%',
    background: `
    radial-gradient(
      ellipse,
      rgba(65, 42, 120, 0.80) 0%,
      rgba(25, 12, 55, 0.92) 55%,
      transparent 78%
    )
  `,
    filter: 'blur(24px)',
  },

  cloudGlow: {
    position: 'absolute',
    width: '350px',
    height: '350px',
    top: '20%',
    left: '20%',
    borderRadius: '50%',
    background: `
    radial-gradient(
      circle,
      rgba(94, 61, 160, 0.14) 0%,
      transparent 68%
    )
  `,
    filter: 'blur(35px)',
  },

  centerMist: {
    position: 'absolute',
    width: '55%',
    height: '75%',
    top: '12%',
    left: '22.5%',
    borderRadius: '50%',
    background: `
    radial-gradient(
      ellipse,
      rgba(38, 21, 75, 0.75) 0%,
      rgba(20, 9, 44, 0.5) 45%,
      transparent 75%
    )
  `,
    filter: 'blur(35px)',
    zIndex: 3,
    pointerEvents: 'none',

    transition: `
    opacity 1s ease,
    transform 1.5s cubic-bezier(0.22, 1, 0.36, 1)
  `,
  },
  exploreSkyButton: {
    backgroundColor: '#150B33',
    color: '#D9AA55',
    border: '1px solid #D9AA55',
    borderRadius: '20px',
    padding: '0.5rem 1.2rem',
    fontSize: '0.8rem',
    cursor: 'pointer',
    zIndex: 10,
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 2fr',
    gap: '2rem',
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  card: {
    backgroundColor: '#0F0826',
    border: '1px solid #281952',
    borderRadius: '16px',
    padding: '1.5rem',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  cardTitle: {
    fontSize: '1rem',
    color: '#F3EDFA',
    fontFamily: 'serif',
    justifyContent: 'center'
  },
  featuredBook: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
  },
  bookPlaceholder: {
    width: '75px',
    height: '105px',
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.65rem',
    color: '#8E82B2',
    textAlign: 'center',
    padding: '4px',
  },
  bookCover: {
    width: '75px',
    height: '105px',
    objectFit: 'cover',
    borderRadius: '8px',
    border: '1px solid #281952',
    flexShrink: 0,
  },
  bookInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem',
  },
  bookName: {
    fontSize: '0.95rem',
    color: '#F3EDFA',
  },
  bookAuthor: {
    fontSize: '0.8rem',
    color: '#8E82B2',
  },
  readingProgress: {
    fontSize: '0.7rem',
    color: '#D9AA55',
    marginTop: '0.4rem',
  },
  roomsList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.8rem',
  },
  roomItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#150B33',
    padding: '0.7rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    color: '#C2B6E2',
    cursor: 'pointer',
  },
  mainFeed: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  createPostCard: {
    backgroundColor: '#0F0826',
    border: '1px solid #281952',
    borderRadius: '16px',
    padding: '1.5rem',
  },
  textarea: {
    width: '100%',
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '8px',
    padding: '0.8rem',
    color: '#F3EDFA',
    fontSize: '0.9rem',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    marginBottom: '0.5rem'
  },
  postButtonContainer: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: '0.8rem',
  },
  submitButton: {
    backgroundColor: '#D9AA55',
    color: '#120A2A',
    border: 'none',
    borderRadius: '20px',
    padding: '0.6rem 1.2rem',
    fontWeight: 'bold',
    fontSize: '0.8rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  postsList: {
    background: '#0F0826',
    border: '1px solid #281952',
    borderRadius: '12px',
    padding: '1.25rem 1.1rem',
    minHeight: '100%',
    display: 'flex',
    flexDirection: 'column'
  },
  postCard: {
    backgroundColor: '#0F0826',
    border: '1px solid #281952',
    borderRadius: '16px',
    padding: '1.5rem',
  },
  postHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.8rem',
  },
  postAuthor: {
    fontWeight: 'bold',
    fontSize: '0.9rem',
    color: '#F3EDFA',
    marginRight: '0.5rem'
  },
  postBookTag: {
    backgroundColor: '#150B33',
    color: '#D9AA55',
    padding: '0.2rem 0.6rem',
    borderRadius: '12px',
    fontSize: '0.70rem',
    border: '1px solid #281952',
  },
  postContent: {
    color: '#C2B6E2',
    fontSize: '0.9rem',
    lineHeight: '1.5',
    marginBottom: '1rem',
  },
  postFooter: {
    display: 'flex',
    gap: '1.5rem',
    borderTop: '1px solid #150B33',
    paddingTop: '0.8rem',
  },
  interactionButton: {
    background: 'none',
    border: 'none',
    color: '#8E82B2',
    fontSize: '0.8rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  deleteButton: {
    background: 'transparent',
    border: '1px solid #5A2945',
    color: '#D98A9B',
    borderRadius: '6px',
    padding: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    marginLeft: 'auto',
    transition: 'all 0.2s ease'
  },
  recentPostsHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    marginBottom: '0.45rem',
    paddingBottom: '0.85rem',
    borderBottom: '1px solid #281952',
  },

  recentPostsSubtitle: {
    color: '#8E82B2',
    fontSize: '0.76rem',
    marginTop: '0.3rem'
  },

  recentPost: {
    padding: '0.85rem 0.35rem',
    borderBottom: '1px solid #281952',
    cursor: 'pointer',
    transition: 'background 0.2s ease',
    borderRadius: '5px'
  },

  recentPostRoom: {
    color: '#D9AA55',
    fontSize: '0.7rem',
    fontWeight: 500
  },

  recentPostDate: {
    color: '#817695',
    fontSize: '0.69rem'
  },

  recentPostTitle: {
    color: '#E5D9F5',
    fontSize: '0.91rem',
    fontWeight: 600,
    margin: '0 0 0.35rem'
  },

  recentPostContent: {
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    color: '#A99DBB',
    fontSize: '0.79rem',
    lineHeight: 1.55,
    margin: '0 0 0.65rem',
    overflowWrap: 'anywhere'
  },

  recentPostFooter: {
    display: 'flex',
    alignItems: 'center',
    gap: '13px'
  },

  recentPostAuthor: {
    color: '#B9ACCC',
    fontSize: '0.7rem',
    marginRight: 'auto'
  },

  recentPostInteraction: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    color: '#817695',
    fontSize: '0.7rem'
  },

  exploreRoomsButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '7px',
    alignSelf: 'center',
    marginTop: '1.1rem',
    padding: '0.55rem 1rem',
    background: 'transparent',
    border: '1px solid #49356D',
    borderRadius: '20px',
    color: '#D9AA55',
    fontSize: '0.76rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
};