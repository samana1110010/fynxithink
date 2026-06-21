import { useEffect, useState } from 'react';
import { GameManager } from './game/GameManager';
import type { DailyDiff } from './game/GameManager';
import { EventModal } from './ui/EventModal';
import type { EventModalProps } from './ui/EventModal';
import { EndGameCinematic } from './ui/EndGameCinematic';
import { DaySummaryModal } from './ui/DaySummaryModal';
import { MarketBoard } from './ui/MarketBoard';
import { CompanionDialogue } from './ui/CompanionDialogue';
import type { CompanionMessage } from './game/GameManager';
import { World3D } from './game/scenes/World3D';
import { FinancialHub } from './ui/FinancialHub';
import { AcademyLessons } from './ui/AcademyLessons';
import { ProfileModal } from './ui/ProfileModal';

function App() {
  const gm = GameManager.getInstance();
  const [currentEvent, setCurrentEvent] = useState<EventModalProps | null>(null);
  const [gameOver, setGameOver] = useState<{ stats: any, history: string[], netWorth: number } | null>(null);
  const [daySummary, setDaySummary] = useState<{ diff: DailyDiff, msg: string } | null>(null);
  const [showMarket, setShowMarket] = useState(false);
  const [showFinancialHub, setShowFinancialHub] = useState(false);
  const [activeAcademyLesson, setActiveAcademyLesson] = useState<string | null>(null);
  const [companionMessage, setCompanionMessage] = useState<CompanionMessage | null>(null);
  const [hour, setHour] = useState(8);
  const [day, setDay] = useState(1);
  const [interactionPrompt, setInteractionPrompt] = useState<string | null>(null);
  const [gameMode, setGameMode] = useState<'career' | 'sandbox'>('career');
  const [showProfile, setShowProfile] = useState(false);
  const [profile, setProfile] = useState({ ...gm.profile });
  const [cash, setCash] = useState(gm.stats.cash);

  useEffect(() => {
    const interval = setInterval(() => {
      setCash(gm.stats.cash);
      setProfile({ ...gm.profile });
    }, 200);
    return () => clearInterval(interval);
  }, [gm]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Tab' || e.code === 'KeyP') {
        if (!gameOver && !currentEvent && !daySummary && !showMarket && !showFinancialHub && !activeAcademyLesson) {
          e.preventDefault();
          setShowProfile(prev => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, currentEvent, daySummary, showMarket, showFinancialHub, activeAcademyLesson]);

  useEffect(() => {
    gm.setCallbacks(
      () => {}, // stats changed callback (HUD polls automatically)
      (time) => { 
        setDay(time.day); 
        setHour(time.hour);
      },
      (title, description, choices) => {
        setCurrentEvent({ title, description, choices, onClose: () => setCurrentEvent(null) });
      },
      (diff, summaryMsg) => {
        setDaySummary({ diff, msg: summaryMsg });
      },
      (summary) => {
        setGameOver(summary);
      },
      (msg) => {
        setCompanionMessage(msg);
      }
    );

    // Initial setup
    gm.pushNotification("Welcome to FYNX", "success");
    gm.pushNotification("Walk up to a building reception desk and press SPACE", "info");

    return () => {
      // Clean up game manager subscriptions
    };
  }, [gm]);

  const handleZoneInteraction = (zoneId: string) => {
    const ce = gm.consequenceEngine;

    switch (zoneId) {
      case 'apartment':
        setCurrentEvent({
          title: 'Apartments Reception (Home)',
          description: 'Ready to sleep and start a new day? Or do you want to lend money/get coverage?',
          choices: [
            { label: 'Sleep (End Day & Advance)', action: () => gm.endDay() },
            { label: 'Lend Friend ₹2000', action: () => ce.handleLendMoneyToFriend() },
            { label: 'Leave', action: () => {} }
          ],
          onClose: () => setCurrentEvent(null)
        });
        break;
      case 'office':
        if (gm.mode === 'career' && gm.chapter === 1) {
          setCurrentEvent({
            title: 'Corporate HQ Reception',
            description: '"I am sorry, but corporate positions require college graduation credentials! Go study or perform odd jobs first."',
            choices: [
              { label: 'Perform Odd Jobs (+₹600, 4h)', action: () => {
                  gm.modifyStat('cash', 600, 'Odd Jobs');
                  gm.advanceTime(4);
                  gm.recordDecision("Worked odd jobs");
                  gm.pushNotification("Worked odd jobs: +₹600", "info");
              }},
              { label: 'Leave', action: () => {} }
            ],
            onClose: () => setCurrentEvent(null)
          });
        } else {
          setCurrentEvent({
            title: 'Corporate HQ Reception',
            description: '"Welcome back. Are you clocking in for a normal shift or working overtime?"',
            choices: [
              { label: 'Work Overtime (+₹1500 Cash, 4h)', action: () => ce.handleWorkOvertime() },
              { label: 'Normal Shift (+₹800 Cash, 8h)', action: () => {
                  gm.modifyStat('cash', 800, 'Normal Shift');
                  gm.advanceTime(8);
                  gm.recordDecision("Worked a normal shift");
                  gm.pushNotification("Worked normal shift: +₹800", "info");
                  const jobObj = gm.objectives.find(o => o.id === 'ch2_job');
                  if (jobObj) jobObj.completed = true;
                  gm.checkObjectives();
              }},
              { label: 'Leave', action: () => {} }
            ],
            onClose: () => setCurrentEvent(null)
          });
        }
        break;
      case 'hospital':
        setCurrentEvent({
          title: 'City Hospital Desk',
          description: '"Protect yourself. Purchase Health Insurance for ₹1500/mo to cover emergency co-pays, or self-insure?"',
          choices: [
            { label: 'Buy Health Insurance (-₹1500)', action: () => ce.handleBuyInsurance() },
            { label: 'Opt Out / Self-Insure', action: () => ce.handleSkipHealthcare() },
            { label: 'Leave', action: () => {} }
          ],
          onClose: () => setCurrentEvent(null)
        });
        break;
      case 'mall':
        setCurrentEvent({
          title: 'The Mall Info Desk',
          description: '"Welcome to the Mall! Treat yourself to something nice today or purchase warranties!"',
          choices: [
            { label: 'Impulse Shopping (-₹1500)', action: () => ce.handleImpulseShopping() },
            { label: 'Extended Electronics Warranty (-₹300)', action: () => ce.handleBuyExtendedWarranty() },
            { label: 'Leave', action: () => {} }
          ],
          onClose: () => setCurrentEvent(null)
        });
        break;
      case 'bank':
        if (gm.mode === 'career' && gm.chapter < 3) {
          setCurrentEvent({
            title: 'City Bank Reception',
            description: '"Welcome to City Bank. Lacking active investor credentials, stock market dashboards are locked until Chapter 3. You can still apply for standard loans."',
            choices: [
              { label: 'Take ₹5000 Loan (24% interest)', action: () => ce.handleTakeLoan() },
              { label: 'Leave', action: () => {} }
            ],
            onClose: () => setCurrentEvent(null)
          });
        } else {
          setCurrentEvent({
            title: 'City Bank Reception',
            description: '"Welcome to City Bank. Would you like to view the stock market or take a loan?"',
            choices: [
              { label: 'View Market Board', action: () => {
                  setShowMarket(true);
                  const mktObj = gm.objectives.find(o => o.id === 'sandbox_market');
                  if (mktObj) {
                    mktObj.completed = true;
                    gm.checkObjectives();
                  }
              } },
              { label: 'Take ₹5000 Loan (24% interest)', action: () => ce.handleTakeLoan() },
              { label: 'Leave', action: () => {} }
            ],
            onClose: () => setCurrentEvent(null)
          });
        }
        break;
      case 'university':
        setCurrentEvent({
          title: 'City University',
          description: '"Upgrade your skills. Upskilling takes time and tuition fees, but permanent credentials boost salary potential."',
          choices: [
            { label: 'Take Certification Course (-₹2000, 4h)', action: () => {
                if (gm.stats.cash >= 2000) {
                  gm.modifyStat('cash', -2000, 'Education');
                  gm.modifyStat('knowledge', 25);
                  gm.modifyStat('reputation', 20);
                  gm.advanceTime(4);

                  const facts = [
                    {
                      title: "University Course: Budgeting Basics",
                      text: "Lesson 1: The 50/30/20 Rule.\n\nAllocate 50% of net income to Needs (rent, bills), 30% to Wants (fun, gadgets), and 20% to Savings or Investments. This keeps your cash flow healthy and builds your wealth automatically."
                    },
                    {
                      title: "University Course: Rule of 72",
                      text: "Lesson 2: The Rule of 72.\n\nTo estimate how fast your investments will double, divide 72 by your annual rate of return. For example, a stock portfolio returning 8% annually will double your money in roughly 9 years (72 / 8 = 9)!"
                    },
                    {
                      title: "University Course: Compound Interest",
                      text: "Lesson 3: The Power of Compounding.\n\nCompounding is earning returns on your past returns. Over 30 years, small daily investments grow exponentially. As Einstein said: 'He who understands it, earns it; he who doesn't, pays it.'"
                    },
                    {
                      title: "University Course: Inflation and Yield",
                      text: "Lesson 4: Inflation Risk.\n\nIf inflation is 4% and your bank savings account pays 1% interest, you are losing 3% of your purchasing power every year. To grow wealth, you must invest in assets that outpace inflation (like stocks or real estate)."
                    },
                    {
                      title: "University Course: Emergency Buffers",
                      text: "Lesson 5: Emergency Liquidity.\n\nAlways maintain a liquid emergency fund equal to 3-6 months of living expenses in a savings account. This prevents you from being forced to borrow high-interest loans when unexpected expenses hit."
                    }
                  ];

                  const randomFact = facts[Math.floor(Math.random() * facts.length)];
                  gm.recordDecision(`Completed University Course: ${randomFact.title}`);

                  // Trigger ROI lesson
                  if (!gm.unlockedLessons.includes('education_roi')) {
                    gm.unlockedLessons.push('education_roi');
                  }
                  // Complete ch1_study objective
                  const studyObj = gm.objectives.find(o => o.id === 'ch1_study');
                  if (studyObj) {
                    studyObj.completed = true;
                    gm.checkObjectives();
                  }

                  // Open interactive educational popup
                  setCurrentEvent({
                    title: randomFact.title,
                    description: randomFact.text,
                    choices: [
                      { label: 'Understood (Complete Course)', action: () => {
                          gm.pushNotification("Completed course! salary potential boosted.", "success");
                      }}
                    ],
                    onClose: () => setCurrentEvent(null)
                  });
                } else {
                  gm.pushNotification("Not enough cash.", "danger");
                }
            }},
            { label: 'Leave', action: () => {} }
          ],
          onClose: () => setCurrentEvent(null)
        });
        break;
      case 'realestate':
        if (gm.mode === 'career' && gm.chapter < 5) {
          setCurrentEvent({
            title: 'Real Estate Broker',
            description: '"Welcome. Commercial rental flat acquisitions are highly restricted. Real estate brokers require Chapter 5: Wealth Builder credentials and high net worth structures before listing flat properties."',
            choices: [
              { label: 'Leave', action: () => {} }
            ],
            onClose: () => setCurrentEvent(null)
          });
        } else {
          setCurrentEvent({
            title: 'Real Estate Broker',
            description: '"Invest in tangible assets. Property yields consistent daily passive returns. Buy commercial flat?"',
            choices: [
              { label: 'Buy Rental Flat (-₹25,000)', action: () => {
                  if (gm.stats.cash >= 25000) {
                    gm.modifyStat('cash', -25000, 'Real Estate');
                    gm.netWorth.investments += 25000;
                    (gm as any).rentalIncome = ((gm as any).rentalIncome || 0) + 1000;
                    gm.pushNotification("Bought property! +₹1,000/day passive cash flow.", "success");
                    gm.recordDecision("Purchased Real Estate Flat");
                    
                    if (!gm.unlockedLessons.includes('real_estate_passive')) {
                      gm.unlockedLessons.push('real_estate_passive');
                    }
                    const propObj = gm.objectives.find(o => o.id === 'ch5_passive');
                    if (propObj) propObj.completed = true;
                    gm.checkObjectives();
                  } else {
                    gm.pushNotification("Not enough cash.", "danger");
                  }
              }},
              { label: 'Leave', action: () => {} }
            ],
            onClose: () => setCurrentEvent(null)
          });
        }
        break;
      case 'dealership': {
        const expObj = gm.objectives.find(o => o.id === 'sandbox_explore');
        if (expObj) {
          expObj.completed = true;
          gm.checkObjectives();
        }
        if (gm.carOwned) {
          setCurrentEvent({
            title: 'Auto Showroom Reception',
            description: '"Congratulations on your premium hatchback! Your vehicle is parked outside your apartment building, ready to drive anytime."',
            choices: [
              { label: 'Leave', action: () => {} }
            ],
            onClose: () => setCurrentEvent(null)
          });
        } else {
          setCurrentEvent({
            title: 'Auto Showroom Reception',
            description: '"Welcome to the City Auto Showroom! Speed up your daily commute and city exploration. Purchase a new red hatchback for ₹18,000?"',
            choices: [
              { label: 'Purchase Hatchback (-₹18,000)', action: () => {
                  if (gm.stats.cash >= 18000) {
                    gm.modifyStat('cash', -18000, 'Car Purchase');
                    gm.carOwned = true;
                    gm.pushNotification("Congratulations! You purchased the hatchback. Walk near it and press [F] to drive!", "success");
                    gm.recordDecision("Purchased hatchback vehicle");
                  } else {
                    gm.pushNotification("Insufficient cash to buy a car! Earn more cash first.", "danger");
                  }
              }},
              { label: 'Leave', action: () => {} }
            ],
            onClose: () => setCurrentEvent(null)
          });
        }
        break;
      }
      case 'playerhouse':
        setCurrentEvent({
          title: 'My Bedroom (Home)',
          description: '"Ready to sleep and start a new day in your cozy cottage home?"',
          choices: [
            { label: 'Sleep (End Day & Advance)', action: () => gm.endDay() },
            { label: 'Leave', action: () => {} }
          ],
          onClose: () => setCurrentEvent(null)
        });
        break;
    }
  };

  const openFinancialHub = () => {
    setShowFinancialHub(true);
    const budgetObj = gm.objectives.find(o => o.id === 'ch1_budget');
    if (budgetObj) {
      budgetObj.completed = true;
      gm.checkObjectives();
    }
  };

  const toggleGameMode = () => {
    const nextMode = gameMode === 'career' ? 'sandbox' : 'career';
    gm.setMode(nextMode);
    setGameMode(nextMode);
    gm.pushNotification(`Switched to ${nextMode.toUpperCase()} mode!`, 'info');
  };

  return (
    <div className="app-container">
      <World3D 
        onInteract={handleZoneInteraction} 
        onHover={(label: string | null) => setInteractionPrompt(label)}
        isPaused={!!currentEvent || !!gameOver || !!daySummary || showMarket || showFinancialHub || !!activeAcademyLesson || showProfile} 
        hour={hour}
        day={day}
        onOpenProfile={() => setShowProfile(true)}
      />

      {interactionPrompt && !currentEvent && !gameOver && !daySummary && !showMarket && !showFinancialHub && !activeAcademyLesson && !showProfile && (
        <div className="interaction-prompt glass">
          [SPACE] Enter {interactionPrompt}
        </div>
      )}
      
      <div className="ui-layer" style={{ pointerEvents: (currentEvent || gameOver || daySummary || showMarket || showFinancialHub || activeAcademyLesson || showProfile) ? 'auto' : 'none' }}>
        {!gameOver && (
          <>
            {/* Sleek Minimal HUD Top Bar */}
            {!showProfile && (
              <div className="minimal-hud glass animate-fade-in" onClick={() => setShowProfile(true)} style={{ pointerEvents: 'auto' }}>
                <div className="hud-avatar">👤</div>
                <div className="hud-summary">
                  <span className="hud-name">{profile.name}</span>
                  <span className="hud-cash">₹{cash.toLocaleString('en-IN')}</span>
                </div>
                <div className="hud-time-tag">Day {day}</div>
                <div className="hud-profile-hint">Press [Tab] for Profile</div>
              </div>
            )}
            
            {/* Mode Switcher Button on Screen */}
            <button className="mode-toggle-btn glass" onClick={toggleGameMode} style={{ pointerEvents: 'auto' }}>
              ⚙️ Switch to {gameMode === 'career' ? 'Sandbox' : 'Career'}
            </button>
          </>
        )}

        {currentEvent && !gameOver && (
          <EventModal 
            title={currentEvent.title}
            description={currentEvent.description}
            choices={currentEvent.choices}
            onClose={currentEvent.onClose}
          />
        )}

        {showMarket && !gameOver && (
          <MarketBoard onClose={() => setShowMarket(false)} />
        )}

        {showFinancialHub && !gameOver && (
          <FinancialHub 
            onClose={() => setShowFinancialHub(false)} 
            onOpenLesson={(lessonId) => {
              setActiveAcademyLesson(lessonId);
            }}
          />
        )}

        {activeAcademyLesson && !gameOver && (
          <AcademyLessons 
            lessonId={activeAcademyLesson} 
            onClose={() => setActiveAcademyLesson(null)} 
          />
        )}

        {daySummary && !gameOver && (
          <DaySummaryModal 
            diff={daySummary.diff} 
            message={daySummary.msg} 
            onClose={() => setDaySummary(null)} 
          />
        )}

        <CompanionDialogue 
          message={companionMessage} 
          onClear={() => setCompanionMessage(null)} 
        />

        {showProfile && !gameOver && (
          <ProfileModal 
            onClose={() => setShowProfile(false)} 
            onOpenFinancialHub={openFinancialHub}
          />
        )}

        {gameOver && (
          <EndGameCinematic stats={gameOver.stats} history={gameOver.history} netWorth={gameOver.netWorth} />
        )}
      </div>
    </div>
  );
}

export default App;

