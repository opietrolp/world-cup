import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ref, set, onValue, update, push, get, remove } from 'firebase/database';
import { rtdb } from '../../services/firebase';
import { QRCodeSVG } from 'qrcode.react';
import perguntasMultiplayer from '../../data/perguntasMultiplayer.json';
import './Multiplayer.css';

interface Jogador {
  id: string;
  nickname: string;
  pontuacao: number;
  respondeu: boolean;
}

export function Multiplayer() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [nickname, setNickname] = useState('');
  const [nicknameInput, setNicknameInput] = useState('');
  const [modo, setModo] = useState<'criar' | 'entrar' | null>(null);
  const [codigoSala, setCodigoSala] = useState('');
  const [salaAtual, setSalaAtual] = useState<any>(null);
  const [salaId, setSalaId] = useState<string | null>(null);
  const [jogadores, setJogadores] = useState<Jogador[]>([]);
  const [ehHost, setEhHost] = useState(false);
  const [jogoIniciado, setJogoIniciado] = useState(false);
  const [perguntaAtual, setPerguntaAtual] = useState<any>(null);
  const [tempoRestante, setTempoRestante] = useState(0);
  const [feedback, setFeedback] = useState<any>(null);
  const [rankingFinal, setRankingFinal] = useState<Jogador[]>([]);
  const [jogoFinalizado, setJogoFinalizado] = useState(false);
  const [meuId, setMeuId] = useState<string | null>(null);
  const [mostrarCompartilhar, setMostrarCompartilhar] = useState(false);
  const [usarPerguntasPersonalizadas, setUsarPerguntasPersonalizadas] = useState(false);
  const [perguntasPersonalizadas, setPerguntasPersonalizadas] = useState([{ texto: '', opcoes: ['', '', '', ''], respostaCorreta: 0, tempo: 15 }]);
  const [aguardandoProxima, setAguardandoProxima] = useState(false);
  const [countdownProxima, setCountdownProxima] = useState(0);
  const [tempoPergunta, setTempoPergunta] = useState(15);
  const [dificuldade, setDificuldade] = useState('todas');
  const [quantidadePerguntas, setQuantidadePerguntas] = useState(10);
  const [codigoConvidado, setCodigoConvidado] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const [todosResponderamFlag, setTodosResponderamFlag] = useState(false);

  const jogadoresFiltrados = jogadores.filter(j => j.id !== salaAtual?.host);

  // Verificar se veio código na URL
  useEffect(() => {
    const codigoFromUrl = searchParams.get('entrar');
    if (codigoFromUrl) {
      setCodigoConvidado(codigoFromUrl.toUpperCase());
setModo('entrar');    }
  }, []);

  // Recuperar sessão salva
  useEffect(() => {
    const savedSalaId = localStorage.getItem('salaId');
    const savedMeuId = localStorage.getItem('meuId');
    const savedNickname = localStorage.getItem('nickname');
    if (savedNickname) setNickname(savedNickname);
    
    if (savedSalaId && savedMeuId && !salaId) {
      setSalaId(savedSalaId);
      setMeuId(savedMeuId);
      get(ref(rtdb, `salas/${savedSalaId}`)).then((snapshot) => {
        const data = snapshot.val();
        if (data) {
          setSalaAtual(data);
          setJogadores(data.jogadores || []);
          setJogoIniciado(data.status === 'em_andamento');
          setJogoFinalizado(data.status === 'finalizado');
          setEhHost(data.host === savedMeuId);
        }
      });
    }
  }, []);

  useEffect(() => {
    if (salaId && meuId) {
      localStorage.setItem('salaId', salaId);
      localStorage.setItem('meuId', meuId);
    }
  }, [salaId, meuId]);

  useEffect(() => {
    if (nickname) {
      localStorage.setItem('nickname', nickname);
    }
  }, [nickname]);

  // Timer da pergunta
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (jogoIniciado && perguntaAtual && tempoRestante > 0 && !aguardandoProxima && !todosResponderamFlag) {
      timerRef.current = window.setInterval(() => {
        setTempoRestante(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            marcarTempoEsgotado();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [jogoIniciado, perguntaAtual, aguardandoProxima, todosResponderamFlag]);

  const marcarTempoEsgotado = async () => {
    if (!salaId || !salaAtual) return;
    let novosJogadores = [...jogadores];
    novosJogadores = novosJogadores.map(j => {
      if (j.id !== salaAtual.host && !j.respondeu) return { ...j, respondeu: true };
      return j;
    });
    await update(ref(rtdb, `salas/${salaId}`), { jogadores: novosJogadores });
    setJogadores(novosJogadores);
    
    const todosResponderam = jogadoresFiltrados.every(j => j.respondeu === true);
    if (todosResponderam && !aguardandoProxima && !todosResponderamFlag) await avancarProximaPergunta(novosJogadores);
  };

  const avancarProximaPergunta = async (novosJogadores: any[]) => {
    setTodosResponderamFlag(true);
    setAguardandoProxima(true);
    setCountdownProxima(3);
    setTimeout(async () => {
      const novaPerguntaIndex = salaAtual.perguntaAtual;
      if (novaPerguntaIndex >= salaAtual.perguntas.length) {
        await finalizarJogo();
      } else {
        const jogadoresReset = novosJogadores.map((j: any) => ({ id: j.id, nickname: j.nickname, pontuacao: j.pontuacao, respondeu: false }));
        await update(ref(rtdb, `salas/${salaId}`), { perguntaAtual: novaPerguntaIndex + 1, jogadores: jogadoresReset });
        setTempoRestante(salaAtual.perguntas[novaPerguntaIndex]?.tempo || 15);
      }
      setAguardandoProxima(false);
      setCountdownProxima(0);
      setTodosResponderamFlag(false);
    }, 3000);
  };

  const gerarCodigo = () => Math.random().toString(36).substring(2, 8).toUpperCase();

  const criarSala = async () => {
    if (!nickname) return alert('Digite seu nickname primeiro!');
    const codigo = gerarCodigo();
    const novoId = push(ref(rtdb, 'salas')).key!;
    setMeuId(novoId);
    await set(ref(rtdb, `salas/${novoId}`), {
      codigo, host: novoId, status: 'aguardando',
      jogadores: [{ id: novoId, nickname, pontuacao: 0, respondeu: false }],
      perguntaAtual: 0, perguntas: [], usarPersonalizadas: usarPerguntasPersonalizadas,
      perguntasPersonalizadas: perguntasPersonalizadas.filter(p => p.texto.trim() !== ''),
      tempoPergunta, dificuldade, quantidadePerguntas
    });
    setSalaId(novoId); setEhHost(true); setMostrarCompartilhar(true);
    localStorage.setItem('nickname', nickname);
  };

  const entrarSala = async () => {
    if (!nickname) return alert('Digite seu nickname primeiro!');
    if (!codigoSala) return alert('Digite o código da sala!');
    await entrarSalaComCodigo(codigoSala, nickname);
  };

  const entrarSalaComCodigo = async (codigo: string, nome: string) => {
    const snapshot = await get(ref(rtdb, 'salas'));
    const salas = snapshot.val() || {};
    let encontrada: any = null, idEncontrado = null;
    for (const [id, sala] of Object.entries(salas)) {
      if ((sala as any).codigo === codigo.toUpperCase()) {
        encontrada = sala; idEncontrado = id; break;
      }
    }
    if (!encontrada) return alert('Sala não encontrada!');
    if (encontrada.status !== 'aguardando') return alert('Jogo já começou!');
    if (encontrada.jogadores.some((j: Jogador) => j.nickname === nome && j.id !== encontrada.host)) 
      return alert('Nickname já existe nesta sala!');
    if (encontrada.jogadores.filter((j: Jogador) => j.id !== encontrada.host).length >= 8)
      return alert('Sala cheia!');
    const novoId = push(ref(rtdb, 'salas')).key!;
    setMeuId(novoId);
    await update(ref(rtdb, `salas/${idEncontrado}`), {
      jogadores: [...encontrada.jogadores, { id: novoId, nickname: nome, pontuacao: 0, respondeu: false }]
    });
    setSalaId(idEncontrado);
    setEhHost(false);
    setNickname(nome);
    localStorage.setItem('nickname', nome);
  };

  const entrarComLink = async () => {
    if (!nicknameInput) return alert('Digite seu nickname!');
    if (!codigoConvidado) return;
    await entrarSalaComCodigo(codigoConvidado, nicknameInput);
  };

  const expulsarJogador = async (jogadorId: string) => {
    if (!salaId || !ehHost) return;
    const novosJogadores = jogadores.filter(j => j.id !== jogadorId);
    await update(ref(rtdb, `salas/${salaId}`), { jogadores: novosJogadores });
  };

  const sairSala = async () => {
    if (ehHost) {
      if (salaId) {
        await remove(ref(rtdb, `salas/${salaId}`));
      }
      localStorage.removeItem('salaId');
      localStorage.removeItem('meuId');
      navigate('/');
    } else {
      if (salaId && meuId) {
        const novosJogadores = jogadores.filter(j => j.id !== meuId);
        await update(ref(rtdb, `salas/${salaId}`), { jogadores: novosJogadores });
      }
      localStorage.removeItem('salaId');
      localStorage.removeItem('meuId');
      navigate('/');
    }
  };

  const iniciarJogo = async () => {
    if (!salaId || !ehHost) return;
    if (jogadoresFiltrados.length < 2) return alert('Mínimo 2 jogadores!');
    
    let perguntas = usarPerguntasPersonalizadas 
      ? perguntasPersonalizadas.filter(p => p.texto.trim() !== '')
      : perguntasMultiplayer.filter(p => dificuldade === 'todas' || (p as any).nivel === dificuldade)
          .sort(() => 0.5 - Math.random()).slice(0, quantidadePerguntas)
          .map(p => ({ ...p, tempo: tempoPergunta }));
    
    if (perguntas.length === 0) return alert('Nenhuma pergunta selecionada!');
    await update(ref(rtdb, `salas/${salaId}`), {
      status: 'em_andamento', perguntas, perguntaAtual: 1,
      jogadores: jogadores.map(j => ({ ...j, respondeu: false }))
    });
  };

  const responder = async (respostaIndex: number) => {
    if (!salaId || ehHost || !salaAtual || salaAtual.status !== 'em_andamento') return;
    const jogador = jogadores.find(j => j.id === meuId);
    if (jogador?.respondeu) return;
    const pergunta = salaAtual.perguntas[salaAtual.perguntaAtual - 1];
    const acertou = respostaIndex === pergunta.respostaCorreta;
    let novosJogadores = [...jogadores];
    const idx = novosJogadores.findIndex(j => j.id === meuId);
    if (acertou) novosJogadores[idx].pontuacao += Math.floor(1000 + (tempoRestante * 100));
    novosJogadores[idx].respondeu = true;
    await update(ref(rtdb, `salas/${salaId}`), { jogadores: novosJogadores });
    setFeedback({ acertou, mensagem: acertou ? `✅ +${Math.floor(1000 + (tempoRestante * 100))} pts!` : '❌ Errou!' });
    setTimeout(() => setFeedback(null), 2000);
  };

  useEffect(() => {
    if (!salaAtual || salaAtual.status !== 'em_andamento' || aguardandoProxima || todosResponderamFlag) return;
    if (jogadoresFiltrados.length > 0 && jogadoresFiltrados.every(j => j.respondeu === true))
      avancarProximaPergunta(jogadores);
  }, [jogadoresFiltrados, salaAtual, aguardandoProxima, todosResponderamFlag]);

  const finalizarJogo = async () => {
    if (!salaId) return;
    await update(ref(rtdb, `salas/${salaId}`), { status: 'finalizado', rankingFinal: [...jogadoresFiltrados].sort((a, b) => b.pontuacao - a.pontuacao) });
    setJogoFinalizado(true); setJogoIniciado(false);
  };

  useEffect(() => {
    if (!salaId) return;
    const unsubscribe = onValue(ref(rtdb, `salas/${salaId}`), (snapshot) => {
      const data = snapshot.val();
      if (!data) { 
        setSalaId(null); 
        localStorage.removeItem('salaId'); 
        localStorage.removeItem('meuId'); 
        alert('Sala foi fechada pelo host');
        navigate('/'); 
        return; 
      }
      setSalaAtual(data); setJogadores(data.jogadores || []);
      setJogoIniciado(data.status === 'em_andamento'); setJogoFinalizado(data.status === 'finalizado');
      if (data.status === 'finalizado' && data.rankingFinal) setRankingFinal(data.rankingFinal);
      if (data.perguntaAtual && data.perguntas && data.status === 'em_andamento' && !aguardandoProxima && !todosResponderamFlag) {
        const pergunta = data.perguntas[data.perguntaAtual - 1];
        if (pergunta) { setPerguntaAtual(pergunta); setTempoRestante(pergunta.tempo); }
      }
    });
    return () => unsubscribe();
  }, [salaId, navigate]);

  const urlCompartilhar = `${window.location.origin}/multiplayer?entrar=${salaAtual?.codigo || ''}`;

  // Tela de entrada pelo link (agora pede nickname primeiro)
  if (codigoConvidado && !salaId && !salaAtual) {
    return (
      <div className="multiplayer-container">
        <div className="multiplayer-header">
          <button className="btn-back" onClick={() => navigate('/')}>← Voltar</button>
          <h1>👥 Entrar na Sala</h1>
        </div>
        <div className="sala-card">
          <h2>🎮 Entrar na Sala</h2>
          <p className="codigo-info">Código da sala: <strong>{codigoConvidado}</strong></p>
          <input
            type="text"
            placeholder="Digite seu nickname"
            value={nicknameInput}
            onChange={(e) => setNicknameInput(e.target.value)}
            className="codigo-input"
            onKeyPress={(e) => e.key === 'Enter' && entrarComLink()}
          />
          <button className="btn-primary" onClick={entrarComLink}>Entrar na Sala</button>
          <button className="btn-secondary" onClick={() => navigate('/')}>Cancelar</button>
        </div>
      </div>
    );
  }

  if (!nickname && !salaId && !codigoConvidado) {
    return (
      <div className="multiplayer-container">
        <div className="error-card">
          <h2>⚠️ Nickname não definido</h2>
          <button className="btn-primary" onClick={() => navigate('/')}>Voltar para Home</button>
        </div>
      </div>
    );
  }

  if (salaId) return (
    <div className="multiplayer-container">
      <div className="multiplayer-header">
        <button className="btn-back" onClick={sairSala}>← Sair</button>
        <h1>Sala: {salaAtual?.codigo}</h1>
        <div className="jogadores-count">👤 {jogadoresFiltrados.length}/8</div>
      </div>

      {mostrarCompartilhar && ehHost && !jogoIniciado && (
        <div className="compartilhar-card">
          <h3>📤 Convidar amigos</h3>
          <div className="compartilhar-opcoes">
            <div className="qr-code"><QRCodeSVG value={urlCompartilhar} size={120} /></div>
            <div className="codigo-sala"><strong>{salaAtual?.codigo}</strong></div>
            <div className="link-sala"><input readOnly value={urlCompartilhar} /><button onClick={() => { navigator.clipboard.writeText(urlCompartilhar); alert('Link copiado!'); }}>Copiar</button></div>
          </div>
          <button className="btn-fechar" onClick={() => setMostrarCompartilhar(false)}>Fechar</button>
        </div>
      )}
      
      {!jogoIniciado && !jogoFinalizado && (
        <div className="sala-aguardando">
          <div className="jogadores-lista">
            <h3>Jogadores ({jogadoresFiltrados.length}/8):</h3>
            {jogadoresFiltrados.map((j, idx) => (
              <div key={j.id} className="jogador-item">
                <span>{idx+1}</span>
                <span>{j.nickname}</span>
                {ehHost && j.id !== meuId && (
                  <button className="btn-expulsar" onClick={() => expulsarJogador(j.id)}>🚫 Expulsar</button>
                )}
                {j.id === meuId && <span className="host-badge">🎮 Você</span>}
                {j.id === salaAtual?.host && j.id !== meuId && <span className="host-badge">👑 Host</span>}
              </div>
            ))}
          </div>
          {ehHost && (
            <div className="escolher-perguntas">
              <div className="tipo-pergunta">
                <button className={`tipo-btn ${!usarPerguntasPersonalizadas ? 'active' : ''}`} onClick={() => setUsarPerguntasPersonalizadas(false)}>📚 Usar padrão</button>
                <button className={`tipo-btn ${usarPerguntasPersonalizadas ? 'active' : ''}`} onClick={() => setUsarPerguntasPersonalizadas(true)}>✏️ Criar</button>
              </div>
              {!usarPerguntasPersonalizadas && (
                <div className="config-perguntas">
                  <select value={tempoPergunta} onChange={e => setTempoPergunta(Number(e.target.value))}>
                    <option value={10}>10s</option><option value={15}>15s</option><option value={20}>20s</option><option value={30}>30s</option>
                  </select>
                  <select value={dificuldade} onChange={e => setDificuldade(e.target.value)}>
                    <option value="facil">🌱 Fácil</option><option value="medio">⚡ Médio</option><option value="dificil">🔥 Difícil</option><option value="todas">🎯 Todas</option>
                  </select>
                  <select value={quantidadePerguntas} onChange={e => setQuantidadePerguntas(Number(e.target.value))}>
                    <option value={5}>5 questões</option><option value={10}>10 questões</option><option value={15}>15 questões</option><option value={20}>20 questões</option>
                  </select>
                </div>
              )}
              {usarPerguntasPersonalizadas && (
                <div className="perguntas-custom">
                  {perguntasPersonalizadas.map((_, idx) => (
                    <div key={idx} className="pergunta-custom">
                      <input placeholder="Pergunta" onChange={e => { const novas = [...perguntasPersonalizadas]; novas[idx].texto = e.target.value; setPerguntasPersonalizadas(novas); }} />
                    </div>
                  ))}
                  <button className="btn-adicionar" onClick={() => setPerguntasPersonalizadas([...perguntasPersonalizadas, { texto: '', opcoes: ['','','',''], respostaCorreta: 0, tempo: 15 }])}>+ Adicionar</button>
                </div>
              )}
              {jogadoresFiltrados.length >= 2 ? (
                <button className="btn-iniciar" onClick={iniciarJogo}>🚀 Iniciar ({jogadoresFiltrados.length} jogadores)</button>
              ) : (
                <button className="btn-iniciar disabled" disabled>⏳ Aguardando... ({jogadoresFiltrados.length}/2)</button>
              )}
            </div>
          )}
          {!ehHost && (
            <div className="aguardando-host">
              <h3>Aguardando host iniciar...</h3>
              <div className="loader"></div>
            </div>
          )}
        </div>
      )}

      {aguardandoProxima && (
        <div className="proxima-card">
          <h3>Próxima pergunta em {countdownProxima}s</h3>
        </div>
      )}

      {jogoIniciado && perguntaAtual && !aguardandoProxima && (
        <div className="jogo-area">
          <div className="jogo-header">
            <div className="pergunta-counter">{ehHost ? `Pergunta ${salaAtual?.perguntaAtual}/${salaAtual?.perguntas?.length}` : ''}</div>
            <div className={`timer-circle ${tempoRestante <= 5 ? 'danger' : ''}`}>{tempoRestante}s</div>
          </div>
          {ehHost && (
            <div className="pergunta-card">
              <h1 className="pergunta-grande">{perguntaAtual.texto}</h1>
            </div>
          )}
          {!ehHost && (
            <div className="pergunta-card-jogador">
              <h2>📱 Olhe para o telão!</h2>
              <p>A pergunta está na tela principal</p>
            </div>
          )}
          {!ehHost && (
            <div className="opcoes-grid">
              {perguntaAtual.opcoes.map((op: string, i: number) => (
                <button key={i} className="opcao-btn" onClick={() => responder(i)} disabled={!!feedback}>
                  <span className="opcao-letra">{String.fromCharCode(65 + i)}</span>
                  <span className="opcao-texto">{op}</span>
                </button>
              ))}
            </div>
          )}
          {!ehHost && feedback && (
            <div className={`feedback-jogador ${feedback.acertou ? 'success' : 'error'}`}>
              {feedback.mensagem}
            </div>
          )}
          {ehHost && (
            <div className="respostas-ao-vivo">
              <h3>📊 Respostas ({jogadoresFiltrados.filter(j => j.respondeu).length}/{jogadoresFiltrados.length})</h3>
              {jogadoresFiltrados.map(j => (
                <div key={j.id} className={`resposta-item ${j.respondeu ? 'respondido' : 'aguardando'}`}>
                  <span>{j.nickname}</span>
                  <span>{j.respondeu ? '✅' : '⏳'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {jogoFinalizado && (
        <div className="resultado-multiplayer">
          <div className="trofeu">🏆</div>
          <h2>Jogo Finalizado!</h2>
          {rankingFinal.map((j, i) => (
            <div key={j.id} className={`ranking-item ${i === 0 ? 'primeiro' : ''}`}>
              <span>{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i+1}º`}</span>
              <span>{j.nickname}</span>
              <span>{j.pontuacao} pts</span>
            </div>
          ))}
          <button className="btn-primary" onClick={() => window.location.reload()}>Jogar Novamente</button>
        </div>
      )}
    </div>
  );

  return (
    <div className="multiplayer-container">
      <div className="multiplayer-header">
        <button className="btn-back" onClick={() => navigate('/')}>← Voltar</button>
        <h1>👥 Multiplayer</h1>
      </div>
      {!modo ? (
        <div className="modos-container">
          <div className="card" onClick={() => setModo('criar')}>
            <div className="card-icon">🎮</div>
            <h3>Criar Sala</h3>
            <p>Crie e convide amigos</p>
            <div className="card-arrow">→</div>
          </div>
          <div className="card" onClick={() => setModo('entrar')}>
            <div className="card-icon">🚪</div>
            <h3>Entrar em Sala</h3>
            <p>Digite o código</p>
            <div className="card-arrow">→</div>
          </div>
        </div>
      ) : modo === 'criar' ? (
        <div className="sala-card">
          <h2>Criar Sala</h2>
          <input
            type="text"
            placeholder="Seu nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="codigo-input"
          />
          <div className="tipo-pergunta-pre">
            <label>Perguntas:</label>
            <div className="tipo-pergunta">
              <button className={`tipo-btn ${!usarPerguntasPersonalizadas ? 'active' : ''}`} onClick={() => setUsarPerguntasPersonalizadas(false)}>Padrão</button>
              <button className={`tipo-btn ${usarPerguntasPersonalizadas ? 'active' : ''}`} onClick={() => setUsarPerguntasPersonalizadas(true)}>Personalizadas</button>
            </div>
          </div>
          <button className="btn-primary" onClick={criarSala}>Criar Sala</button>
          <button className="btn-secondary" onClick={() => setModo(null)}>Voltar</button>
        </div>
      ) : modo === 'entrar' ? (
        <div className="sala-card">
          <h2>Entrar na Sala</h2>
          <input
            type="text"
            placeholder="Seu nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="codigo-input"
          />
          <input
            type="text"
            placeholder="Código da sala"
            value={codigoSala}
            onChange={(e) => setCodigoSala(e.target.value.toUpperCase())}
            className="codigo-input"
          />
          <button className="btn-primary" onClick={entrarSala}>Entrar</button>
          <button className="btn-secondary" onClick={() => setModo(null)}>Voltar</button>
        </div>
      ) : null}
    </div>
  );
}