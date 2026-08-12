import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTodasSelecoes } from '../../services/selecoesService';
import type { Selecao } from '../../services/selecoesService';
import './Selecoes.css';

export function Selecoes() {
    const navigate = useNavigate();
    const [selecoes, setSelecoes] = useState<Selecao[]>([]);
    const [selecoesFiltradas, setSelecoesFiltradas] = useState<Selecao[]>([]);
    const [busca, setBusca] = useState('');
    const [filtroConfederacao, setFiltroConfederacao] = useState('todas');
    const [filtroTitulos, setFiltroTitulos] = useState('todos');
    const [mostrarFiltro, setMostrarFiltro] = useState(false);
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
        const dados = getTodasSelecoes();
        setSelecoes(dados);
        setSelecoesFiltradas(dados);
        setCarregando(false);
    }, []);

    useEffect(() => {
        const termo = busca.toLowerCase().trim();
        let filtradas = [...selecoes];

        if (termo !== '') {
            filtradas = filtradas.filter(s =>
                s.nome.toLowerCase().includes(termo) ||
                s.confederacao.toLowerCase().includes(termo)
            );
        }

        if (filtroConfederacao !== 'todas') {
            filtradas = filtradas.filter(s => s.confederacao === filtroConfederacao);
        }

        if (filtroTitulos !== 'todos') {
            const numTitulos = parseInt(filtroTitulos);
            filtradas = filtradas.filter(s => s.titulosMundiais === numTitulos);
        }

        setSelecoesFiltradas(filtradas);
    }, [busca, filtroConfederacao, filtroTitulos, selecoes]);

    const getCorConfederacao = (confederacao: string) => {
        const cores: Record<string, string> = {
            'UEFA': '#667eea',
            'CONMEBOL': '#10b981',
            'CONCACAF': '#f59e0b',
            'CAF': '#ef4444',
            'AFC': '#8b5cf6',
            'OFC': '#6b7280'
        };
        return cores[confederacao] || '#6b7280';
    };

    const isEspanha = (nome: string) => nome === 'Espanha';
    const isItalia = (nome: string) => nome === 'Itália';

    const voltarHome = () => {
        navigate('/');
    };

    return (
        <div className={`selecoes-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
            <header className="selecoes-header">
                <div className="selecoes-header-content">
                    <div className="selecoes-header-left">
                        <button className="selecoes-btn-back" onClick={voltarHome}>
                            <span className="btn-back-icon">←</span>
                            <span>Voltar</span>
                        </button>
                        <h1 className="selecoes-title">
                            <span className="title-icon">🌍</span>
                            <span>Seleções 2026</span>
                        </h1>
                    </div>

                    <div className="selecoes-header-right">
                        <button className="selecoes-theme-toggle" onClick={toggleTheme}>
                            {isDark ? '☀️' : '🌙'}
                        </button>
                        <button className="selecoes-btn-filter" onClick={() => setMostrarFiltro(!mostrarFiltro)}>
                            {mostrarFiltro ? '✕' : '🔍'}
                        </button>
                    </div>
                </div>
            </header>

            <div className="espanha-banner">
                <div className="espanha-banner-content">
                    <div className="espanha-banner-left">
                        <span className="espanha-banner-icon">🏆</span>
                        <div className="espanha-banner-text">
                            <span className="espanha-banner-title">🇪🇸 ESPANHA CAMPEÃ 2026!</span>
                            <span className="espanha-banner-subtitle">2º título mundial • Geração de Ouro</span>
                        </div>
                    </div>
                    <div className="espanha-banner-right">
                        <span className="espanha-banner-stars">⭐ ⭐</span>
                    </div>
                </div>
            </div>

            {mostrarFiltro && (
                <div className="selecoes-filtros">
                    <div className="selecoes-filtros-content">
                        <div className="filtro-busca">
                            <span className="filtro-busca-icon">🔍</span>
                            <input
                                type="text"
                                placeholder="Buscar por nome ou confederação..."
                                value={busca}
                                onChange={(e) => setBusca(e.target.value)}
                                className="filtro-busca-input"
                            />
                        </div>

                        <div className="filtro-grupo">
                            <label className="filtro-label">Confederação</label>
                            <div className="filtro-botoes">
                                <button
                                    className={`filtro-btn ${filtroConfederacao === 'todas' ? 'active' : ''}`}
                                    onClick={() => setFiltroConfederacao('todas')}
                                >
                                    Todas
                                </button>
                                {['CONMEBOL', 'UEFA', 'CONCACAF', 'CAF', 'AFC', 'OFC'].map(conf => (
                                    <button
                                        key={conf}
                                        className={`filtro-btn ${filtroConfederacao === conf ? 'active' : ''}`}
                                        onClick={() => setFiltroConfederacao(conf)}
                                        style={{
                                            borderColor: filtroConfederacao === conf ? getCorConfederacao(conf) : 'transparent',
                                            background: filtroConfederacao === conf ? getCorConfederacao(conf) : 'transparent'
                                        }}
                                    >
                                        {conf}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="filtro-grupo">
                            <label className="filtro-label">Títulos Mundiais</label>
                            <div className="filtro-botoes">
                                <button
                                    className={`filtro-btn ${filtroTitulos === 'todos' ? 'active' : ''}`}
                                    onClick={() => setFiltroTitulos('todos')}
                                >
                                    Todos
                                </button>
                                {['0', '1', '2', '3', '4', '5'].map(num => (
                                    <button
                                        key={num}
                                        className={`filtro-btn ${filtroTitulos === num ? 'active' : ''}`}
                                        onClick={() => setFiltroTitulos(num)}
                                    >
                                        {num === '0' ? '0' : `${num} 🏆`}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="selecoes-contador">
                <div className="selecoes-contador-content">
                    <span className="contador-numero">{selecoesFiltradas.length}</span>
                    <span className="contador-texto">de {selecoes.length} seleções</span>
                    {busca && <span className="contador-filtro">| Busca: "{busca}"</span>}
                    {filtroConfederacao !== 'todas' && <span className="contador-filtro">| {filtroConfederacao}</span>}
                    {filtroTitulos !== 'todos' && <span className="contador-filtro">| {filtroTitulos} título{filtroTitulos !== '1' ? 's' : ''}</span>}
                </div>
            </div>

            {carregando ? (
                <div className="selecoes-loading">
                    <div className="selecoes-spinner"></div>
                    <p>Carregando seleções...</p>
                </div>
            ) : (
                <div className="selecoes-lista">
                    {selecoesFiltradas.map(selecao => {
                        const espanha = isEspanha(selecao.nome);
                        const italia = isItalia(selecao.nome);
                        return (
                            <div
                                key={selecao.id}
                                className={`selecao-card ${espanha ? 'campea' : ''} ${italia ? 'nao-classificada' : ''}`}
                                onClick={() => navigate(`/selecao/${selecao.id}`)}
                            >
                                {espanha && (
                                    <div className="selecao-coroa">👑</div>
                                )}
                                <img
                                    src={selecao.bandeiraUrl}
                                    alt={selecao.nome}
                                    className="selecao-bandeira"
                                />
                                <div className="selecao-info">
                                    <div className="selecao-nome-wrap">
                                        <h3 className="selecao-nome">
                                            {selecao.nome}
                                            {italia && <span className="selecao-badge-nao">⚠️ Não classificada</span>}
                                        </h3>
                                    </div>
                                    <div className="selecao-tags">
                                        <span
                                            className="selecao-tag confederacao"
                                            style={{ backgroundColor: getCorConfederacao(selecao.confederacao) }}
                                        >
                                            {selecao.confederacao}
                                        </span>
                                        {selecao.titulosMundiais > 0 && (
                                            <span className="selecao-tag titulos">
                                                🏆 {selecao.titulosMundiais}
                                            </span>
                                        )}
                                        {espanha && (
                                            <span className="selecao-tag campea-tag">
                                                ⭐ CAMPEÃ 2026
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="selecao-arrow">→</div>
                            </div>
                        );
                    })}
                </div>
            )}

            {!carregando && selecoesFiltradas.length === 0 && (
                <div className="selecoes-empty">
                    <div className="empty-icon">😢</div>
                    <h3>Nenhuma seleção encontrada</h3>
                    <p>Tente outro termo de busca</p>
                </div>
            )}

            <footer className="selecoes-footer">
                <div className="selecoes-footer-content">
                    <span>✦</span>
                    <span>2026 • Copa do Mundo • 🇪🇸 Espanha Campeã</span>
                    <span>✦</span>
                </div>
            </footer>
        </div>
    );
}