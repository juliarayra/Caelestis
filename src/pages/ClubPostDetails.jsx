import { API_URL } from "../api.js";

import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Heart,
    MessageCircle,
    Send,
    Trash2,
    CornerDownRight,
    BookOpen,
    MarginRight
} from 'lucide-react';

import { useAuth } from '../context/useAuth';

const API = API_URL;

const temas = {
    personagens: 'Personagens e acontecimentos',
    teorias: 'Teorias e mistérios',
    finais: 'Finais e expectativas',
    opinioes: 'Opiniões e recomendações'
};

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
    if (seconds < 2592000) return `há ${Math.floor(seconds / 604800)} semanas`;

    return new Date(date).toLocaleDateString('pt-BR');
}

function Avatar({ nome, imagem, size = 38 }) {
    const initials = nome
        ? nome.split(' ').slice(0, 2).map(part => part[0]).join('').toUpperCase()
        : '?';

    return (
        <div style={{
            width: size,
            height: size,
            minWidth: size,
            borderRadius: '50%',
            overflow: 'hidden',
            background: '#281952',
            border: '1px solid #49356D',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#D9AA55',
            fontWeight: 'bold',
            fontSize: size * 0.35
        }}>
            {imagem ? (
                <img
                    src={`${API}${imagem}`}
                    alt=""
                    onError={e => {
                        e.currentTarget.style.display = 'none';
                    }}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                    }}
                />
            ) : initials}
        </div>
    );
}

function CommentItem({
    comment,
    comments,
    user,
    onReply,
    onDelete,
    onLike,
    likesById,
    sortComments,
    postId,
    depth = 0
}) {
    const [replying, setReplying] = useState(false);
    const [text, setText] = useState('');

    const children = comments
        .filter(item =>
            Number(item.idComentarioPai) === Number(comment.idComentario)
        )
        .sort((a, b) => {
            if (sortComments === 'recentes') {
                return new Date(b.dataPublicacao) - new Date(a.dataPublicacao);
            }

            return (
                (likesById[b.idComentario]?.totalCurtidas || 0) -
                (likesById[a.idComentario]?.totalCurtidas || 0)
            );
        });

    const isOwner = user &&
        String(user.id) === String(comment.idUsuario);

    const commentLikes = likesById[comment.idComentario] || {
        curtiu: false,
        totalCurtidas: 0
    };

    async function sendReply() {
        if (!text.trim()) return;

        await onReply(postId, text.trim(), comment.idComentario);
        setText('');
        setReplying(false);
    }

    return (
        <div style={{
            marginTop: depth === 0 ? 22 : 13,
            marginLeft: depth ? 18 : 0,
            paddingLeft: depth ? 14 : 0,
            borderLeft: depth ? '1px solid #49356D' : 'none'
        }}>
            <div style={styles.commentHeader}>
                <Avatar
                    nome={comment.nomeUsuario}
                    imagem={comment.imagemUsuario}
                    size={30}
                />

                <div style={{ minWidth: 0 }}>
                    <div style={styles.commentAuthorLine}>
                        <strong style={styles.commentAuthor}>
                            {comment.nomeUsuario || 'Leitor'}
                        </strong>

                        <span style={styles.commentDate}>
                            · {formatRelativeDate(comment.dataPublicacao)}
                        </span>
                    </div>
                </div>

                {isOwner && (
                    <button
                        type="button"
                        onClick={() => onDelete(comment.idComentario, postId)}
                        style={{ ...styles.iconButton, marginLeft: 'auto' }}
                        title="Excluir comentário"
                    >
                        <Trash2 size={14} />
                    </button>
                )}
            </div>

            <p style={styles.commentContent}>
                {comment.conteudo}
            </p>

            <div style={styles.commentActions}>
                <button
                    type="button"
                    onClick={() => onLike(comment.idComentario)}
                    style={{
                        ...styles.commentAction,
                        color: commentLikes.curtiu ? '#F08BAA' : '#A99DBB'
                    }}
                    title="Curtir comentário"
                >
                    <Heart
                        size={14}
                        fill={commentLikes.curtiu ? 'currentColor' : 'none'}
                    />
                    {commentLikes.totalCurtidas || 0}
                </button>

                {user && (
                    <button
                        type="button"
                        onClick={() => setReplying(!replying)}
                        style={styles.commentAction}
                    >
                        <CornerDownRight size={14} />
                        Responder
                    </button>
                )}
            </div>

            {replying && (
                <form
                    onSubmit={e => {
                        e.preventDefault();
                        sendReply();
                    }}
                    style={styles.replyForm}
                >
                    <input
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder="Escreva sua resposta..."
                        style={styles.replyInput}
                    />

                    <button
                        type="submit"
                        disabled={!text.trim()}
                        style={styles.replySendButton}
                    >
                        <Send size={15} />
                    </button>
                </form>
            )}

            {children.map(child => (
                <CommentItem
                    key={child.idComentario}
                    comment={child}
                    comments={comments}
                    user={user}
                    onReply={onReply}
                    onDelete={onDelete}
                    onLike={onLike}
                    likesById={likesById}
                    sortComments={sortComments}
                    postId={postId}
                    depth={depth + 1}
                />
            ))}
        </div>
    );
}


