import { ConsequenceEngine } from './ConsequenceEngine';

export interface PlayerStats {
  cash: number;
  reputation: number;
  knowledge: number;
  creditScore: number;
}

export interface GameTime {
  day: number;
  month: number;
  year: number;
  hour: number;
}

export interface PlayerProfile {
  name: string;
  age: number;
  occupation: string;
  salary: number;
  apartment: string;
}

export interface NetWorth {
  cash: number;
  investments: number;
  assets: number;
  debt: number;
}

export interface Objective {
  id: string;
  text: string;
  completed: boolean;
  type: 'save' | 'invest' | 'credit' | 'education' | 'event';
  targetValue?: number;
}

export interface GameNotification {
  id: string;
  text: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  timestamp: number;
}

export interface MarketStock {
  symbol: string;
  name: string;
  price: number;
  sharesOwned: number;
  dailyChangePercent: number;
}

export interface DailyDiff {
  income: number;
  expenses: number;
  investmentChange: number;
  netWorthChange: number;
}

export interface CompanionMessage {
  text: string;
  emotion: 'happy' | 'worry' | 'neutral' | 'angry';
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  day: number;
  month: number;
  year: number;
}

export interface Loan {
  id: string;
  principal: number;
  remainingAmount: number;
  interestRate: number; // yearly rate in percent, e.g. 12 means 12%
  monthlyPayment: number;
  termMonths: number;
  monthsPaid: number;
}

export interface Business {
  id: string;
  name: string;
  employees: number;
  capitalInvested: number;
  dailyRevenue: number;
  dailyWages: number;
  marketingLevel: number;
}

export interface FinancialMistake {
  id: string;
  title: string;
  description: string;
  cost: number;
  lessonId: string;
  date: string;
  whatHappened: string;
  whyItHappened: string;
  professionalAvoidance: string;
}

export interface AcademyLesson {
  id: string;
  title: string;
  summary: string;
  concept: string;
  formula: string;
  example: string;
}

export type EventCallback = (title: string, description: string, choices: any[]) => void;
export type SummaryCallback = (diff: DailyDiff, summaryMsg: string) => void;
export type CompanionCallback = (msg: CompanionMessage) => void;

export class GameManager {
  private static instance: GameManager;
  
  public mode: 'career' | 'sandbox' = 'career';
  public chapter: number = 1;
  public passiveIncomeStreakMonths: number = 0;
  public achievements: string[] = [];
  public businesses: Business[] = [];
  public netWorthHistory: number[] = [15000];
  public carOwned: boolean = false;
  
  public stats: PlayerStats;
  public time: GameTime;
  public profile: PlayerProfile;
  public netWorth: NetWorth;
  public objectives: Objective[] = [];
  public notifications: GameNotification[] = [];
  public market: MarketStock[];
  public consequenceEngine: ConsequenceEngine;
  
  public transactions: Transaction[] = [];
  public loans: Loan[] = [];
  public mistakes: FinancialMistake[] = [];
  public unlockedLessons: string[] = [];
  
  // Track start of day values to calculate DailyDiff
  private startOfDayNetWorth!: NetWorth;
  public dailyDiff: DailyDiff;
  
  private onStatsChanged?: (stats: PlayerStats) => void;
  private onTimeChanged?: (time: GameTime) => void;
  private onEventTriggered?: EventCallback;
  private onDaySummary?: SummaryCallback;
  private onGameOver?: (summary: any) => void;
  private onCompanionAdvice?: CompanionCallback;
  
  private history: string[] = [];
  private notificationCounter = 0;
  private marketCrashQueued = false;

