import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { EstadiosModal } from '../../components/EstadiosModal/EstadiosModal';
import { getEstadiosByPais, getAllEstadios } from '../../services/estadiosService';
import '../../styles/global.css';
import './Home.css';

export function Home() {
    const navigate = useNavigate();
    const [nickname, setNickname] = useState('');
    const [nicknameSalvo, setNicknameSalvo] = useState(false);
    const [modalEstado, setModalEstado] = useState<{ visivel: boolean; titulo: string; estadios: any[] }>({
        visivel: false,
        titulo: '',
        estadios: []
    });

    useEffect(() => {
        const saved = localStorage.getItem('nickname');
        if (saved) {
            setNickname(saved);
            setNicknameSalvo(true);
        }
    }, []);

    const salvarNickname = () => {
        if (nickname.trim()) {
            localStorage.setItem('nickname', nickname);
            setNicknameSalvo(true);
        }
    };

    const trocarNickname = () => {
        localStorage.removeItem('nickname');
        setNicknameSalvo(false);
        setNickname('');
    };

    const mostrarEstadiosPorPais = (pais: string) => {
        let estadios;
        let titulo = '';

        switch (pais) {
            case 'EUA':
                estadios = getEstadiosByPais('EUA');
                titulo = 'Estádios dos EUA 🇺🇸';
                break;
            case 'Canadá':
                estadios = getEstadiosByPais('Canadá');
                titulo = 'Estádios do Canadá 🇨🇦';
                break;
            case 'México':
                estadios = getEstadiosByPais('México');
                titulo = 'Estádios do México 🇲🇽';
                break;
            default:
                return;
        }

        setModalEstado({
            visivel: true,
            titulo: titulo,
            estadios: estadios
        });
    };

    const mostrarTodasCidades = () => {
        const estadios = getAllEstadios();
        setModalEstado({
            visivel: true,
            titulo: 'Todas as Cidades Sede 🏟️',
            estadios: estadios
        });
    };

    const fecharModal = () => {
        setModalEstado({ ...modalEstado, visivel: false });
    };

    return (
        <div className="app">
            {/* Hero Section */}
            <div className="hero">
                <div className="trofeu">🏆</div>
                <h1 className="titulo">COPA <span className="destaque">2026</span></h1>
                <div className="bandeiras">
                    <img
                        src="https://flagcdn.com/w320/us.png"
                        alt="EUA"
                        className="flag-img"
                        onClick={() => mostrarEstadiosPorPais('EUA')} />
                    <img
                        src="https://flagcdn.com/w320/ca.png"
                        alt="Canadá"
                        className="flag-img"
                        onClick={() => mostrarEstadiosPorPais('Canadá')} />
                    <img
                        src="https://flagcdn.com/w320/mx.png"
                        alt="México"
                        className="flag-img"
                        onClick={() => mostrarEstadiosPorPais('México')} />
                </div>
                <p className="sedes">Estados Unidos • Canadá • México</p>
            </div>

            {/* Stats */}
            <div className="stats">
                <div className="stat-card">
                    <div className="stat-number">48</div>
                    <div className="stat-label">Seleções</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">104</div>
                    <div className="stat-label">Jogos</div>
                </div>

                <div className="stat-card" onClick={mostrarTodasCidades}>
                    <div className="stat-number">16</div>
                    <div className="stat-label">Cidades</div>
                </div>
            </div>

            {/* Nickname Section */}
            {!nicknameSalvo ? (
                <div className="nickname-card">
                    <div className="nickname-icon">👤</div>
                    <h3>Como você quer ser chamado?</h3>
                    <input
                        type="text"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="Digite seu nickname..."
                        className="nickname-input"
                        onKeyUp={(e) => e.key === 'Enter' && salvarNickname()}
                    />
                    <button onClick={salvarNickname} className="btn-primary">Começar</button>
                </div>
            ) : (
                <div className="nickname-info">
                    <div className="nickname-badge">
                        <span>👤</span>
                        <span>{nickname}</span>
                    </div>
                    <button onClick={trocarNickname} className="btn-link">Trocar</button>
                </div>
            )}

            {/* Cards Section */}
            <div className="cards-section">
                <div className="card" onClick={() => navigate('/selecoes')}>
                    <div className="card-icon">🌍</div>
                    <h3 className="card-title">Seleções</h3>
                    <p className="card-desc">Conheça as 48 seleções participantes da Copa 2026</p>
                    <div className="card-arrow">→</div>
                </div>
                <div className="card" onClick={() => navigate('/ranking')}>
                    <div className="card-icon">🏆</div>
                    <h3 className="card-title">Ranking</h3>
                    <p className="card-desc">Veja os melhores jogadores do mundo</p>
                    <div className="card-arrow">→</div>
                </div>
                <div className="card" onClick={() => navigate('/quiz')}>
                    <div className="card-icon">🧠</div>
                    <h3 className="card-title">Quiz Solo</h3>
                    <p className="card-desc">Teste seus conhecimentos de matemática com perguntas sobre a Copa</p>
                    <div className="card-arrow">→</div>
                </div>

                <div className="card" onClick={() => navigate('/multiplayer')}>
                    <div className="card-icon">👥</div>
                    <h3 className="card-title">Multiplayer</h3>
                    <p className="card-desc">Desafie seus amigos em tempo real e veja quem sabe mais</p>
                    <div className="card-arrow">→</div>
                </div>
            </div>

            {/* Footer */}
            <div className="footer">
                <p>© 2026 Copa do Mundo - Trabalho de Matemática</p>
                <p className="direitos">Todos os direitos reservados</p>
            </div>

            {/* Modal de Estádios */}
            {modalEstado.visivel && (
                <EstadiosModal
                    titulo={modalEstado.titulo}
                    estadios={modalEstado.estadios}
                    onClose={fecharModal}
                />
            )}
        </div>
    );
}