export function ClubPostDetails() {
    const { tema, id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();

    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [likes, setLikes] = useState({
        curtiu: false,
        totalCurtidas: 0
    });

    const [commentText, setCommentText] = useState('');
    const [commentLikes, setCommentLikes] = useState({});
    const [sortComments, setSortComments] = useState('melhores');
    const [loading, setLoading] = useState(true);

    const temaAtual = temas[tema];

    const authHeaders = user?.token
        ? { Authorization: `Bearer ${user.token}` }
        : {};

    const carregarCurtidasComentarios = useCallback(async (lista) => {
        try {
            const resultados = await Promise.all(
                lista.map(async comment => {
                    const response = await fetch(
                        `${API}/api/curtidas-comentario/${comment.idComentario}`,
                        {
                            headers: user?.token
                                ? { Authorization: `Bearer ${user.token}` }
                                : {}
                        }
                    );

                    if (!response.ok) return null;

                    const dados = await response.json();

                    return [comment.idComentario, dados];
                })
            );

            const curtidasOrganizadas = Object.fromEntries(
                resultados.filter(Boolean)
            );

            setCommentLikes(curtidasOrganizadas);
        } catch (error) {
            console.error('Erro ao carregar curtidas dos comentários:', error);
        }
    }, [user?.token]);

    const carregarComentarios = useCallback(async () => {
        try {
            const response = await fetch(
                `${API}/api/comentarios-publicacao/publicacao/${id}`
            );

            if (response.ok) {
                const lista = await response.json();

                setComments(lista);
                await carregarCurtidasComentarios(lista);
            }
        } catch (error) {
            console.error('Erro ao carregar comentários:', error);
        }
    }, [id, carregarCurtidasComentarios]);
    const carregarCurtidas = useCallback(async () => {
        try {
            const response = await fetch(
                `${API}/api/curtidas-publicacao/${id}`,
                {
                    headers: user?.token
                        ? { Authorization: `Bearer ${user.token}` }
                        : {}
                }
            );

            if (response.ok) {
                setLikes(await response.json());
            }
        } catch (error) {
            console.error('Erro ao carregar curtidas:', error);
        }
    }, [id, user?.token]);

    useEffect(() => {
        async function carregarPost() {
            setLoading(true);

            try {
                const clubeResponse = await fetch(
                    `${API}/api/clubes/livro-do-mes`
                );

                if (!clubeResponse.ok) {
                    throw new Error('Erro ao carregar o livro do mês.');
                }

                const clube = await clubeResponse.json();

                const discussoesResponse = await fetch(
                    `${API}/api/discussoes`
                );

                if (!discussoesResponse.ok) {
                    throw new Error('Erro ao carregar a discussão.');
                }

                const discussoes = await discussoesResponse.json();

                const discussao = discussoes.find(item =>
                    Number(item.idClube) === Number(clube.idClube) &&
                    item.dataReferencia === clube.dataReferencia
                );

                if (!discussao) {
                    throw new Error('Discussão não encontrada.');
                }

                const postsResponse = await fetch(
                    `${API}/api/publicacoes-clube/discussao/${discussao.idDiscussao}?tema=${encodeURIComponent(temaAtual)}`
                );

                if (!postsResponse.ok) {
                    throw new Error('Erro ao carregar a publicação.');
                }

                const posts = await postsResponse.json();

                const encontrada = posts.find(
                    item => String(item.idPublicacao) === String(id)
                );

                if (!encontrada) {
                    throw new Error('Publicação não encontrada.');
                }

                setPost(encontrada);
            } catch (error) {
                console.error(error);
                setPost(null);
            } finally {
                setLoading(false);
            }
        }

        if (temaAtual) carregarPost();
        else setLoading(false);
    }, [temaAtual, id]);

    useEffect(() => {
        if (post) {
            carregarComentarios();
            carregarCurtidas();
        }
    }, [post, carregarComentarios, carregarCurtidas]);

    async function handleAddComment(
        idPublicacao,
        texto,
        idComentarioPai = null
    ) {
        if (!isAuthenticated) {
            navigate('/login', {
                state: { from: `/clube/${tema}/publicacao/${id}` }
            });
            return;
        }

        try {
            const response = await fetch(
                `${API}/api/comentarios-publicacao`,
                {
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
                }
            );

            if (!response.ok) {
                throw new Error('Não foi possível enviar o comentário.');
            }

            await carregarComentarios();
        } catch (error) {
            alert(error.message);
        }
    }

    async function handleDeleteComment(idComentario, idPublicacao) {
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

            await carregarComentarios();
        } catch (error) {
            alert(error.message);
        }
    }

    async function handleLike() {
        if (!isAuthenticated) {
            navigate('/login', {
                state: { from: `/clube/${tema}/publicacao/${id}` }
            });
            return;
        }

        try {
            const response = await fetch(
                `${API}/api/curtidas-publicacao/${id}`,
                {
                    method: 'POST',
                    headers: authHeaders
                }
            );

            if (!response.ok) {
                throw new Error('Não foi possível registrar a curtida.');
            }

            setLikes(await response.json());
        } catch (error) {
            alert(error.message);
        }
    }

    async function handleLikeComment(idComentario) {
        if (!isAuthenticated) {
            navigate('/login', {
                state: { from: `/clube/${tema}/publicacao/${id}` }
            });
            return;
        }

        try {
            const response = await fetch(
                `${API}/api/curtidas-comentario/${idComentario}`,
                {
                    method: 'POST',
                    headers: authHeaders
                }
            );

            if (!response.ok) {
                throw new Error('Não foi possível registrar a curtida.');
            }

            const dados = await response.json();

            setCommentLikes(prev => ({
                ...prev,
                [idComentario]: dados
            }));
        } catch (error) {
            alert(error.message);
        }
    }

    async function handleDeletePost() {
        if (!window.confirm('Deseja excluir esta publicação?')) return;

        try {
            const response = await fetch(
                `${API}/api/publicacoes-clube/${id}`,
                {
                    method: 'DELETE',
                    headers: authHeaders
                }
            );

            if (!response.ok) {
                throw new Error('Não foi possível excluir a publicação.');
            }

            navigate(`/clube/${tema}`);
        } catch (error) {
            alert(error.message);
        }
    }

    if (loading) {
        return <div style={styles.page}>Carregando publicação...</div>;
    }

    if (!post) {
        return (
            <div style={styles.page}>
                <div style={styles.content}>
                    <p>Publicação não encontrada.</p>

                    <button
                        onClick={() => navigate(`/clube/${tema}`)}
                        style={styles.backButton}
                    >
                        <ArrowLeft size={17} />
                        Voltar para a sala
                    </button>
                </div>
            </div>
        );
    }

    const isOwner = user &&
        String(user.id) === String(post.idUsuario);

    const rootComments = comments.filter(
        comment => comment.idComentarioPai == null
    );

    let visibleComments = [...comments];

    if (sortComments === 'recentes') {
        visibleComments.sort(
            (a, b) => new Date(b.dataPublicacao) - new Date(a.dataPublicacao)
        );
    } else {
        visibleComments.sort(
            (a, b) =>
                (commentLikes[b.idComentario]?.totalCurtidas || 0) -
                (commentLikes[a.idComentario]?.totalCurtidas || 0)
        );
    }

    const visibleRootComments = visibleComments.filter(
        comment => comment.idComentarioPai == null
    );

    return (
        <main style={styles.page}>
            <div style={styles.content}>
                <div style={styles.topBar}>
                    <button
                        onClick={() => navigate(`/clube/${tema}`)}
                        style={styles.backCircle}
                        title="Voltar para a sala"
                    >
                        <ArrowLeft size={19} />
                    </button>

                    <div style={styles.communityIcon}>
                        <BookOpen size={19} color="#D9AA55" />
                    </div>

                    <div style={styles.postMeta}>
                        <div style={styles.metaFirstLine}>
                            <strong style={styles.roomBadge}>
                                {tema === 'personagens' ? 'Personagens' :
                                    tema === 'teorias' ? 'Teorias' :
                                        tema === 'finais' ? 'Finais' : 'Opiniões'}
                            </strong>

                            <span>· {formatRelativeDate(post.dataPublicacao)}</span>
                        </div>

                        <span style={styles.postUsername}>
                            {post.nomeUsuario || 'Leitor'}
                        </span>
                    </div>

                    {isOwner && (
                        <button
                            onClick={handleDeletePost}
                            style={{ ...styles.iconButton, marginLeft: 'auto' }}
                            title="Excluir publicação"
                        >
                            <Trash2 size={17} />
                        </button>
                    )}
                </div>

                <article style={styles.postDetail}>
                    <h1 style={styles.postTitle}>
                        {post.titulo}
                    </h1>

                    <div style={styles.postContent}>
                        {post.conteudo}
                    </div>

                    <div style={styles.postActions}>
                        <button
                            onClick={handleLike}
                            style={{
                                ...styles.pillAction,
                                color: likes.curtiu ? '#F08BAA' : '#D0C6DF',
                                background: likes.curtiu ? 'transparent' : 'transparent'
                            }}
                        >
                            <Heart
                                size={16}
                                fill={likes.curtiu ? 'currentColor' : 'none'}
                            />
                            <span>{likes.totalCurtidas || 0}</span>
                        </button>

                        <button
                            onClick={() => {
                                document.getElementById('comment-input')?.focus();
                            }}
                            style={styles.pillAction}
                        >
                            <MessageCircle size={16} />
                            <span>{comments.length}</span>
                        </button>
                    </div>
                </article>

                <section style={styles.commentsSection}>
                    {isAuthenticated ? (
                        <form
                            onSubmit={e => {
                                e.preventDefault();

                                if (!commentText.trim()) return;

                                handleAddComment(
                                    post.idPublicacao,
                                    commentText.trim()
                                );

                                setCommentText('');
                            }}
                            style={styles.mainCommentForm}
                        >
                            <input
                                id="comment-input"
                                value={commentText}
                                onChange={e => setCommentText(e.target.value)}
                                placeholder="Participe da conversa..."
                                style={styles.mainCommentInput}
                            />

                            {commentText.trim() && (
                                <button
                                    type="submit"
                                    style={styles.mainCommentSend}
                                    title="Enviar comentário"
                                >
                                    <Send size={17} />
                                </button>
                            )}
                        </form>
                    ) : (
                        <button
                            onClick={() => navigate('/login', {
                                state: { from: `/clube/${tema}/publicacao/${id}` }
                            })}
                            style={styles.loginNotice}
                        >
                            Participe da conversa
                        </button>
                    )}

                    <div style={styles.commentTools}></div>

                    {visibleRootComments.length === 0 ? (
                        <p style={styles.emptyComments}>
                            Ainda não há comentários. Comece a conversa!
                        </p>
                    ) : (
                        <div style={styles.commentList}>
                            {visibleRootComments.map(comment => (
                                <CommentItem
                                    key={comment.idComentario}
                                    comment={comment}
                                    comments={visibleComments}
                                    user={isAuthenticated ? user : null}
                                    onReply={handleAddComment}
                                    onDelete={handleDeleteComment}
                                    onLike={handleLikeComment}
                                    likesById={commentLikes}
                                    sortComments={sortComments}
                                    postId={post.idPublicacao}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

const styles = {
    page: {
        minHeight: '100vh',
        background: '#0F0826',
        color: '#F3EDFA',
        padding: '24px 20px 70px',
        fontFamily: 'Segoe UI, sans-serif'
    },

    content: {
        maxWidth: 850,
        width: '100%',
        margin: '0 auto'
    },

    topBar: {
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        marginBottom: 8
    },

    backCircle: {
        width: 34,
        height: 34,
        minWidth: 34,
        borderRadius: '50%',
        border: 'none',
        background: 'transparent',
        color: '#E6E0ED',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer'
    },

    postMeta: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 0,
    },

    roomBadge: {
        color: '#D9AA55',
        fontWeight: 600
    },

    metaSeparator: {
        color: '#756A88'
    },

    postDetail: {
        padding: '0 0 18px',
        borderBottom: '1px solid #352451'
    },

    authorLine: {
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        marginBottom: 9
    },

    postAuthor: {
        color: '#D9AA55',
        fontSize: '0.8rem',
        fontWeight: 600
    },

    postTitle: {
        color: '#c3b1dd',
        fontSize: '1.5rem',
        fontWeight: 600,
        lineHeight: 1.35,
        margin: '7px 0 15px'
    },

    postContent: {
        color: 'rgb(135, 102, 187)',
        fontSize: '1rem',
        lineHeight: 1.8,
        whiteSpace: 'pre-wrap',
        overflowWrap: 'anywhere'
    },

    postActions: {
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 9,
        marginTop: 22
    },

    pillAction: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        background: 'transparent',
        border: 'none',
        borderRadius: 22,
        padding: '7px 12px',
        color: '#D0C6DF',
        fontSize: '0.78rem',
        fontWeight: 600,
        cursor: 'pointer'
    },

    commentsSection: {
        marginTop: 26
    },

    mainCommentForm: {
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        minHeight: 44,
        border: '1px solid #49356D',
        borderRadius: 24,
        padding: '0 13px',
        background: '#120A29'
    },

    mainCommentInput: {
        flex: 1,
        minWidth: 0,
        background: 'transparent',
        border: 'none',
        outline: 'none',
        color: '#F3EDFA',
        font: 'inherit',
        fontSize: '0.85rem'
    },

    mainCommentSend: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'transparent',
        border: 'none',
        color: '#D9AA55',
        cursor: 'pointer',
        padding: 5
    },

    loginNotice: {
        width: '100%',
        minHeight: 44,
        textAlign: 'left',
        background: 'transparent',
        border: '1px solid #49356D',
        borderRadius: 24,
        color: '#A99DBB',
        padding: '0 14px',
        cursor: 'pointer',
        font: 'inherit',
        fontSize: '0.85rem'
    },

    commentTools: {
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 14,
        marginTop: 12,
        paddingBottom: 5
    },

    sortWrapper: {
        display: 'flex',
        alignItems: 'center',
        gap: 7,
        color: '#B8ADC9',
        fontSize: '0.75rem'
    },

    sortSelectWrapper: {
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        position: 'relative'
    },

    sortSelect: {
        appearance: 'none',
        background: 'transparent',
        border: 'none',
        color: '#D9AA55',
        fontSize: '0.76rem',
        fontWeight: 600,
        cursor: 'pointer',
        outline: 'none',
        padding: '4px 17px 4px 2px'
    },

    searchWrapper: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        border: '1px solid #352451',
        borderRadius: 22,
        padding: '7px 12px',
        minWidth: 0
    },

    searchInput: {
        width: 145,
        minWidth: 0,
        background: 'transparent',
        border: 'none',
        outline: 'none',
        color: '#F3EDFA',
        font: 'inherit',
        fontSize: '0.76rem'
    },

    commentList: {
        marginTop: 8
    },

    commentHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: 9
    },

    commentAuthorLine: {
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 5
    },

    commentAuthor: {
        color: '#D9AA55',
        fontSize: '0.79rem'
    },

    commentDate: {
        color: '#9489AA',
        fontSize: '0.72rem'
    },

    commentContent: {
        color: '#D5CBE3',
        fontSize: '0.84rem',
        lineHeight: 1.65,
        whiteSpace: 'pre-wrap',
        overflowWrap: 'anywhere',
        margin: '7px 0 5px 39px'
    },

    commentActions: {
        display: 'flex',
        alignItems: 'center',
        gap: 13,
        marginLeft: 39
    },

    commentAction: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        background: 'transparent',
        border: 'none',
        color: '#A99DBB',
        fontSize: '0.74rem',
        cursor: 'pointer',
        padding: '4px 0'
    },

    replyForm: {
        display: 'flex',
        alignItems: 'center',
        gap: 7,
        margin: '9px 0 0 39px'
    },

    replyInput: {
        flex: 1,
        minWidth: 0,
        background: '#150B33',
        border: '1px solid #49356D',
        borderRadius: 18,
        padding: '8px 12px',
        color: '#F3EDFA',
        outline: 'none',
        font: 'inherit',
        fontSize: '0.8rem'
    },

    replySendButton: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 32,
        height: 32,
        borderRadius: '50%',
        background: '#D9AA55',
        color: '#0F0826',
        border: 'none',
        cursor: 'pointer'
    },

    iconButton: {
        background: 'transparent',
        border: 'none',
        color: '#A99DBB',
        cursor: 'pointer',
        padding: 5
    },

    emptyComments: {
        color: '#9489AA',
        fontSize: '0.84rem',
        marginTop: 22
    },
    communityIcon: {
        width: 40,
        height: 40,
        minWidth: 29,
        borderRadius: '50%',
        background: '#281952',
        border: '1px solid #49356D',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },

    metaFirstLine: {
        display: 'flex',
        alignItems: 'center',
        gap: 5,
        color: '#A99DBB',
        fontSize: '0.76rem'
    },

    postUsername: {
        color: '#B8ADC9',
        fontSize: '0.72rem',
    }
};
