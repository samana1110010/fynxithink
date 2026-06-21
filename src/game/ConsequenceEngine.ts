import { GameManager } from './GameManager';

interface QueuedEvent {
  triggerDay: number;
  triggerMonth: number;
  triggerYear: number;
  title: string;
  description: string;
  choices: any[];
}

export class ConsequenceEngine {
  private gameManager: GameManager;
  private queuedEvents: QueuedEvent[] = [];
  
  private consecutiveOvertime = 0;
  private hasInsurance = false;
  private hasExtendedWarranty = false;

  constructor(gameManager: GameManager) {
    this.gameManager = gameManager;
  }

  public queueEvent(daysFromNow: number, title: string, description: string, choices: any[]) {
    const time = { ...this.gameManager.time };
    time.day += daysFromNow;
    
    while (time.day > 30) {
      time.day -= 30;
      time.month += 1;
    }
    while (time.month > 12) {
      time.month -= 12;
      time.year += 1;
    }

    this.queuedEvents.push({
      triggerDay: time.day,
      triggerMonth: time.month,
      triggerYear: time.year,
      title,
      description,
      choices
    });
  }

  public checkQueuedEvents() {
    const time = this.gameManager.time;
    
    const eventsToTrigger = this.queuedEvents.filter(e => 
      e.triggerYear < time.year || 
      (e.triggerYear === time.year && e.triggerMonth < time.month) ||
      (e.triggerYear === time.year && e.triggerMonth === time.month && e.triggerDay <= time.day)
    );

    this.queuedEvents = this.queuedEvents.filter(e => !eventsToTrigger.includes(e));

    eventsToTrigger.forEach((event, index) => {
      setTimeout(() => {
        this.gameManager.triggerEvent(event.title, event.description, event.choices);
      }, 500 * (index + 1));
    });
  }

  public rollRandomOvernightEvent() {
    if (Math.random() > 0.4) return;

    const events = [
      {
        title: "Gadget Failure",
        desc: "Your primary phone fell and the screen shattered. Repair is needed.",
        cost: 2500,
        type: 'gadget'
      },
      {
        title: "Dental Pain",
        desc: "An unexpected root canal is required immediately.",
        cost: 4000,
        type: 'medical'
      },
      {
        title: "Freelance Gig",
        desc: "An old contact offered you a quick consulting gig.",
        cost: -3000,
        type: 'good'
      },
      {
        title: "Investment Tip",
        desc: "A local retail venture is seeking early micro-investors.",
        cost: 2000,
        type: 'invest'
      }
    ];

    const ev = events[Math.floor(Math.random() * events.length)];

    if (ev.type === 'gadget') {
      const actualCost = this.hasExtendedWarranty ? 300 : ev.cost;
      const descText = this.hasExtendedWarranty 
        ? `${ev.desc} Luckily, you purchased the Extended Warranty earlier, reducing repair cost to ₹300!`
        : `${ev.desc} Cost of repair is ₹${ev.cost}.`;
        
      this.gameManager.triggerEvent(ev.title, descText, [
        {
          label: `Pay ₹${actualCost}`,
          action: () => {
            if (this.gameManager.stats.cash < actualCost) {
              this.gameManager.modifyStat('cash', -actualCost, 'Emergency Repair');
              this.gameManager.modifyStat('creditScore', -20, 'Forced Borrowing');
              this.gameManager.recordMistake(
                'No Emergency Fund',
                'Had to go negative in cash or use credit to pay for an emergency gadget repair due to insufficient savings.',
                actualCost,
                'impulse_buy',
                `You paid ₹${actualCost.toLocaleString('en-IN')} for an emergency gadget repair without having a positive cash balance or savings buffer.`,
                "Lacking an emergency savings reserve forces you to rely on credit, which damages your credit rating and drains future income via high fees.",
                "Maintain a liquid emergency buffer of at least 3-6 months of basic living costs before directing funds into stocks or real estate."
              );
            } else {
              this.gameManager.modifyStat('cash', -actualCost, 'Emergency Repair');
            }
            this.hasExtendedWarranty = false;
          }
        }
      ]);
    } else if (ev.type === 'medical') {
      const actualCost = this.hasInsurance ? 400 : ev.cost;
      const descText = this.hasInsurance 
        ? `${ev.desc} Since you paid for Health Insurance, your out-of-pocket copay is only ₹400!`
        : `${ev.desc} Since you skipped health coverage, you must pay the full ₹${ev.cost} bill.`;

      this.gameManager.triggerEvent(ev.title, descText, [
        {
          label: `Pay ₹${actualCost}`,
          action: () => {
            if (this.gameManager.stats.cash < actualCost) {
              this.gameManager.modifyStat('cash', -actualCost, 'Medical Cost');
              this.gameManager.modifyStat('creditScore', -30, 'Forced Debt');
              this.gameManager.recordMistake(
                'No Health Insurance / Emergency Savings',
                'Faced an expensive medical emergency with insufficient cash and insurance coverage.',
                actualCost,
                'insurance_risk',
                `You were hit with a ₹${actualCost.toLocaleString('en-IN')} out-of-pocket medical bill because you lacked health insurance coverage and liquid reserves.`,
                "Medical emergencies are unpredictable. Lacking health coverage shifts the entire cost burden to you, creating severe cash flow shocks.",
                "Purchase basic health insurance and keep a dedicated liquid emergency fund to cap your maximum personal exposure to medical bills."
              );
            } else {
              this.gameManager.modifyStat('cash', -actualCost, 'Medical Cost');
            }
            if (!this.hasInsurance) {
              this.gameManager.recordMistake(
                'Uninsured Medical Emergency',
                'Paid ₹4,000 out-of-pocket because you chose not to purchase health coverage.',
                4000,
                'insurance_risk',
                "You paid ₹4,000 out-of-pocket for medical care because you chose to self-insure.",
                "Forgoing health insurance premiums is a false economy. A single minor incident can instantly wipe out months of premium savings.",
                "Evaluate and purchase health policies with structured copays to transfer high-impact, low-probability risks to insurance companies."
              );
            }
          }
        }
      ]);
    } else if (ev.type === 'good') {
      this.gameManager.triggerEvent(ev.title, ev.desc, [
        {
          label: `Accept Work (+₹${Math.abs(ev.cost)})`,
          action: () => {
            this.gameManager.modifyStat('cash', Math.abs(ev.cost), 'Freelance');
            this.gameManager.modifyStat('reputation', 5, 'Freelance');
          }
        },
        { label: "Decline", action: () => {} }
      ]);
    } else if (ev.type === 'invest') {
      this.gameManager.triggerEvent(ev.title, ev.desc, [
        {
          label: `Invest ₹${ev.cost}`,
          action: () => {
            if (this.gameManager.stats.cash >= ev.cost) {
              this.gameManager.modifyStat('cash', -ev.cost, 'Micro-Investment');
              this.gameManager.netWorth.investments += ev.cost;
              this.gameManager.pushNotification("Micro-investment added to portfolio.", "success");
              if (Math.random() > 0.4) {
                this.queueEvent(7, "Micro-Investment Payoff", "The retail venture succeeded! They bought out your micro-shares.", [
                  { label: "Receive ₹3,500", action: () => {
                      this.gameManager.modifyStat('cash', 3500, 'Invest Returns');
                      this.gameManager.netWorth.investments -= ev.cost;
                  }}
                ]);
              }
            } else {
              this.gameManager.pushNotification("Not enough cash to invest.", "warning");
            }
          }
        },
        { label: "Decline", action: () => {} }
      ]);
    }
  }

