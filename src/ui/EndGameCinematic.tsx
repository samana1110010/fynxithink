import React from 'react';
import type { PlayerStats } from '../game/GameManager';
import './EndGameCinematic.css';

interface EndGameProps {
  stats: PlayerStats;
  history: string[];
  netWorth: number;
}

export const EndGameCinematic: React.FC<EndGameProps> = ({ stats, history, netWorth }) => {
  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const getEndingMessage = () => {
    if (netWorth > 100000 && stats.creditScore >= 750) {
      return "You built an excellent credit rating and massive wealth. You are a financial master!";
    }
    if (stats.creditScore < 600) {
      return "Your credit score plummeted. High-interest debt and defaults have crippled your financial future.";
    }
    if (stats.knowledge > 80 && netWorth > 50000) {
      return "Your focus on education and smart investments built a sustainable financial foundation.";
    }
    if (netWorth < 10000) {
      return "You struggled to build assets and ended up financially vulnerable in the city.";
    }
    return "You survived the initial grind of the city, achieving a balanced portfolio.";
  };

  return (
    <div className="cinematic-overlay animate-fade-in interactive">
      <div className="cinematic-content">
        <h1 className="cinematic-title">Career Simulation Concluded...</h1>
        
        <div className="summary-section">
          <h2>Final Status</h2>
          <div className="summary-stats">
            <div className="s-item"><span>Total Net Worth:</span> <span className="s-val text-green">{formatMoney(netWorth)}</span></div>
            <div className="s-item"><span>Liquid Cash:</span> <span className="s-val text-green">{formatMoney(stats.cash)}</span></div>
            <div className="s-item"><span>Credit Score:</span> <span className="s-val text-blue">{stats.creditScore}</span></div>
            <div className="s-item"><span>Reputation:</span> <span className="s-val text-purple">{stats.reputation}/100</span></div>
            <div className="s-item"><span>Knowledge:</span> <span className="s-val text-orange">{stats.knowledge}/100</span></div>
          </div>
        </div>

        <div className="summary-section message-section">
          <h2>The Verdict</h2>
          <p className="verdict-message">"{getEndingMessage()}"</p>
        </div>

        <div className="summary-section history-section">
          <h2>Major Decisions</h2>
          <ul className="decision-list">
            {history.slice(-5).map((decision, i) => (
              <li key={i}>{decision}</li>
            ))}
          </ul>
        </div>

        <button className="btn btn-primary mt-4" onClick={() => window.location.reload()}>
          Play Again
        </button>
      </div>
    </div>
  );
};