  private constructor() {
    this.stats = { cash: 15000, reputation: 50, knowledge: 20, creditScore: 650 };
    this.time = { day: 1, month: 1, year: 1, hour: 8 };
    this.profile = { name: "Alex", age: 22, occupation: "Junior Analyst", salary: 25000, apartment: "Studio Apartment" };
    this.netWorth = { cash: 15000, investments: 2000, assets: 1000, debt: 0 };
    
    this.market = [
      { symbol: 'TECH', name: 'TechCorp', price: 150, sharesOwned: 0, dailyChangePercent: 0 },
      { symbol: 'GRN', name: 'GreenEnergy', price: 80, sharesOwned: 0, dailyChangePercent: 0 },
      { symbol: 'CTYB', name: 'CityBank', price: 120, sharesOwned: 0, dailyChangePercent: 0 },
      { symbol: 'URB', name: 'UrbanBuild', price: 60, sharesOwned: 0, dailyChangePercent: 0 }
    ];

    this.dailyDiff = { income: 0, expenses: 0, investmentChange: 0, netWorthChange: 0 };
    this.consequenceEngine = new ConsequenceEngine(this);
    this.setMode('career');
    this.snapshotStartOfDay();
  }

  public static getInstance(): GameManager {
    if (!GameManager.instance) {
      GameManager.instance = new GameManager();
    }
    return GameManager.instance;
  }

  public setMode(mode: 'career' | 'sandbox') {
    this.mode = mode;
    this.setChapter(1);
  }

  public setChapter(chap: number) {
    this.chapter = chap;
    this.pushNotification(`Entered Chapter ${chap}!`, 'success');
    this.recordDecision(`Started Chapter ${chap}`);

    if (this.mode === 'career') {
      if (chap === 1) {
        this.objectives = [
          { id: 'ch1_budget', text: 'Learn Budgeting (Open Financial Hub)', completed: false, type: 'event' },
          { id: 'ch1_earn', text: 'Earn pocket money (Cash >= ₹15,800)', completed: false, type: 'save', targetValue: 15800 },
          { id: 'ch1_study', text: 'Attend class (Complete certification course at University)', completed: false, type: 'event' }
        ];
        this.profile.occupation = "College Student";
        this.profile.salary = 0;
        this.profile.apartment = "Shared Dorm Room";
      } else if (chap === 2) {
        this.objectives = [
          { id: 'ch2_job', text: 'Secure First Job (Office shift)', completed: false, type: 'event' },
          { id: 'ch2_credit', text: 'Build Credit Score (>= 700)', completed: false, type: 'credit', targetValue: 700 },
          { id: 'ch2_emergency', text: 'Emergency Fund (Cash >= ₹50,000)', completed: false, type: 'save', targetValue: 50000 }
        ];
        this.profile.occupation = "Junior Analyst";
        this.profile.salary = 25000;
        this.profile.apartment = "Studio Apartment";
        this.unlockAchievement("Job Secured");
      } else if (chap === 3) {
        this.objectives = [
          { id: 'ch3_invest', text: 'Grow Investments (>= ₹15,000)', completed: false, type: 'invest', targetValue: 15000 },
          { id: 'ch3_diversify', text: 'Own Shares in 3 Tickers', completed: false, type: 'event' },
          { id: 'ch3_networth', text: 'Grow Net Worth (>= ₹75,000)', completed: false, type: 'save', targetValue: 75000 }
        ];
        this.unlockAchievement("Asset Builder");
      } else if (chap === 4) {
        this.objectives = [
          { id: 'ch4_business', text: 'Start a Business Startup', completed: false, type: 'event' },
          { id: 'ch4_scale', text: 'Hire Employee (Scale Business)', completed: false, type: 'event' },
          { id: 'ch4_revenue', text: 'Daily Revenue >= ₹3,000', completed: false, type: 'event' }
        ];
        this.unlockAchievement("Startup Founder");
      } else if (chap === 5) {
        this.objectives = [
          { id: 'ch5_passive', text: 'Real Estate Property Owned', completed: false, type: 'event' },
          { id: 'ch5_freedom', text: 'Streak: 12 months Passive > Expenses', completed: false, type: 'event' }
        ];
        this.unlockAchievement("Wealth Builder");
      }
    } else {
      this.objectives = [
        { id: 'sandbox_work', text: 'Earn cash from work (Cash >= ₹16,000)', completed: false, type: 'save', targetValue: 16000 },
        { id: 'sandbox_explore', text: 'Check asset prices (Visit Car Dealership showroom)', completed: false, type: 'event' },
        { id: 'sandbox_market', text: 'View investments (Open Bank Stock Market Board)', completed: false, type: 'event' },
        { id: 'sandbox_networth', text: 'Grow starter wealth (Net Worth >= ₹20,000)', completed: false, type: 'save', targetValue: 20000 }
      ];
    }
    
    if (this.onStatsChanged) this.onStatsChanged({ ...this.stats });
    if (this.onTimeChanged) this.onTimeChanged({ ...this.time });
  }