  public handleWorkOvertime() {
    this.gameManager.modifyStat('cash', 1500, 'Overtime');
    this.consecutiveOvertime++;
    this.gameManager.advanceTime(4);
    this.gameManager.recordDecision("Worked overtime shift");

    if (this.consecutiveOvertime > 2) {
      this.queueEvent(1, "Physical Exhaustion Burnout", "Working consecutive overtime shifts exhausted you. You had to buy recovery treatment.", [
        {
          label: "Pay for Recovery (-₹2000)",
          action: () => {
            this.gameManager.modifyStat('cash', -2000, 'Medical Burnout');
            this.gameManager.recordMistake(
              'Overworking Burnout Cost',
              'Attempted to maximize income via overtime without pacing, leading to an expensive burnout fee.',
              2000,
              'education_roi',
              "You pushed yourself to work consecutive overtime shifts without pacing, causing physical burnout and a ₹2,000 recovery fee.",
              "Your physical ability to generate active income is a critical financial asset. Neglecting health results in forced recovery costs and loss of earning potential.",
              "Structure your shifts sustainably, budget your time for adequate rest, and prioritize long-term earning capacity over short-term exhaustion."
            );
          }
        }
      ]);
      this.consecutiveOvertime = 0;
    }
  }

  public handleBuyInsurance() {
    if (this.gameManager.stats.cash >= 1500) {
      this.gameManager.modifyStat('cash', -1500, 'Health Insurance');
      this.hasInsurance = true;
      this.gameManager.pushNotification("Health Insurance activated for the month!", "success");
      this.gameManager.recordDecision("Purchased health insurance coverage");
    } else {
      this.gameManager.pushNotification("Not enough cash for insurance premium.", "danger");
    }
  }

