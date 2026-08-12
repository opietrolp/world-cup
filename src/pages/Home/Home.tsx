import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../services/firebase';
import { EstadiosModal } from '../../components/EstadiosModal/EstadiosModal';
import { getEstadiosByPais, getAllEstadios, type Estadio } from '../../services/estadiosService';
import '../../styles/global.css';
import './Home.css';

interface ModalState {
    isOpen: boolean;
    titulo: string;
    estadios: Estadio[];
}

const PAISES = {
    EUA: 'EUA',
    CANADA: 'Canadá',
    MEXICO: 'México'
} as const;

const PAISES_FLAGS = {
    [PAISES.EUA]: {
        titulo: 'Estádios dos EUA 🇺🇸',
        flag: 'https://flagcdn.com/w320/us.png'
    },
    [PAISES.CANADA]: {
        titulo: 'Estádios do Canadá 🇨🇦',
        flag: 'https://flagcdn.com/w320/ca.png'
    },
    [PAISES.MEXICO]: {
        titulo: 'Estádios do México 🇲🇽',
        flag: 'https://flagcdn.com/w320/mx.png'
    }
} as const;

export function Home() {
    const navigate = useNavigate();
    const [nickname, setNickname] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [modalState, setModalState] = useState<ModalState | null>(null);
    const [isDark, setIsDark] = useState(() => {
        const saved = localStorage.getItem('theme');
        return saved ? saved === 'dark' : true;
    });

    useEffect(() => {
        const carregarUsuario = async () => {
            try {
                setIsLoading(true);
                const user = auth.currentUser;

                if (user) {
                    const userDoc = await getDoc(doc(db, 'usuarios', user.uid));
                    if (userDoc.exists()) {
                        const nome = userDoc.data().nickname;
                        setNickname(nome);
                        return;
                    }
                }

                const savedNickname = localStorage.getItem('nickname');
                if (savedNickname) {
                    setNickname(savedNickname);
                }
            } catch (error) {
                console.error('Erro ao carregar usuário:', error);
                const savedNickname = localStorage.getItem('nickname');
                if (savedNickname) {
                    setNickname(savedNickname);
                }
            } finally {
                setIsLoading(false);
            }
        };

        carregarUsuario();
    }, []);

    useEffect(() => {
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    }, [isDark]);

    const toggleTheme = () => {
        setIsDark(!isDark);
    };

    const fazerLogout = async () => {
        try {
            await signOut(auth);
            localStorage.removeItem('nickname');
            localStorage.removeItem('userId');
            navigate('/login');
        } catch (error) {
            console.error('Erro ao fazer logout:', error);
            localStorage.removeItem('nickname');
            localStorage.removeItem('userId');
            navigate('/login');
        }
    };

    const mostrarEstadios = (pais: string | null = null) => {
        let estadios: Estadio[];
        let titulo: string;

        if (pais && pais in PAISES_FLAGS) {
            estadios = getEstadiosByPais(pais);
            titulo = PAISES_FLAGS[pais as keyof typeof PAISES_FLAGS].titulo;
        } else {
            estadios = getAllEstadios();
            titulo = 'Todas as Cidades Sede 2026';
        }

        setModalState({
            isOpen: true,
            titulo: titulo,
            estadios
        });
    };

    const fecharModal = () => {
        setModalState(null);
    };

    const verificarAutenticacao = () => {
        if (!auth.currentUser) {
            navigate('/login');
            return false;
        }
        return true;
    };

    const navegarPara = (rota: string) => {
        if (rota !== '/' && !verificarAutenticacao()) return;
        navigate(rota);
    };

    if (isLoading) {
        return (
            <div className={`loading-wrapper ${isDark ? 'dark' : 'light'}`}>
                <div className="loading-ring"></div>
                <p className="loading-text">Carregando...</p>
            </div>
        );
    }

    return (
        <div className={`app ${isDark ? 'theme-dark' : 'theme-light'}`}>
            <nav className="nav">
                <div className="nav-container">
                    <div className="nav-brand">
                        <span className="brand-mark">✦</span>
                        <span className="brand-name">WORLD CUP 26</span>
                    </div>

                    <div className="nav-actions">
                        <button className="theme-toggle" onClick={toggleTheme} aria-label="Alternar tema">
                            {isDark ? (
                                <span className="theme-icon">☀️</span>
                            ) : (
                                <span className="theme-icon">🌙</span>
                            )}
                        </button>

                        <div className="user-pill">
                            <span className="pill-icon">◈</span>
                            <span className="pill-name">{nickname || 'Visitante'}</span>
                        </div>
                        <button className="nav-exit" onClick={fazerLogout}>
                            <span className="exit-icon">⤊</span>
                            <span className="exit-label">Sair</span>
                        </button>
                    </div>
                </div>
            </nav>
            <section className="hero-section">
                <div className="hero-grid">
                    <div className="hero-left">
                        <div className="hero-badge">⚡ EDIÇÃO HISTÓRICA</div>
                        <h1 className="hero-main-title">
                            <span className="title-line1">48 NAÇÕES</span>
                            <span className="title-line2">UM SÓ CAMPEÃO!</span>
                        </h1>
                        <p className="hero-description">
                            Estados Unidos • Canadá • México se unem para celebrar o maior evento do futebol mundial
                        </p>

                        <div className="hero-flags-row">
                            <button className="flag-pill" onClick={() => mostrarEstadios('EUA')}>
                                <img src="https://flagcdn.com/w320/us.png" alt="EUA" />
                                <span>USA</span>
                            </button>
                            <button className="flag-pill" onClick={() => mostrarEstadios('Canadá')}>
                                <img src="https://flagcdn.com/w320/ca.png" alt="Canadá" />
                                <span>CAN</span>
                            </button>
                            <button className="flag-pill" onClick={() => mostrarEstadios('México')}>
                                <img src="https://flagcdn.com/w320/mx.png" alt="México" />
                                <span>MEX</span>
                            </button>
                        </div>
                    </div>

                    <div className="hero-right">
                        <div className="hero-trophy-display">
                            <div className="trophy-ring"></div>
                            <div className="trophy-ring ring-2"></div>
                            <span className="trophy-icon">🏆</span>
                            <div className="trophy-shine"></div>
                        </div>

                        <div className="hero-stats-panel">
                            <div className="stat-block">
                                <span className="stat-value">48</span>
                                <span className="stat-label">Seleções</span>
                            </div>
                            <div className="stat-divider-line"></div>
                            <div className="stat-block clickable" onClick={() => mostrarEstadios(null)}>
                                <span className="stat-value">16</span>
                                <span className="stat-label">Cidades</span>
                            </div>
                            <div className="stat-divider-line"></div>
                            <div className="stat-block">
                                <span className="stat-value">104</span>
                                <span className="stat-label">Jogos</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <section className="cards-spiral">
                <div className="spiral-container">
                    <div className="card-spiral" onClick={() => navegarPara('/selecoes')}>
                        <div className="card-spiral-inner">
                            <div className="card-spiral-front">
                                <span className="spiral-icon">🌍</span>
                                <h3>Seleções</h3>
                                <p>48 times em busca da glória</p>
                            </div>
                            <div className="card-spiral-back">
                                <span className="spiral-arrow">⟳</span>
                                <span>Explorar</span>
                            </div>
                        </div>
                    </div>

                    <div className="card-spiral" onClick={() => navegarPara('/quiz')}>
                        <div className="card-spiral-inner">
                            <div className="card-spiral-front">
                                <span className="spiral-icon">🧠</span>
                                <h3>Quiz</h3>
                                <p>Teste seu conhecimento</p>
                            </div>
                            <div className="card-spiral-back">
                                <span className="spiral-arrow">⟳</span>
                                <span>Jogar</span>
                            </div>
                        </div>
                    </div>

                    <div className="card-spiral" onClick={() => navegarPara('/ranking')}>
                        <div className="card-spiral-inner">
                            <div className="card-spiral-front">
                                <span className="spiral-icon">🏆</span>
                                <h3>Ranking</h3>
                                <p>Os melhores do mundo</p>
                            </div>
                            <div className="card-spiral-back">
                                <span className="spiral-arrow">⟳</span>
                                <span>Ver</span>
                            </div>
                        </div>
                    </div>

                    <div className="card-spiral" onClick={() => navegarPara('/multiplayer')}>
                        <div className="card-spiral-inner">
                            <div className="card-spiral-front">
                                <span className="spiral-icon">👥</span>
                                <h3>Multiplayer</h3>
                                <p>Desafie seus amigos</p>
                            </div>
                            <div className="card-spiral-back">
                                <span className="spiral-arrow">⟳</span>
                                <span>Competir</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <footer className="footer">
                <div className="footer-content">
                    <div className="footer-left">
                        <span className="footer-symbol">◈</span>
                        <span>2026 • Copa do Mundo</span>
                    </div>
                    <div className="footer-right">
                        <span>Trabalho de Matemática</span>
                        <span className="footer-dot">•</span>
                        <span>Turma INF31I</span>
                    </div>
                </div>
            </footer>

            {modalState && (
                <EstadiosModal
                    isOpen={modalState.isOpen}
                    titulo={modalState.titulo}
                    estadios={modalState.estadios}
                    onClose={fecharModal}
                    isDark={isDark}
                />
            )}
        </div>
    );
}