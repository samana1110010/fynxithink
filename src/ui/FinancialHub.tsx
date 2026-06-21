import React, { useState, useEffect } from 'react';
import { GameManager } from '../game/GameManager';
import type { Transaction, Loan, FinancialMistake, Business } from '../game/GameManager';
import './FinancialHub.css';

interface FinancialHubProps {
  onClose: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const FinancialHub: React.FC<FinancialHubProps> = ({ onClose, onOpenLesson }) => {
  const gm = GameManager.getInstance();
  const [activeTab, setActiveTab] = useState<'overview' | 'ledger' | 'credit' | 'mistakes' | 'investments' | 'startups' | 'achievements'>('overview');
  const [transactions, setTransactions] = useState<Transaction[]>([...gm.transactions]);
  const [loans, setLoans] = useState<Loan[]>([...gm.loans]);
  const [mistakes, setMistakes] = useState<FinancialMistake[]>([...gm.mistakes]);
  const [stats, setStats] = useState(gm.stats);
  const [netWorth, setNetWorth] = useState(gm.netWorth);
  const [businesses, setBusinesses] = useState<Business[]>([...gm.businesses]);
  const [achievements, setAchievements] = useState<string[]>([...gm.achievements]);
  
  // New Business state
  const [newBizName, setNewBizName] = useState('');
  const [newBizCapital, setNewBizCapital] = useState(15000);

  useEffect(() => {
    const interval = setInterval(() => {
      setTransactions([...gm.transactions]);
      setLoans([...gm.loans]);
      setMistakes([...gm.mistakes]);
      setStats({ ...gm.stats });
      setNetWorth({ ...gm.netWorth });
      setBusinesses([...gm.businesses]);
      setAchievements([...gm.achievements]);
    }, 500);
    return () => clearInterval(interval);
  }, [gm]);

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const getCreditScoreTier = (score: number) => {
    if (score >= 750) return { label: 'Excellent', color: '#10b981' };
    if (score >= 700) return { label: 'Good', color: '#3b82f6' };
    if (score >= 650) return { label: 'Fair', color: '#f59e0b' };
    return { label: 'Poor', color: '#ef4444' };
  };

  const totalNetWorth = netWorth.cash + netWorth.investments + netWorth.assets - netWorth.debt;
  const tier = getCreditScoreTier(stats.creditScore);

  // Passive Income & Expenses calculations
  const stockValue = gm.market.reduce((acc, stock) => acc + stock.sharesOwned * stock.price, 0);
  const monthlyDividends = stockValue * 0.005;
  const realEstateMonthly = ((gm as any).rentalIncome || 0) * 30;
  const businessDailyProfit = businesses.reduce((acc, b) => acc + (b.dailyRevenue - b.dailyWages), 0);
  const businessMonthly = businessDailyProfit * 30;
  const totalPassive = realEstateMonthly + businessMonthly + monthlyDividends;

  const baseRent = gm.chapter === 1 ? 3000 : 12000;
  const loanPayments = loans.reduce((acc, l) => acc + l.monthlyPayment, 0);
  const livingCost = 2000;
  const totalExpenses = baseRent + loanPayments + livingCost;

  const handleStartBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBizName.trim()) {
      gm.pushNotification("Please enter a valid startup name.", "danger");
      return;
    }
    if (stats.cash < newBizCapital) {
      gm.pushNotification("Insufficient cash for startup capital.", "danger");
      return;
    }
    gm.startBusiness(newBizName, newBizCapital);
    setNewBizName('');
    setBusinesses([...gm.businesses]);
  };

  // Spending category percentages
  const expenseCategories = transactions.filter(t => t.type === 'expense');
  const totalExpensesLogged = expenseCategories.reduce((acc, c) => acc + c.amount, 0);
  const categoryTotals: Record<string, number> = {};
  expenseCategories.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });

  return (
    <div className="financial-hub-overlay">
      <div className="financial-hub-window glass">
        <div className="hub-header">
          <div className="header-title">
            <span className="hub-logo">🌐</span>
            <h2>FYNX Financial Hub</h2>
            <span className="hub-badge text-muted">Secured Portal</span>
          </div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="hub-body">
          <aside className="hub-sidebar">
            <button className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
              📊 Portfolio Overview
            </button>
            <button className={`nav-item ${activeTab === 'ledger' ? 'active' : ''}`} onClick={() => setActiveTab('ledger')}>
              🧾 Income & Ledger
            </button>
            <button className={`nav-item ${activeTab === 'investments' ? 'active' : ''}`} onClick={() => setActiveTab('investments')}>
              📈 Asset Investments
            </button>
            <button className={`nav-item ${activeTab === 'startups' ? 'active' : ''}`} onClick={() => setActiveTab('startups')}>
              🏢 Startups Hub ({businesses.length})
            </button>
            <button className={`nav-item ${activeTab === 'credit' ? 'active' : ''}`} onClick={() => setActiveTab('credit')}>
              💳 Credit & Debt
            </button>
            <button className={`nav-item ${activeTab === 'mistakes' ? 'active' : ''}`} onClick={() => setActiveTab('mistakes')}>
              ⚠️ Mistakes Academy ({mistakes.length})
            </button>
            <button className={`nav-item ${activeTab === 'achievements' ? 'active' : ''}`} onClick={() => setActiveTab('achievements')}>
              🏆 Achievements ({achievements.length})
            </button>
            
            <div className="sidebar-footer">
              <div className="footer-label">CREDIT RATING</div>
              <div className="footer-value" style={{ color: tier.color }}>{stats.creditScore} - {tier.label}</div>
            </div>
          </aside>

          <main className="hub-content">
            {activeTab === 'overview' && (
              <div className="tab-pane">
                <h3 className="section-title">Net Worth Statement</h3>
                <div className="networth-hero">
                  <span className="label">ESTIMATED NET WORTH</span>
                  <h1 className="networth-value text-green">{formatMoney(totalNetWorth)}</h1>
                  <span className="as-of">Updated real-time</span>
                </div>

                {/* Net Worth Chart */}
                <div className="networth-chart-container glass" style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                  <h4 style={{ marginBottom: '8px' }}>Net Worth History (Last 30 Days)</h4>
                  {gm.netWorthHistory.length <= 1 ? (
                    <div className="empty-state text-muted" style={{ padding: '20px' }}>Analyzing financial trends... check back tomorrow.</div>
                  ) : (
                    <svg viewBox="0 0 500 120" className="networth-svg">
                      <defs>
                        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      {/* Grid Lines */}
                      <line x1="0" y1="20" x2="500" y2="20" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                      <line x1="0" y1="60" x2="500" y2="60" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                      <line x1="0" y1="100" x2="500" y2="100" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                      {/* Trendline */}
                      {(() => {
                        const min = Math.min(...gm.netWorthHistory) * 0.9;
                        const max = Math.max(...gm.netWorthHistory) * 1.1;
                        const range = max - min || 1;
                        const points = gm.netWorthHistory.map((val, idx) => {
                          const x = (idx / (gm.netWorthHistory.length - 1)) * 500;
                          const y = 110 - ((val - min) / range) * 90;
                          return { x, y };
                        });
                        const pathD = `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`;
                        const areaD = `${pathD} L ${points[points.length - 1].x},120 L ${points[0].x},120 Z`;
                        return (
                          <>
                            <path d={areaD} fill="url(#chartGrad)" />
                            <path d={pathD} fill="none" stroke="#10b981" strokeWidth="3" />
                            {points.map((p, i) => (
                              <circle key={i} cx={p.x} cy={p.y} r="3" fill="#3b82f6" />
                            ))}
                          </>
                        );
                      })()}
                    </svg>
                  )}
                </div>

                {/* Financial Freedom Gauge */}
                <div className="freedom-gauge-container glass" style={{ marginTop: '20px', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <h4 style={{ margin: 0 }}>Financial Freedom Gauge</h4>
                    <span className="streak-badge" style={{ background: '#10b981', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 600 }}>Streak: {gm.passiveIncomeStreakMonths} / 12 Months</span>
                  </div>
                  <div className="gauge-metrics" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div className="gauge-row" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                      <span>Monthly Passive Income</span>
                      <strong className="text-green">{formatMoney(totalPassive)}</strong>
                    </div>
                    <div className="gauge-row" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                      <span>Monthly Living Expenses</span>
                      <strong className="text-red">{formatMoney(totalExpenses)}</strong>
                    </div>
                  </div>
                  <div className="gauge-bar-outer" style={{ height: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px', overflow: 'hidden', marginTop: '10px' }}>
                    <div className="gauge-bar-inner" style={{ 
                      height: '100%', 
                      width: `${Math.min(100, (totalPassive / (totalExpenses || 1)) * 100)}%`,
                      background: totalPassive >= totalExpenses ? '#10b981' : '#f59e0b',
                      transition: 'width 0.5s ease-in-out'
                    }}></div>
                  </div>
                  <p className="text-muted" style={{ fontSize: '11px', marginTop: '8px', textAlign: 'center' }}>
                    Financial Freedom is achieved when monthly passive cash flow covers monthly expenses for 12 consecutive months.
                  </p>
                </div>

                <div className="asset-liability-split" style={{ marginTop: '20px' }}>
                  <div className="split-card assets-card">
                    <h4>Assets</h4>
                    <div className="split-row">
                      <span>Cash Accounts</span>
                      <span className="text-green">{formatMoney(netWorth.cash)}</span>
                    </div>
                    <div className="split-row">
                      <span>Market Investments</span>
                      <span className="text-green">{formatMoney(netWorth.investments)}</span>
                    </div>
                    <div className="split-row">
                      <span>Physical Assets (Property/Cars)</span>
                      <span className="text-green">{formatMoney(netWorth.assets)}</span>
                    </div>
                    <div className="total-row text-green">
                      <span>Total Assets</span>
                      <span>{formatMoney(netWorth.cash + netWorth.investments + netWorth.assets)}</span>
                    </div>
                  </div>

                  <div className="split-card liabilities-card">
                    <h4>Liabilities</h4>
                    <div className="split-row">
                      <span>Active Bank Loans</span>
                      <span className="text-red">{formatMoney(netWorth.debt)}</span>
                    </div>
                    <div className="split-row">
                      <span>Credit Card Balances</span>
                      <span className="text-red">₹0</span>
                    </div>
                    <div className="total-row text-red">
                      <span>Total Debt</span>
                      <span>{formatMoney(netWorth.debt)}</span>
                    </div>
                  </div>
                </div>

                <div className="dashboard-tips">
                  <h4>💡 Financial Coach Tip</h4>
                  <p>
                    {netWorth.cash < netWorth.debt 
                      ? "Your total debts exceed your cash reserves. Focus on paying down high-interest liabilities first to save on compounding interest fees."
                      : "Great job maintaining cash reserves! Consider building up your stock or real estate investments to generate passive returns."}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'ledger' && (
              <div className="tab-pane">
                <h3 className="section-title">Income & Expenses Ledger</h3>
                
                {/* Category Breakdown */}
                {totalExpensesLogged > 0 && (
                  <div className="category-breakdown-card glass" style={{ marginBottom: '24px', padding: '16px' }}>
                    <h4 style={{ marginTop: 0, marginBottom: '12px' }}>Expense Breakdown by Category</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {Object.entries(categoryTotals).map(([cat, amt]) => {
                        const pct = (amt / totalExpensesLogged) * 100;
                        return (
                          <div key={cat} className="category-bar-row">
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '3px' }}>
                              <span>{cat}</span>
                              <span>{formatMoney(amt)} ({pct.toFixed(0)}%)</span>
                            </div>
                            <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${pct}%`, background: '#3b82f6' }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="ledger-stats">
                  <div className="stat-box">
                    <span className="label">Monthly Cash Inflow</span>
                    <span className="value text-green">{formatMoney(gm.dailyDiff.income)}</span>
                  </div>
                  <div className="stat-box">
                    <span className="label">Monthly Expenses</span>
                    <span className="value text-red">{formatMoney(gm.dailyDiff.expenses)}</span>
                  </div>
                </div>

                <div className="transactions-list-container">
                  <h4>Transaction History</h4>
                  {transactions.length === 0 ? (
                    <div className="empty-state text-muted">No transactions logged in this billing cycle.</div>
                  ) : (
                    <table className="transactions-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Category</th>
                          <th>Type</th>
                          <th>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.slice().reverse().map((tx) => (
                          <tr key={tx.id}>
                            <td>Y{tx.year} M{tx.month} D{tx.day}</td>
                            <td>{tx.category}</td>
                            <td className={tx.type === 'income' ? 'text-green' : 'text-red'}>
                              {tx.type.toUpperCase()}
                            </td>
                            <td className={tx.type === 'income' ? 'text-green' : 'text-red'}>
                              {tx.type === 'income' ? '+' : '-'}{formatMoney(tx.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'investments' && (
              <div className="tab-pane">
                <h3 className="section-title">Asset Investments</h3>
                <div className="ledger-stats" style={{ marginBottom: '20px' }}>
                  <div className="stat-box">
                    <span className="label">Total Investments Value</span>
                    <span className="value text-green">{formatMoney(netWorth.investments)}</span>
                  </div>
                  <div className="stat-box">
                    <span className="label">Monthly Passive Return</span>
                    <span className="value text-green">{formatMoney(totalPassive)}</span>
                  </div>
                </div>

                {/* Stock Tickers portfolio */}
                <div className="investment-section glass" style={{ padding: '16px', marginBottom: '20px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)' }}>
                  <h4 style={{ marginTop: 0 }}>Stock Portfolio</h4>
                  {gm.market.filter(s => s.sharesOwned > 0).length === 0 ? (
                    <div className="empty-state text-muted" style={{ padding: '20px 0' }}>No stock shares owned. Visit City Bank to purchase stocks.</div>
                  ) : (
                    <table className="transactions-table">
                      <thead>
                        <tr>
                          <th>Ticker</th>
                          <th>Company</th>
                          <th>Shares Owned</th>
                          <th>Market Price</th>
                          <th>Holdings Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {gm.market.filter(s => s.sharesOwned > 0).map(s => (
                          <tr key={s.symbol}>
                            <td><strong>{s.symbol}</strong></td>
                            <td>{s.name}</td>
                            <td>{s.sharesOwned.toFixed(2)}</td>
                            <td>{formatMoney(s.price)}</td>
                            <td className="text-green">{formatMoney(s.sharesOwned * s.price)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Real Estate Flats */}
                <div className="investment-section glass" style={{ padding: '16px', marginBottom: '20px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)' }}>
                  <h4 style={{ marginTop: 0 }}>Real Estate Holdings</h4>
                  {((gm as any).rentalIncome || 0) === 0 ? (
                    <div className="empty-state text-muted" style={{ padding: '20px 0' }}>No residential properties owned. Visit the Broker to invest.</div>
                  ) : (
                    <div className="property-card" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(255,255,255,0.04)', borderRadius: '8px' }}>
                      <div>
                        <strong>Commercial Rental Flat</strong>
                        <div className="text-muted" style={{ fontSize: '12px', marginTop: '4px' }}>Yielding steady passive rental cash flow.</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span className="text-green" style={{ fontWeight: 600 }}>+{formatMoney(((gm as any).rentalIncome || 0) * 30)} / month</span>
                        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>Assigned Asset value: ₹25,000</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'startups' && (
              <div className="tab-pane">
                <h3 className="section-title">Startups & Business Hub</h3>
                
                {gm.mode === 'career' && gm.chapter < 4 ? (
                  <div className="empty-state text-muted" style={{ padding: '60px 20px' }}>
                    <span className="icon" style={{ fontSize: '50px' }}>🔒</span>
                    <h4>Entrepreneurship Locked</h4>
                    <p style={{ marginTop: '8px' }}>Startups Hub unlocks in Chapter 4: Entrepreneur Life. Upgrade your knowledge, build credit, and secure your career first!</p>
                  </div>
                ) : (
                  <div>
                    {/* Founder tool */}
                    <div className="start-business-form glass" style={{ padding: '16px', marginBottom: '20px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)' }}>
                      <h4 style={{ marginTop: 0, marginBottom: '12px' }}>Found a New Startup</h4>
                      <form onSubmit={handleStartBusiness} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ display: 'flex', gap: '12px' }}>
                          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '11px', color: '#94a3b8' }}>BUSINESS NAME</label>
                            <input 
                              type="text" 
                              placeholder="e.g. Acme Tech, GreenGlow Cafe" 
                              value={newBizName} 
                              onChange={(e) => setNewBizName(e.target.value)} 
                              style={{ 
                                padding: '10px', 
                                background: 'rgba(15,23,42,0.6)', 
                                border: '1px solid rgba(255,255,255,0.1)', 
                                borderRadius: '6px',
                                color: 'white',
                                outline: 'none'
                              }}
                            />
                          </div>
                          <div style={{ width: '180px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '11px', color: '#94a3b8' }}>CAPITAL (₹10k - ₹30k)</label>
                            <input 
                              type="number" 
                              min="10000" 
                              max="30000"
                              value={newBizCapital}
                              onChange={(e) => setNewBizCapital(Number(e.target.value))}
                              style={{ 
                                padding: '10px', 
                                background: 'rgba(15,23,42,0.6)', 
                                border: '1px solid rgba(255,255,255,0.1)', 
                                borderRadius: '6px',
                                color: 'white',
                                outline: 'none'
                              }}
                            />
                          </div>
                        </div>
                        <button type="submit" className="repay-early-btn" style={{ background: '#3b82f6' }}>
                          🚀 Launch Startup (Invest Startup Capital)
                        </button>
                      </form>
                    </div>

                    {/* Active Businesses list */}
                    <div className="businesses-list">
                      <h4 style={{ marginBottom: '12px' }}>Active Startup Businesses</h4>
                      {businesses.length === 0 ? (
                        <div className="empty-state text-muted" style={{ padding: '20px' }}>No active businesses owned. Found one above to get started!</div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {businesses.map((biz) => {
                            const dailyProfit = biz.dailyRevenue - biz.dailyWages;
                            return (
                              <div key={biz.id} className="loan-card glass" style={{ borderLeft: '4px solid #3b82f6', background: 'rgba(255,255,255,0.03)' }}>
                                <div className="loan-card-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <div>
                                    <h5 style={{ fontSize: '16px', margin: 0 }}>{biz.name}</h5>
                                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>Marketing Campaign Level: {biz.marketingLevel}</span>
                                  </div>
                                  <span className={`interest-badge ${dailyProfit >= 0 ? 'text-green' : 'text-red'}`} style={{ 
                                    background: dailyProfit >= 0 ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', 
                                    color: dailyProfit >= 0 ? '#10b981' : '#ef4444',
                                    padding: '2px 8px',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    fontWeight: 600
                                  }}>
                                    {dailyProfit >= 0 ? '+' : ''}{formatMoney(dailyProfit)} / Day Profit
                                  </span>
                                </div>
                                <div className="loan-card-body" style={{ margin: '8px 0', display: 'flex', gap: '16px' }}>
                                  <div className="loan-metric">
                                    <span>Employees</span>
                                    <span className="val">{biz.employees} workers</span>
                                  </div>
                                  <div className="loan-metric">
                                    <span>Daily Revenue</span>
                                    <span className="val text-green">{formatMoney(biz.dailyRevenue)}</span>
                                  </div>
                                  <div className="loan-metric">
                                    <span>Daily Wages paid</span>
                                    <span className="val text-red">{formatMoney(biz.dailyWages)}</span>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                                  <button className="academy-link-btn" style={{ flex: 1 }} onClick={() => {
                                    gm.hireEmployee(biz.id);
                                    setBusinesses([...gm.businesses]);
                                  }}>
                                    ➕ Hire Worker (Wages +₹800/d)
                                  </button>
                                  <button className="academy-link-btn" style={{ flex: 1, color: '#ef4444' }} onClick={() => {
                                    gm.fireEmployee(biz.id);
                                    setBusinesses([...gm.businesses]);
                                  }}>
                                    ➖ Lay Off Worker
                                  </button>
                                  <button className="academy-link-btn" style={{ flex: 1, borderColor: '#f59e0b', color: '#f59e0b' }} onClick={() => {
                                    gm.runMarketing(biz.id);
                                    setBusinesses([...gm.businesses]);
                                  }}>
                                    📢 Run Marketing (-₹1,500)
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'credit' && (
              <div className="tab-pane">
                <h3 className="section-title">Credit Analysis & Debt Profiles</h3>
                
                <div className="credit-score-card">
                  <div className="score-radial">
                    <div className="score-number" style={{ color: tier.color }}>{stats.creditScore}</div>
                    <div className="score-label" style={{ color: tier.color }}>{tier.label} Rating</div>
                  </div>
                  <div className="score-details">
                    <h4>What is affecting your score?</h4>
                    <ul>
                      <li><strong>Payment History:</strong> {mistakes.some(m => m.lessonId === 'late_rent') ? '⚠️ Late payments logged' : '✓ 100% On-time'}</li>
                      <li><strong>Debt-to-Income:</strong> {netWorth.debt > 20000 ? '⚠️ High Leverage' : '✓ Healthy'}</li>
                      <li><strong>Credit Mix:</strong> Standard Installment Loans</li>
                    </ul>
                  </div>
                </div>

                <div className="loans-list-section">
                  <h4>Outstanding Loans</h4>
                  {loans.length === 0 ? (
                    <div className="empty-state text-green">✓ You have no outstanding loans or debts. Excellent liability management!</div>
                  ) : (
                    <div className="loans-grid">
                      {loans.map((loan) => (
                        <div key={loan.id} className="loan-card glass">
                          <div className="loan-card-header">
                            <h5>Bank Installment Loan</h5>
                            <span className="interest-badge">{loan.interestRate}% Interest</span>
                          </div>
                          <div className="loan-card-body">
                            <div className="loan-metric">
                              <span>Remaining Balance</span>
                              <span className="val text-red">{formatMoney(loan.remainingAmount)}</span>
                            </div>
                            <div className="loan-metric">
                              <span>Monthly Payment</span>
                              <span className="val">{formatMoney(loan.monthlyPayment)}</span>
                            </div>
                            <div className="loan-metric">
                              <span>Terms Paid</span>
                              <span className="val">{loan.monthsPaid} / {loan.termMonths} Months</span>
                            </div>
                          </div>
                          <button className="repay-early-btn" onClick={() => {
                            if (gm.stats.cash >= loan.remainingAmount) {
                              gm.modifyStat('cash', -loan.remainingAmount, 'Loan Prepayment');
                              loan.remainingAmount = 0;
                              gm.netWorth.debt = gm.loans.reduce((acc, curr) => acc + curr.remainingAmount, 0);
                              gm.pushNotification("Loan fully prepaid! Credit rating increased.", "success");
                              gm.modifyStat('creditScore', 15);
                            } else {
                              gm.pushNotification("Not enough cash to prepay loan.", "danger");
                            }
                          }}>
                            Prepay Loan ({formatMoney(loan.remainingAmount)})
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'mistakes' && (
              <div className="tab-pane">
                <h3 className="section-title">Mistakes Academy</h3>
                <p className="text-muted" style={{ marginBottom: '16px' }}>Making mistakes is part of learning. Click on any mistake card to analyze why it happened and how professional wealth builders avoid it.</p>

                {mistakes.length === 0 ? (
                  <div className="empty-state text-green">
                    <span className="icon">🏆</span>
                    <h4>Clean Record!</h4>
                    <p>You haven't made any financial mistakes yet. Keep up the disciplined capital management!</p>
                  </div>
                ) : (
                  <div className="mistakes-list">
                    {mistakes.map((mistake) => (
                      <div key={mistake.id} className="mistake-item glass" style={{ borderLeft: '4px solid #ef4444' }}>
                        <div className="mistake-meta" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span className="mistake-date">{mistake.date}</span>
                          <span className="mistake-impact text-red" style={{ fontWeight: 600, color: '#ef4444' }}>Capital Impact: -{formatMoney(mistake.cost)}</span>
                        </div>
                        <h4 style={{ color: '#ef4444', fontSize: '16px', fontWeight: 600, margin: '0 0 8px 0' }}>{mistake.title}</h4>
                        <p style={{ color: '#e2e8f0', fontSize: '13px', margin: '0 0 12px 0' }}><strong>Brief:</strong> {mistake.description}</p>
                        
                        {/* What / Why / How details */}
                        <div className="mistake-explanations glass" style={{ padding: '12px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', margin: '12px 0', fontSize: '12px' }}>
                          <div style={{ marginBottom: '8px' }}>
                            <strong style={{ color: '#f8fafc' }}>🔍 WHAT HAPPENED:</strong>
                            <p style={{ margin: '2px 0 0 0', color: '#cbd5e1' }}>{mistake.whatHappened}</p>
                          </div>
                          <div style={{ marginBottom: '8px' }}>
                            <strong style={{ color: '#f59e0b' }}>💡 WHY IT HAPPENED:</strong>
                            <p style={{ margin: '2px 0 0 0', color: '#cbd5e1' }}>{mistake.whyItHappened}</p>
                          </div>
                          <div>
                            <strong style={{ color: '#10b981' }}>🛡️ HOW PROFESSIONALS AVOID IT:</strong>
                            <p style={{ margin: '2px 0 0 0', color: '#cbd5e1' }}>{mistake.professionalAvoidance}</p>
                          </div>
                        </div>

                        <button className="academy-link-btn" onClick={() => onOpenLesson(mistake.lessonId)}>
                          📖 Launch Lesson Academy Simulator
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'achievements' && (
              <div className="tab-pane">
                <h3 className="section-title">Unlocked Credentials & Achievements</h3>
                <p className="text-muted">Earn milestones throughout your career journey as you unlock financial security.</p>
                {achievements.length === 0 ? (
                  <div className="empty-state text-muted" style={{ padding: '40px' }}>No achievements unlocked yet. Keep working on your chapter objectives!</div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    {achievements.map((name, i) => (
                      <div key={i} className="glass" style={{ padding: '16px', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.3)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '32px' }}>🏆</span>
                        <div>
                          <strong style={{ display: 'block', fontSize: '15px', color: '#f59e0b' }}>{name}</strong>
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>Milestone achieved successfully</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
