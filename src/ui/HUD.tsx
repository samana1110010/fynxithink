import React, { useEffect, useState } from 'react';
import { GameManager } from '../game/GameManager';
import type { PlayerStats, GameTime } from '../game/GameManager';
import './HUD.css';

interface HUDProps {
  onOpenFinancialHub: () => void;
}

export const HUD: React.FC<HUDProps> = ({ onOpenFinancialHub }) => {
  const gm = GameManager.getInstance();
  const [stats, setStats] = useState<PlayerStats>(gm.stats);
  const [time, setTime] = useState<GameTime>(gm.time);

  useEffect(() => {
    const interval = setInterval(() => {
      setStats({ ...gm.stats });
      setTime({ ...gm.time });
    }, 100);
    return () => clearInterval(interval);
  }, [gm]);

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const getCreditScoreColor = (score: number) => {
    if (score >= 750) return '#10b981';
    if (score >= 700) return '#3b82f6';
    if (score >= 650) return '#f59e0b';
    return '#ef4444';
  };

  const totalNetWorth = gm.calculateTotalNetWorth();

  const getChapterName = (chap: number) => {
    switch (chap) {
      case 1: return "Student Life";
      case 2: return "First Job";
      case 3: return "Investor Life";
      case 4: return "Entrepreneur Life";
      case 5: return "Wealth Builder";
      default: return "Financial Freedom";
    }
  };

  return (
    <div className="hud-container glass">
      <div className="hud-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span className="mode-badge" style={{ fontSize: '11px', fontWeight: 600, color: '#f59e0b' }}>
            {gm.mode === 'career' ? `CHAPTER ${gm.chapter}: ${getChapterName(gm.chapter)}` : 'SANDBOX MODE'}
          </span>
          {gm.mode === 'career' && gm.chapter === 5 && (
            <span style={{ fontSize: '10px', background: '#10b981', padding: '2px 6px', borderRadius: '8px', color: 'white', fontWeight: 600 }}>
              Streak: {gm.passiveIncomeStreakMonths}/12m
            </span>
          )}
        </div>
        
        <div className="progress-bar-container" style={{ height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden', margin: '4px 0 10px 0' }}>
          <div style={{ height: '100%', width: `${(time.day / 30) * 100}%`, background: '#3b82f6', transition: 'width 0.3s ease' }}></div>
        </div>

        <div className="time-display">
          <h2>Year {time.year}, Month {time.month}, Day {time.day}</h2>
          <div className="hour-display">{time.hour.toString().padStart(2, '0')}:00</div>
        </div>
        
        <div className="cash-display" style={{ marginTop: '12px' }}>
          <span className="hud-metric-lbl">AVAILABLE CASH</span>
          <h1 style={{ color: '#10b981', margin: '4px 0 0', fontSize: '1.8rem' }}>{formatMoney(stats.cash)}</h1>
        </div>
        
        <div className="networth-display" style={{ marginTop: '8px' }}>
          <span className="hud-metric-lbl">NET WORTH</span>
          <h2 style={{ color: '#3b82f6', margin: '2px 0 0', fontSize: '1.3rem', fontWeight: 700 }}>{formatMoney(totalNetWorth)}</h2>
        </div>
      </div>
      
      <div className="hud-divider"></div>

      <div className="stats-grid-financial">
        <div className="hud-metric-row">
          <span>Credit Score</span>
          <strong style={{ color: getCreditScoreColor(stats.creditScore) }}>{stats.creditScore}</strong>
        </div>
        <div className="hud-metric-row">
          <span>Reputation</span>
          <strong>{stats.reputation}/100</strong>
        </div>
        <div className="hud-metric-row">
          <span>Knowledge</span>
          <strong>{stats.knowledge}/100</strong>
        </div>
      </div>

      <button className="hub-trigger-btn" onClick={onOpenFinancialHub}>
        📱 Financial Hub
      </button>
    </div>
  );
};

