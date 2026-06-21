import React from 'react';
import type { DailyDiff } from '../game/GameManager';
import './DaySummaryModal.css';

interface DaySummaryProps {
  diff: DailyDiff;
  message: string;
  onClose: () => void;
}

export const DaySummaryModal: React.FC<DaySummaryProps> = ({ diff, message, onClose }) => {
  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const getStatClass = (val: number, inverse = false) => {
    if (val === 0) return 'text-muted';
    if (inverse) return val > 0 ? 'text-red' : 'text-green';
    return val > 0 ? 'text-green' : 'text-red';
  };

  return (
    <div className="summary-overlay">
      <div className="summary-card glass animate-fade-in interactive">
        <h2 className="summary-title">Day Complete</h2>
        <p className="summary-message">{message}</p>

        <div className="summary-grid">
          <div className="s-row">
            <span>Income Earned:</span>
            <span className="text-green">{formatMoney(diff.income)}</span>
          </div>
          <div className="s-row">
            <span>Expenses:</span>
            <span className="text-red">-{formatMoney(diff.expenses)}</span>
          </div>
          <div className="s-row">
            <span>Investment Change:</span>
            <span className={getStatClass(diff.investmentChange)}>{formatMoney(diff.investmentChange)}</span>
          </div>
          <div className="s-divider"></div>
          <div className="s-row total-row">
            <span>Net Worth Change:</span>
            <span className={getStatClass(diff.netWorthChange)}>{formatMoney(diff.netWorthChange)}</span>
          </div>
        </div>

        <button className="btn btn-primary mt-4" onClick={onClose}>Continue to Next Day</button>
      </div>
    </div>
  );
};
