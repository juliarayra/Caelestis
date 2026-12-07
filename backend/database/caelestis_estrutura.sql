--
-- PostgreSQL database dump
--

\restrict S8MsguqTKsra5LcnuJHlXwZEafBspiNQasehmkFlKQpKaggfRyAYlOugUv5EQPz

-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

-- Started on 2026-12-07 17:52:30

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 252 (class 1259 OID 24831)
-- Name: autor; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.autor (
    id_autor integer NOT NULL,
    nome character varying(150) NOT NULL,
    biografia text,
    imagem character varying(255)
);


ALTER TABLE public.autor OWNER TO postgres;

--
-- TOC entry 251 (class 1259 OID 24830)
-- Name: autor_id_autor_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.autor_id_autor_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.autor_id_autor_seq OWNER TO postgres;

--
-- TOC entry 5171 (class 0 OID 0)
-- Dependencies: 251
-- Name: autor_id_autor_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.autor_id_autor_seq OWNED BY public.autor.id_autor;


--
-- TOC entry 226 (class 1259 OID 16416)
-- Name: categoria; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categoria (
    id_categoria integer NOT NULL,
    nome character varying(100),
    descricao text,
    status character varying(20)
);


ALTER TABLE public.categoria OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 16415)
-- Name: categoria_id_categoria_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.categoria_id_categoria_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categoria_id_categoria_seq OWNER TO postgres;

--
-- TOC entry 5172 (class 0 OID 0)
-- Dependencies: 225
-- Name: categoria_id_categoria_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.categoria_id_categoria_seq OWNED BY public.categoria.id_categoria;


--
-- TOC entry 228 (class 1259 OID 16429)
-- Name: clube_do_livro; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.clube_do_livro (
    id_clube integer NOT NULL,
    nome character varying(100),
    descricao text,
    id_livro_mes integer,
    data_referencia date
);


ALTER TABLE public.clube_do_livro OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 16428)
-- Name: clube_do_livro_id_clube_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.clube_do_livro_id_clube_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.clube_do_livro_id_clube_seq OWNER TO postgres;

--
-- TOC entry 5173 (class 0 OID 0)
-- Dependencies: 227
-- Name: clube_do_livro_id_clube_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.clube_do_livro_id_clube_seq OWNED BY public.clube_do_livro.id_clube;


--
-- TOC entry 246 (class 1259 OID 16583)
-- Name: comentario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.comentario (
    id_comentario integer NOT NULL,
    conteudo text,
    data_publicacao timestamp without time zone,
    id_discussao integer,
    id_usuario integer,
    tema character varying(100)
);


ALTER TABLE public.comentario OWNER TO postgres;

--
-- TOC entry 245 (class 1259 OID 16582)
-- Name: comentario_id_comentario_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.comentario_id_comentario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.comentario_id_comentario_seq OWNER TO postgres;

--
-- TOC entry 5174 (class 0 OID 0)
-- Dependencies: 245
-- Name: comentario_id_comentario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.comentario_id_comentario_seq OWNED BY public.comentario.id_comentario;


--
-- TOC entry 256 (class 1259 OID 24879)
-- Name: comentario_publicacao; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.comentario_publicacao (
    id_comentario integer NOT NULL,
    conteudo text NOT NULL,
    data_publicacao timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    id_publicacao integer NOT NULL,
    id_usuario integer NOT NULL,
    id_comentario_pai integer
);


ALTER TABLE public.comentario_publicacao OWNER TO postgres;

--
-- TOC entry 255 (class 1259 OID 24878)
-- Name: comentario_publicacao_id_comentario_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.comentario_publicacao_id_comentario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.comentario_publicacao_id_comentario_seq OWNER TO postgres;

--
-- TOC entry 5175 (class 0 OID 0)
-- Dependencies: 255
-- Name: comentario_publicacao_id_comentario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.comentario_publicacao_id_comentario_seq OWNED BY public.comentario_publicacao.id_comentario;


--
-- TOC entry 260 (class 1259 OID 24931)
-- Name: curtida_comentario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.curtida_comentario (
    id_curtida integer NOT NULL,
    id_comentario integer NOT NULL,
    id_usuario integer NOT NULL
);


