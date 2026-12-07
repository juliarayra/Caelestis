
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    User,
    Mail,
    Lock,
    Building2,
    Phone,
    Calendar,
    FileText,
    ArrowRight,
    AlertCircle,
    Eye,
    EyeOff
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

import logoImg from '../assets/caelestis_name.png';
import backgroundImg from '../assets/background_image_login.png';

const formatPhone = (value) => {
    return value
        .replace(/\D/g, '')
        .slice(0, 11)
        .replace(/^(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2');
};

const formatCNPJ = (value) => {
    return value
        .replace(/\D/g, '')
        .slice(0, 14)
        .replace(/^(\d{2})(\d)/, '$1.$2')
        .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d)/, '.$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2');
};


export function Register() {
    const navigate = useNavigate();
    const { register, loading } = useAuth();

    const [tipoConta, setTipoConta] = useState('CLIENTE');

    const [nome, setNome] = useState('');
    const [nomeUsuario, setNomeUsuario] = useState('');
    const [dataNascimento, setDataNascimento] = useState('');
    const [email, setEmail] = useState('');
    const [telefone, setTelefone] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');

    const [nomeEditora, setNomeEditora] = useState('');
    const [cnpj, setCnpj] = useState('');

    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (senha.length < 8) {
            setError('A senha deve possuir pelo menos 8 caracteres.');
            return;
        }

        if (senha !== confirmarSenha) {
            setError('As senhas não coincidem.');
            return;
        }

        if (tipoConta === 'EDITORA' && (!nomeEditora.trim() || !cnpj.trim())) {
            setError('Informe o nome e o CNPJ da editora.');
            return;
        }

        try {
            const result = await register({
                nome,
                nomeUsuario,
                dataNascimento: dataNascimento || null,
                email,
                telefone: telefone.replace(/\D/g, ''),
                senha,
                tipoConta,
                nomeEditora: tipoConta === 'EDITORA' ? nomeEditora : null,
                cnpj: tipoConta === 'EDITORA' ? cnpj.replace(/\D/g, '') : null
            });

            if (!result.success) {
                setError(result.message);
                return;
            }

            setSuccess('Cadastro realizado com sucesso! Agora você já pode entrar na sua conta.');

        } catch {
            setError('Ocorreu um erro. Tente novamente.');
        }
    };

    const inputStyle = {
        backgroundColor: 'rgba(18, 9, 34, 0.95)',
        border: '1px solid #563276',
        borderRadius: '11px',
        padding: '14px 16px',
        color: '#F3EDFA',
        fontSize: '0.9rem',
        outline: 'none',
        width: '100%',
        boxSizing: 'border-box',
        colorScheme: 'dark'
    };

    const labelStyle = {
        fontSize: '0.85rem',
        color: '#B9A9CF',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    };

    const groupStyle = {
        display: 'flex',
        flexDirection: 'column',
        gap: '9px'
    };

    const passwordWrapper = {
        position: 'relative',
        display: 'flex',
        alignItems: 'center'
    };

    const passwordInput = {
        ...inputStyle,
        paddingRight: '48px'
    };

    const eyeButton = {
        position: 'absolute',
        right: '13px',
        display: 'flex',
        alignItems: 'center',
        background: 'none',
        border: 'none',
        color: '#A99BBE',
        cursor: 'pointer',
        padding: '5px'
    };

    const handleBackToLogin = () => navigate('/login');

    return (
        <div style={styles.container}>
            <div style={styles.card}>

                <div style={styles.logoWrapper}>
                    <img src={logoImg} alt="Caelestis" style={styles.logo} />
                </div>

                {!success && (
                    <div style={styles.header}>
                        <h1 style={styles.title}>Crie sua conta</h1>

                        <p style={styles.subtitle}>
                            Cadastre-se para começar sua jornada entre os melhores mundos.
                        </p>
                    </div>
                )}

                {error && (
                    <div style={styles.errorBox}>
                        <AlertCircle size={16} />
                        <span>{error}</span>
                    </div>
                )}

                {success ? (
                    <div style={{ textAlign: 'center' }}>
                        <p style={{ color: '#D9AA55', lineHeight: '1.6' }}>
                            {success}
                        </p>

                        <button
                            type="button"
                            onClick={handleBackToLogin}
                            style={styles.submitBtn}
                        >
                            IR PARA O LOGIN
                            <ArrowRight size={19} />
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} style={styles.form}>

                        <div style={groupStyle}>
                            <label style={labelStyle}>Tipo de conta</label>

                            <select
                                value={tipoConta}
                                onChange={(e) => setTipoConta(e.target.value)}
                                style={inputStyle}
                            >
                                <option value="CLIENTE">Cliente</option>
                                <option value="EDITORA">Editora</option>
                            </select>
                        </div>

                        <div style={groupStyle}>
                            <label style={labelStyle}>
                                <User size={15} />
                                Nome completo
                            </label>

                            <input
                                type="text"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                placeholder="Digite seu nome completo"
                                autoComplete="name"
                                required
                                style={inputStyle}
                            />
                        </div>

                        <div style={groupStyle}>
                            <label style={labelStyle}>
                                <User size={15} />
                                Nome de usuário
                            </label>

                            <input
                                type="text"
                                value={nomeUsuario}
                                onChange={(e) => setNomeUsuario(e.target.value)}
                                placeholder="Escolha um nome de usuário"
                                required
                                style={inputStyle}
                            />
                        </div>

                        <div style={groupStyle}>
                            <label style={labelStyle}>
                                <Calendar size={15} />
                                Data de nascimento
                            </label>

                            <input
                                type="date"
                                value={dataNascimento}
                                onChange={(e) => setDataNascimento(e.target.value)}
                                style={inputStyle}
                            />
                        </div>

                        <div style={groupStyle}>
                            <label style={labelStyle}>
                                <Mail size={15} />
                                E-mail
                            </label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="seuemail@exemplo.com"
                                autoComplete="email"
                                required
                                style={inputStyle}
                            />
                        </div>

                        <div style={groupStyle}>
                            <label style={labelStyle}>
                                <Phone size={15} />
                                Telefone
                            </label>

                            <input
                                type="tel"
                                value={telefone}
                                onChange={(e) => setTelefone(formatPhone(e.target.value))}
                                placeholder="(00) 00000-0000"
                                autoComplete="tel"
                                required
                                style={inputStyle}
                            />
                        </div>

                        {tipoConta === 'EDITORA' && (
                            <>
                                <div style={styles.sectionDivider}>
                                    Dados da editora
                                </div>

                                <div style={groupStyle}>
                                    <label style={labelStyle}>
                                        <Building2 size={15} />
                                        Nome da editora
                                    </label>

                                    <input
                                        type="text"
                                        value={nomeEditora}
                                        onChange={(e) => setNomeEditora(e.target.value)}
                                        placeholder="Nome da editora"
                                        required
                                        style={inputStyle}
                                    />
                                </div>

                                <div style={groupStyle}>
                                    <label style={labelStyle}>
                                        <FileText size={15} />
                                        CNPJ
                                    </label>

                                    <input
                                        type="text"
                                        value={cnpj}
                                        onChange={(e) => setCnpj(formatCNPJ(e.target.value))}
                                        placeholder="00.000.000/0000-00"
                                        required
                                        style={inputStyle}
                                    />
                                </div>
                            </>
                        )}

                        <div style={groupStyle}>
                            <label style={labelStyle}>
                                <Lock size={15} />
                                Senha
                            </label>

                            <div style={passwordWrapper}>
                                <input
                                    type={mostrarSenha ? 'text' : 'password'}
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    placeholder="Mínimo de 8 caracteres"
                                    autoComplete="new-password"
                                    required
                                    style={passwordInput}
                                />

                                <button
                                    type="button"
                                    onClick={() => setMostrarSenha(!mostrarSenha)}
                                    style={eyeButton}
                                    aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                                >
                                    {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div style={groupStyle}>
                            <label style={labelStyle}>
                                <Lock size={15} />
                                Confirmar senha
                            </label>

                            <div style={passwordWrapper}>
                                <input
                                    type={mostrarConfirmacao ? 'text' : 'password'}
                                    value={confirmarSenha}
                                    onChange={(e) => setConfirmarSenha(e.target.value)}
                                    placeholder="Digite sua senha novamente"
                                    autoComplete="new-password"
                                    required
                                    style={passwordInput}
                                />

                                <button
                                    type="button"
                                    onClick={() => setMostrarConfirmacao(!mostrarConfirmacao)}
                                    style={eyeButton}
                                    aria-label={mostrarConfirmacao ? 'Ocultar senha' : 'Mostrar senha'}
                                >
                                    {mostrarConfirmacao
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                gridColumn: '1 / -1',
                                ...styles.submitBtn,
                                opacity: loading ? 0.7 : 1,
                                cursor: loading ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {loading ? 'AGUARDE...' : 'CRIAR CONTA'}
                            {!loading && <ArrowRight size={19} />}
                        </button>

                    </form>
                )}

                {!success && (
                    <div style={styles.footerSwitch}>
                        <span style={styles.switchText}>
                            Já possui uma conta?
                        </span>

                        <button
                            type="button"
                            onClick={handleBackToLogin}
                            style={styles.switchBtn}
                        >
                            Entrar
                            <ArrowRight size={14} />
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '30px 16px',
        boxSizing: 'border-box',
        backgroundImage: `url(${backgroundImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed'
    },

    card: {
        backgroundColor: 'rgba(10, 4, 24, 0.90)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(142, 82, 190, 0.5)',
        borderRadius: '20px',
        padding: '42px 48px',
        width: '100%',
        maxWidth: '510px',
        boxShadow: '0 12px 45px rgba(0, 0, 0, 0.55), 0 0 25px rgba(90, 40, 140, 0.12)',
        boxSizing: 'border-box',
        color: '#F3EDFA'
    },

    logoWrapper: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: '25px'
    },

    logo: {
        width: '200px',
        maxWidth: '80%',
        height: 'auto',
        objectFit: 'contain'
    },

    header: {
        textAlign: 'left',
        marginBottom: '25px',
        display: 'flex',
        flexDirection: 'column',
        gap: '9px'
    },

    title: {
        fontFamily: 'serif',
        fontSize: '2rem',
        fontWeight: 'normal',
        color: '#F3EDFA',
        margin: 0
    },

    subtitle: {
        fontSize: '0.88rem',
        lineHeight: '1.5',
        color: '#A99BBE',
        margin: 0
    },

    errorBox: {
        backgroundColor: 'rgba(220, 53, 69, 0.12)',
        border: '1px solid rgba(220, 53, 69, 0.7)',
        color: '#ff9ba4',
        padding: '12px 14px',
        borderRadius: '9px',
        fontSize: '0.85rem',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '18px'
    },

    form: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))',
        gap: '19px'
    },

    sectionDivider: {
        gridColumn: '1 / -1',
        borderBottom: '1px solid rgba(86, 50, 118, 0.65)',
        paddingBottom: '10px',
        color: '#D9AA55',
        fontSize: '0.95rem',
        fontWeight: 'bold',
        marginTop: '5px'
    },

    submitBtn: {
        marginTop: '8px',
        border: 'none',
        borderRadius: '30px',
        padding: '17px',
        background: 'linear-gradient(90deg, #D9AA55, #E8C27D)',
        color: '#160D25',
        fontWeight: 'bold',
        fontSize: '0.9rem',
        letterSpacing: '1.5px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        width: '100%',
        transition: 'opacity 0.2s'
    },

    footerSwitch: {
        marginTop: '25px',
        paddingTop: '20px',
        borderTop: '1px solid rgba(86, 50, 118, 0.55)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '7px',
        fontSize: '0.85rem',
        flexWrap: 'wrap'
    },

    switchText: {
        color: '#A99BBE'
    },

    switchBtn: {
        background: 'none',
        border: 'none',
        color: '#D9AA55',
        fontWeight: 'bold',
        cursor: 'pointer',
        fontSize: '0.88rem',
        display: 'flex',
        alignItems: 'center',
        gap: '5px'
    }
};
