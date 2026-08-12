import { useState, useEffect } from 'react';
import type { Estadio } from '../../services/estadiosService';
import './EstadiosModal.css';

interface EstadiosModalProps {
  isOpen: boolean;
  titulo: string;
  estadios: Estadio[];
  onClose: () => void;
  isDark: boolean;
}

export function EstadiosModal({ isOpen, titulo, estadios, onClose, isDark }: EstadiosModalProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setVisible(true);
      document.body.style.overflow = 'hidden';
    } else {
      setVisible(false);
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300);
  };

  if (!isOpen && !visible) {
    return null;
  }

  return (
    <div
      className={`modal ${isDark ? 'modal-dark' : 'modal-light'} ${visible ? 'modal-open' : ''}`}
      onClick={handleClose}
    >
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-icon">◈</span>
            <h2>{titulo}</h2>
          </div>
          <button className="modal-close" onClick={handleClose}>
            <span>✕</span>
          </button>
        </div>

        <div className="modal-body">
          <div className="modal-grid">
            {estadios.map((estadio, index) => (
              <div
                key={estadio.id}
                className="estadio-card"
                style={{ animationDelay: `${index * 0.04}s` }}
              >
                <div className="estadio-image-wrap">
                  <img
                    src={estadio.imagemUrl}
                    alt={estadio.nome}
                    className="estadio-image"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%231a1a2e"/%3E%3Ctext x="200" y="150" font-family="sans-serif" font-size="40" text-anchor="middle" fill="%2300ffc8" opacity="0.3"%3E🏟️%3C/text%3E%3C/svg%3E';
                    }}
                  />
                  <div className="estadio-badge">
                    <span>◈ {estadio.capacidade.toLocaleString()}</span>
                  </div>
                </div>

                <div className="estadio-info">
                  <h3 className="estadio-name">{estadio.nome}</h3>

                  <div className="estadio-location">
                    <span className="loc-icon">◈</span>
                    <span>{estadio.cidade}, {estadio.pais}</span>
                  </div>

                  <p className="estadio-desc">{estadio.descricao}</p>

                  <div className="estadio-fact">
                    <span className="fact-icon">✦</span>
                    <span className="fact-text">{estadio.curiosidade}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}