import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ref, set, onValue, update, push, get, remove } from 'firebase/database';
import { auth, rtdb } from '../../services/firebase';
import { QRCodeSVG } from 'qrcode.react';
import perguntasMultiplayer from '../../data/perguntasMultiplayer.json';
import './Multiplayer.css';

interface Jogador {
  id: string;
  nickname: string;
  pontuacao: number;
  respondeu: boolean;
}

interface PerguntaCustom {
  texto: string;
  opcoes: string[];
  respostaCorreta: number;
  tempo: number;
}

export function Multiplayer() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [nickname, setNickname] = useState('');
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
  const [perguntasPersonalizadas, setPerguntasPersonalizadas] = useState<PerguntaCustom[]>([
    { texto: '', opcoes: ['', '', '', ''], respostaCorreta: 0, tempo: 15 }
  ]);
  const [aguardandoProxima, setAguardandoProxima] = useState(false);
  const [countdownProxima, setCountdownProxima] = useState(0);
  const [tempoPergunta, setTempoPergunta] = useState(15);
  const [dificuldade, setDificuldade] = useState('todas');
  const [quantidadePerguntas, setQuantidadePerguntas] = useState(10);
  const [codigoConvidado, setCodigoConvidado] = useState<string | null>(null);
  const [perguntaNoTelao, setPerguntaNoTelao] = useState(true);
  const timerRef = useRef<number | null>(null);
  const [perguntaEncerrada, setPerguntaEncerrada] = useState(false);
  const [ultimaPergunta, setUltimaPergunta] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  const jogadoresFiltrados = jogadores.filter(j => j.id !== salaAtual?.host);

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  useEffect(() => {
    const codigoFromUrl = searchParams.get('entrar');
    const user = auth.currentUser;
    const savedNickname = localStorage.getItem('nickname');

    if (!user) {
      if (codigoFromUrl) {
        sessionStorage.setItem('pendingGameCode', codigoFromUrl);
      }
      navigate('/login');
      return;
    }

    if (savedNickname) {
      setNickname(savedNickname);
    } else {
      const nome = user.email?.split('@')[0] || 'Jogador';
      setNickname(nome);
      localStorage.setItem('nickname', nome);
    }

    if (codigoFromUrl) {
      setCodigoConvidado(codigoFromUrl.toUpperCase());
      setModo('entrar');
      setTimeout(() => {
        entrarSalaComCodigo(codigoFromUrl.toUpperCase(), nickname || localStorage.getItem('nickname') || '');
      }, 500);
    }
  }, [searchParams, navigate]);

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
          if (data.perguntaNoTelao !== undefined) setPerguntaNoTelao(data.perguntaNoTelao);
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
    if (timerRef.current) clearInterval(timerRef.current);

    if (jogoIniciado && perguntaAtual && tempoRestante > 0 && !aguardandoProxima && !perguntaEncerrada) {
      timerRef.current = window.setInterval(() => {
        setTempoRestante(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            encerrarPerguntaPorTempo();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [jogoIniciado, perguntaAtual, aguardandoProxima, perguntaEncerrada]);

  const encerrarPerguntaPorTempo = async () => {
    if (perguntaEncerrada) return;
    setPerguntaEncerrada(true);

    if (!salaId || !salaAtual) return;

    let novosJogadores = [...jogadores];
    novosJogadores = novosJogadores.map(j => {
      if (j.id !== salaAtual.host && !j.respondeu) return { ...j, respondeu: true };
      return j;
    });
    await update(ref(rtdb, `salas/${salaId}`), { jogadores: novosJogadores });
    setJogadores(novosJogadores);

    const isUltima = salaAtual.perguntaAtual >= salaAtual.perguntas.length;
    setUltimaPergunta(isUltima);

    setTimeout(() => {
      if (isUltima) {
        finalizarJogo();
      } else {
        avancarProximaPergunta(novosJogadores);
      }
    }, 3000);
  };

  const avancarProximaPergunta = async (novosJogadores: any[]) => {
    setAguardandoProxima(true);
    setCountdownProxima(3);
    setPerguntaEncerrada(false);

    const timer = setInterval(() => {
      setCountdownProxima(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    setTimeout(async () => {
      clearInterval(timer);
      const novaPerguntaIndex = salaAtual.perguntaAtual;

      const jogadoresReset = novosJogadores.map((j: any) => ({
        id: j.id,
        nickname: j.nickname,
        pontuacao: j.pontuacao,
        respondeu: false
      }));

      await update(ref(rtdb, `salas/${salaId}`), {
        perguntaAtual: novaPerguntaIndex + 1,
        jogadores: jogadoresReset
      });

      const proximaPergunta = salaAtual.perguntas[novaPerguntaIndex];
      if (proximaPergunta) {
        setPerguntaAtual(proximaPergunta);
        setTempoRestante(proximaPergunta.tempo || tempoPergunta);
      }

      setAguardandoProxima(false);
      setCountdownProxima(0);
    }, 3000);
  };

  const gerarCodigo = () => Math.random().toString(36).substring(2, 8).toUpperCase();

  const criarSala = async () => {
    if (!nickname) {
      alert('Nickname não definido!');
      return;
    }
    const codigo = gerarCodigo();
    const novoId = push(ref(rtdb, 'salas')).key!;
    setMeuId(novoId);

    const perguntas = usarPerguntasPersonalizadas
      ? perguntasPersonalizadas.filter(p => p.texto.trim() !== '')
      : [];

    await set(ref(rtdb, `salas/${novoId}`), {
      codigo,
      host: novoId,
      status: 'aguardando',
      jogadores: [{ id: novoId, nickname, pontuacao: 0, respondeu: false }],
      perguntaAtual: 0,
      perguntas: perguntas,
      usarPersonalizadas: usarPerguntasPersonalizadas,
      tempoPergunta,
      dificuldade,
      quantidadePerguntas,
      perguntaNoTelao
    });
    setSalaId(novoId);
    setEhHost(true);
    setMostrarCompartilhar(true);
  };

  const entrarSala = async () => {
    if (!nickname) {
      alert('Nickname não definido!');
      return;
    }
    if (!codigoSala) return alert('Digite o código da sala!');
    await entrarSalaComCodigo(codigoSala, nickname);
  };

  const entrarSalaComCodigo = async (codigo: string, nome: string) => {
    if (!nome) {
      alert('Nickname não definido!');
      return;
    }
    const snapshot = await get(ref(rtdb, 'salas'));
    const salas = snapshot.val() || {};
    let encontrada: any = null, idEncontrado = null;
    for (const [id, sala] of Object.entries(salas)) {
      if ((sala as any).codigo === codigo.toUpperCase()) {
        encontrada = sala;
        idEncontrado = id;
        break;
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
    setPerguntaNoTelao(encontrada.perguntaNoTelao !== undefined ? encontrada.perguntaNoTelao : true);
  };

  const expulsarJogador = async (jogadorId: string) => {
    if (!salaId || !ehHost) return;

    if (jogadorId === meuId) {
      alert('Você não pode se expulsar!');
      return;
    }

    const jogadorExistente = jogadores.find(j => j.id === jogadorId);
    if (!jogadorExistente) {
      alert('Jogador não encontrado!');
      return;
    }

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

  const finalizarSala = async () => {
    if (!salaId || !ehHost) return;
    await remove(ref(rtdb, `salas/${salaId}`));
    localStorage.removeItem('salaId');
    localStorage.removeItem('meuId');
    navigate('/');
  };

  const iniciarJogo = async () => {
    if (!salaId || !ehHost) return;
    if (jogadoresFiltrados.length < 2) return alert('Mínimo 2 jogadores!');

    let perguntas: any[] = [];

    if (usarPerguntasPersonalizadas) {
      perguntas = perguntasPersonalizadas.filter(p => p.texto.trim() !== '');
    } else {
      perguntas = perguntasMultiplayer
        .filter(p => dificuldade === 'todas' || (p as any).nivel === dificuldade)
        .sort(() => 0.5 - Math.random())
        .slice(0, quantidadePerguntas)
        .map(p => ({ ...p, tempo: tempoPergunta }));
    }

    if (perguntas.length === 0) return alert('Nenhuma pergunta selecionada!');

    await update(ref(rtdb, `salas/${salaId}`), {
      status: 'em_andamento',
      perguntas,
      perguntaAtual: 1,
      jogadores: jogadores.map(j => ({ ...j, respondeu: false })),
      perguntaNoTelao
    });

    const primeiraPergunta = perguntas[0];
    if (primeiraPergunta) {
      setPerguntaAtual(primeiraPergunta);
      setTempoRestante(primeiraPergunta.tempo || tempoPergunta);
    }
  };

  const responder = async (respostaIndex: number) => {
    if (!salaId || ehHost || !salaAtual || salaAtual.status !== 'em_andamento') return;
    if (perguntaEncerrada) return;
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
    if (!salaAtual || salaAtual.status !== 'em_andamento') return;
    if (aguardandoProxima) return;
    if (perguntaEncerrada) return;

    const todosResponderam = jogadoresFiltrados.length > 0 && jogadoresFiltrados.every(j => j.respondeu === true);

    if (todosResponderam && !aguardandoProxima && !perguntaEncerrada) {
      encerrarPerguntaPorTempo();
    }
  }, [jogadoresFiltrados, salaAtual, aguardandoProxima, perguntaEncerrada]);

  const finalizarJogo = async () => {
    if (!salaId) return;

    try {
      const { collection, addDoc } = await import('firebase/firestore');
      const { db } = await import('../../services/firebase');

      for (const jogador of jogadoresFiltrados) {
        await addDoc(collection(db, 'ranking_multiplayer'), {
          nickname: jogador.nickname,
          pontuacao: jogador.pontuacao,
          partidas: 1,
          data_jogo: new Date(),
          sala: salaAtual?.codigo || ''
        });
      }
    } catch (error) {
      console.error('Erro ao salvar ranking multiplayer:', error);
    }

    await update(ref(rtdb, `salas/${salaId}`), {
      status: 'finalizado',
      rankingFinal: [...jogadoresFiltrados].sort((a, b) => b.pontuacao - a.pontuacao)
    });

    setJogoFinalizado(true);
    setJogoIniciado(false);
    setUltimaPergunta(false);
  };

  const jogarNovamente = async () => {
    if (!salaId || !ehHost) return;

    const jogadoresReset = jogadores.map(j => ({
      id: j.id,
      nickname: j.nickname,
      pontuacao: 0,
      respondeu: false
    }));

    await update(ref(rtdb, `salas/${salaId}`), {
      status: 'aguardando',
      jogadores: jogadoresReset,
      perguntaAtual: 0,
      perguntas: [],
      rankingFinal: []
    });

    setJogoFinalizado(false);
    setJogoIniciado(false);
    setRankingFinal([]);
    setPerguntaAtual(null);
    setTempoRestante(0);
    setUltimaPergunta(false);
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

      setSalaAtual(data);
      setJogadores(data.jogadores || []);
      setJogoIniciado(data.status === 'em_andamento');
      setJogoFinalizado(data.status === 'finalizado');

      if (data.perguntaNoTelao !== undefined) setPerguntaNoTelao(data.perguntaNoTelao);
      if (data.status === 'finalizado' && data.rankingFinal) setRankingFinal(data.rankingFinal);

      if (meuId) {
        const aindaEstaNaSala = data.jogadores?.some((j: Jogador) => j.id === meuId);
        if (!aindaEstaNaSala) {
          localStorage.removeItem('salaId');
          localStorage.removeItem('meuId');
          alert('Você foi removido da sala!');
          setSalaId(null);
          navigate('/');
          return;
        }
      }

      if (data.perguntaAtual && data.perguntas && data.status === 'em_andamento' && !aguardandoProxima && !perguntaEncerrada) {
        const pergunta = data.perguntas[data.perguntaAtual - 1];
        if (pergunta) {
          setPerguntaAtual(pergunta);
        }
      }
    });
    return () => unsubscribe();
  }, [salaId, navigate, aguardandoProxima, perguntaEncerrada, meuId]);

  const urlCompartilhar = `${window.location.origin}/multiplayer?entrar=${salaAtual?.codigo || ''}`;

  const adicionarPerguntaPersonalizada = () => {
    setPerguntasPersonalizadas([...perguntasPersonalizadas, { texto: '', opcoes: ['', '', '', ''], respostaCorreta: 0, tempo: 15 }]);
  };

  const atualizarPerguntaPersonalizada = (index: number, campo: string, valor: any, subIndex?: number) => {
    const novas = [...perguntasPersonalizadas];
    if (campo === 'texto') {
      novas[index].texto = valor;
    } else if (campo === 'opcao' && subIndex !== undefined) {
      novas[index].opcoes[subIndex] = valor;
    } else if (campo === 'respostaCorreta') {
      novas[index].respostaCorreta = parseInt(valor);
    } else if (campo === 'tempo') {
      novas[index].tempo = parseInt(valor);
    }
    setPerguntasPersonalizadas(novas);
  };

  const removerPerguntaPersonalizada = (index: number) => {
    if (perguntasPersonalizadas.length <= 1) {
      alert('Mantenha pelo menos uma pergunta!');
      return;
    }
    setPerguntasPersonalizadas(perguntasPersonalizadas.filter((_, i) => i !== index));
  };

  const voltarHome = () => navigate('/');

  if (codigoConvidado && !salaId && !salaAtual) {
    return (
      <div className={`multiplayer-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
        <header className="multiplayer-header">
          <div className="multiplayer-header-content">
            <button className="multiplayer-btn-back" onClick={voltarHome}>
              <span className="btn-back-icon">←</span>
              <span>Voltar</span>
            </button>
            <h1 className="multiplayer-title">
              <span className="multiplayer-title-icon">👥</span>
              <span>Multiplayer</span>
            </h1>
            <button className="multiplayer-theme-toggle" onClick={toggleTheme}>
              {isDark ? '☀️' : '🌙'}
            </button>
          </div>
        </header>
        <div className="multiplayer-room">
          <h2>Entrando na sala...</h2>
          <p className="multiplayer-room-code">Código: <strong>{codigoConvidado}</strong></p>
          <div className="multiplayer-loader" style={{ margin: '20px auto' }}></div>
        </div>
      </div>
    );
  }

  if (!nickname && !salaId) {
    return (
      <div className={`multiplayer-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
        <header className="multiplayer-header">
          <div className="multiplayer-header-content">
            <button className="multiplayer-btn-back" onClick={voltarHome}>
              <span className="btn-back-icon">←</span>
              <span>Voltar</span>
            </button>
            <h1 className="multiplayer-title">
              <span className="multiplayer-title-icon">⚠️</span>
              <span>Erro</span>
            </h1>
            <button className="multiplayer-theme-toggle" onClick={toggleTheme}>
              {isDark ? '☀️' : '🌙'}
            </button>
          </div>
        </header>
        <div className="multiplayer-error">
          <div className="multiplayer-error-icon">⚠️</div>
          <h2>Nickname não definido</h2>
          <p>Você precisa estar logado para jogar multiplayer.</p>
          <button className="multiplayer-btn-primary" onClick={voltarHome}>Voltar para Home</button>
        </div>
      </div>
    );
  }

  if (salaId) return (
    <div className={`multiplayer-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
      <header className="multiplayer-header">
        <div className="multiplayer-header-content">
          <button className="multiplayer-btn-back" onClick={sairSala}>
            <span className="btn-back-icon">←</span>
            <span>Sair</span>
          </button>
          <h1 className="multiplayer-title">
            <span className="multiplayer-title-icon">🎮</span>
            <span>Sala: {salaAtual?.codigo}</span>
          </h1>
          <div className="multiplayer-header-right">
            <button className="multiplayer-theme-toggle" onClick={toggleTheme}>
              {isDark ? '☀️' : '🌙'}
            </button>
            <div className="multiplayer-player-count">
              {jogadoresFiltrados.length}/8
            </div>
            {ehHost && (
              <button className="multiplayer-btn-end" onClick={finalizarSala}>Finalizar</button>
            )}
          </div>
        </div>
      </header>

      {mostrarCompartilhar && ehHost && !jogoIniciado && (
        <div className="multiplayer-share">
          <div className="multiplayer-share-content">
            <h3>Convidar amigos</h3>
            <div className="multiplayer-share-options">
              <div className="multiplayer-share-qr">
                <QRCodeSVG value={urlCompartilhar} size={100} />
              </div>
              <div className="multiplayer-share-code">
                <span className="multiplayer-share-label">Código</span>
                <strong>{salaAtual?.codigo}</strong>
              </div>
              <div className="multiplayer-share-link">
                <input readOnly value={urlCompartilhar} />
                <button onClick={() => { navigator.clipboard.writeText(urlCompartilhar); alert('Link copiado!'); }}>
                  Copiar
                </button>
              </div>
            </div>
            <button className="multiplayer-share-close" onClick={() => setMostrarCompartilhar(false)}>Fechar</button>
          </div>
        </div>
      )}

      {!jogoIniciado && !jogoFinalizado && (
        <div className="multiplayer-waiting">
          <div className="multiplayer-waiting-content">
            <div className="multiplayer-players">
              <h3>Jogadores ({jogadoresFiltrados.length}/8)</h3>
              <div className="multiplayer-players-list">
                {jogadoresFiltrados.map((j, idx) => (
                  <div key={j.id} className="multiplayer-player-item">
                    <span className="multiplayer-player-pos">{idx + 1}</span>
                    <span className="multiplayer-player-name">{j.nickname}</span>
                    {ehHost && j.id !== meuId && (
                      <button className="multiplayer-player-kick" onClick={() => expulsarJogador(j.id)}>Expulsar</button>
                    )}
                    {j.id === meuId && <span className="multiplayer-player-badge">Você</span>}
                    {j.id === salaAtual?.host && j.id !== meuId && <span className="multiplayer-player-badge host">Host</span>}
                  </div>
                ))}
              </div>
            </div>

            {ehHost && (
              <div className="multiplayer-host-controls">
                <div className="multiplayer-host-tabs">
                  <button
                    className={`multiplayer-host-tab ${!usarPerguntasPersonalizadas ? 'active' : ''}`}
                    onClick={() => setUsarPerguntasPersonalizadas(false)}
                  >
                    Padrão
                  </button>
                  <button
                    className={`multiplayer-host-tab ${usarPerguntasPersonalizadas ? 'active' : ''}`}
                    onClick={() => setUsarPerguntasPersonalizadas(true)}
                  >
                    Criar
                  </button>
                </div>

                <div className="multiplayer-host-config">
                  <label>Onde as perguntas aparecem?</label>
                  <div className="multiplayer-host-buttons">
                    <button
                      className={`multiplayer-host-btn ${perguntaNoTelao ? 'active' : ''}`}
                      onClick={() => setPerguntaNoTelao(true)}
                    >
                      No telão
                    </button>
                    <button
                      className={`multiplayer-host-btn ${!perguntaNoTelao ? 'active' : ''}`}
                      onClick={() => setPerguntaNoTelao(false)}
                    >
                      No dispositivo
                    </button>
                  </div>
                </div>

                {!usarPerguntasPersonalizadas && (
                  <div className="multiplayer-host-config-grid">
                    <div>
                      <label>Tempo</label>
                      <select value={tempoPergunta} onChange={e => setTempoPergunta(Number(e.target.value))}>
                        <option value={10}>10s</option>
                        <option value={15}>15s</option>
                        <option value={20}>20s</option>
                        <option value={30}>30s</option>
                      </select>
                    </div>
                    <div>
                      <label>Dificuldade</label>
                      <select value={dificuldade} onChange={e => setDificuldade(e.target.value)}>
                        <option value="facil">Fácil</option>
                        <option value="medio">Médio</option>
                        <option value="dificil">Difícil</option>
                        <option value="todas">Todas</option>
                      </select>
                    </div>
                    <div>
                      <label>Quantidade</label>
                      <select value={quantidadePerguntas} onChange={e => setQuantidadePerguntas(Number(e.target.value))}>
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={15}>15</option>
                        <option value={20}>20</option>
                      </select>
                    </div>
                  </div>
                )}

                {usarPerguntasPersonalizadas && (
                  <div className="multiplayer-host-custom">
                    {perguntasPersonalizadas.map((p, idx) => (
                      <div key={idx} className="multiplayer-host-custom-item">
                        <input
                          type="text"
                          placeholder="Digite a pergunta"
                          value={p.texto}
                          onChange={(e) => atualizarPerguntaPersonalizada(idx, 'texto', e.target.value)}
                          className="multiplayer-custom-input"
                        />
                        {p.opcoes.map((opcao, optIdx) => (
                          <input
                            key={optIdx}
                            type="text"
                            placeholder={`Opção ${String.fromCharCode(65 + optIdx)}`}
                            value={opcao}
                            onChange={(e) => atualizarPerguntaPersonalizada(idx, 'opcao', e.target.value, optIdx)}
                            className="multiplayer-custom-input small"
                          />
                        ))}
                        <div className="multiplayer-custom-actions">
                          <select
                            value={p.respostaCorreta}
                            onChange={(e) => atualizarPerguntaPersonalizada(idx, 'respostaCorreta', e.target.value)}
                            className="multiplayer-custom-select"
                          >
                            {p.opcoes.map((_, optIdx) => (
                              <option key={optIdx} value={optIdx}>Resposta: {String.fromCharCode(65 + optIdx)}</option>
                            ))}
                          </select>
                          <input
                            type="number"
                            placeholder="Tempo (s)"
                            value={p.tempo}
                            onChange={(e) => atualizarPerguntaPersonalizada(idx, 'tempo', e.target.value)}
                            className="multiplayer-custom-input small"
                          />
                          <button className="multiplayer-custom-remove" onClick={() => removerPerguntaPersonalizada(idx)}>Remover</button>
                        </div>
                      </div>
                    ))}
                    <button className="multiplayer-custom-add" onClick={adicionarPerguntaPersonalizada}>+ Adicionar</button>
                  </div>
                )}

                {jogadoresFiltrados.length >= 2 ? (
                  <button className="multiplayer-btn-start" onClick={iniciarJogo}>
                    Iniciar ({jogadoresFiltrados.length} jogadores)
                  </button>
                ) : (
                  <button className="multiplayer-btn-start disabled" disabled>
                    Aguardando... ({jogadoresFiltrados.length}/2)
                  </button>
                )}
              </div>
            )}

            {!ehHost && (
              <div className="multiplayer-waiting-host">
                <h3>Aguardando host iniciar...</h3>
                <div className="multiplayer-loader"></div>
              </div>
            )}
          </div>
        </div>
      )}

      {aguardandoProxima && !ultimaPergunta && (
        <div className="multiplayer-next">
          <div className="multiplayer-next-content">
            <h3>Próxima pergunta em {countdownProxima}s</h3>
            <div className="multiplayer-next-ranking">
              <h4>Ranking atual</h4>
              {[...jogadoresFiltrados].sort((a, b) => b.pontuacao - a.pontuacao).map((j, idx) => (
                <div key={j.id} className="multiplayer-next-rank-item">
                  <span>{idx + 1}</span>
                  <span>{j.nickname}</span>
                  <span>{j.pontuacao} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {jogoIniciado && perguntaAtual && !aguardandoProxima && !perguntaEncerrada && (
        <div className="multiplayer-game">
          <div className="multiplayer-game-content">
            <div className="multiplayer-game-header">
              <span className="multiplayer-game-counter">
                Pergunta {salaAtual?.perguntaAtual}/{salaAtual?.perguntas?.length}
              </span>
              <div className={`multiplayer-game-timer ${tempoRestante <= 5 ? 'danger' : ''}`}>
                {tempoRestante}s
              </div>
            </div>

            {ehHost && perguntaNoTelao && (
              <div className="multiplayer-game-question host">
                <h2>{perguntaAtual.texto}</h2>
              </div>
            )}

            {!ehHost && !perguntaNoTelao && (
              <div className="multiplayer-game-question player">
                <h2>{perguntaAtual.texto}</h2>
              </div>
            )}

            {!ehHost && perguntaNoTelao && (
              <div className="multiplayer-game-look">
                <h2>Olhe para o telão!</h2>
                <p>A pergunta está na tela principal</p>
              </div>
            )}

            {ehHost && !perguntaNoTelao && (
              <div className="multiplayer-game-look host">
                <h2>Pergunta no dispositivo</h2>
                <p>Os jogadores estão vendo a pergunta nos celulares</p>
              </div>
            )}

            {!ehHost && (
              <div className="multiplayer-game-options">
                {perguntaAtual.opcoes.map((op: string, i: number) => (
                  <button key={i} className="multiplayer-game-option" onClick={() => responder(i)} disabled={!!feedback}>
                    <span className="multiplayer-game-option-letter">{String.fromCharCode(65 + i)}</span>
                    <span className="multiplayer-game-option-text">{op}</span>
                  </button>
                ))}
              </div>
            )}

            {!ehHost && feedback && (
              <div className={`multiplayer-game-feedback ${feedback.acertou ? 'success' : 'error'}`}>
                {feedback.mensagem}
              </div>
            )}

            {ehHost && (
              <div className="multiplayer-game-responses">
                <h3>Respostas ({jogadoresFiltrados.filter(j => j.respondeu).length}/{jogadoresFiltrados.length})</h3>
                {jogadoresFiltrados.map(j => (
                  <div key={j.id} className={`multiplayer-game-response ${j.respondeu ? 'done' : 'waiting'}`}>
                    <span>{j.nickname}</span>
                    <span>{j.respondeu ? 'Respondido' : 'Aguardando'}</span>
                  </div>
                ))}
              </div>
            )}

            {ehHost && (
              <div className="multiplayer-game-ranking">
                <h3>Pontuação ao vivo</h3>
                {[...jogadoresFiltrados].sort((a, b) => b.pontuacao - a.pontuacao).map((j, idx) => (
                  <div key={j.id} className="multiplayer-game-rank-item">
                    <span className="multiplayer-game-rank-pos">{idx + 1}</span>
                    <span className="multiplayer-game-rank-name">{j.nickname}</span>
                    <span className="multiplayer-game-rank-pts">{j.pontuacao} pts</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {jogoFinalizado && (
        <div className="multiplayer-result">
          <div className="multiplayer-result-content">
            <div className="multiplayer-result-trophy">🏆</div>
            <h2>Jogo Finalizado!</h2>
            <div className="multiplayer-result-ranking">
              {rankingFinal.map((j, i) => (
                <div key={j.id} className={`multiplayer-result-item ${i === 0 ? 'first' : ''}`}>
                  <span className="multiplayer-result-medal">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}º`}
                  </span>
                  <span className="multiplayer-result-name">{j.nickname}</span>
                  <span className="multiplayer-result-pts">{j.pontuacao} pts</span>
                </div>
              ))}
            </div>
            {ehHost && (
              <button className="multiplayer-btn-primary" onClick={jogarNovamente}>Jogar Novamente</button>
            )}
            <button className="multiplayer-btn-secondary" onClick={voltarHome}>Voltar</button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className={`multiplayer-app ${isDark ? 'theme-dark' : 'theme-light'}`}>
      <header className="multiplayer-header">
        <div className="multiplayer-header-content">
          <button className="multiplayer-btn-back" onClick={voltarHome}>
            <span className="btn-back-icon">←</span>
            <span>Voltar</span>
          </button>
          <h1 className="multiplayer-title">
            <span className="multiplayer-title-icon">👥</span>
            <span>Multiplayer</span>
          </h1>
          <button className="multiplayer-theme-toggle" onClick={toggleTheme}>
            {isDark ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {!modo ? (
        <div className="multiplayer-modes">
          <div className="multiplayer-mode-card" onClick={() => setModo('criar')}>
            <div className="multiplayer-mode-icon">🎮</div>
            <h3>Criar Sala</h3>
            <p>Crie e convide amigos</p>
            <span className="multiplayer-mode-arrow">→</span>
          </div>
          <div className="multiplayer-mode-card" onClick={() => setModo('entrar')}>
            <div className="multiplayer-mode-icon">🚪</div>
            <h3>Entrar em Sala</h3>
            <p>Digite o código</p>
            <span className="multiplayer-mode-arrow">→</span>
          </div>
        </div>
      ) : modo === 'criar' ? (
        <div className="multiplayer-room">
          <h2>Criar Sala</h2>
          <div className="multiplayer-room-config">
            <label>Onde as perguntas aparecem?</label>
            <div className="multiplayer-room-buttons">
              <button className={`multiplayer-room-btn ${perguntaNoTelao ? 'active' : ''}`} onClick={() => setPerguntaNoTelao(true)}>
                No telão
              </button>
              <button className={`multiplayer-room-btn ${!perguntaNoTelao ? 'active' : ''}`} onClick={() => setPerguntaNoTelao(false)}>
                No dispositivo
              </button>
            </div>
          </div>
          <button className="multiplayer-btn-primary" onClick={criarSala}>Criar Sala</button>
          <button className="multiplayer-btn-secondary" onClick={() => setModo(null)}>Voltar</button>
        </div>
      ) : modo === 'entrar' ? (
        <div className="multiplayer-room">
          <h2>Entrar na Sala</h2>
          <input
            type="text"
            placeholder="Código da sala"
            value={codigoSala}
            onChange={(e) => setCodigoSala(e.target.value.toUpperCase())}
            className="multiplayer-room-input"
          />
          <button className="multiplayer-btn-primary" onClick={entrarSala}>Entrar</button>
          <button className="multiplayer-btn-secondary" onClick={() => setModo(null)}>Voltar</button>
        </div>
      ) : null}
    </div>
  );
}