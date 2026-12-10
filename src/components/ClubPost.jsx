import { API_URL } from "../api.js";

import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Heart, MarginLeft, MessageCircle, Trash2 } from 'lucide-react';
import { imagemUrl } from '../utils/imagemUrl';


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

function UserAvatar({ nome, imagem, size = 38 }) {
    const iniciais = nome
        ? nome.split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase()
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
                    src={imagemUrl(imagem)}
                    alt={`Foto de ${nome || 'usuário'}`}
                    onError={e => {
                        e.currentTarget.style.display = 'none';
                    }}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                    }}
                />
            ) : iniciais}
        </div>
    );
}

export function ClubPost({
    post,
    comments = [],
    likes = { curtiu: false, totalCurtidas: 0 },
    user,
    onLike,
    onDeletePost
}) {
    const navigate = useNavigate();
    const { tema } = useParams();
    const [hovered, setHovered] = useState(false);

    const isOwner =
        user && String(user.id) === String(post.idUsuario);

    function openPost() {
        navigate(`/clube/${tema}/publicacao/${post.idPublicacao}`);
    }

    function handleLike(e) {
        e.stopPropagation();
        if (user) onLike(post.idPublicacao);
    }

    function handleDelete(e) {
        e.stopPropagation();
        onDeletePost(post.idPublicacao);
    }

    function handleKeyDown(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPost();
        }
    }

    return (
        <article
            role="button"
            tabIndex={0}
            onClick={openPost}
            onKeyDown={handleKeyDown}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                ...postStyle,
                background: hovered ? '#1B103B' : 'transparent'
            }}
        >
            <div style={postHeaderStyle}>
                <div style={authorStyle}>
                    <UserAvatar
                        nome={post.nomeUsuario}
                        imagem={post.imagemUsuario}
                    />

                    <div style={authorInfoStyle}>
                        <strong style={authorNameStyle}>
                            {post.nomeUsuario || 'Leitor'}
                        </strong>

                        <span style={dateStyle}>
                            · {formatRelativeDate(post.dataPublicacao)}
                        </span>
                    </div>
                </div>

                {isOwner && (
                    <button
                        onClick={handleDelete}
                        title="Excluir publicação"
                        style={iconButtonStyle}
                    >
                        <Trash2 size={16} />
                    </button>
                )}
            </div>

            <h3 style={titleStyle}>
                {post.titulo}
            </h3>

            <p style={contentStyle}>
                {post.conteudo}
            </p>

            <div style={actionsStyle}>
                <button
                    onClick={handleLike}
                    disabled={!user}
                    title={!user ? 'Entre na sua conta para curtir' : 'Curtir'}
                    style={{
                        ...actionButtonStyle,
                        color: likes.curtiu ? '#E58AAB' : '#B8ADC9',
                        cursor: user ? 'pointer' : 'default'
                    }}
                >
                    <Heart
                        size={17}
                        fill={likes.curtiu ? 'currentColor' : 'none'}
                    />
                    {likes.totalCurtidas || 0}
                </button>

                <button
                    onClick={e => {
                        e.stopPropagation();
                        openPost();
                    }}
                    style={actionButtonStyle}
                >
                    <MessageCircle size={17} />
                    {comments.length} comentários
                </button>
            </div>
        </article>
    );
}

const postStyle = {
    padding: '21px 18px',
    borderBottom: '1px solid #352451',
    cursor: 'pointer',
    transition: 'background 0.2s ease',
    borderRadius: '7px',
    outline: 'none'
};

const postHeaderStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px'
};

const authorStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '11px',
};

const authorInfoStyle = {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '6px'
};

const authorNameStyle = {
    color: '#D9AA55',
    fontSize: '1rem',
    fontWeight: 600
};

const dateStyle = {
    color: '#9489AA',
    fontSize: '0.9rem'
};

const titleStyle = {
    color: '#c3b1dd',
    fontSize: '1.12rem',
    fontWeight: 600,
    margin: '16px 0 7px',
    lineHeight: 1.4
};

const contentStyle = {
    color: 'rgb(135, 102, 187)',
    fontSize: '0.89rem',
    fontWeight: 500,
    lineHeight: 1.7,
    whiteSpace: 'pre-wrap',
    margin: 0
};

const actionsStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '23px',
    marginTop: '17px'
};

const actionButtonStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    background: 'none',
    border: 'none',
    color: '#B8ADC9',
    cursor: 'pointer',
    fontSize: '0.82rem',
    padding: '3px 0'
};

const iconButtonStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'none',
    border: 'none',
    color: '#A99DBB',
    cursor: 'pointer',
    padding: '6px'
};
