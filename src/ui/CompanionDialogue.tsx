import { useEffect } from 'react';
import type { CompanionMessage } from '../game/GameManager';
import './CompanionDialogue.css';

interface Props {
  message: CompanionMessage | null;
  onClear: () => void;
}

export function CompanionDialogue({ message, onClear }: Props) {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        onClear();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message, onClear]);

  if (!message) return null;

  // Render emotional SVG Face
  const renderFace = (emotion: 'happy' | 'worry' | 'neutral' | 'angry') => {
    let mouthD = "M 25,65 Q 50,80 75,65"; // Smile
    let eyebrowLeftD = "M 25,35 Q 35,30 45,35";
    let eyebrowRightD = "M 55,35 Q 65,30 75,35";
    let faceColor = "url(#happyGrad)";

    if (emotion === 'worry') {
      mouthD = "M 35,65 Q 50,60 65,65"; // Worried straight-ish line
      eyebrowLeftD = "M 25,30 Q 35,38 45,35"; // Worried slant up
      eyebrowRightD = "M 55,35 Q 65,38 75,30";
      faceColor = "url(#worryGrad)";
    } else if (emotion === 'angry') {
      mouthD = "M 30,75 Q 50,60 70,75"; // Frown
      eyebrowLeftD = "M 25,38 Q 35,30 45,42"; // Angry slant down
      eyebrowRightD = "M 55,42 Q 65,30 75,38";
      faceColor = "url(#angryGrad)";
    } else if (emotion === 'neutral') {
      mouthD = "M 35,65 L 65,65"; // Flat line
      faceColor = "url(#neutralGrad)";
    }

    return (
      <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="happyGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="worryGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="angryGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id="neutralGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>

        {/* Face Background */}
        <circle cx="50" cy="50" r="45" fill={faceColor} stroke="rgba(255,255,255,0.2)" strokeWidth="2" />

        {/* Eyebrows */}
        <path d={eyebrowLeftD} stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
        <path d={eyebrowRightD} stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />

        {/* Eyes */}
        <circle cx="35" cy="48" r="5" fill="#1e293b" />
        <circle cx="65" cy="48" r="5" fill="#1e293b" />
        <circle cx="37" cy="46" r="1.5" fill="#ffffff" />
        <circle cx="67" cy="46" r="1.5" fill="#ffffff" />

        {/* Mouth */}
        <path d={mouthD} stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none" />
      </svg>
    );
  };

  return (
    <div className={`companion-dialogue-container emotion-${message.emotion}`}>
      <div className="companion-bubble">
        <div className="companion-name">Fin-Bot Advice</div>
        <div className="companion-text">{message.text}</div>
      </div>
      <div className="companion-avatar">
        {renderFace(message.emotion)}
      </div>
    </div>
  );
}