ALTER TABLE public.curtida_comentario OWNER TO postgres;

--
-- TOC entry 259 (class 1259 OID 24930)
-- Name: curtida_comentario_id_curtida_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.curtida_comentario_id_curtida_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.curtida_comentario_id_curtida_seq OWNER TO postgres;

--
-- TOC entry 5176 (class 0 OID 0)
-- Dependencies: 259
-- Name: curtida_comentario_id_curtida_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.curtida_comentario_id_curtida_seq OWNED BY public.curtida_comentario.id_curtida;


--
-- TOC entry 258 (class 1259 OID 24908)
-- Name: curtida_publicacao; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.curtida_publicacao (
    id_curtida integer NOT NULL,
    id_publicacao integer NOT NULL,
    id_usuario integer NOT NULL,
    data_curtida timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.curtida_publicacao OWNER TO postgres;

--
-- TOC entry 257 (class 1259 OID 24907)
-- Name: curtida_publicacao_id_curtida_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.curtida_publicacao_id_curtida_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.curtida_publicacao_id_curtida_seq OWNER TO postgres;

--
-- TOC entry 5177 (class 0 OID 0)
-- Dependencies: 257
-- Name: curtida_publicacao_id_curtida_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.curtida_publicacao_id_curtida_seq OWNED BY public.curtida_publicacao.id_curtida;


--
-- TOC entry 244 (class 1259 OID 16558)
-- Name: discussao; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.discussao (
    id_discussao integer NOT NULL,
    titulo character varying(200),
    descricao text,
    data_criacao timestamp without time zone,
    id_clube integer,
    id_livro integer,
    id_usuario integer,
    data_referencia date
);


ALTER TABLE public.discussao OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 16557)
-- Name: discussao_id_discussao_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.discussao_id_discussao_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.discussao_id_discussao_seq OWNER TO postgres;

--
-- TOC entry 5178 (class 0 OID 0)
-- Dependencies: 243
-- Name: discussao_id_discussao_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.discussao_id_discussao_seq OWNED BY public.discussao.id_discussao;


--
-- TOC entry 238 (class 1259 OID 16502)
-- Name: editora; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.editora (
    id_editora integer NOT NULL,
    nome character varying(150),
    email character varying(254),
    telefone character varying(20),
    cnpj character varying(18),
    status character varying(20),
    data_cadastro timestamp without time zone,
    id_usuario integer,
    imagem character varying(255)
);


ALTER TABLE public.editora OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 16501)
-- Name: editora_id_editora_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.editora_id_editora_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.editora_id_editora_seq OWNER TO postgres;

--
-- TOC entry 5179 (class 0 OID 0)
-- Dependencies: 237
-- Name: editora_id_editora_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.editora_id_editora_seq OWNED BY public.editora.id_editora;


--
-- TOC entry 230 (class 1259 OID 16439)
-- Name: endereco; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.endereco (
    id_endereco integer NOT NULL,
    tipo_endereco character varying(30),
    rua character varying(150),
    numero character varying(20),
    complemento character varying(100),
    cidade character varying(100),
    estado character varying(50),
    cep character varying(9),
    ponto_referencia character varying(150),
    status character varying(20)
);


ALTER TABLE public.endereco OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 16438)
-- Name: endereco_id_endereco_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.endereco_id_endereco_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.endereco_id_endereco_seq OWNER TO postgres;

--
-- TOC entry 5180 (class 0 OID 0)
-- Dependencies: 229
-- Name: endereco_id_endereco_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.endereco_id_endereco_seq OWNED BY public.endereco.id_endereco;


--
-- TOC entry 262 (class 1259 OID 24953)
-- Name: estante_usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.estante_usuario (
    id_estante integer NOT NULL,
    id_usuario integer NOT NULL,
    id_livro integer NOT NULL,
    status_leitura character varying(20) DEFAULT 'QUERO_LER'::character varying NOT NULL,
    data_adicao timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_status_leitura CHECK (((status_leitura)::text = ANY ((ARRAY['QUERO_LER'::character varying, 'LENDO'::character varying, 'CONCLUIDO'::character varying])::text[])))
);


ALTER TABLE public.estante_usuario OWNER TO postgres;

