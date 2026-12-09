import { API_URL } from "../api.js";
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Send,
  Sparkles,
  MessageSquare,
  Plus,
  MarginTop
} from 'lucide-react';

import { useAuth } from '../context/useAuth';
import { ClubPost } from '../components/ClubPost';

import logoMoonImg from '../assets/caelestis_bookclub.png';
import backgroundImg from '../assets/background_image_login.png';

const API = API_URL;

const temas = {
  personagens: 'Personagens e acontecimentos',
  teorias: 'Teorias e mistérios',
  finais: 'Finais e expectativas',
  opinioes: 'Opiniões e recomendações'
};

export function ClubRoom() {
  const { tema } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const temaAtual = temas[tema];

  const [clube, setClube] = useState(null);
  const [discussao, setDiscussao] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [posts, setPosts] = useState([]);
  const [commentsByPost, setCommentsByPost] = useState({});
  const [likesByPost, setLikesByPost] = useState({});

  const [titulo, setTitulo] = useState('');
  const [conteudo, setConteudo] = useState('');

  const [ordenacao, setOrdenacao] = useState('recentes');
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  const authHeaders = {
    Authorization: `Bearer ${user?.token}`
  };

  const carregarInteracoes = useCallback(async (listaPosts) => {
    const comentariosAtualizados = {};
    const curtidasAtualizadas = {};

    await Promise.all(
      listaPosts.map(async post => {
        try {
          const [comentariosResponse, curtidasResponse] = await Promise.all([
            fetch(
              `${API}/api/comentarios-publicacao/publicacao/${post.idPublicacao}`
            ),
            fetch(
              `${API}/api/curtidas-publicacao/${post.idPublicacao}`,
              {
                headers: user?.token
                  ? { Authorization: `Bearer ${user.token}` }
                  : {}
              }
            )
          ]);

          comentariosAtualizados[post.idPublicacao] =
            comentariosResponse.ok
              ? await comentariosResponse.json()
              : [];

          curtidasAtualizadas[post.idPublicacao] =
            curtidasResponse.ok
              ? await curtidasResponse.json()
              : { curtiu: false, totalCurtidas: 0 };

        } catch (error) {
          console.error('Erro ao carregar interações:', error);

          comentariosAtualizados[post.idPublicacao] = [];
          curtidasAtualizadas[post.idPublicacao] = {
            curtiu: false,
            totalCurtidas: 0
          };
        }
      })
    );

    setCommentsByPost(comentariosAtualizados);
    setLikesByPost(curtidasAtualizadas);
  }, [user?.token]);

  const carregarPosts = useCallback(async (idDiscussao) => {
    if (!idDiscussao) return;

    const response = await fetch(
      `${API}/api/publicacoes-clube/discussao/${idDiscussao}?tema=${encodeURIComponent(temaAtual)}`
    );

    if (!response.ok) {
      throw new Error('Não foi possível carregar as publicações.');
    }

    const data = await response.json();

    setPosts(data);
    await carregarInteracoes(data);
  }, [temaAtual, carregarInteracoes]);

  useEffect(() => {
    async function carregarSala() {
      setLoading(true);

      try {
        const clubeResponse = await fetch(
          `${API}/api/clubes/livro-do-mes`
        );

        if (!clubeResponse.ok) {
          throw new Error('Erro ao buscar livro do mês.');
        }

        const clubeData = await clubeResponse.json();
        setClube(clubeData);

        const discussoesResponse = await fetch(
          `${API}/api/discussoes`
        );

        if (!discussoesResponse.ok) {
          throw new Error('Erro ao buscar discussões.');
        }

        const discussoes = await discussoesResponse.json();

        const referencia = clubeData.dataReferencia;

        const discussaoAtual = discussoes.find(d =>
          Number(d.idClube) === Number(clubeData.idClube) &&
          d.dataReferencia === referencia
        );

        if (discussaoAtual) {
          setDiscussao(discussaoAtual);
          await carregarPosts(discussaoAtual.idDiscussao);
        } else {
          setDiscussao(null);
          setPosts([]);
          setCommentsByPost({});
          setLikesByPost({});
        }
      } catch (error) {
        console.error('Erro ao carregar sala:', error);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    }

    if (temaAtual) {
      carregarSala();
    } else {
      setLoading(false);
    }
  }, [temaAtual, carregarPosts]);

  async function handleCreatePost(e) {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: `/clube/${tema}` }
      });
      return;
    }

    if (!titulo.trim() || !conteudo.trim() || !discussao) return;

    setPublishing(true);

    try {
      const response = await fetch(`${API}/api/publicacoes-clube`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders
        },
        body: JSON.stringify({
          titulo: titulo.trim(),
          conteudo: conteudo.trim(),
          tema: temaAtual,
          idDiscussao: discussao.idDiscussao
        })
      });

      if (!response.ok) {
        throw new Error('Não foi possível criar a publicação.');
      }

      setTitulo('');
      setConteudo('');
      setShowForm(false);

      await carregarPosts(discussao.idDiscussao);
    } catch (error) {
      alert(error.message);
    } finally {
      setPublishing(false);
    }
  }

  async function handleDeletePost(idPublicacao) {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: `/clube/${tema}` }
      });
      return;
    }

    if (!window.confirm('Deseja excluir esta publicação?')) return;

    try {
      const response = await fetch(
        `${API}/api/publicacoes-clube/${idPublicacao}`,
        {
          method: 'DELETE',
          headers: authHeaders
        }
      );

      if (!response.ok) {
        throw new Error('Não foi possível excluir a publicação.');
      }

      await carregarPosts(discussao.idDiscussao);
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleAddComment(idPublicacao, texto, idComentarioPai = null) {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: `/clube/${tema}` }
      });
      return;
    }

    try {
      const response = await fetch(`${API}/api/comentarios-publicacao`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders
        },
        body: JSON.stringify({
          conteudo: texto,
          idPublicacao,
          idComentarioPai
        })
      });

      if (!response.ok) {
        throw new Error('Não foi possível enviar o comentário.');
      }

      const comentariosResponse = await fetch(
        `${API}/api/comentarios-publicacao/publicacao/${idPublicacao}`
      );

      if (comentariosResponse.ok) {
        const data = await comentariosResponse.json();

        setCommentsByPost(prev => ({
          ...prev,
          [idPublicacao]: data
        }));
      }
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleDeleteComment(idComentario, idPublicacao) {
    if (!isAuthenticated) return;

    if (!window.confirm('Deseja excluir este comentário?')) return;

    try {
      const response = await fetch(
        `${API}/api/comentarios-publicacao/${idComentario}`,
        {
          method: 'DELETE',
          headers: authHeaders
        }
      );

      if (!response.ok) {
        throw new Error('Não foi possível excluir o comentário.');
      }

      const comentariosResponse = await fetch(
        `${API}/api/comentarios-publicacao/publicacao/${idPublicacao}`
      );

      if (comentariosResponse.ok) {
        const data = await comentariosResponse.json();

        setCommentsByPost(prev => ({
          ...prev,
          [idPublicacao]: data
        }));
      }
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleLike(idPublicacao) {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: `/clube/${tema}` }
      });
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/curtidas-publicacao/${idPublicacao}`,
        {
          method: 'POST',
          headers: authHeaders
        }
      );

      if (!response.ok) {
        throw new Error('Não foi possível registrar a curtida.');
      }

      const data = await response.json();

      setLikesByPost(prev => ({
        ...prev,
        [idPublicacao]: data
      }));
    } catch (error) {
      alert(error.message);
    }
  }

  const postsOrdenados = [...posts].sort((a, b) => {
    if (ordenacao === 'populares') {
      const likesA = likesByPost[a.idPublicacao]?.totalCurtidas || 0;
      const likesB = likesByPost[b.idPublicacao]?.totalCurtidas || 0;

      return likesB - likesA;
    }

    return new Date(b.dataPublicacao) - new Date(a.dataPublicacao);
  });

  if (!temaAtual) {
    return (
      <div style={styles.center}>
        <h2>Sala não encontrada</h2>
        <button onClick={() => navigate('/clube')}>
          Voltar ao Clube
        </button>
      </div>
    );
  }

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
      </div>

      <main style={styles.content}>
        <button
          style={styles.backButton}
          onClick={() => navigate('/clube')}
        >
          <ArrowLeft size={17} />
          Voltar ao Clube
        </button>


        <section style={styles.roomHeader}>
          <h2 style={styles.roomTitle}>{temaAtual}</h2>

          <button
            type="button"
            style={styles.postButton}
            onClick={() => {
              if (!isAuthenticated) {
                navigate('/login', {
                  state: { from: `/clube/${tema}` }
                });
                return;
              }

              setShowForm(prev => !prev);
            }}
          >
            <Plus size={17} />
            Postar
          </button>
        </section>

        {clube?.livroMes && (
          <div style={styles.monthBook}>
            <BookOpen size={16} color="#D9AA55" />
            <span>
              <strong>{clube.livroMes.titulo}</strong>
            </span>
          </div>
        )}


        {isAuthenticated && showForm && (
          <form style={styles.form} onSubmit={handleCreatePost}>


            <input
              style={styles.titleInput}
              value={titulo}
              onChange={e => setTitulo(e.target.value)}
              placeholder="Dê um título à sua publicação..."
              maxLength={200}
              required
            />

            <textarea
              style={styles.textarea}
              value={conteudo}
              onChange={e => setConteudo(e.target.value)}
              placeholder={`Compartilhe suas ideias sobre ${temaAtual.toLowerCase()}...`}
              rows={4}
              required
            />

            <div style={styles.formActions}>
              <button
                type="button"
                style={styles.cancelButton}
                onClick={() => {
                  setTitulo('');
                  setConteudo('');
                  setShowForm(false);
                }}
              >
                Cancelar
              </button>

              <button
                style={{
                  ...styles.submitButton,
                  opacity: publishing ? 0.6 : 1
                }}
                type="submit"
                disabled={publishing || !discussao}
              >
                {publishing ? 'Publicando...' : 'Publicar'}
              </button>
            </div>

          </form>
        )}

        <section style={styles.postsSection}>

          {loading ? (
            <p style={styles.empty}>Carregando publicações...</p>
          ) : !discussao ? (
            <p style={styles.empty}>
              Ainda não existe uma discussão ativa para o livro do mês.
            </p>
          ) : postsOrdenados.length === 0 ? (
            <p style={styles.empty}>
              Ainda não há publicações nesta sala. Que tal começar a conversa?
            </p>
          ) : (
            postsOrdenados.map(post => (
              <ClubPost
                key={post.idPublicacao}
                post={post}
                comments={commentsByPost[post.idPublicacao] || []}
                likes={likesByPost[post.idPublicacao] || {
                  curtiu: false,
                  totalCurtidas: 0
                }}
                user={isAuthenticated ? user : null}
                onLike={handleLike}
                onDeletePost={handleDeletePost}
                onAddComment={handleAddComment}
                onDeleteComment={handleDeleteComment}
              />
            ))
          )}
        </section>
      </main>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    color: '#F3EDFA',
    fontFamily: 'Segoe UI, sans-serif'
  },
  
  skyHeroContainer: {
    position: 'relative',
    height: '350px',
    maxWidth: '1300px',
    width: 'calc(100% - 40px)',
    backgroundImage: 'url(' + backgroundImg + ')',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    border: '1px solid #281952',
    borderRadius: '16px',
    overflow: 'hidden',
    margin: '2rem auto 3rem',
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
  content: {
    maxWidth: '950px',
    width: '90%',
    margin: '0 auto',
    padding: '30px 0 60px'
  },
  backButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'transparent',
    border: 'none',
    color: '#D9AA55',
    cursor: 'pointer',
    fontSize: '0.9rem',
    marginBottom: '25px'
  },

  roomHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    marginBottom: '8px'
  },

  roomTitle: {
    color: '#ebddfa',
    fontFamily: 'Georgia, serif',
    fontSize: '1.9rem',
    fontWeight: 700,
    margin: 0,
    textTransform: 'uppercase'
  },

  postButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    background: 'transparent',
    border: '1px solid #b795dd',
    borderRadius: '22px',
    padding: '8px 14px',
    color: '#ceb3ec',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.2s ease'
  },

  monthBook: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#B9ADC9',
    fontSize: '0.83rem',
    marginBottom: '30px',
  },
  roomHeading: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px'
  },
  form: {
    background: '#150B33',
    border: '1px solid #281952',
    borderRadius: '18px',
    padding: '14px',
    marginBottom: '22px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  titleInput: {
    width: '100%',
    boxSizing: 'border-box',
    background: '#0F0826',
    border: '1px solid #352451',
    borderRadius: '15px',
    padding: '9px 11px',
    color: '#F3EDFA',
    font: 'inherit',
    fontSize: '0.88rem',
    outline: 'none'
  },

  textarea: {
    width: '100%',
    boxSizing: 'border-box',
    resize: 'vertical',
    minHeight: '85px',
    background: '#0F0826',
    border: '1px solid #352451',
    borderRadius: '15px',
    padding: '10px 11px',
    color: '#F3EDFA',
    font: 'inherit',
    fontSize: '0.88rem',
    outline: 'none',
    margin: 0
  },

  formActions: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '10px',
    marginTop: '3px'
  },

  submitButton: {
    background: '#D9AA55',
    color: '#0F0826',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 22px',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer'
  },

  cancelButton: {
    background: 'transparent',
    color: '#B9ADC9',
    border: '1px solid #49356D',
    borderRadius: '6px',
    padding: '8px 17px',
    fontSize: '0.85rem',
    cursor: 'pointer'
  },
  loginNotice: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    background: '#150B33',
    border: '1px solid #281952',
    borderRadius: '12px',
    padding: '18px 20px',
    marginBottom: '25px'
  },
  loginButton: {
    marginLeft: 'auto',
    background: '#D9AA55',
    color: '#0F0826',
    border: 'none',
    borderRadius: '7px',
    padding: '9px 16px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  postsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0'
  },

  postsHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    marginBottom: '5px'
  },
  sortSelect: {
    background: '#150B33',
    border: '1px solid #49356D',
    borderRadius: '7px',
    padding: '9px 12px',
    color: '#F3EDFA',
    font: 'inherit',
    fontSize: '0.82rem'
  },
  empty: {
    color: '#B9ADC9',
    background: '#150B33',
    border: '1px solid #281952',
    padding: '20px',
    borderRadius: '10px'
  },
  center: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#0F0826',
    color: '#F3EDFA'
  },

  roomHeaderTitle: {
    color: '#A98BD6',
    fontFamily: 'Georgia, serif'
  },

};