  public handleSkipHealthcare() {
    this.hasInsurance = false;
    this.gameManager.recordDecision("Opted out of health insurance coverage");
    this.gameManager.pushNotification("Opted out of insurance. Be careful of emergency costs!", "warning");
    
    if (Math.random() > 0.5) {
      this.queueEvent(3, "Late Diagnosed Dental Infection", "An untreated tooth pain flared up. Requires dental work.", [
        {
          label: "Pay Dental Surgery (-₹5000)",
          action: () => {
            this.gameManager.modifyStat('cash', -5000, 'Uninsured Medical');
            this.gameManager.recordMistake(
              'Opted Out of Health Coverage',
              'Skipped monthly healthcare insurance and incurred a ₹5,000 out-of-pocket surgical bill.',
              5000,
              'insurance_risk',
              "You opted out of health insurance and had to pay the full ₹5,000 surgery fee yourself.",
              "Lacking insurance coverage leaves you completely exposed to medical price spikes, which can derail your investment and savings plans.",
              "Incorporate insurance premiums into your monthly budget to shield your capital base from sudden medical expenses."
            );
          }
        }
      ]);
    }
  }

  public handleBuyExtendedWarranty() {
    if (this.gameManager.stats.cash >= 300) {
      this.gameManager.modifyStat('cash', -300, 'Warranty');
      this.hasExtendedWarranty = true;
      this.gameManager.pushNotification("Bought extended warranty on electronics.", "success");
    } else {
      this.gameManager.pushNotification("Not enough cash.", "danger");
    }
  }

  public handleImpulseShopping() {
    this.gameManager.modifyStat('cash', -1500, 'Impulse Mall');
    this.gameManager.advanceTime(2);
    this.gameManager.recordDecision("Spent ₹1,500 on fashion items");
    this.gameManager.triggerCompanionAdvice("Treating yourself is fine, but that was an impulse buy. See the Opportunity Cost in the Financial Hub!", 'worry');

    this.queueEvent(5, "Credit Card Due", "Your credit card statement has arrived.", [
      {
        label: "Pay minimum (₹200 now, rest on 24% interest)",
        action: () => {
          this.gameManager.modifyStat('cash', -200, 'Credit Card Min');
          this.gameManager.modifyStat('creditScore', -15, 'Carrying Balance');
          this.gameManager.recordMistake(
            'Paid Only Minimum Balance',
            'Carried over a credit card balance which incurs 24% annual interest rate and damages credit utilization rating.',
            1300 * 0.24,
            'impulse_buy',
            "You paid only the ₹200 minimum credit card fee, carrying over a balance of ₹1,300 at a high 24% interest rate.",
            "Paying only the minimum balance keeps you trapped in a high-interest cycle where most of your payment goes toward interest rather than the principal.",
            "Pay credit card statements in full every single month to avoid interest charges and build a positive credit reputation."
          );
        }
      },
      {
        label: "Pay full (₹1500)",
        action: () => {
          this.gameManager.modifyStat('cash', -1500, 'Credit Card Full');
          this.gameManager.pushNotification("Credit card bill fully paid!", "success");
        }
      }
    ]);
  }

  public handleTakeLoan() {
    this.gameManager.takeLoan(5000, 24, 6);
  }

  public handleLendMoneyToFriend() {
    if (this.gameManager.stats.cash >= 2000) {
      this.gameManager.modifyStat('cash', -2000, 'Personal Loan');
      this.gameManager.pushNotification("Lent ₹2000 to a friend", "info");
      this.gameManager.recordDecision("Lent money to a friend");
      this.gameManager.triggerCompanionAdvice("Lending money to friends often damages relationships. Expect to lose it.", 'neutral');

      if (Math.random() > 0.3) {
        this.queueEvent(7, "Friend Repayment", "Friend repaid your loan with ₹500 thank-you interest.", [
          { label: "Accept ₹2500", action: () => this.gameManager.modifyStat('cash', 2500, 'Friend Payback') }
        ]);
      } else {
        this.queueEvent(10, "Friend Ghosted You", "Your friend is ignoring your messages about the ₹2000 loan.", [
          {
            label: "Write it off as bad debt (-₹2000)",
            action: () => {
              this.gameManager.recordMistake(
                'Unsecured Personal Loan Default',
                'Lent cash to a friend without any collateral or contract. The borrower ghosted you.',
                2000,
                'high_interest_loan',
                "You lent ₹2,000 to a friend without collateral or a written agreement, and the loan was defaulted on.",
                "Lending money without structural enforcement mechanisms is highly speculative and frequently leads to default and strained personal relationships.",
                "Never lend money to friends or family that you cannot afford to lose entirely. If lending larger sums, draft a signed contract."
              );
            }
          }
        ]);
      }
    } else {
      this.gameManager.pushNotification("Not enough cash to lend.", "danger");
    }
  }
}