  public unlockAchievement(name: string) {
    if (!this.achievements.includes(name)) {
      this.achievements.push(name);
      this.pushNotification(`🏆 ACHIEVEMENT: ${name}`, 'success');
    }
  }

  public setCallbacks(
    onStatsChanged: (stats: PlayerStats) => void,
    onTimeChanged: (time: GameTime) => void,
    onEventTriggered: EventCallback,
    onDaySummary: SummaryCallback,
    onGameOver: (summary: any) => void,
    onCompanionAdvice: CompanionCallback
  ) {
    this.onStatsChanged = onStatsChanged;
    this.onTimeChanged = onTimeChanged;
    this.onEventTriggered = onEventTriggered;
    this.onDaySummary = onDaySummary;
    this.onGameOver = onGameOver;
    this.onCompanionAdvice = onCompanionAdvice;
  }

  public triggerCompanionAdvice(text: string, emotion: 'happy' | 'worry' | 'neutral' | 'angry' = 'neutral') {
    if (this.onCompanionAdvice) {
      this.onCompanionAdvice({ text, emotion });
    }
  }

  public pushNotification(text: string, type: 'info' | 'success' | 'warning' | 'danger' = 'info') {
    const notif: GameNotification = { id: `notif_${this.notificationCounter++}`, text, type, timestamp: Date.now() };
    this.notifications.unshift(notif);
    if (this.notifications.length > 50) this.notifications.pop();
  }

  public getNotifications() {
    return this.notifications;
  }

  public clearNotification(id: string) {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }

  public updateProfile(name: string, age: number, occupation: string) {
    this.profile.name = name;
    this.profile.age = age;
    this.profile.occupation = occupation;
    this.recordDecision(`Updated profile: Name to ${name}, Age to ${age}, Occupation to ${occupation}`);
    this.pushNotification("Profile updated successfully!", "success");
    if (this.onStatsChanged) this.onStatsChanged({ ...this.stats });
  }

  public modifyStat(stat: string, amount: number, category = 'General', silent = false) {
    if (stat === 'cash') {
      this.stats.cash += amount;
      this.netWorth.cash = this.stats.cash;
      if (amount > 0) {
        this.dailyDiff.income += amount;
        this.recordTransaction('income', category, amount);
      } else {
        this.dailyDiff.expenses += Math.abs(amount);
        this.recordTransaction('expense', category, Math.abs(amount));
      }
      if (!silent) this.pushNotification(`Cash ${amount > 0 ? '+' : ''}${amount}`, amount > 0 ? 'success' : 'warning');
    } else if (stat === 'creditScore') {
      this.stats.creditScore = Math.max(300, Math.min(850, this.stats.creditScore + amount));
      if (!silent) this.pushNotification(`Credit Score ${amount > 0 ? '+' : ''}${amount}`, amount > 0 ? 'success' : 'warning');
    } else if (stat === 'reputation') {
      this.stats.reputation = Math.max(0, Math.min(100, this.stats.reputation + amount));
      if (!silent) this.pushNotification(`Reputation ${amount > 0 ? '+' : ''}${amount}`, amount > 0 ? 'success' : 'info');
    } else if (stat === 'knowledge') {
      this.stats.knowledge = Math.max(0, Math.min(100, this.stats.knowledge + amount));
      if (!silent) this.pushNotification(`Knowledge ${amount > 0 ? '+' : ''}${amount}`, amount > 0 ? 'success' : 'info');
    }
    
    if (this.onStatsChanged) this.onStatsChanged({ ...this.stats });
    this.checkObjectives();
  }

