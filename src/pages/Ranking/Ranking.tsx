import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../services/firebase';
import './Ranking.css';

interface RankingEntry {
  id: string;
  nickname: string;
  pontuacao: number;
  acertos: number;
  erros: number;
  sequencia: number;
  nivel: string;
}

export function Ranking() {
  const navigate = useNavigate();
  const [rankingPontos, setRankingPontos] = useState<RankingEntry[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [meuNickname, setMeuNickname] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('nickname');
    if (saved) setMeuNickname(saved);
    carregarRanking();
  }, []);

  const carregarRanking = async () => {
    setCarregando(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'ranking_solo'));
      const dados = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RankingEntry));
      const topPontos = [...dados].sort((a, b) => b.pontuacao - a.pontuacao).slice(0, 10);
      setRankingPontos(topPontos);
    } catch (error) {
      console.error('Erro:', error);
    }
    setCarregando(false);
  };

  const renderLista = (titulo: string, icone: string, dados: RankingEntry[], valorKey: keyof RankingEntry) => {
    return (
      <div className="rank-card">
        <div className="rank-header">
          <h3>{icone} {titulo}</h3>
        </div>
        {dados.length === 0 ? (
          <div className="rank-empty">Nenhum dado ainda</div>
        ) : (
          dados.map((item, idx) => (
            <div key={item.id} className={`rank-item ${item.nickname === meuNickname ? 'my-rank' : ''}`}>
              <span className="rank-position">{idx + 1}º</span>
              <span className="rank-name">{item.nickname}</span>
              <span className="rank-value">{item[valorKey]} {valorKey === 'pontuacao' ? 'pts' : ''}</span>
            </div>
          ))
        )}
      </div>
    );
  };

  if (carregando) {
    return (
      <div className="ranking-container">
        <div className="ranking-header">
          <button className="btn-back" onClick={() => navigate('/')}>← Voltar</button>
          <h1>🏆 RANKING</h1>
          <button className="btn-refresh" onClick={carregarRanking}>🔄</button>
        </div>
        <div className="loading-container">
          <div className="loader"></div>
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ranking-container">
      <div className="ranking-header">
        <button className="btn-back" onClick={() => navigate('/')}>← Voltar</button>
        <h1>🏆 RANKING</h1>
        <button className="btn-refresh" onClick={carregarRanking}>🔄</button>
      </div>

      <div className="ranking-grid">
        {renderLista('Maior Pontuação', '🏆', rankingPontos, 'pontuacao')}
      </div>

      <div className="footer-ranking">
        <p>© 2026 Copa do Mundo - Trabalho de Matemática</p>
      </div>
    </div>
  );
}