--
-- TOC entry 261 (class 1259 OID 24952)
-- Name: estante_usuario_id_estante_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.estante_usuario_id_estante_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.estante_usuario_id_estante_seq OWNER TO postgres;

--
-- TOC entry 5181 (class 0 OID 0)
-- Dependencies: 261
-- Name: estante_usuario_id_estante_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.estante_usuario_id_estante_seq OWNED BY public.estante_usuario.id_estante;


--
-- TOC entry 242 (class 1259 OID 16543)
-- Name: estoque; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.estoque (
    id_estoque integer NOT NULL,
    quantidade integer,
    id_livro integer
);


ALTER TABLE public.estoque OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 16542)
-- Name: estoque_id_estoque_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.estoque_id_estoque_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.estoque_id_estoque_seq OWNER TO postgres;

--
-- TOC entry 5182 (class 0 OID 0)
-- Dependencies: 241
-- Name: estoque_id_estoque_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.estoque_id_estoque_seq OWNED BY public.estoque.id_estoque;


--
-- TOC entry 240 (class 1259 OID 16521)
-- Name: livro; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.livro (
    id_livro integer NOT NULL,
    titulo character varying(200),
    autor character varying(150),
    isbn character varying(17),
    descricao text,
    preco numeric(10,2),
    id_editora integer,
    id_categoria integer,
    imagem character varying(255),
    id_autor integer,
    data_cadastro timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.livro OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 16520)
-- Name: livro_id_livro_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.livro_id_livro_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.livro_id_livro_seq OWNER TO postgres;

--
-- TOC entry 5183 (class 0 OID 0)
-- Dependencies: 239
-- Name: livro_id_livro_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.livro_id_livro_seq OWNED BY public.livro.id_livro;


--
-- TOC entry 250 (class 1259 OID 16616)
-- Name: livro_pedido; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.livro_pedido (
    id_livro_pedido integer NOT NULL,
    id_pedido integer,
    id_livro integer,
    quantidade integer,
    preco_unitario numeric(10,2)
);


ALTER TABLE public.livro_pedido OWNER TO postgres;

--
-- TOC entry 249 (class 1259 OID 16615)
-- Name: livro_pedido_id_livro_pedido_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.livro_pedido_id_livro_pedido_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.livro_pedido_id_livro_pedido_seq OWNER TO postgres;

--
-- TOC entry 5184 (class 0 OID 0)
-- Dependencies: 249
-- Name: livro_pedido_id_livro_pedido_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.livro_pedido_id_livro_pedido_seq OWNED BY public.livro_pedido.id_livro_pedido;


--
-- TOC entry 236 (class 1259 OID 16483)
-- Name: login; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.login (
    id_login integer NOT NULL,
    email character varying(254),
    senha character varying(255),
    data_criacao timestamp without time zone,
    ultimo_login timestamp without time zone,
    status character varying(20),
    id_usuario integer
);


ALTER TABLE public.login OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 16482)
-- Name: login_id_login_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.login_id_login_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.login_id_login_seq OWNER TO postgres;

--
-- TOC entry 5185 (class 0 OID 0)
-- Dependencies: 235
-- Name: login_id_login_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.login_id_login_seq OWNED BY public.login.id_login;


--
-- TOC entry 248 (class 1259 OID 16603)
-- Name: pedido; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pedido (
    id_pedido integer NOT NULL,
    data_pedido timestamp without time zone,
    status character varying(30),
    valor_total numeric(10,2),
    id_usuario integer
);


ALTER TABLE public.pedido OWNER TO postgres;

--
-- TOC entry 247 (class 1259 OID 16602)
-- Name: pedido_id_pedido_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.pedido_id_pedido_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.pedido_id_pedido_seq OWNER TO postgres;

--
-- TOC entry 5186 (class 0 OID 0)
-- Dependencies: 247
-- Name: pedido_id_pedido_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.pedido_id_pedido_seq OWNED BY public.pedido.id_pedido;


--
-- TOC entry 232 (class 1259 OID 16449)
-- Name: perfil_de_usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.perfil_de_usuario (
    id_perfil integer NOT NULL,
    nome_perfil character varying(50),
    descricao text,
    nivel_acesso integer,
    status character varying(20)
);