  public recordTransaction(type: 'income' | 'expense', category: string, amount: number) {
    const tx: Transaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      type,
      category,
      amount,
      day: this.time.day,
      month: this.time.month,
      year: this.time.year
    };
    this.transactions.push(tx);
    if (this.transactions.length > 200) this.transactions.shift();
  }

  public recordMistake(
    title: string,
    description: string,
    cost: number,
    lessonId: string,
    whatHappened: string,
    whyItHappened: string,
    professionalAvoidance: string
  ) {
    const mistake: FinancialMistake = {
      id: `mistake_${Date.now()}`,
      title,
      description,
      cost,
      lessonId,
      date: `Year ${this.time.year}, Month ${this.time.month}, Day ${this.time.day}`,
      whatHappened,
      whyItHappened,
      professionalAvoidance
    };
    this.mistakes.push(mistake);
    if (!this.unlockedLessons.includes(lessonId)) {
      this.unlockedLessons.push(lessonId);
    }
    this.pushNotification(`Financial Mistake: ${title}`, 'danger');
  }

  public advanceTime(hours: number) {
    this.time.hour += hours;
    if (this.time.hour >= 24) {
      this.time.hour -= 24;
      this.pushNotification("It's getting late. Go home to rest.", "warning");
    }
    if (this.onTimeChanged) this.onTimeChanged({ ...this.time });
  }

  public snapshotStartOfDay() {
    this.startOfDayNetWorth = { ...this.netWorth };
    this.dailyDiff = { income: 0, expenses: 0, investmentChange: 0, netWorthChange: 0 };
  }

  public endDay() {
    // Process overnight logic
    this.time.day += 1;
    this.time.hour = 8; // Reset to 8 AM
    if (this.time.day > 30) {
      this.time.day -= 30;
      this.time.month += 1;
      this.payMonthlySalary();
    }
    if (this.time.month > 12) {
      this.time.month -= 12;
      this.time.year += 1;
    }
    
    if (this.onTimeChanged) this.onTimeChanged({ ...this.time });

    // Market fluctuations
    this.processMarket();
    
    // Process loan payments & interest overnight
    this.processLoansOvernight();

    // Calculate final Diffs
    const prevNetWorth = this.startOfDayNetWorth.cash + this.startOfDayNetWorth.investments + this.startOfDayNetWorth.assets - this.startOfDayNetWorth.debt;
    this.dailyDiff.netWorthChange = this.calculateTotalNetWorth() - prevNetWorth;

    // Process Passive Income (Real Estate)
    let summaryMsg = "Another day in the city concludes.";
    const rent = (this as any).rentalIncome || 0;
    if (rent > 0) {
      this.modifyStat('cash', rent, 'Passive Rent');
      summaryMsg += ` | Rental Income: +₹${rent}`;
    }

    // Process daily business profits
    let businessDailyProfit = 0;
    this.businesses.forEach(b => {
      businessDailyProfit += (b.dailyRevenue - b.dailyWages);
    });
    if (businessDailyProfit > 0) {
      this.modifyStat('cash', businessDailyProfit, 'Business Profit', true);
      summaryMsg += ` | Business Profit: +₹${businessDailyProfit}`;
      // Check objective for daily revenue
      const revObj = this.objectives.find(o => o.id === 'ch4_revenue');
      const totalRev = this.businesses.reduce((acc, b) => acc + b.dailyRevenue, 0);
      if (revObj && totalRev >= 3000) {
        revObj.completed = true;
      }
    } else if (businessDailyProfit < 0) {
      this.modifyStat('cash', businessDailyProfit, 'Business Expense', true);
      summaryMsg += ` | Business Wages: -₹${Math.abs(businessDailyProfit)}`;
    }

    this.netWorthHistory.push(this.calculateTotalNetWorth());
    if (this.netWorthHistory.length > 30) this.netWorthHistory.shift();

    // Call summary modal (will pause game visually via React state)
    if (this.onDaySummary) {
      this.onDaySummary({ ...this.dailyDiff }, summaryMsg);
    }

    // Process consequences and random events
    this.consequenceEngine.checkQueuedEvents();
    this.consequenceEngine.rollRandomOvernightEvent();

    this.snapshotStartOfDay();
    this.checkObjectives();
    this.checkEndGame();
  }

  private payMonthlySalary() {
    const salary = this.chapter === 1 ? 0 : this.profile.salary;
    if (salary > 0) {
      this.modifyStat('cash', salary, 'Salary', true);
      this.pushNotification(`Salary Credited +₹${salary}`, 'success');
    }

    // Calculate Stock dividends
    const stockValue = this.market.reduce((acc, stock) => acc + stock.sharesOwned * stock.price, 0);
    const monthlyDividends = stockValue * 0.005; // 0.5% monthly dividend yield
    if (monthlyDividends > 0) {
      this.modifyStat('cash', Math.round(monthlyDividends), 'Stock Dividends');
    }

    // Calculate monthly passive income for win checking
    const realEstateMonthly = ((this as any).rentalIncome || 0) * 30;
    const businessDailyProfit = this.businesses.reduce((acc, b) => acc + (b.dailyRevenue - b.dailyWages), 0);
    const businessMonthly = businessDailyProfit * 30;
    const totalPassive = realEstateMonthly + businessMonthly + monthlyDividends;

    // Calculate monthly expenses
    const baseRent = this.chapter === 1 ? 3000 : 12000;
    const loanPayments = this.loans.reduce((acc, l) => acc + l.monthlyPayment, 0);
    const livingCost = 2000;
    const totalExpenses = baseRent + loanPayments + livingCost;

    // Compare streak
    if (totalPassive > totalExpenses) {
      this.passiveIncomeStreakMonths += 1;
      this.pushNotification(`🔥 Financial Freedom Streak: ${this.passiveIncomeStreakMonths}/12 Months!`, 'success');
      
      if (this.passiveIncomeStreakMonths >= 12) {
        this.unlockAchievement("Financial Freedom");
        const obj = this.objectives.find(o => o.id === 'ch5_freedom');
        if (obj) obj.completed = true;
        this.pushNotification("🏆 Congratulations! You have achieved Financial Freedom!", "success");
        setTimeout(() => {
          this.triggerGameOver();
        }, 3000);
      }
    } else {
      if (this.passiveIncomeStreakMonths > 0) {
        this.passiveIncomeStreakMonths = 0;
        this.pushNotification(`❌ Streak Reset! Passive Income (₹${totalPassive.toFixed(0)}) < Expenses (₹${totalExpenses.toFixed(0)})`, 'danger');
      }
    }

    // Rent collection choice
    this.consequenceEngine.queueEvent(1, "Rent Due", `It's the first of the month. Rent of ₹${baseRent.toLocaleString('en-IN')} is due.`, [
      { label: `Pay Rent (-₹${baseRent})`, action: () => {
          this.modifyStat('cash', -baseRent, 'Rent');
          this.modifyStat('creditScore', 15, 'Rent Paid On Time');
          const rentObj = this.objectives.find(o => o.id === 'pay_rent');
          if (rentObj) rentObj.completed = true;
      }},
      { label: "Delay Payment", action: () => {
          this.pushNotification("Rent delayed. Landlord is unhappy.", "warning");
          this.modifyStat('creditScore', -30, 'Late Rent');
          this.recordMistake(
            'Late Rent Payment',
            `Delayed rent payment of ₹${baseRent}. Caused credit rating damage and eviction risk.`,
            2000,
            'late_rent',
            `You delayed your rent payment of ₹${baseRent.toLocaleString('en-IN')} and were charged a ₹2,000 late fee.`,
            "Rent payments have fixed legal deadlines. Delaying payments incurs late penalties and damages your credit score.",
            "Set up automatic payments/reminders and keep an emergency cash buffer equal to at least 3-6 months of living expenses."
          );
          this.consequenceEngine.queueEvent(3, "Eviction Notice", "Pay rent immediately + late fee.", [
            { label: `Pay (-₹${baseRent + 2000})`, action: () => this.modifyStat('cash', -(baseRent + 2000), 'Late Rent') }
          ]);
      }}
    ]);
  }

  private processMarket() {
    let totalInvestChange = 0;
    this.market.forEach(stock => {
      const change = (Math.random() * 20 - 10);
      stock.dailyChangePercent = change;
      stock.price = Math.max(1, stock.price * (1 + change / 100));
      if (stock.sharesOwned > 0) {
        totalInvestChange += (stock.sharesOwned * stock.price) * (change / 100);
      }
    });
    this.netWorth.investments += totalInvestChange;
    this.dailyDiff.investmentChange = totalInvestChange;
  }

  private processLoansOvernight() {
    if (this.time.day === 1) {
      this.loans.forEach(loan => {
        if (loan.remainingAmount > 0) {
          const monthlyInterest = loan.remainingAmount * (loan.interestRate / 12 / 100);
          loan.remainingAmount += monthlyInterest;
          
          const payment = Math.min(loan.monthlyPayment, loan.remainingAmount);
          if (this.stats.cash >= payment) {
            this.modifyStat('cash', -payment, 'Loan Payment');
            loan.remainingAmount -= payment;
            loan.monthsPaid += 1;
            this.modifyStat('creditScore', 10, 'Loan Payment On Time');
            this.pushNotification(`Paid ₹${payment.toFixed(0)} towards loan.`, 'info');
          } else {
            this.modifyStat('creditScore', -40, 'Loan Default');
            this.recordMistake(
              'Defaulted on Loan Payment',
              `Missed monthly payment of ₹${payment.toFixed(0)} due to lack of cash.`,
              payment,
              'high_interest_loan',
              `You missed your monthly loan payment of ₹${payment.toFixed(0)} because your cash balance was too low.`,
              "Defaulting on debt obligations damages your credit score significantly and results in late fee penalties and higher future interest rates.",
              "Only take loans you can comfortably repay, track your monthly debt obligations, and maintain a liquid emergency fund."
            );
            this.pushNotification(`Defaulted on loan payment! Credit score damaged.`, 'danger');
          }
        }
      });
      this.loans = this.loans.filter(l => l.remainingAmount > 0);
      this.netWorth.debt = this.loans.reduce((acc, curr) => acc + curr.remainingAmount, 0);
    }
  }

  public takeLoan(principal: number, interestRate: number, termMonths: number) {
    const monthlyRate = (interestRate / 12) / 100;
    const monthlyPayment = principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths) / (Math.pow(1 + monthlyRate, termMonths) - 1);
    
    const newLoan: Loan = {
      id: `loan_${Date.now()}`,
      principal,
      remainingAmount: principal,
      interestRate,
      monthlyPayment,
      termMonths,
      monthsPaid: 0
    };
    
    this.loans.push(newLoan);
    this.modifyStat('cash', principal, 'Loan Disbursement');
    this.netWorth.debt = this.loans.reduce((acc, curr) => acc + curr.remainingAmount, 0);
    
    this.pushNotification(`Took out a ₹${principal} Loan`, "warning");
    this.recordDecision(`Took out loan: ₹${principal} at ${interestRate}%`);
    this.triggerCompanionAdvice(`High-interest debt is a trap! Priority number one: repay that loan.`, 'worry');

    if (interestRate >= 15) {
      this.recordMistake(
        'High-Interest Loan Taken',
        `Borrowed ₹${principal} at ${interestRate}% rate. High interest consumes cash flow.`,
        principal * (interestRate/100),
        'high_interest_loan',
        `You borrowed ₹${principal.toLocaleString('en-IN')} at a high interest rate of ${interestRate}%.`,
        "High-interest debt is expensive and compounds against you, eating up your monthly cash flow that could otherwise go to savings or investment assets.",
        "Avoid borrowing for lifestyle expenses. Limit debt to low-interest, income-producing assets, and compare loan offers to secure the lowest rates."
      );
    }
  }

  public startBusiness(name: string, capital: number) {
    if (this.stats.cash < capital) {
      this.pushNotification("Not enough cash to start business!", "danger");
      return;
    }
    const newBusiness: Business = {
      id: `biz_${Date.now()}`,
      name,
      employees: 0,
      capitalInvested: capital,
      dailyRevenue: 500,
      dailyWages: 0,
      marketingLevel: 1
    };
    this.businesses.push(newBusiness);
    this.modifyStat('cash', -capital, 'Startup Capital');
    this.netWorth.investments += capital;
    this.pushNotification(`Started business: ${name}!`, 'success');
    this.recordDecision(`Started startup business ${name} with ₹${capital}`);

    const obj = this.objectives.find(o => o.id === 'ch4_business');
    if (obj) obj.completed = true;
    this.checkObjectives();
  }

  public hireEmployee(businessId: string) {
    const biz = this.businesses.find(b => b.id === businessId);
    if (biz) {
      biz.employees += 1;
      biz.dailyWages += 800;
      biz.dailyRevenue += 1400;
      this.pushNotification(`Hired employee for ${biz.name}!`, 'success');
      this.recordDecision(`Hired worker for ${biz.name}`);

      const obj = this.objectives.find(o => o.id === 'ch4_scale');
      if (obj) obj.completed = true;
      this.checkObjectives();
    }
  }

  public fireEmployee(businessId: string) {
    const biz = this.businesses.find(b => b.id === businessId);
    if (biz && biz.employees > 0) {
      biz.employees -= 1;
      biz.dailyWages -= 800;
      biz.dailyRevenue = Math.max(500, biz.dailyRevenue - 1400);
      this.pushNotification(`Laid off worker from ${biz.name}.`, 'warning');
    }
  }

  public runMarketing(businessId: string) {
    const biz = this.businesses.find(b => b.id === businessId);
    if (biz) {
      const cost = 1500;
      if (this.stats.cash >= cost) {
        this.modifyStat('cash', -cost, 'Marketing');
        biz.marketingLevel += 1;
        biz.dailyRevenue += 800;
        this.pushNotification(`Marketing campaign launched for ${biz.name}!`, 'success');
        this.recordDecision(`Invested ₹${cost} in marketing for ${biz.name}`);
      } else {
        this.pushNotification("Not enough cash.", "danger");
      }
    }
  }

  public calculateTotalNetWorth() {
    return this.netWorth.cash + this.netWorth.investments + this.netWorth.assets - this.netWorth.debt;
  }

  public buyStock(symbol: string, amountToInvest: number) {
    if (this.stats.cash < amountToInvest) {
      this.pushNotification("Not enough cash!", "danger");
      return;
    }
    const stock = this.market.find(s => s.symbol === symbol);
    if (stock) {
      this.modifyStat('cash', -amountToInvest, 'Invest Stock');
      const shares = amountToInvest / stock.price;
      stock.sharesOwned += shares;
      this.netWorth.investments += amountToInvest;
      this.pushNotification(`Bought ${stock.name} stock`, "success");
      
      if (amountToInvest >= 2000 && !this.marketCrashQueued) {
        this.marketCrashQueued = true;
        this.consequenceEngine.queueEvent(3, "BREAKING NEWS: MARKET CRASH", "The global economy took an unexpected turn. Stocks have plummeted overnight.", [
          { label: "Check Portfolio", action: () => {
             this.market.forEach(s => {
               s.price *= 0.6;
             });
             this.netWorth.investments = this.market.reduce((acc, curr) => acc + (curr.sharesOwned * curr.price), 0);
             this.triggerCompanionAdvice("High returns come with high risk. Diversification is key.", 'worry');
          }}
        ]);
      }
    }
  }

  public sellStock(symbol: string, sharesToSell: number) {
    const stock = this.market.find(s => s.symbol === symbol);
    if (stock && stock.sharesOwned >= sharesToSell) {
      const amountGained = sharesToSell * stock.price;
      stock.sharesOwned -= sharesToSell;
      this.modifyStat('cash', amountGained, 'Sell Stock');
      this.netWorth.investments -= amountGained;
      this.pushNotification(`Sold ${sharesToSell.toFixed(2)} shares of ${stock.name}`, "success");
    } else {
      this.pushNotification("Not enough shares to sell!", "danger");
    }
  }

  public checkObjectives() {
    this.objectives.forEach(obj => {
      if (obj.type === 'save' && obj.targetValue) {
        if (obj.id === 'ch3_networth' || obj.id === 'sandbox_networth') {
          obj.completed = this.calculateTotalNetWorth() >= obj.targetValue;
        } else {
          obj.completed = this.stats.cash >= obj.targetValue;
        }
      }
      if (obj.type === 'credit' && obj.targetValue) {
        obj.completed = this.stats.creditScore >= obj.targetValue;
      }
      if (obj.type === 'invest' && obj.targetValue) {
        const totalInvested = this.netWorth.investments;
        obj.completed = totalInvested >= obj.targetValue;
      }
      if (obj.type === 'education') {
        obj.completed = this.stats.knowledge >= (obj.targetValue || 50);
      }
      if (obj.id === 'ch3_diversify') {
        const ownedCount = this.market.filter(s => s.sharesOwned > 0).length;
        obj.completed = ownedCount >= 3;
      }
    });

    // Chapter progression transition check
    if (this.mode === 'career' && this.objectives.length > 0 && this.objectives.every(o => o.completed)) {
      if (this.chapter < 5) {
        const nextChap = this.chapter + 1;
        this.setChapter(nextChap);
      }
    }
  }

  public completeObjective(id: string) {
    const obj = this.objectives.find(o => o.id === id);
    if (obj) {
      obj.completed = true;
      this.pushNotification(`Objective Completed: ${obj.text}`, 'success');
    }
  }

  public recordDecision(decision: string) {
    this.history.push(decision);
  }

  public triggerEvent(title: string, description: string, choices: any[]) {
    if (this.onEventTriggered) {
      this.onEventTriggered(title, description, choices);
    }
  }

  public checkEndGame() {
    if (this.mode === 'career' && this.time.day > 30 && this.time.month === 1 && this.time.year === 1) { 
      this.triggerGameOver();
    }
  }

  public triggerGameOver() {
    if (this.onGameOver) {
      this.onGameOver({
        stats: this.stats,
        history: this.history,
        netWorth: this.calculateTotalNetWorth()
      });
    }
  }
}

