import { useState, useEffect } from 'react';
import type { Estadio } from '../../services/estadiosService';
import './EstadiosModal.css';

interface EstadiosModalProps {
  titulo: string;
  estadios: Estadio[];
  onClose: () => void;
}

export function EstadiosModal({ titulo, estadios, onClose }: EstadiosModalProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300);
  };

  return (
    <div className={`modal-overlay ${visible ? 'visible' : ''}`} onClick={handleClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{titulo}</h2>
          <button className="modal-close" onClick={handleClose}>✕</button>
        </div>
        <div className="modal-content">
          {estadios.map(estadio => (
            <div key={estadio.id} className="estadio-card">
              <img 
                src={estadio.imagemUrl} 
                alt={estadio.nome} 
                className="estadio-img"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://placehold.co/800x400/1a2a4a/FFD700?text=Est%C3%A1dio';
                }}
              />
              <div className="estadio-body">
                <h3>{estadio.nome}</h3>
                <p className="estadio-local">
                  📍 {estadio.cidade}, {estadio.pais}
                </p>
                <div className="estadio-capacidade">
                  🏟️ <strong>Capacidade:</strong> {estadio.capacidade.toLocaleString()} pessoas
                </div>
                <p className="estadio-descricao">{estadio.descricao}</p>
                <div className="estadio-curiosidade">
                  💡 <strong>Curiosidade:</strong> {estadio.curiosidade}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}