ALTER TABLE public.perfil_de_usuario OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 16448)
-- Name: perfil_de_usuario_id_perfil_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.perfil_de_usuario_id_perfil_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.perfil_de_usuario_id_perfil_seq OWNER TO postgres;

--
-- TOC entry 5187 (class 0 OID 0)
-- Dependencies: 231
-- Name: perfil_de_usuario_id_perfil_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.perfil_de_usuario_id_perfil_seq OWNED BY public.perfil_de_usuario.id_perfil;


--
-- TOC entry 254 (class 1259 OID 24853)
-- Name: publicacao_clube; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.publicacao_clube (
    id_publicacao integer NOT NULL,
    titulo character varying(200) NOT NULL,
    conteudo text NOT NULL,
    tema character varying(100) NOT NULL,
    data_publicacao timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    id_discussao integer NOT NULL,
    id_usuario integer NOT NULL
);


ALTER TABLE public.publicacao_clube OWNER TO postgres;

--
-- TOC entry 253 (class 1259 OID 24852)
-- Name: publicacao_clube_id_publicacao_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.publicacao_clube_id_publicacao_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.publicacao_clube_id_publicacao_seq OWNER TO postgres;

--
-- TOC entry 5188 (class 0 OID 0)
-- Dependencies: 253
-- Name: publicacao_clube_id_publicacao_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.publicacao_clube_id_publicacao_seq OWNED BY public.publicacao_clube.id_publicacao;


--
-- TOC entry 234 (class 1259 OID 16461)
-- Name: usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuario (
    id_usuario integer NOT NULL,
    nome character varying(150),
    nome_usuario character varying(50),
    data_nascimento date,
    email character varying(254),
    telefone character varying(20),
    data_cadastro timestamp without time zone,
    id_endereco integer,
    id_perfil integer,
    status character varying(20) DEFAULT 'ATIVO'::character varying,
    imagem character varying(255),
    genero_favorito character varying(100),
    biografia text,
    cor_perfil character varying(20)
);


ALTER TABLE public.usuario OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 16460)
-- Name: usuario_id_usuario_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuario_id_usuario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuario_id_usuario_seq OWNER TO postgres;

--
-- TOC entry 5189 (class 0 OID 0)
-- Dependencies: 233
-- Name: usuario_id_usuario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuario_id_usuario_seq OWNED BY public.usuario.id_usuario;


--
-- TOC entry 4905 (class 2604 OID 24834)
-- Name: autor id_autor; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.autor ALTER COLUMN id_autor SET DEFAULT nextval('public.autor_id_autor_seq'::regclass);


--
-- TOC entry 4890 (class 2604 OID 16419)
-- Name: categoria id_categoria; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categoria ALTER COLUMN id_categoria SET DEFAULT nextval('public.categoria_id_categoria_seq'::regclass);


--
-- TOC entry 4891 (class 2604 OID 16432)
-- Name: clube_do_livro id_clube; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clube_do_livro ALTER COLUMN id_clube SET DEFAULT nextval('public.clube_do_livro_id_clube_seq'::regclass);


--
-- TOC entry 4902 (class 2604 OID 16586)
-- Name: comentario id_comentario; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comentario ALTER COLUMN id_comentario SET DEFAULT nextval('public.comentario_id_comentario_seq'::regclass);


--
-- TOC entry 4908 (class 2604 OID 24882)
-- Name: comentario_publicacao id_comentario; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comentario_publicacao ALTER COLUMN id_comentario SET DEFAULT nextval('public.comentario_publicacao_id_comentario_seq'::regclass);


--
-- TOC entry 4912 (class 2604 OID 24934)
-- Name: curtida_comentario id_curtida; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.curtida_comentario ALTER COLUMN id_curtida SET DEFAULT nextval('public.curtida_comentario_id_curtida_seq'::regclass);


--
-- TOC entry 4910 (class 2604 OID 24911)
-- Name: curtida_publicacao id_curtida; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.curtida_publicacao ALTER COLUMN id_curtida SET DEFAULT nextval('public.curtida_publicacao_id_curtida_seq'::regclass);


