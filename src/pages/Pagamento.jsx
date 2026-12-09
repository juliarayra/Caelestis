import { API_URL } from "../api.js";

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, CreditCard, ArrowLeft, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/useAuth';

export function Pagamento() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [pedido, setPedido] = useState(null);
    const [formaPagamento, setFormaPagamento] = useState('');
    const [qrCodeVisivel, setQrCodeVisivel] = useState(false);
    const [dadosCartao, setDadosCartao] = useState({
        numero: '',
        nome: '',
        validade: '',
        cvv: ''
    });


    useEffect(() => {
        async function carregarPedido() {
            try {
                const response = await fetch(
                    `${API_URL}/api/pedidos/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${user.token}`
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error('Não foi possível carregar o pedido.');
                }

                const data = await response.json();
                setPedido(data);

            } catch (error) {
                setError(error.message);
            }
        }

        if (user?.token && id) {
            carregarPedido();
        }
    }, [id, user?.token]);

    async function confirmarPagamento() {
        if (!formaPagamento) {
            setError('Selecione uma forma de pagamento.');
            return;
        }

        if (formaPagamento === 'CARTAO') {
            const { numero, nome, validade, cvv } = dadosCartao;

            if (!numero || !nome.trim() || !validade || !cvv) {
                setError('Preencha todos os campos do cartão.');
                return;
            }

            if (numero.replace(/\s/g, '').length !== 16) {
                setError('O número do cartão deve ter 16 dígitos.');
                return;
            }

            if (cvv.length !== 3) {
                setError('O CVV deve ter 3 dígitos.');
                return;
            }
            if (!/^\d{2}\/\d{2}$/.test(validade)) {
                setError('Informe a validade no formato MM/AA.');
                return;
            }

            const [mes, ano] = validade.split('/').map(Number);

            if (mes < 1 || mes > 12 || ano < 27) {
                setError('Validade inválida.');
                return;
            }
        }

        if (!user?.token) {
            navigate('/login');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await fetch(
                `${API_URL}/api/pedidos/${id}/status?status=APROVADO`,
                {
                    method: 'PATCH',
                    headers: {
                        Authorization: `Bearer ${user.token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Não foi possível confirmar o pagamento.');
            }

            localStorage.removeItem('caelestis_cart');
            window.dispatchEvent(new Event('cartUpdated'));
            localStorage.removeItem(`caelestis_pedido_pendente_${user.id}`);

            setSuccess(true);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function selecionarPagamento(forma) {
        setFormaPagamento(forma);
        setQrCodeVisivel(forma === 'PIX');
        setError('');
    }

    function atualizarCampoCartao(campo, valor) {
        setDadosCartao(prev => ({
            ...prev,
            [campo]: valor
        }));
    }

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                {success ? (
                    <>
                        <CheckCircle size={60} color="#D9AA55" />

                        <h1 style={styles.title}>Pagamento aprovado!</h1>

                        <p style={styles.description}>
                            Seu pedido #{id} foi confirmado com sucesso.
                        </p>

                        <button
                            style={styles.button}
                            onClick={() => navigate('/')}
                        >
                            Voltar à loja
                        </button>
                    </>
                ) : (
                    <>
                        <CreditCard size={48} color="#D9AA55" />

                        <h1 style={styles.title}>Finalizar pagamento</h1>

                        <div style={styles.paymentOptions}>
                            <button
                                style={{
                                    ...styles.paymentOption,
                                    ...(formaPagamento === 'PIX' ? styles.selectedPayment : {})
                                }}
                                onClick={() => selecionarPagamento('PIX')}
                            >
                                <QrCode size={24} />
                                <span>PIX</span>
                            </button>

                            <button
                                style={{
                                    ...styles.paymentOption,
                                    ...(formaPagamento === 'CARTAO' ? styles.selectedPayment : {})
                                }}
                                onClick={() => selecionarPagamento('CARTAO')}
                            >
                                <CreditCard size={24} />
                                <span>Cartão</span>
                            </button>
                        </div>

                        {formaPagamento === 'PIX' && qrCodeVisivel && pedido && (
                            <div style={styles.pixContainer}>
                                <h3>Pagamento via PIX</h3>

                                <p>Valor do pedido:</p>

                                <strong>
                                    {Number(pedido.valorTotal).toLocaleString('pt-BR', {
                                        style: 'currency',
                                        currency: 'BRL'
                                    })}
                                </strong>

                                <QRCodeSVG
                                    value={`CAELESTIS|PEDIDO:${pedido.idPedido}|VALOR:${pedido.valorTotal}`}
                                    size={220}
                                    level="H"
                                />

                            </div>
                        )}

                        {formaPagamento === 'CARTAO' && (
                            <div style={styles.pixContainer}>
                                <h3>Dados do cartão</h3>

                                <input
                                    type="text"
                                    placeholder="Número do cartão (16 dígitos)"
                                    value={dadosCartao.numero}
                                    onChange={e => atualizarCampoCartao(
                                        'numero',
                                        e.target.value
                                            .replace(/\D/g, '')
                                            .slice(0, 16)
                                            .replace(/(\d{4})(?=\d)/g, '$1 ')
                                    )}
                                    style={styles.formInput}
                                    inputMode="numeric"
                                    maxLength={19}
                                />

                                <input
                                    type="text"
                                    placeholder="Nome impresso no cartão"
                                    value={dadosCartao.nome}
                                    onChange={e => atualizarCampoCartao('nome', e.target.value)}
                                    style={styles.formInput}
                                />

                                <input
                                    type="text"
                                    placeholder="Validade (MM/AA)"
                                    value={dadosCartao.validade}
                                    onChange={e => atualizarCampoCartao(
                                        'validade',
                                        e.target.value
                                            .replace(/\D/g, '')
                                            .slice(0, 4)
                                            .replace(/^(\d{2})(\d)/, '$1/$2')
                                    )}
                                    style={styles.formInput}
                                    maxLength={5}
                                    inputMode="numeric"
                                />

                                <input
                                    type="password"
                                    placeholder="CVV"
                                    value={dadosCartao.cvv}
                                    onChange={e => atualizarCampoCartao(
                                        'cvv',
                                        e.target.value.replace(/\D/g, '').slice(0, 3)
                                    )}
                                    style={styles.formInput}
                                    maxLength={3}
                                    inputMode="numeric"
                                />
                            </div>
                        )}

                        <p style={styles.description}>
                            Pedido #{id}
                        </p>


                        {error && (
                            <p style={styles.error}>{error}</p>
                        )}

                        {formaPagamento && (
                            <button
                                style={styles.button}
                                onClick={confirmarPagamento}
                                disabled={loading || !pedido}
                            >
                                {loading ? 'Confirmando...' : 'Confirmar pagamento'}
                            </button>
                        )}

                        <button
                            style={styles.backButton}
                            onClick={() => navigate('/carrinho')}
                        >
                            <ArrowLeft size={16} />
                            Voltar
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '70vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '2rem',
        backgroundColor: '#0F0826',
        color: '#F3EDFA'
    },
    card: {
        width: '100%',
        maxWidth: '460px',
        padding: '2.5rem',
        border: '1px solid #281952',
        borderRadius: '12px',
        backgroundColor: '#150B33',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.2rem',
        textAlign: 'center'
    },
    title: {
        fontFamily: 'Georgia, serif',
        fontSize: '1.8rem',
        color: '#D9AA55',
        margin: 0
    },
    description: {
        color: '#C5BBD6',
        margin: 0
    },
    notice: {
        width: '100%',
        padding: '1rem',
        borderRadius: '8px',
        backgroundColor: '#0F0826',
        color: '#C5BBD6',
        fontSize: '0.9rem',
        lineHeight: 1.5
    },
    button: {
        width: '100%',
        padding: '0.9rem',
        border: 'none',
        borderRadius: '7px',
        backgroundColor: '#D9AA55',
        color: '#0F0826',
        fontWeight: 'bold',
        cursor: 'pointer'
    },
    backButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        border: 'none',
        background: 'transparent',
        color: '#C5BBD6',
        cursor: 'pointer'
    },
    error: {
        color: '#FF7777',
        fontSize: '0.9rem'
    },

    paymentOptions: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1rem',
        width: '100%'
    },

    paymentOption: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.7rem',
        padding: '1rem',
        border: '1px solid #281952',
        borderRadius: '8px',
        backgroundColor: '#0F0826',
        color: '#F3EDFA',
        cursor: 'pointer'
    },

    selectedPayment: {
        border: '1px solid #D9AA55',
        color: '#D9AA55',
        backgroundColor: '#21143D'
    },

    pixContainer: {
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1rem',
        padding: '1.2rem',
        borderRadius: '8px',
        backgroundColor: '#0F0826',
        color: '#F3EDFA'
    },
    formInput: {
        width: '100%',
        boxSizing: 'border-box',
        padding: '0.8rem',
        border: '1px solid #281952',
        borderRadius: '7px',
        backgroundColor: '#150B33',
        color: '#F3EDFA',
        fontSize: '0.9rem',
        outline: 'none'
    }
};
