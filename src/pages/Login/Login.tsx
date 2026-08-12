import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../../services/firebase';
import './Login.css';

export function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [nome, setNome] = useState('');
    const [isCadastro, setIsCadastro] = useState(false);
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [isDark, setIsDark] = useState(() => {
        const saved = localStorage.getItem('theme');
        return saved ? saved === 'dark' : true;
    });

    useEffect(() => {
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    }, [isDark]);

    const toggleTheme = () => {
        setIsDark(!isDark);
    };

    const redirectPath = new URLSearchParams(location.search).get('redirect') || '/';

    const verificarNicknameUnico = async (nickname: string): Promise<boolean> => {
        try {
            const usersRef = collection(db, 'usuarios');
            const q = query(usersRef, where('nickname', '==', nickname));
            const snapshot = await getDocs(q);
            return snapshot.empty;
        } catch (error) {
            console.error('Erro ao verificar nickname:', error);
            return true;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErro('');
        setCarregando(true);

        if (isCadastro && !nome.trim()) {
            setErro('Digite seu nickname!');
            setCarregando(false);
            return;
        }

        if (!email.trim()) {
            setErro('Digite seu e-mail!');
            setCarregando(false);
            return;
        }

        if (!senha.trim()) {
            setErro('Digite sua senha!');
            setCarregando(false);
            return;
        }

        if (senha.length < 6) {
            setErro('A senha deve ter pelo menos 6 caracteres!');
            setCarregando(false);
            return;
        }

        try {
            if (isCadastro) {
                const nicknameUnico = await verificarNicknameUnico(nome);
                if (!nicknameUnico) {
                    setErro(`❌ O nickname "${nome}" já está em uso! Escolha outro.`);
                    setCarregando(false);
                    return;
                }

                const userCredential = await createUserWithEmailAndPassword(auth, email, senha);

                await setDoc(doc(db, 'usuarios', userCredential.user.uid), {
                    uid: userCredential.user.uid,
                    nickname: nome,
                    email: email,
                    dataCriacao: new Date().toISOString()
                });

                localStorage.setItem('nickname', nome);
                localStorage.setItem('userId', userCredential.user.uid);

                const pendingGameCode = sessionStorage.getItem('pendingGameCode');
                if (pendingGameCode) {
                    sessionStorage.removeItem('pendingGameCode');
                    navigate(`/multiplayer?entrar=${pendingGameCode}`);
                } else {
                    navigate(redirectPath);
                }
            } else {
                const userCredential = await signInWithEmailAndPassword(auth, email, senha);
                localStorage.setItem('userId', userCredential.user.uid);

                const userDoc = await getDoc(doc(db, 'usuarios', userCredential.user.uid));
                if (userDoc.exists()) {
                    localStorage.setItem('nickname', userDoc.data().nickname);
                } else {
                    localStorage.setItem('nickname', email.split('@')[0]);
                }

                const pendingGameCode = sessionStorage.getItem('pendingGameCode');
                if (pendingGameCode) {
                    sessionStorage.removeItem('pendingGameCode');
                    navigate(`/multiplayer?entrar=${pendingGameCode}`);
                } else {
                    navigate(redirectPath);
                }
            }
        } catch (error: any) {
            console.error(error);
            switch (error.code) {
                case 'auth/email-already-in-use':
                    setErro('Este e-mail já está cadastrado!');
                    break;
                case 'auth/user-not-found':
                    setErro('Usuário não encontrado!');
                    break;
                case 'auth/wrong-password':
                    setErro('Senha incorreta!');
                    break;
                case 'auth/invalid-email':
                    setErro('E-mail inválido!');
                    break;
                default:
                    setErro('Erro ao fazer login. Tente novamente.');
            }
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div className={`login-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
            <button className="login-theme-toggle" onClick={toggleTheme} aria-label="Alternar tema">
                {isDark ? '☀️' : '🌙'}
            </button>

            <div className="login-container">
                <div className="login-card">
                    <div className="login-icon-wrapper">
                        <div className="login-icon-ring"></div>
                        <div className="login-icon-ring ring-2"></div>
                        <span className="login-icon">🏆</span>
                    </div>

                    <h1 className="login-title">
                        <span className="login-title-light">COPA</span>
                        <span className="login-title-bold">2026</span>
                    </h1>

                    <p className="login-subtitle">
                        {isCadastro ? 'Crie sua conta e entre no jogo' : 'Entre e faça parte da competição'}
                    </p>

                    <form onSubmit={handleSubmit} className="login-form">
                        {isCadastro && (
                            <div className="login-field">
                                <label className="login-label">Nickname</label>
                                <div className="login-input-wrapper">
                                    <span className="login-input-icon">◈</span>
                                    <input
                                        type="text"
                                        placeholder="Escolha um nickname único"
                                        value={nome}
                                        onChange={(e) => setNome(e.target.value)}
                                        className="login-input"
                                        required
                                    />
                                </div>
                                <p className="login-hint">⚠️ Este nickname será único e não poderá ser usado por outra pessoa</p>
                            </div>
                        )}

                        <div className="login-field">
                            <label className="login-label">E-mail</label>
                            <div className="login-input-wrapper">
                                <span className="login-input-icon">✉</span>
                                <input
                                    type="email"
                                    placeholder="seu@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="login-input"
                                    required
                                />
                            </div>
                        </div>

                        <div className="login-field">
                            <label className="login-label">Senha</label>
                            <div className="login-input-wrapper">
                                <span className="login-input-icon">🔒</span>
                                <input
                                    type="password"
                                    placeholder="Mínimo 6 caracteres"
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    className="login-input"
                                    required
                                />
                            </div>
                        </div>

                        {erro && <div className="login-error">{erro}</div>}

                        <button
                            type="submit"
                            className="login-btn-primary"
                            disabled={carregando}
                        >
                            {carregando ? (
                                <span className="login-btn-loading">
                                    <span className="login-spinner"></span>
                                    Carregando...
                                </span>
                            ) : (
                                isCadastro ? 'Criar Conta' : 'Entrar'
                            )}
                        </button>
                    </form>

                    <button
                        className="login-toggle-mode"
                        onClick={() => {
                            setIsCadastro(!isCadastro);
                            setErro('');
                        }}
                    >
                        {isCadastro ? '← Já tenho conta? Faça login' : '← Não tenho conta? Cadastre-se'}
                    </button>

                    <div className="login-footer">
                        <span>✦</span>
                        <span>2026 • Copa do Mundo</span>
                    </div>
                </div>
            </div>
        </div>
    );
}