--
-- TOC entry 4901 (class 2604 OID 16561)
-- Name: discussao id_discussao; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.discussao ALTER COLUMN id_discussao SET DEFAULT nextval('public.discussao_id_discussao_seq'::regclass);


--
-- TOC entry 4897 (class 2604 OID 16505)
-- Name: editora id_editora; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.editora ALTER COLUMN id_editora SET DEFAULT nextval('public.editora_id_editora_seq'::regclass);


--
-- TOC entry 4892 (class 2604 OID 16442)
-- Name: endereco id_endereco; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.endereco ALTER COLUMN id_endereco SET DEFAULT nextval('public.endereco_id_endereco_seq'::regclass);


--
-- TOC entry 4913 (class 2604 OID 24956)
-- Name: estante_usuario id_estante; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estante_usuario ALTER COLUMN id_estante SET DEFAULT nextval('public.estante_usuario_id_estante_seq'::regclass);


--
-- TOC entry 4900 (class 2604 OID 16546)
-- Name: estoque id_estoque; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque ALTER COLUMN id_estoque SET DEFAULT nextval('public.estoque_id_estoque_seq'::regclass);


--
-- TOC entry 4898 (class 2604 OID 16524)
-- Name: livro id_livro; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livro ALTER COLUMN id_livro SET DEFAULT nextval('public.livro_id_livro_seq'::regclass);


--
-- TOC entry 4904 (class 2604 OID 16619)
-- Name: livro_pedido id_livro_pedido; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livro_pedido ALTER COLUMN id_livro_pedido SET DEFAULT nextval('public.livro_pedido_id_livro_pedido_seq'::regclass);


--
-- TOC entry 4896 (class 2604 OID 16486)
-- Name: login id_login; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.login ALTER COLUMN id_login SET DEFAULT nextval('public.login_id_login_seq'::regclass);


--
-- TOC entry 4903 (class 2604 OID 16606)
-- Name: pedido id_pedido; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido ALTER COLUMN id_pedido SET DEFAULT nextval('public.pedido_id_pedido_seq'::regclass);


--
-- TOC entry 4893 (class 2604 OID 16452)
-- Name: perfil_de_usuario id_perfil; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.perfil_de_usuario ALTER COLUMN id_perfil SET DEFAULT nextval('public.perfil_de_usuario_id_perfil_seq'::regclass);


--
-- TOC entry 4906 (class 2604 OID 24856)
-- Name: publicacao_clube id_publicacao; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.publicacao_clube ALTER COLUMN id_publicacao SET DEFAULT nextval('public.publicacao_clube_id_publicacao_seq'::regclass);


--
-- TOC entry 4894 (class 2604 OID 16464)
-- Name: usuario id_usuario; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario ALTER COLUMN id_usuario SET DEFAULT nextval('public.usuario_id_usuario_seq'::regclass);


--
-- TOC entry 4968 (class 2606 OID 24840)
-- Name: autor autor_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.autor
    ADD CONSTRAINT autor_pkey PRIMARY KEY (id_autor);


--
-- TOC entry 4918 (class 2606 OID 16426)
-- Name: categoria categoria_nome_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT categoria_nome_key UNIQUE (nome);


--
-- TOC entry 4920 (class 2606 OID 16424)
-- Name: categoria categoria_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT categoria_pkey PRIMARY KEY (id_categoria);


--
-- TOC entry 4924 (class 2606 OID 16437)
-- Name: clube_do_livro clube_do_livro_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clube_do_livro
    ADD CONSTRAINT clube_do_livro_pkey PRIMARY KEY (id_clube);


--
-- TOC entry 4962 (class 2606 OID 16591)
-- Name: comentario comentario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comentario
    ADD CONSTRAINT comentario_pkey PRIMARY KEY (id_comentario);


--
-- TOC entry 4972 (class 2606 OID 24891)
-- Name: comentario_publicacao comentario_publicacao_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comentario_publicacao
    ADD CONSTRAINT comentario_publicacao_pkey PRIMARY KEY (id_comentario);


--
-- TOC entry 4978 (class 2606 OID 24939)
-- Name: curtida_comentario curtida_comentario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.curtida_comentario
    ADD CONSTRAINT curtida_comentario_pkey PRIMARY KEY (id_curtida);


