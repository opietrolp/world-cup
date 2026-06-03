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

    return (
        <div className="selecoes-container">
            <div className="selecoes-header">
                <button className="btn-back" onClick={() => navigate('/')}>← Voltar</button>
                <h1>🌍 Seleções 2026</h1>
                <button className="btn-filter" onClick={() => setMostrarFiltro(!mostrarFiltro)}>
                    {mostrarFiltro ? '✕' : '🔍'}
                </button>
            </div>

            {mostrarFiltro && (
                <div className="filtros-area">
                    <input
                        type="text"
                        placeholder="🔍 Buscar por nome ou confederação..."
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                        className="search-input"
                    />

                    <div className="filtro-grupo">
                        <label className="filtro-label">Confederação:</label>
                        <div className="confederacoes">
                            <button className={`conf-btn ${filtroConfederacao === 'todas' ? 'active' : ''}`} onClick={() => setFiltroConfederacao('todas')}>Todas</button>
                            <button className={`conf-btn ${filtroConfederacao === 'CONMEBOL' ? 'active' : ''}`} onClick={() => setFiltroConfederacao('CONMEBOL')}>CONMEBOL</button>
                            <button className={`conf-btn ${filtroConfederacao === 'UEFA' ? 'active' : ''}`} onClick={() => setFiltroConfederacao('UEFA')}>UEFA</button>
                            <button className={`conf-btn ${filtroConfederacao === 'CONCACAF' ? 'active' : ''}`} onClick={() => setFiltroConfederacao('CONCACAF')}>CONCACAF</button>
                            <button className={`conf-btn ${filtroConfederacao === 'CAF' ? 'active' : ''}`} onClick={() => setFiltroConfederacao('CAF')}>CAF</button>
                            <button className={`conf-btn ${filtroConfederacao === 'AFC' ? 'active' : ''}`} onClick={() => setFiltroConfederacao('AFC')}>AFC</button>
                            <button className={`conf-btn ${filtroConfederacao === 'OFC' ? 'active' : ''}`} onClick={() => setFiltroConfederacao('OFC')}>OFC</button>
                        </div>
                    </div>

                    <div className="filtro-grupo">
                        <label className="filtro-label">Títulos Mundiais:</label>
                        <div className="confederacoes">
                            <button className={`conf-btn ${filtroTitulos === 'todos' ? 'active' : ''}`} onClick={() => setFiltroTitulos('todos')}>Todos</button>
                            <button className={`conf-btn ${filtroTitulos === '0' ? 'active' : ''}`} onClick={() => setFiltroTitulos('0')}>0 títulos</button>
                            <button className={`conf-btn ${filtroTitulos === '1' ? 'active' : ''}`} onClick={() => setFiltroTitulos('1')}>1 título</button>
                            <button className={`conf-btn ${filtroTitulos === '2' ? 'active' : ''}`} onClick={() => setFiltroTitulos('2')}>2 títulos</button>
                            <button className={`conf-btn ${filtroTitulos === '3' ? 'active' : ''}`} onClick={() => setFiltroTitulos('3')}>3 títulos</button>
                            <button className={`conf-btn ${filtroTitulos === '4' ? 'active' : ''}`} onClick={() => setFiltroTitulos('4')}>4 títulos</button>
                            <button className={`conf-btn ${filtroTitulos === '5' ? 'active' : ''}`} onClick={() => setFiltroTitulos('5')}>5 títulos</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="contador-card">
                <span className="contador-numero">{selecoesFiltradas.length}</span> de {selecoes.length} seleções
                {busca && <span> | Busca: "{busca}"</span>}
                {filtroConfederacao !== 'todas' && <span> | {filtroConfederacao}</span>}
                {filtroTitulos !== 'todos' && <span> | {filtroTitulos} título{filtroTitulos !== '1' ? 's' : ''}</span>}
            </div>

            {carregando ? (
                <div className="loading">Carregando seleções...</div>
            ) : (
                <div className="selecoes-lista">
                    {selecoesFiltradas.map(selecao => {
                        const isItalia = selecao.nome === 'Itália';
                        return (
                            <div
                                key={selecao.id}
                                className={`selecao-item ${isItalia ? 'nao-classificada' : ''}`}
                                onClick={() => navigate(`/selecao/${selecao.id}`)}
                            >
                                <img src={selecao.bandeiraUrl} alt={selecao.nome} className="selecao-bandeira" />
                                <div className="selecao-info">
                                    <h3>
                                        {selecao.nome}
                                        {isItalia && <span className="badge-nao-classificada">⚠️ Não classificada</span>}
                                    </h3>
                                    <div className="selecao-tags">
                                        <span className="badge confederacao" style={{ backgroundColor: getCorConfederacao(selecao.confederacao) }}>{selecao.confederacao}</span>
                                        {selecao.titulosMundiais > 0 && <span className="badge titulos">🏆 {selecao.titulosMundiais}</span>}
                                    </div>
                                </div>
                                <div className="selecao-arrow">→</div>
                            </div>
                        );
                    })}
                </div>
            )}

            {!carregando && selecoesFiltradas.length === 0 && (
                <div className="empty">
                    <div>😢</div>
                    <h3>Nenhuma seleção encontrada</h3>
                    <p>Tente outro termo de busca</p>
                </div>
            )}
        </div>
    );
}