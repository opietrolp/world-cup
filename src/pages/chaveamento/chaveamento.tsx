import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import selecoesData from '../../data/selecoes.json';
import './Chaveamento.css';

interface Selecao {
    id: number;
    nome: string;
    bandeiraUrl: string;
}

interface Jogo {
    id: number;
    fase: string;
    time1: string;
    time2: string;
    gols1: number;
    gols2: number;
}

const jogos: Jogo[] = [
    { id: 1, fase: '16 Avos de Final', time1: 'Alemanha', time2: 'Paraguai', gols1: 3, gols2: 1 },
    { id: 2, fase: '16 Avos de Final', time1: 'França', time2: 'Suécia', gols1: 2, gols2: 0 },
    { id: 3, fase: '16 Avos de Final', time1: 'Arábia Saudita', time2: 'Canadá', gols1: 0, gols2: 1 },
    { id: 4, fase: '16 Avos de Final', time1: 'Países Baixos', time2: 'Marrocos', gols1: 2, gols2: 1 },
    { id: 5, fase: '16 Avos de Final', time1: 'Portugal', time2: 'Croácia', gols1: 2, gols2: 0 },
    { id: 6, fase: '16 Avos de Final', time1: 'Espanha', time2: 'Áustria', gols1: 3, gols2: 0 },
    { id: 7, fase: '16 Avos de Final', time1: 'Estados Unidos', time2: 'Bósnia e Herzegovina', gols1: 2, gols2: 0 },
    { id: 8, fase: '16 Avos de Final', time1: 'Bélgica', time2: 'Senegal', gols1: 3, gols2: 2 },
    { id: 9, fase: '16 Avos de Final', time1: 'Brasil', time2: 'Japão', gols1: 3, gols2: 1 },
    { id: 10, fase: '16 Avos de Final', time1: 'Costa do Marfim', time2: 'Noruega', gols1: 1, gols2: 2 },
    { id: 11, fase: '16 Avos de Final', time1: 'México', time2: 'Equador', gols1: 2, gols2: 0 },
    { id: 12, fase: '16 Avos de Final', time1: 'Inglaterra', time2: 'República Democrática do Congo', gols1: 2, gols2: 1 },
    { id: 13, fase: '16 Avos de Final', time1: 'Argentina', time2: 'Cabo Verde', gols1: 3, gols2: 2 },
    { id: 14, fase: '16 Avos de Final', time1: 'Estados Unidos', time2: 'Egito', gols1: 0, gols2: 4 },
    { id: 15, fase: '16 Avos de Final', time1: 'Suíça', time2: 'Argélia', gols1: 2, gols2: 0 },
    { id: 16, fase: '16 Avos de Final', time1: 'Colômbia', time2: 'Gana', gols1: 1, gols2: 0 },
    { id: 17, fase: 'Oitavas de Final', time1: 'Paraguai', time2: 'França', gols1: 0, gols2: 1 },
    { id: 18, fase: 'Oitavas de Final', time1: 'Canadá', time2: 'Marrocos', gols1: 0, gols2: 3 },
    { id: 19, fase: 'Oitavas de Final', time1: 'Portugal', time2: 'Espanha', gols1: 0, gols2: 1 },
    { id: 20, fase: 'Oitavas de Final', time1: 'Estados Unidos', time2: 'Bélgica', gols1: 1, gols2: 4 },
    { id: 21, fase: 'Oitavas de Final', time1: 'Noruega', time2: 'Inglaterra', gols1: 1, gols2: 2 },
    { id: 22, fase: 'Oitavas de Final', time1: 'México', time2: 'Inglaterra', gols1: 2, gols2: 3 },
    { id: 23, fase: 'Oitavas de Final', time1: 'Argentina', time2: 'Egito', gols1: 3, gols2: 2 },
    { id: 24, fase: 'Oitavas de Final', time1: 'Suíça', time2: 'Colômbia', gols1: 0, gols2: 3 },
    { id: 25, fase: 'Quartas de Final', time1: 'França', time2: 'Marrocos', gols1: 2, gols2: 0 },
    { id: 26, fase: 'Quartas de Final', time1: 'Espanha', time2: 'Bélgica', gols1: 2, gols2: 1 },
    { id: 27, fase: 'Quartas de Final', time1: 'Noruega', time2: 'Inglaterra', gols1: 1, gols2: 2 },
    { id: 28, fase: 'Quartas de Final', time1: 'Argentina', time2: 'Suíça', gols1: 3, gols2: 1 },
    { id: 29, fase: 'Semifinais', time1: 'França', time2: 'Inglaterra', gols1: 0, gols2: 1 },
    { id: 30, fase: 'Semifinais', time1: 'Espanha', time2: 'Argentina', gols1: 3, gols2: 2 },
    { id: 31, fase: 'Disputa de 3º Lugar', time1: 'França', time2: 'Inglaterra', gols1: 4, gols2: 6 },
    { id: 32, fase: 'Final', time1: 'Espanha', time2: 'Argentina', gols1: 1, gols2: 0 },
];

const fases = [
    '16 Avos de Final',
    'Oitavas de Final',
    'Quartas de Final',
    'Semifinais',
    'Disputa de 3º Lugar',
    'Final'
];