--
-- TOC entry 4974 (class 2606 OID 24917)
-- Name: curtida_publicacao curtida_publicacao_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.curtida_publicacao
    ADD CONSTRAINT curtida_publicacao_pkey PRIMARY KEY (id_curtida);


--
-- TOC entry 4960 (class 2606 OID 16566)
-- Name: discussao discussao_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.discussao
    ADD CONSTRAINT discussao_pkey PRIMARY KEY (id_discussao);


--
-- TOC entry 4944 (class 2606 OID 16512)
-- Name: editora editora_cnpj_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.editora
    ADD CONSTRAINT editora_cnpj_key UNIQUE (cnpj);


--
-- TOC entry 4946 (class 2606 OID 16510)
-- Name: editora editora_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.editora
    ADD CONSTRAINT editora_email_key UNIQUE (email);


--
-- TOC entry 4948 (class 2606 OID 16514)
-- Name: editora editora_id_usuario_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.editora
    ADD CONSTRAINT editora_id_usuario_key UNIQUE (id_usuario);


--
-- TOC entry 4950 (class 2606 OID 16508)
-- Name: editora editora_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.editora
    ADD CONSTRAINT editora_pkey PRIMARY KEY (id_editora);


--
-- TOC entry 4926 (class 2606 OID 16447)
-- Name: endereco endereco_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.endereco
    ADD CONSTRAINT endereco_pkey PRIMARY KEY (id_endereco);


--
-- TOC entry 4982 (class 2606 OID 24965)
-- Name: estante_usuario estante_usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estante_usuario
    ADD CONSTRAINT estante_usuario_pkey PRIMARY KEY (id_estante);


--
-- TOC entry 4956 (class 2606 OID 16551)
-- Name: estoque estoque_id_livro_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque
    ADD CONSTRAINT estoque_id_livro_key UNIQUE (id_livro);


--
-- TOC entry 4958 (class 2606 OID 16549)
-- Name: estoque estoque_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque
    ADD CONSTRAINT estoque_pkey PRIMARY KEY (id_estoque);


--
-- TOC entry 4952 (class 2606 OID 16531)
-- Name: livro livro_isbn_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livro
    ADD CONSTRAINT livro_isbn_key UNIQUE (isbn);


--
-- TOC entry 4966 (class 2606 OID 16622)
-- Name: livro_pedido livro_pedido_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livro_pedido
    ADD CONSTRAINT livro_pedido_pkey PRIMARY KEY (id_livro_pedido);


--
-- TOC entry 4954 (class 2606 OID 16529)
-- Name: livro livro_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livro
    ADD CONSTRAINT livro_pkey PRIMARY KEY (id_livro);


--
-- TOC entry 4938 (class 2606 OID 16493)
-- Name: login login_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.login
    ADD CONSTRAINT login_email_key UNIQUE (email);


--
-- TOC entry 4940 (class 2606 OID 16495)
-- Name: login login_id_usuario_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.login
    ADD CONSTRAINT login_id_usuario_key UNIQUE (id_usuario);


--
-- TOC entry 4942 (class 2606 OID 16491)
-- Name: login login_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.login
    ADD CONSTRAINT login_pkey PRIMARY KEY (id_login);


--
-- TOC entry 4964 (class 2606 OID 16609)
-- Name: pedido pedido_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido
    ADD CONSTRAINT pedido_pkey PRIMARY KEY (id_pedido);


--
-- TOC entry 4928 (class 2606 OID 16459)
-- Name: perfil_de_usuario perfil_de_usuario_nome_perfil_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.perfil_de_usuario
    ADD CONSTRAINT perfil_de_usuario_nome_perfil_key UNIQUE (nome_perfil);


--
-- TOC entry 4930 (class 2606 OID 16457)
-- Name: perfil_de_usuario perfil_de_usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.perfil_de_usuario
    ADD CONSTRAINT perfil_de_usuario_pkey PRIMARY KEY (id_perfil);


--
-- TOC entry 4970 (class 2606 OID 24867)
-- Name: publicacao_clube publicacao_clube_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.publicacao_clube
    ADD CONSTRAINT publicacao_clube_pkey PRIMARY KEY (id_publicacao);