export const LESSONS_DB: Record<string, AcademyLesson> = {
  high_interest_loan: {
    id: 'high_interest_loan',
    title: 'High-Interest Debt Traps',
    summary: 'Borrowing money at high interest rates consumes your cash flow and is a massive risk.',
    concept: 'Interest is the cost of borrowing money. High-interest rates (like credit cards or payday loans) eat away your compounding potential.',
    formula: 'Monthly Payment = P * [r(1+r)^n] / [(1+r)^n - 1]',
    example: 'For a ₹5,000 loan at 20% annual rate over 12 months, you pay roughly ₹463 per month, totaling ₹5,556 in repayments.'
  },
  late_rent: {
    id: 'late_rent',
    title: 'Late Fees and Credit Rating',
    summary: 'Missing payment deadlines hurts your credit reputation and incurs unnecessary late fees.',
    concept: 'Payment history forms 35% of your credit score. Missing payments triggers defaults, making future loans more expensive.',
    formula: 'Cost of Late Payment = Base Rent + Late Fee + Credit Damage (-30 Points)',
    example: 'Delaying a ₹15,000 rent payment triggers a 10%+ late fee, and drops your Credit Rating.'
  },
  impulse_buy: {
    id: 'impulse_buy',
    title: 'Impulse Shopping & Opportunity Cost',
    summary: 'Fulfilling short-term wants reduces capital for long-term investments.',
    concept: 'Every rupee spent on impulse shopping carries an opportunity cost: the returns that rupee would earn if invested.',
    formula: 'Opportunity Cost = Spent Amount * (1 + ROI)^Years',
    example: 'An impulse buy of ₹1,500 could have been invested in stocks returning 8% annually, growing to ₹3,238 over 10 years.'
  },
  education_roi: {
    id: 'education_roi',
    title: 'Investing in Education & ROI',
    summary: 'Upgrading your skills is the highest return investment you can make.',
    concept: 'Paying for education permanently boosts your earning capacity. Calculate the ROI to see how fast it pays off.',
    formula: 'Annual Education ROI = (Salary Increase / Tuition Cost) * 100',
    example: 'A ₹2,000 course that boosts your salary by ₹800 per work shift pays for itself in less than 3 shifts!'
  },
  real_estate_passive: {
    id: 'real_estate_passive',
    title: 'Passive Income & Real Estate',
    summary: 'Real estate assets build equity while generating monthly passive cash flow.',
    concept: 'Passive income allows you to earn without trading your direct hours. Rental units produce daily/monthly income.',
    formula: 'Net Asset Yield = (Net Rental Income / Purchase Price) * 100',
    example: 'A ₹25,000 rental property generating ₹1,000/day produces positive cash flow, boosting net worth consistently.'
  }
};

