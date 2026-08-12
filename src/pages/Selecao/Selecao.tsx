import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSelecaoPorId } from '../../services/selecoesService';
import type { Selecao } from '../../services/selecoesService';
import './Selecao.css';

export function Selecao() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [selecao, setSelecao] = useState<Selecao | null>(null);
    const [carregando, setCarregando] = useState(true);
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

    useEffect(() => {
        const idNum = parseInt(id || '0');
        const dados = getSelecaoPorId(idNum);
        setSelecao(dados || null);
        setCarregando(false);
    }, [id]);

    const isEspanha = selecao?.nome === 'Espanha';
    const isItalia = selecao?.nome === 'Itália';

    const getCorPrincipal = () => {
        const nome = selecao?.nome || '';

        if (nome.includes('Brasil')) return '#1a5c2e';
        if (nome.includes('Argentina')) return '#74acdf';
        if (nome.includes('Uruguai')) return '#003399';
        if (nome.includes('Colômbia')) return '#fcd116';
        if (nome.includes('Equador')) return '#fcd116';
        if (nome.includes('Paraguai')) return '#cc0000';

        if (nome.includes('Alemanha')) return '#000000';
        if (nome.includes('França')) return '#0055a4';
        if (nome.includes('Inglaterra')) return '#cf081f';
        if (nome.includes('Espanha')) return '#c60b1e';
        if (nome.includes('Portugal')) return '#006600';
        if (nome.includes('Itália')) return '#008c45';
        if (nome.includes('Países Baixos') || nome.includes('Holanda')) return '#ff7900';
        if (nome.includes('Bélgica')) return '#000000';
        if (nome.includes('Croácia')) return '#003399';
        if (nome.includes('Suíça')) return '#cc0000';
        if (nome.includes('Suécia')) return '#005baa';
        if (nome.includes('Noruega')) return '#ef2b2d';
        if (nome.includes('Áustria')) return '#cc0000';
        if (nome.includes('Escócia')) return '#003399';
        if (nome.includes('Turquia')) return '#e30a17';
        if (nome.includes('República Tcheca')) return '#11457e';
        if (nome.includes('Bósnia')) return '#003399';

        if (nome.includes('Estados Unidos')) return '#002868';
        if (nome.includes('México')) return '#006847';
        if (nome.includes('Canadá')) return '#ff0000';
        if (nome.includes('Curaçao')) return '#002868';
        if (nome.includes('Haiti')) return '#002868';
        if (nome.includes('Panamá')) return '#cc0000';

        if (nome.includes('Marrocos')) return '#cc0000';
        if (nome.includes('Senegal')) return '#00853f';
        if (nome.includes('Tunísia')) return '#e70013';
        if (nome.includes('Egito')) return '#ce1126';
        if (nome.includes('Gana')) return '#ce1126';
        if (nome.includes('Costa do Marfim')) return '#f77f00';
        if (nome.includes('Argélia')) return '#006233';
        if (nome.includes('Cabo Verde')) return '#003399';
        if (nome.includes('África do Sul')) return '#006633';
        if (nome.includes('República Democrática do Congo')) return '#007fff';

        if (nome.includes('Japão')) return '#bc002d';
        if (nome.includes('Coreia do Sul')) return '#0047a0';
        if (nome.includes('Irã')) return '#009900';
        if (nome.includes('Austrália')) return '#ffcd00';
        if (nome.includes('Arábia Saudita')) return '#006c35';
        if (nome.includes('Catar')) return '#8a1538';
        if (nome.includes('Uzbequistão')) return '#0099b5';
        if (nome.includes('Jordânia')) return '#cc0000';
        if (nome.includes('Iraque')) return '#ce1126';

        if (nome.includes('Nova Zelândia')) return '#000000';

        return '#667eea';
    };

    const getCorSecundaria = () => {
        const nome = selecao?.nome || '';

        if (nome.includes('Brasil')) return '#f7d12e';
        if (nome.includes('Argentina')) return '#fff';
        if (nome.includes('Uruguai')) return '#ffffff';
        if (nome.includes('Colômbia')) return '#003399';
        if (nome.includes('Equador')) return '#003399';
        if (nome.includes('Paraguai')) return '#ffffff';

        if (nome.includes('Alemanha')) return '#dd0000';
        if (nome.includes('França')) return '#ffffff';
        if (nome.includes('Inglaterra')) return '#ffffff';
        if (nome.includes('Espanha')) return '#ffc400';
        if (nome.includes('Portugal')) return '#ff0000';
        if (nome.includes('Itália')) return '#ffffff';
        if (nome.includes('Países Baixos') || nome.includes('Holanda')) return '#ffffff';
        if (nome.includes('Bélgica')) return '#ffe100';
        if (nome.includes('Croácia')) return '#ffffff';
        if (nome.includes('Suíça')) return '#ffffff';
        if (nome.includes('Suécia')) return '#ffcd00';
        if (nome.includes('Noruega')) return '#ffffff';
        if (nome.includes('Áustria')) return '#ffffff';
        if (nome.includes('Escócia')) return '#ffffff';
        if (nome.includes('Turquia')) return '#ffffff';
        if (nome.includes('República Tcheca')) return '#ffffff';
        if (nome.includes('Bósnia')) return '#ffe100';

        if (nome.includes('Estados Unidos')) return '#bf0a30';
        if (nome.includes('México')) return '#ce1126';
        if (nome.includes('Canadá')) return '#ffffff';
        if (nome.includes('Curaçao')) return '#f4d000';
        if (nome.includes('Haiti')) return '#ce1126';
        if (nome.includes('Panamá')) return '#002868';

        if (nome.includes('Marrocos')) return '#006233';
        if (nome.includes('Senegal')) return '#fdcc0a';
        if (nome.includes('Tunísia')) return '#ffffff';
        if (nome.includes('Egito')) return '#ffffff';
        if (nome.includes('Gana')) return '#fcd116';
        if (nome.includes('Costa do Marfim')) return '#ffffff';
        if (nome.includes('Argélia')) return '#ffffff';
        if (nome.includes('Cabo Verde')) return '#ffffff';
        if (nome.includes('África do Sul')) return '#ffcd00';
        if (nome.includes('República Democrática do Congo')) return '#ce1021';

        if (nome.includes('Japão')) return '#ffffff';
        if (nome.includes('Coreia do Sul')) return '#ffffff';
        if (nome.includes('Irã')) return '#ffffff';
        if (nome.includes('Austrália')) return '#00843d';
        if (nome.includes('Arábia Saudita')) return '#ffffff';
        if (nome.includes('Catar')) return '#ffffff';
        if (nome.includes('Uzbequistão')) return '#ffffff';
        if (nome.includes('Jordânia')) return '#ffffff';
        if (nome.includes('Iraque')) return '#ffffff';

        if (nome.includes('Nova Zelândia')) return '#ffffff';

        return '#764ba2';
    };

    const voltarSelecoes = () => {
        navigate('/selecoes');
    };

    if (carregando) {
        return (
            <div className={`selecao-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
                <div className="selecao-loading">
                    <div className="selecao-spinner"></div>
                    <p>Carregando seleção...</p>
                </div>
            </div>
        );
    }

    if (!selecao) {
        return (
            <div className={`selecao-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
                <div className="selecao-not-found">
                    <div className="not-found-icon">😢</div>
                    <h2>Seleção não encontrada</h2>
                    <button className="selecao-btn-back" onClick={voltarSelecoes}>← Voltar</button>
                </div>
            </div>
        );
    }

    return (
        <div className={`selecao-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
            <header className="selecao-header">
                <div className="selecao-header-content">
                    <button className="selecao-btn-back" onClick={voltarSelecoes}>
                        <span className="btn-back-icon">←</span>
                        <span>Voltar</span>
                    </button>
                    <button className="selecao-theme-toggle" onClick={toggleTheme}>
                        {isDark ? '☀️' : '🌙'}
                    </button>
                </div>
            </header>

            {isEspanha && (
                <div className="selecao-espanha-banner">
                    <div className="selecao-espanha-content">
                        <span className="selecao-espanha-icon">🏆</span>
                        <span className="selecao-espanha-text">CAMPEÃ MUNDIAL 2026! 🇪🇸</span>
                        <span className="selecao-espanha-stars">⭐ ⭐</span>
                    </div>
                </div>
            )}

            <div
                className="selecao-hero"
                style={{
                    background: `linear-gradient(135deg, ${getCorPrincipal()}, ${getCorSecundaria()})`
                }}
            >
                <div className="selecao-hero-content">
                    <div className="selecao-flag-wrapper">
                        <img
                            src={selecao.bandeiraUrl}
                            alt={selecao.nome}
                            className="selecao-flag-large"
                        />
                        {isEspanha && (
                            <div className="selecao-crown">👑</div>
                        )}
                    </div>

                    <h1 className="selecao-nome-hero">
                        {selecao.nome}
                        {isEspanha && <span className="selecao-badge-campea-hero">🏆 CAMPEÃ</span>}
                        {isItalia && <span className="selecao-badge-nao-hero">⚠️ Não classificada</span>}
                    </h1>

                    <div className="selecao-tags-hero">
                        <span className="selecao-tag-hero confederacao" style={{ background: `rgba(255,255,255,0.2)` }}>
                            {selecao.confederacao}
                        </span>
                        {selecao.grupo && (
                            <span className="selecao-tag-hero grupo" style={{ background: `rgba(255,255,255,0.2)` }}>
                                Grupo {selecao.grupo}
                            </span>
                        )}
                        {isEspanha && (
                            <span className="selecao-tag-hero campea">⭐ CAMPEÃ 2026</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="selecao-stats">
                <div className="selecao-stat-item">
                    <span className="selecao-stat-value">{selecao.titulosMundiais}</span>
                    <span className="selecao-stat-label">Títulos Mundiais</span>
                </div>
                <div className="selecao-stat-divider"></div>
                <div className="selecao-stat-item">
                    <span className="selecao-stat-value">{selecao.fundacao}</span>
                    <span className="selecao-stat-label">Fundação</span>
                </div>
                <div className="selecao-stat-divider"></div>
                <div className="selecao-stat-item">
                    <span className="selecao-stat-value">{selecao.sigla}</span>
                    <span className="selecao-stat-label">Código FIFA</span>
                </div>
            </div>

            <div className="selecao-info-card">
                <div className="selecao-info-row">
                    <span className="selecao-info-icon">👨‍🏫</span>
                    <div className="selecao-info-content">
                        <strong>Técnico</strong>
                        <p>{selecao.tecnico}</p>
                    </div>
                </div>
                <div className="selecao-info-row">
                    <span className="selecao-info-icon">⭐</span>
                    <div className="selecao-info-content">
                        <strong>Capitão</strong>
                        <p>{selecao.capitao}</p>
                    </div>
                </div>
                {isItalia && (
                    <div className="selecao-info-row warning">
                        <span className="selecao-info-icon">⚠️</span>
                        <div className="selecao-info-content">
                            <strong>Status</strong>
                            <p>Não classificada para a Copa 2026</p>
                        </div>
                    </div>
                )}
                {isEspanha && (
                    <div className="selecao-info-row champion">
                        <span className="selecao-info-icon">🏆</span>
                        <div className="selecao-info-content">
                            <strong>Status</strong>
                            <p>🏆 Campeã Mundial 2026! Geração de Ouro</p>
                        </div>
                    </div>
                )}
            </div>

            <div className="selecao-descricao">
                <h3>📖 Sobre a seleção</h3>
                <p>{selecao.descricao}</p>
            </div>

            <footer className="selecao-footer">
                <div className="selecao-footer-content">
                    <span>✦</span>
                    <span>2026 • Copa do Mundo</span>
                    {isEspanha && <span>• 🇪🇸 Espanha Campeã</span>}
                    <span>✦</span>
                </div>
            </footer>
        </div>
    );
}