--
-- TOC entry 4922 (class 2606 OID 16637)
-- Name: categoria uk_categoria_nome; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT uk_categoria_nome UNIQUE (nome);


--
-- TOC entry 4980 (class 2606 OID 24941)
-- Name: curtida_comentario uk_curtida_comentario_usuario; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.curtida_comentario
    ADD CONSTRAINT uk_curtida_comentario_usuario UNIQUE (id_comentario, id_usuario);


--
-- TOC entry 4984 (class 2606 OID 24967)
-- Name: estante_usuario uk_estante_usuario_livro; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estante_usuario
    ADD CONSTRAINT uk_estante_usuario_livro UNIQUE (id_usuario, id_livro);


--
-- TOC entry 4976 (class 2606 OID 24919)
-- Name: curtida_publicacao uq_curtida_usuario_publicacao; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.curtida_publicacao
    ADD CONSTRAINT uq_curtida_usuario_publicacao UNIQUE (id_publicacao, id_usuario);


--
-- TOC entry 4932 (class 2606 OID 16471)
-- Name: usuario usuario_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_email_key UNIQUE (email);


--
-- TOC entry 4934 (class 2606 OID 16469)
-- Name: usuario usuario_nome_usuario_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_nome_usuario_key UNIQUE (nome_usuario);


--
-- TOC entry 4936 (class 2606 OID 16467)
-- Name: usuario usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_pkey PRIMARY KEY (id_usuario);


--
-- TOC entry 4997 (class 2606 OID 16592)
-- Name: comentario comentario_id_discussao_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comentario
    ADD CONSTRAINT comentario_id_discussao_fkey FOREIGN KEY (id_discussao) REFERENCES public.discussao(id_discussao);


--
-- TOC entry 4998 (class 2606 OID 16597)
-- Name: comentario comentario_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comentario
    ADD CONSTRAINT comentario_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 4994 (class 2606 OID 16567)
-- Name: discussao discussao_id_clube_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.discussao
    ADD CONSTRAINT discussao_id_clube_fkey FOREIGN KEY (id_clube) REFERENCES public.clube_do_livro(id_clube);


--
-- TOC entry 4995 (class 2606 OID 16572)
-- Name: discussao discussao_id_livro_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.discussao
    ADD CONSTRAINT discussao_id_livro_fkey FOREIGN KEY (id_livro) REFERENCES public.livro(id_livro);


--
-- TOC entry 4996 (class 2606 OID 16577)
-- Name: discussao discussao_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.discussao
    ADD CONSTRAINT discussao_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 4989 (class 2606 OID 16515)
-- Name: editora editora_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.editora
    ADD CONSTRAINT editora_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 4993 (class 2606 OID 16552)
-- Name: estoque estoque_id_livro_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque
    ADD CONSTRAINT estoque_id_livro_fkey FOREIGN KEY (id_livro) REFERENCES public.livro(id_livro);


--
-- TOC entry 4985 (class 2606 OID 24847)
-- Name: clube_do_livro fk_clube_livro_mes; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clube_do_livro
    ADD CONSTRAINT fk_clube_livro_mes FOREIGN KEY (id_livro_mes) REFERENCES public.livro(id_livro);


--
-- TOC entry 5004 (class 2606 OID 24902)
-- Name: comentario_publicacao fk_comentario_pai; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comentario_publicacao
    ADD CONSTRAINT fk_comentario_pai FOREIGN KEY (id_comentario_pai) REFERENCES public.comentario_publicacao(id_comentario) ON DELETE CASCADE;


--
-- TOC entry 5005 (class 2606 OID 24892)
-- Name: comentario_publicacao fk_comentario_publicacao; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comentario_publicacao
    ADD CONSTRAINT fk_comentario_publicacao FOREIGN KEY (id_publicacao) REFERENCES public.publicacao_clube(id_publicacao) ON DELETE CASCADE;


--
-- TOC entry 5006 (class 2606 OID 24897)
-- Name: comentario_publicacao fk_comentario_usuario; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comentario_publicacao
    ADD CONSTRAINT fk_comentario_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 5009 (class 2606 OID 24942)
-- Name: curtida_comentario fk_curtida_comentario; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.curtida_comentario
    ADD CONSTRAINT fk_curtida_comentario FOREIGN KEY (id_comentario) REFERENCES public.comentario_publicacao(id_comentario) ON DELETE CASCADE;


