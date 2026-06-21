import React, { useEffect, useState } from 'react';
import { GameManager } from '../game/GameManager';
import type { PlayerStats, GameTime, PlayerProfile, NetWorth, Objective, GameNotification } from '../game/GameManager';
import './ProfileModal.css';

interface ProfileModalProps {
  onClose: () => void;
  onOpenFinancialHub?: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ onClose, onOpenFinancialHub }) => {
  const gm = GameManager.getInstance();

  // Component state pulling from GameManager
  const [stats, setStats] = useState<PlayerStats>({ ...gm.stats });
  const [time, setTime] = useState<GameTime>({ ...gm.time });
  const [profile, setProfile] = useState<PlayerProfile>({ ...gm.profile });
  const [netWorth, setNetWorth] = useState<NetWorth>({ ...gm.netWorth });
  const [objectives, setObjectives] = useState<Objective[]>([...gm.objectives]);
  const [notifications, setNotifications] = useState<GameNotification[]>([...gm.notifications]);

  // Edit fields state
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age.toString());
  const [occupation, setOccupation] = useState(profile.occupation);
  const [isEditing, setIsEditing] = useState(false);

  // Active tab state
  const [activeTab, setActiveTab] = useState<'profile' | 'networth' | 'objectives' | 'notifications'>('profile');

  useEffect(() => {
    const interval = setInterval(() => {
      setStats({ ...gm.stats });
      setTime({ ...gm.time });
      setProfile({ ...gm.profile });
      setNetWorth({ ...gm.netWorth });
      setObjectives([...gm.objectives]);
      setNotifications([...gm.notifications]);
    }, 200);

    return () => clearInterval(interval);
  }, [gm]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAge = parseInt(age.toString()) || profile.age;
    gm.updateProfile(name, parsedAge, occupation);
    setIsEditing(false);
  };

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const getCreditScoreColor = (score: number) => {
    if (score >= 750) return '#10b981';
    if (score >= 700) return '#3b82f6';
    if (score >= 650) return '#f59e0b';
    return '#ef4444';
  };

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

  const totalNetWorth = netWorth.cash + netWorth.investments + netWorth.assets - netWorth.debt;

  return (
    <div className="profile-modal-overlay">
      <div className="profile-modal-content glass animate-fade-in">
        <button className="close-modal-btn" onClick={onClose}>✕</button>

        {/* Modal Header */}
        <div className="modal-header-sec">
          <div className="avatar-large">👤</div>
          <div className="header-info">
            {isEditing ? (
              <form onSubmit={handleSaveProfile} className="edit-profile-form">
                <div className="form-group-row">
                  <input 
                    type="text" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    placeholder="Name" 
                    required 
                    className="edit-input name-input"
                  />
                  <input 
                    type="number" 
                    value={age} 
                    onChange={(e) => setAge(e.target.value)} 
                    placeholder="Age" 
                    required 
                    className="edit-input age-input"
                  />
                </div>
                <input 
                  type="text" 
                  value={occupation} 
                  onChange={(e) => setOccupation(e.target.value)} 
                  placeholder="Occupation" 
                  required 
                  className="edit-input occ-input"
                />
                <div className="edit-btn-actions">
                  <button type="submit" className="save-profile-btn">Save</button>
                  <button type="button" className="cancel-profile-btn" onClick={() => {
                    setName(profile.name);
                    setAge(profile.age.toString());
                    setOccupation(profile.occupation);
                    setIsEditing(false);
                  }}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <div className="profile-name-edit-row">
                  <h2>{profile.name}, {profile.age}</h2>
                  <button className="edit-profile-trigger" onClick={() => setIsEditing(true)}>✏️ Edit</button>
                </div>
                <p className="profile-occ">{profile.occupation}</p>
              </>
            )}
            <span className="chapter-tag">
              {gm.mode === 'career' ? `CHAPTER ${gm.chapter}: ${getChapterName(gm.chapter)}` : 'SANDBOX MODE'}
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="modal-tabs">
          <button className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>📊 Stats & Bio</button>
          <button className={`tab-btn ${activeTab === 'networth' ? 'active' : ''}`} onClick={() => setActiveTab('networth')}>💰 Net Worth</button>
          <button className={`tab-btn ${activeTab === 'objectives' ? 'active' : ''}`} onClick={() => setActiveTab('objectives')}>🎯 Objectives ({objectives.filter(o => o.completed).length}/{objectives.length})</button>
          <button className={`tab-btn ${activeTab === 'notifications' ? 'active' : ''}`} onClick={() => setActiveTab('notifications')}>🔔 Activity Log ({notifications.length})</button>
        </div>

        {/* Tab Content */}
        <div className="tab-content-area">
          {activeTab === 'profile' && (
            <div className="tab-pane profile-pane">
              <div className="stats-metric-dashboard">
                <div className="stats-box">
                  <span className="lbl">Available Cash</span>
                  <h2 className="val text-green">{formatMoney(stats.cash)}</h2>
                </div>
                <div className="stats-box">
                  <span className="lbl">Total Net Worth</span>
                  <h2 className="val text-blue">{formatMoney(totalNetWorth)}</h2>
                </div>
              </div>

              <div className="divider-h"></div>

              <div className="skills-score-grid">
                <div className="score-item">
                  <div className="score-desc">
                    <span>Credit Score</span>
                    <strong style={{ color: getCreditScoreColor(stats.creditScore) }}>{stats.creditScore}</strong>
                  </div>
                  <div className="score-bar-bg">
                    <div className="score-bar-fill" style={{ width: `${((stats.creditScore - 300) / 550) * 100}%`, background: getCreditScoreColor(stats.creditScore) }}></div>
                  </div>
                </div>

                <div className="score-item">
                  <div className="score-desc">
                    <span>Reputation</span>
                    <strong>{stats.reputation}/100</strong>
                  </div>
                  <div className="score-bar-bg">
                    <div className="score-bar-fill" style={{ width: `${stats.reputation}%`, background: '#8b5cf6' }}></div>
                  </div>
                </div>

                <div className="score-item">
                  <div className="score-desc">
                    <span>Knowledge</span>
                    <strong>{stats.knowledge}/100</strong>
                  </div>
                  <div className="score-bar-bg">
                    <div className="score-bar-fill" style={{ width: `${stats.knowledge}%`, background: '#a855f7' }}></div>
                  </div>
                </div>
              </div>

              <div className="time-hud-box">
                📅 <strong>Timeline:</strong> Year {time.year}, Month {time.month}, Day {time.day} ({time.hour.toString().padStart(2, '0')}:00)
              </div>

              <button 
                className="hub-trigger-btn" 
                style={{ marginTop: '20px', width: '100%', padding: '12px', borderRadius: '12px', background: '#3b82f6', border: 'none', color: 'white', fontWeight: 600, cursor: 'pointer' }}
                onClick={() => {
                  onClose();
                  if (onOpenFinancialHub) onOpenFinancialHub();
                }}
              >
                📱 Open Financial Hub (Lessons & Budget)
              </button>
            </div>
          )}

          {activeTab === 'networth' && (
            <div className="tab-pane networth-pane">
              <div className="nw-details-grid">
                <div className="nw-detail-card">
                  <span>Cash (Liquid)</span>
                  <strong className="text-green">{formatMoney(netWorth.cash)}</strong>
                </div>
                <div className="nw-detail-card">
                  <span>Investments</span>
                  <strong className="text-info">{formatMoney(netWorth.investments)}</strong>
                </div>
                <div className="nw-detail-card">
                  <span>Assets</span>
                  <strong>{formatMoney(netWorth.assets)}</strong>
                </div>
                <div className="nw-detail-card">
                  <span>Debt (Liabilities)</span>
                  <strong className="text-red">{formatMoney(netWorth.debt)}</strong>
                </div>
              </div>

              <div className="income-expenses-box">
                <div className="ie-row">
                  <span>Salary Income:</span>
                  <strong className="text-green">+{formatMoney(profile.salary)}/mo</strong>
                </div>
                <div className="ie-row">
                  <span>Current Housing:</span>
                  <strong>{profile.apartment}</strong>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'objectives' && (
            <div className="tab-pane objectives-pane">
              <h3>Active Objectives</h3>
              <ul className="modal-obj-list">
                {objectives.map(obj => (
                  <li key={obj.id} className={`modal-obj-item ${obj.completed ? 'completed' : ''}`}>
                    <div className="modal-checkbox">{obj.completed ? '✓' : ''}</div>
                    <span className="modal-obj-text">{obj.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="tab-pane notifications-pane">
              <h3>System Notification Log</h3>
              <div className="notifications-list-scroll">
                {notifications.length === 0 ? (
                  <p className="no-notif-msg">No logs available.</p>
                ) : (
                  notifications.map(notif => (
                    <div key={notif.id} className={`modal-notif-card type-${notif.type}`}>
                      <span className="notif-icon">
                        {notif.type === 'success' && '✓'}
                        {notif.type === 'warning' && '⚠'}
                        {notif.type === 'danger' && '❌'}
                        {notif.type === 'info' && 'ℹ'}
                      </span>
                      <div className="notif-content">{notif.text}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
