import React, { useState } from 'react';
import { LESSONS_DB } from '../game/GameManager';
import './AcademyLessons.css';

interface AcademyLessonsProps {
  lessonId: string;
  onClose: () => void;
}

export const AcademyLessons: React.FC<AcademyLessonsProps> = ({ lessonId, onClose }) => {
  const lesson = LESSONS_DB[lessonId];
  
  // Interactive Simulator State
  const [principal, setPrincipal] = useState(10000);
  const [rate, setRate] = useState(12); // Annual interest rate in %
  const [years, setYears] = useState(5);

  if (!lesson) {
    return (
      <div className="academy-overlay">
        <div className="academy-window glass">
          <div className="academy-header">
            <h2>Lesson Not Found</h2>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
          <div className="academy-body text-center">
            <p>The requested lesson could not be loaded.</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculations
  
  // Compound calculations
  const calculatedCompoundRepayment = principal * Math.pow(1 + rate / 100, years);
  const interestEarnedOrPaid = calculatedCompoundRepayment - principal;
  
  // Monthly amortization calculation (assuming monthly repayments)
  const monthlyRate = (rate / 12) / 100;
  const totalMonths = years * 12;
  const monthlyPayment = monthlyRate > 0 
    ? (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1)
    : principal / totalMonths;

  return (
    <div className="academy-overlay">
      <div className="academy-window glass">
        <div className="academy-header">
          <div className="header-title">
            <span className="academy-icon">🎓</span>
            <h2>FYNX Academy: {lesson.title}</h2>
          </div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="academy-body">
          <section className="lesson-info">
            <div className="lesson-summary-card">
              <h4>Overview</h4>
              <p>{lesson.summary}</p>
            </div>

            <div className="lesson-detail">
              <h3>Core Financial Concept</h3>
              <p>{lesson.concept}</p>
              
              <div className="formula-box glass">
                <span className="formula-label">Mathematical Relationship:</span>
                <code className="formula-code">{lesson.formula}</code>
              </div>

              <h3>In-Game Example</h3>
              <p className="example-text">{lesson.example}</p>
            </div>
          </section>

          <section className="lesson-simulator">
            <h3>🔬 Interactive Capital Simulator</h3>
            <p className="sim-intro text-muted">Adjust the parameters to visually see how numbers compound and affect cash flow over time.</p>

            <div className="simulator-controls">
              <div className="control-group">
                <label>Principal Amount (₹): <strong>{principal.toLocaleString('en-IN')}</strong></label>
                <input 
                  type="range" 
                  min="1000" 
                  max="50000" 
                  step="1000"
                  value={principal} 
                  onChange={(e) => setPrincipal(Number(e.target.value))} 
                />
              </div>

              <div className="control-group">
                <label>Annual Interest Rate (%): <strong>{rate}%</strong></label>
                <input 
                  type="range" 
                  min="1" 
                  max="36" 
                  step="1"
                  value={rate} 
                  onChange={(e) => setRate(Number(e.target.value))} 
                />
              </div>

              <div className="control-group">
                <label>Duration: <strong>{years} Years</strong> ({totalMonths} months)</label>
                <input 
                  type="range" 
                  min="1" 
                  max="15" 
                  step="1"
                  value={years} 
                  onChange={(e) => setYears(Number(e.target.value))} 
                />
              </div>
            </div>

            <div className="simulator-results glass">
              <div className="results-grid">
                <div className="result-card">
                  <span className="label">Monthly Repayment</span>
                  <h4 className="value text-red">₹{monthlyPayment.toFixed(0)}</h4>
                  <span className="subtext">For amortized loans</span>
                </div>
                
                <div className="result-card">
                  <span className="label">Compounded Total</span>
                  <h4 className="value text-orange">₹{calculatedCompoundRepayment.toFixed(0)}</h4>
                  <span className="subtext">Principal + Compound Interest</span>
                </div>

                <div className="result-card">
                  <span className="label">Interest Cost/Growth</span>
                  <h4 className="value text-blue">₹{interestEarnedOrPaid.toFixed(0)}</h4>
                  <span className="subtext">Total cost of interest</span>
                </div>
              </div>

              <div className="simulator-comparison">
                <div className="comp-bar-container">
                  <div className="comp-bar-label">
                    <span>Principal: ₹{principal.toLocaleString('en-IN')}</span>
                    <span>Interest: ₹{interestEarnedOrPaid.toFixed(0)}</span>
                  </div>
                  <div className="comp-bar">
                    <div className="bar-fill principal-fill" style={{ width: `${(principal / calculatedCompoundRepayment) * 100}%` }} />
                    <div className="bar-fill interest-fill" style={{ width: `${(interestEarnedOrPaid / calculatedCompoundRepayment) * 100}%` }} />
                  </div>
                </div>
                <p className="simulator-tip text-muted">
                  {rate >= 15 
                    ? "⚠️ Notice how at high interest rates, the interest paid exceeds or matches the initial borrowed capital! This is a typical debt trap." 
                    : "✓ At lower interest rates, debt is much more manageable. Use low-interest leverage wisely for cash-flowing investments."}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