--
-- TOC entry 5007 (class 2606 OID 24920)
-- Name: curtida_publicacao fk_curtida_publicacao; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.curtida_publicacao
    ADD CONSTRAINT fk_curtida_publicacao FOREIGN KEY (id_publicacao) REFERENCES public.publicacao_clube(id_publicacao) ON DELETE CASCADE;


--
-- TOC entry 5010 (class 2606 OID 24947)
-- Name: curtida_comentario fk_curtida_usuario; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.curtida_comentario
    ADD CONSTRAINT fk_curtida_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario) ON DELETE CASCADE;


--
-- TOC entry 5008 (class 2606 OID 24925)
-- Name: curtida_publicacao fk_curtida_usuario; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.curtida_publicacao
    ADD CONSTRAINT fk_curtida_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 5011 (class 2606 OID 24973)
-- Name: estante_usuario fk_estante_livro; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estante_usuario
    ADD CONSTRAINT fk_estante_livro FOREIGN KEY (id_livro) REFERENCES public.livro(id_livro) ON DELETE CASCADE;


--
-- TOC entry 5012 (class 2606 OID 24968)
-- Name: estante_usuario fk_estante_usuario; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estante_usuario
    ADD CONSTRAINT fk_estante_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario) ON DELETE CASCADE;


--
-- TOC entry 4990 (class 2606 OID 24841)
-- Name: livro fk_livro_autor; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livro
    ADD CONSTRAINT fk_livro_autor FOREIGN KEY (id_autor) REFERENCES public.autor(id_autor);


--
-- TOC entry 5002 (class 2606 OID 24868)
-- Name: publicacao_clube fk_publicacao_discussao; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.publicacao_clube
    ADD CONSTRAINT fk_publicacao_discussao FOREIGN KEY (id_discussao) REFERENCES public.discussao(id_discussao);


--
-- TOC entry 5003 (class 2606 OID 24873)
-- Name: publicacao_clube fk_publicacao_usuario; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.publicacao_clube
    ADD CONSTRAINT fk_publicacao_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 4991 (class 2606 OID 16537)
-- Name: livro livro_id_categoria_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livro
    ADD CONSTRAINT livro_id_categoria_fkey FOREIGN KEY (id_categoria) REFERENCES public.categoria(id_categoria);


--
-- TOC entry 4992 (class 2606 OID 16532)
-- Name: livro livro_id_editora_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livro
    ADD CONSTRAINT livro_id_editora_fkey FOREIGN KEY (id_editora) REFERENCES public.editora(id_editora);


--
-- TOC entry 5000 (class 2606 OID 16628)
-- Name: livro_pedido livro_pedido_id_livro_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livro_pedido
    ADD CONSTRAINT livro_pedido_id_livro_fkey FOREIGN KEY (id_livro) REFERENCES public.livro(id_livro);


--
-- TOC entry 5001 (class 2606 OID 16623)
-- Name: livro_pedido livro_pedido_id_pedido_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.livro_pedido
    ADD CONSTRAINT livro_pedido_id_pedido_fkey FOREIGN KEY (id_pedido) REFERENCES public.pedido(id_pedido);


--
-- TOC entry 4988 (class 2606 OID 16496)
-- Name: login login_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.login
    ADD CONSTRAINT login_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 4999 (class 2606 OID 16610)
-- Name: pedido pedido_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido
    ADD CONSTRAINT pedido_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 4986 (class 2606 OID 16472)
-- Name: usuario usuario_id_endereco_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_id_endereco_fkey FOREIGN KEY (id_endereco) REFERENCES public.endereco(id_endereco);


--
-- TOC entry 4987 (class 2606 OID 16477)
-- Name: usuario usuario_id_perfil_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_id_perfil_fkey FOREIGN KEY (id_perfil) REFERENCES public.perfil_de_usuario(id_perfil);


-- Completed on 2026-12-07 17:52:30

--
-- PostgreSQL database dump complete
--

\unrestrict S8MsguqTKsra5LcnuJHlXwZEafBspiNQasehmkFlKQpKaggfRyAYlOugUv5EQPz