export function Chaveamento() {
    const navigate = useNavigate();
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

    const voltarHome = () => {
        navigate('/');
    };

    const getBandeira = (nome: string): string => {
        const selecao = selecoesData.find((s: Selecao) => s.nome === nome);
        return selecao?.bandeiraUrl || '';
    };

    const getVencedor = (jogo: Jogo): string => {
        if (jogo.gols1 > jogo.gols2) return jogo.time1;
        if (jogo.gols2 > jogo.gols1) return jogo.time2;
        return 'Empate';
    };

    return (
        <div className={`chaveamento-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
            <header className="chaveamento-header">
                <div className="chaveamento-header-content">
                    <button className="chaveamento-btn-back" onClick={voltarHome}>
                        <span className="btn-back-icon">←</span>
                        <span>Voltar</span>
                    </button>
                    <h1 className="chaveamento-title">
                        <span className="chaveamento-title-icon">🏆</span>
                        <span>Chaveamento Copa 2026</span>
                    </h1>
                    <button className="chaveamento-theme-toggle" onClick={toggleTheme}>
                        {isDark ? '☀️' : '🌙'}
                    </button>
                </div>
            </header>

            <div className="chaveamento-content">
                {fases.map((fase) => {
                    const jogosFase = jogos.filter(j => j.fase === fase);
                    if (jogosFase.length === 0) return null;

                    const isFinal = fase === 'Final';
                    const isTerceiro = fase === 'Disputa de 3º Lugar';

                    return (
                        <div key={fase} className="chaveamento-fase">
                            <div className="chaveamento-fase-header">
                                <h2>{fase}</h2>
                                {isFinal && <span className="chaveamento-fase-badge">🏆 CAMPEÃO</span>}
                                {isTerceiro && <span className="chaveamento-fase-badge">🥉 TERCEIRO LUGAR</span>}
                            </div>

                            <div className={`chaveamento-jogos ${isFinal ? 'final' : ''} ${isTerceiro ? 'terceiro' : ''}`}>
                                {jogosFase.map((jogo) => {
                                    const vencedor = getVencedor(jogo);
                                    const bandeira1 = getBandeira(jogo.time1);
                                    const bandeira2 = getBandeira(jogo.time2);
                                    const time1Venceu = jogo.gols1 > jogo.gols2;
                                    const time2Venceu = jogo.gols2 > jogo.gols1;
                                    const isEmpate = jogo.gols1 === jogo.gols2;
                                    const isCampeao = jogo.fase === 'Final' && (time1Venceu || time2Venceu);

                                    return (
                                        <div
                                            key={jogo.id}
                                            className={`chaveamento-jogo ${isFinal ? 'jogo-final' : ''} ${isCampeao ? 'jogo-campeao' : ''}`}
                                        >
                                            <div className="chaveamento-jogo-times">
                                                <div className={`chaveamento-time ${time1Venceu ? 'vencedor' : ''}`}>
                                                    <div className={`chaveamento-bandeira-wrapper ${time1Venceu ? 'vencedor' : ''}`}>
                                                        <img
                                                            src={bandeira1}
                                                            alt={jogo.time1}
                                                            className="chaveamento-bandeira"
                                                            onError={(e) => {
                                                                (e.target as HTMLImageElement).src = 'https://placehold.co/60x40/1a2a4a/FFD700?text=?';
                                                            }}
                                                        />
                                                    </div>
                                                    <span className={`chaveamento-nome ${time1Venceu ? 'vencedor' : ''}`}>
                                                        {jogo.time1}
                                                    </span>
                                                    <span className={`chaveamento-placar ${time1Venceu ? 'vencedor' : ''}`}>
                                                        {jogo.gols1}
                                                    </span>
                                                </div>

                                                <div className="chaveamento-vs">vs</div>

                                                <div className={`chaveamento-time ${time2Venceu ? 'vencedor' : ''}`}>
                                                    <div className={`chaveamento-bandeira-wrapper ${time2Venceu ? 'vencedor' : ''}`}>
                                                        <img
                                                            src={bandeira2}
                                                            alt={jogo.time2}
                                                            className="chaveamento-bandeira"
                                                            onError={(e) => {
                                                                (e.target as HTMLImageElement).src = 'https://placehold.co/60x40/1a2a4a/FFD700?text=?';
                                                            }}
                                                        />
                                                    </div>
                                                    <span className={`chaveamento-nome ${time2Venceu ? 'vencedor' : ''}`}>
                                                        {jogo.time2}
                                                    </span>
                                                    <span className={`chaveamento-placar ${time2Venceu ? 'vencedor' : ''}`}>
                                                        {jogo.gols2}
                                                    </span>
                                                </div>
                                            </div>

                                            {isFinal && !isEmpate && (
                                                <div className="chaveamento-campeao">
                                                    <span>🏆 {vencedor} é CAMPEÃO!</span>
                                                </div>
                                            )}
                                            {isFinal && isEmpate && (
                                                <div className="chaveamento-campeao">
                                                    <span>⚖️ Empate! Disputa por pênaltis</span>
                                                </div>
                                            )}
                                            {isTerceiro && (
                                                <div className="chaveamento-terceiro">
                                                    <span>🥉 {vencedor} ficou em 3º lugar!</span>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>

            <footer className="chaveamento-footer">
                <div className="chaveamento-footer-content">
                    <span>✦</span>
                    <span>2026 • Copa do Mundo • Chaveamento Oficial</span>
                    <span>✦</span>
                </div>
            </footer>
        </div>
    );
}