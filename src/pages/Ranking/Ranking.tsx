import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../services/firebase';
import './Ranking.css';

interface SoloEntry {
  id: string;
  nickname: string;
  pontuacao: number;
  acertos: number;
  erros: number;
  sequencia: number;
  nivel: string;
  partidas: number;
  respostas: number;
}

interface MultiEntry {
  id: string;
  nickname: string;
  pontuacao: number;
  partidas: number;
  data_jogo: any;
}

export function Ranking() {
  const navigate = useNavigate();
  const [aba, setAba] = useState<'solo' | 'multiplayer'>('solo');
  const [nivelFiltro, setNivelFiltro] = useState('todos');
  const [carregando, setCarregando] = useState(true);
  const [meuNickname, setMeuNickname] = useState('');
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  const [rankingPontos, setRankingPontos] = useState<SoloEntry[]>([]);
  const [rankingAcertos, setRankingAcertos] = useState<SoloEntry[]>([]);
  const [rankingPartidas, setRankingPartidas] = useState<SoloEntry[]>([]);
  const [rankingRespostas, setRankingRespostas] = useState<SoloEntry[]>([]);
  const [rankingNivel, setRankingNivel] = useState<SoloEntry[]>([]);

  const [multiRankingPontos, setMultiRankingPontos] = useState<MultiEntry[]>([]);
  const [multiRankingPartidas, setMultiRankingPartidas] = useState<MultiEntry[]>([]);

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  useEffect(() => {
    const saved = localStorage.getItem('nickname');
    if (saved) setMeuNickname(saved);
    carregarRankings();
  }, []);

  useEffect(() => {
    if (aba === 'solo') {
      carregarRankingsSolo();
    } else {
      carregarRankingsMulti();
    }
  }, [nivelFiltro, aba]);

  const carregarRankings = async () => {
    setCarregando(true);
    await Promise.all([carregarRankingsSolo(), carregarRankingsMulti()]);
    setCarregando(false);
  };

  const carregarRankingsSolo = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'ranking_solo'));
      let dados = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SoloEntry));

      if (nivelFiltro !== 'todos') {
        dados = dados.filter(item => item.nivel === nivelFiltro);
      }

      const partidasMap = new Map<string, { partidas: number; acertos: number; erros: number; pontuacao: number }>();
      dados.forEach(item => {
        if (!partidasMap.has(item.nickname)) {
          partidasMap.set(item.nickname, { partidas: 0, acertos: 0, erros: 0, pontuacao: 0 });
        }
        const stats = partidasMap.get(item.nickname)!;
        stats.partidas += 1;
        stats.acertos += item.acertos || 0;
        stats.erros += item.erros || 0;
        stats.pontuacao += item.pontuacao || 0;
      });

      const rankingPartidasData = Array.from(partidasMap.entries()).map(([nickname, stats]) => ({
        id: nickname,
        nickname,
        partidas: stats.partidas,
        acertos: stats.acertos,
        erros: stats.erros,
        pontuacao: stats.pontuacao,
        sequencia: 0,
        nivel: nivelFiltro !== 'todos' ? nivelFiltro : 'geral',
        respostas: stats.acertos + stats.erros
      } as SoloEntry));

      const nivelMap = new Map<string, { nickname: string; pontuacao: number; acertos: number; erros: number }>();
      dados.forEach(item => {
        if (!nivelMap.has(item.nivel) || item.pontuacao > nivelMap.get(item.nivel)!.pontuacao) {
          nivelMap.set(item.nivel, {
            nickname: item.nickname,
            pontuacao: item.pontuacao,
            acertos: item.acertos || 0,
            erros: item.erros || 0
          });
        }
      });

      const rankingNivelData = Array.from(nivelMap.entries()).map(([nivel, stats]) => ({
        id: nivel,
        nickname: stats.nickname,
        pontuacao: stats.pontuacao,
        acertos: stats.acertos,
        erros: stats.erros,
        sequencia: 0,
        nivel: nivel,
        partidas: 1,
        respostas: stats.acertos + stats.erros
      } as SoloEntry));

      setRankingPontos([...dados].sort((a, b) => b.pontuacao - a.pontuacao).slice(0, 10));
      setRankingAcertos([...dados].sort((a, b) => b.acertos - a.acertos).slice(0, 10));
      setRankingPartidas([...rankingPartidasData].sort((a, b) => b.partidas - a.partidas).slice(0, 10));
      setRankingRespostas([...rankingPartidasData].sort((a, b) => b.respostas - a.respostas).slice(0, 10));
      setRankingNivel([...rankingNivelData].sort((a, b) => b.pontuacao - a.pontuacao));

    } catch (error) {
      console.error('Erro solo:', error);
    }
  };

  const carregarRankingsMulti = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'ranking_multiplayer'));
      const dados = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MultiEntry));

      const multiMap = new Map<string, { pontuacao: number; partidas: number }>();
      dados.forEach(item => {
        if (!multiMap.has(item.nickname)) {
          multiMap.set(item.nickname, { pontuacao: 0, partidas: 0 });
        }
        const stats = multiMap.get(item.nickname)!;
        stats.pontuacao += item.pontuacao || 0;
        stats.partidas += 1;
      });

      const multiRanking = Array.from(multiMap.entries()).map(([nickname, stats]) => ({
        id: nickname,
        nickname,
        pontuacao: stats.pontuacao,
        partidas: stats.partidas,
        data_jogo: new Date()
      }));

      setMultiRankingPontos([...multiRanking].sort((a, b) => b.pontuacao - a.pontuacao).slice(0, 10));
      setMultiRankingPartidas([...multiRanking].sort((a, b) => b.partidas - a.partidas).slice(0, 10));

    } catch (error) {
      console.error('Erro multiplayer:', error);
    }
  };

  const getMedalha = (pos: number) => {
    if (pos === 0) return '🥇';
    if (pos === 1) return '🥈';
    if (pos === 2) return '🥉';
    return `${pos + 1}º`;
  };

  const getNivelCor = (nivel: string) => {
    const cores: Record<string, string> = {
      'facil': '#10b981',
      'medio': '#f59e0b',
      'dificil': '#ef4444',
      'impossivel': '#1f2937'
    };
    return cores[nivel] || '#6b7280';
  };

  const voltarHome = () => {
    navigate('/');
  };

  const renderCard = (titulo: string, icone: string, dados: any[], valorKey: string, label: string = '', showNivel: boolean = false) => {
    if (dados.length === 0) {
      return (
        <div className="rank-card">
          <div className="rank-card-header"><h3>{icone} {titulo}</h3></div>
          <div className="rank-empty">Nenhum dado ainda</div>
        </div>
      );
    }

    return (
      <div className="rank-card">
        <div className="rank-card-header"><h3>{icone} {titulo}</h3></div>
        <div className="rank-card-body">
          {dados.map((item, idx) => (
            <div key={item.id} className={`rank-item ${item.nickname === meuNickname ? 'my-rank' : ''}`}>
              <span className="rank-pos">{getMedalha(idx)}</span>
              <span className="rank-name">{item.nickname}</span>
              {showNivel && item.nivel && (
                <span className="rank-nivel-badge" style={{ background: getNivelCor(item.nivel) }}>
                  {item.nivel}
                </span>
              )}
              <span className="rank-value">{item[valorKey]} {label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (carregando) {
    return (
      <div className={`ranking-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
        <header className="ranking-header">
          <div className="ranking-header-content">
            <button className="ranking-btn-back" onClick={voltarHome}>
              <span className="btn-back-icon">←</span>
              <span>Voltar</span>
            </button>
            <h1 className="ranking-title">
              <span className="ranking-title-icon">🏆</span>
              <span>RANKING</span>
            </h1>
            <div className="ranking-header-right">
              <button className="ranking-theme-toggle" onClick={toggleTheme}>
                {isDark ? '☀️' : '🌙'}
              </button>
              <button className="ranking-btn-refresh" onClick={carregarRankings}>⟳</button>
            </div>
          </div>
        </header>
        <div className="ranking-loading">
          <div className="ranking-loader"></div>
          <p>Carregando rankings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`ranking-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
      <header className="ranking-header">
        <div className="ranking-header-content">
          <button className="ranking-btn-back" onClick={voltarHome}>
            <span className="btn-back-icon">←</span>
            <span>Voltar</span>
          </button>
          <h1 className="ranking-title">
            <span className="ranking-title-icon">🏆</span>
            <span>RANKING</span>
          </h1>
          <div className="ranking-header-right">
            <button className="ranking-theme-toggle" onClick={toggleTheme}>
              {isDark ? '☀️' : '🌙'}
            </button>
            <button className="ranking-btn-refresh" onClick={carregarRankings}>⟳</button>
          </div>
        </div>
      </header>

      <div className="ranking-tabs">
        <button className={`ranking-tab ${aba === 'solo' ? 'active' : ''}`} onClick={() => setAba('solo')}>
          🧠 Quiz Solo
        </button>
        <button className={`ranking-tab ${aba === 'multiplayer' ? 'active' : ''}`} onClick={() => setAba('multiplayer')}>
          👥 Multiplayer
        </button>
      </div>

      <div className="ranking-content">
        {aba === 'solo' ? (
          <>
            <div className="ranking-filtros">
              <span className="ranking-filtro-label">Filtrar por nível:</span>
              <div className="ranking-filtros-botoes">
                {['todos', 'facil', 'medio', 'dificil', 'impossivel'].map(n => (
                  <button
                    key={n}
                    className={`ranking-filtro-btn ${nivelFiltro === n ? 'active' : ''}`}
                    onClick={() => setNivelFiltro(n)}
                  >
                    {n === 'todos' ? '🌍 Todos' :
                      n === 'facil' ? '🌱 Fácil' :
                        n === 'medio' ? '⚡ Médio' :
                          n === 'dificil' ? '🔥 Difícil' : '💀 Impossível'}
                  </button>
                ))}
              </div>
            </div>

            <div className="ranking-grid">
              {renderCard('Maior Pontuação', '🏆', rankingPontos, 'pontuacao', 'pts', false)}
              {renderCard('Mais Acertos', '🎯', rankingAcertos, 'acertos', 'acertos', false)}
              {renderCard('Mais Partidas', '🎮', rankingPartidas, 'partidas', 'jogos', false)}
              {renderCard('Mais Respostas', '📝', rankingRespostas, 'respostas', 'respostas', false)}
              {renderCard('Melhor por Nível', '🏅', rankingNivel, 'pontuacao', 'pts', true)}
            </div>
          </>
        ) : (
          <div className="ranking-grid">
            {renderCard('Maior Pontuação', '🏆', multiRankingPontos, 'pontuacao', 'pts', false)}
            {renderCard('Mais Partidas', '🎮', multiRankingPartidas, 'partidas', 'jogos', false)}
          </div>
        )}
      </div>

      <footer className="ranking-footer">
        <div className="ranking-footer-content">
          <span>✦</span>
          <span>2026 • Copa do Mundo</span>
          <span>✦</span>
        </div>
      </footer>
    </div>
  );
}