import type { Expense, Budget } from '../context/ExpenseContext';

export interface AIInsight {
  id: string;
  type: 'warning' | 'insight' | 'suggestion';
  title: string;
  description: string;
  category?: string;
  impactAmount?: number;
}

export interface AIEngineResult {
  score: number;
  insights: AIInsight[];
  summary: {
    totalSpentThisMonth: number;
    savingsRate: number;
    topCategory: string;
  };
}

export const generateAIInsights = (expenses: Expense[], budgets: Budget): AIEngineResult => {
  const insights: AIInsight[] = [];
  
  // 1. Calculate Monthly stats
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const thisMonthExpenses = expenses.filter(exp => {
    const d = new Date(exp.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear && exp.type === 'expense';
  });

  const thisMonthIncome = expenses.filter(exp => {
    const d = new Date(exp.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear && exp.type === 'income';
  });

  const totalSpentThisMonth = thisMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalIncomeThisMonth = thisMonthIncome.reduce((sum, e) => sum + e.amount, 0);

  // Calculate savings rate
  let savingsRate = 0;
  if (totalIncomeThisMonth > 0) {
    savingsRate = Math.round(((totalIncomeThisMonth - totalSpentThisMonth) / totalIncomeThisMonth) * 100);
  }

  // 2. Check Budget limits and warnings
  const categorySpending: { [key: string]: number } = {
    Food: 0,
    Travel: 0,
    Shopping: 0,
    Bills: 0,
    Entertainment: 0,
  };

  thisMonthExpenses.forEach(exp => {
    if (categorySpending[exp.category] !== undefined) {
      categorySpending[exp.category] += exp.amount;
    } else {
      categorySpending[exp.category] = exp.amount;
    }
  });

  // Generate warnings for budget thresholds (INR)
  Object.keys(budgets).forEach(cat => {
    const spent = categorySpending[cat] || 0;
    const limit = budgets[cat];
    
    if (limit > 0) {
      const percentage = (spent / limit) * 100;
      if (percentage >= 100) {
        insights.push({
          id: `warn-${cat}-exceeded`,
          type: 'warning',
          title: `${cat} Budget Exceeded!`,
          description: `You've spent ₹${spent.toLocaleString('en-IN', { maximumFractionDigits: 0 })} on ${cat}, which exceeds your ₹${limit.toLocaleString('en-IN')} limit by ${Math.round(percentage - 100)}%.`,
          category: cat,
          impactAmount: spent - limit
        });
      } else if (percentage >= 80) {
        insights.push({
          id: `warn-${cat}-near`,
          type: 'warning',
          title: `${cat} Budget Almost Full`,
          description: `You have used ${Math.round(percentage)}% (₹${spent.toLocaleString('en-IN', { maximumFractionDigits: 0 })} of ₹${limit.toLocaleString('en-IN')}) of your ${cat} budget. Only ₹${(limit - spent).toLocaleString('en-IN', { maximumFractionDigits: 0 })} remaining.`,
          category: cat,
          impactAmount: limit - spent
        });
      }
    }
  });

  // 3. Category distribution insights
  let topCategory = 'None';
  let maxSpent = 0;
  Object.keys(categorySpending).forEach(cat => {
    if (categorySpending[cat] > maxSpent) {
      maxSpent = categorySpending[cat];
      topCategory = cat;
    }
  });

  if (maxSpent > 0 && totalSpentThisMonth > 0) {
    const percent = Math.round((maxSpent / totalSpentThisMonth) * 100);
    insights.push({
      id: 'ins-top-cat',
      type: 'insight',
      title: `Heavy ${topCategory} Spending`,
      description: `Your highest expenditure this month is on ${topCategory}, making up ${percent}% of your total monthly spending.`,
      category: topCategory
    });
  }

  // 4. Time comparisons (Compare this week vs last week)
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(now.getDate() - 7);
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(now.getDate() - 14);

  const thisWeekSpent = expenses
    .filter(e => e.type === 'expense' && new Date(e.date) >= oneWeekAgo)
    .reduce((sum, e) => sum + e.amount, 0);

  const lastWeekSpent = expenses
    .filter(e => e.type === 'expense' && new Date(e.date) >= twoWeeksAgo && new Date(e.date) < oneWeekAgo)
    .reduce((sum, e) => sum + e.amount, 0);

  if (thisWeekSpent > lastWeekSpent && lastWeekSpent > 0) {
    const increasePercent = Math.round(((thisWeekSpent - lastWeekSpent) / lastWeekSpent) * 100);
    if (increasePercent > 10) {
      insights.push({
        id: 'ins-week-increase',
        type: 'insight',
        title: 'Spending Spike This Week',
        description: `Your weekly spending has increased by ${increasePercent}% compared to last week (₹${thisWeekSpent.toLocaleString('en-IN', { maximumFractionDigits: 0 })} vs ₹${lastWeekSpent.toLocaleString('en-IN', { maximumFractionDigits: 0 })}).`,
        impactAmount: thisWeekSpent - lastWeekSpent
      });
    }
  } else if (thisWeekSpent < lastWeekSpent && thisWeekSpent > 0) {
    const decreasePercent = Math.round(((lastWeekSpent - thisWeekSpent) / lastWeekSpent) * 100);
    insights.push({
      id: 'ins-week-decrease',
      type: 'suggestion',
      title: 'Nice Job Saving!',
      description: `You spent ${decreasePercent}% less this week than last week. Keep this trend going to accelerate your savings goal!`,
      impactAmount: lastWeekSpent - thisWeekSpent
    });
  }

  // 5. Specific savings recommendations (INR values scaled)
  const recurringBills = expenses.filter(e => e.isRecurring && e.type === 'expense');
  if (recurringBills.length > 0) {
    const totalRecurring = recurringBills.reduce((sum, e) => sum + e.amount, 0);
    insights.push({
      id: 'sug-subscriptions',
      type: 'suggestion',
      title: 'Review Recurring Services',
      description: `You have ${recurringBills.length} recurring subscription payments totaling ₹${totalRecurring.toLocaleString('en-IN', { maximumFractionDigits: 0 })} monthly. Cancel unused plans to save instantly.`,
      impactAmount: totalRecurring
    });
  }

  // Food spending advice (INR scaled)
  const foodSpent = categorySpending['Food'] || 0;
  if (foodSpent > 8000) {
    insights.push({
      id: 'sug-food-savings',
      type: 'suggestion',
      title: 'Eat In Challenge',
      description: `Cooking at home instead of dining out or ordering delivery just twice a week could save you up to ₹4,000 this month.`,
      category: 'Food',
      impactAmount: 4000
    });
  }

  // Shopping habits (INR scaled)
  const shoppingSpent = categorySpending['Shopping'] || 0;
  if (shoppingSpent > 10000) {
    insights.push({
      id: 'sug-shopping-rule',
      type: 'suggestion',
      title: 'Apply the 24-Hour Rule',
      description: `Before purchasing non-essential Shopping items, wait 24 hours. We estimate this simple delay habit can shave 15% off your impulse purchases.`,
      category: 'Shopping',
      impactAmount: shoppingSpent * 0.15
    });
  }

  // 6. Compute AI Financial Health Score
  let score = 75;

  if (savingsRate > 25) score += 15;
  else if (savingsRate > 10) score += 5;
  else if (savingsRate < 0) score -= 15;

  const exceededCount = insights.filter(ins => ins.id.includes('exceeded')).length;
  score -= exceededCount * 8;

  if (thisWeekSpent > lastWeekSpent * 1.3) score -= 5;
  score = Math.max(10, Math.min(100, score));

  if (insights.length === 0) {
    insights.push({
      id: 'welcome-insight',
      type: 'suggestion',
      title: 'Welcome to SmartSpend AI',
      description: 'Add a few transactions and set budget limits. Our financial AI engine will generate customized spending reports for you.'
    });
  }

  return {
    score,
    insights,
    summary: {
      totalSpentThisMonth,
      savingsRate,
      topCategory,
    }
  };
};
