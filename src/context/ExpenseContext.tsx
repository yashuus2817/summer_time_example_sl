/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react-hooks/set-state-in-effect */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export interface Expense {
  id: string;
  amount: number;
  category: 'Food' | 'Travel' | 'Shopping' | 'Bills' | 'Entertainment' | 'Income' | string;
  type: 'income' | 'expense';
  description: string;
  date: string;
  isRecurring: boolean;
}

export interface Budget {
  Food: number;
  Travel: number;
  Shopping: number;
  Bills: number;
  Entertainment: number;
  [key: string]: number;
}

export interface Reminder {
  id: string;
  title: string;
  amount: number;
  category: string;
  dueDate: string;
  frequency: 'monthly' | 'weekly' | 'yearly';
}

interface ExpenseContextType {
  expenses: Expense[];
  budgets: Budget;
  reminders: Reminder[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  updateBudget: (category: keyof Budget, amount: number) => void;
  addReminder: (reminder: Omit<Reminder, 'id'>) => void;
  deleteReminder: (id: string) => void;
  clearAllData: () => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

// Helper to seed INR-based expenses for the guest sandbox
const getSeededExpenses = (): Expense[] => {
  const mockExpenses: Expense[] = [];
  const categories = ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment'];
  const foodDescriptions = ['Groceries Supermarket', 'Swiggy Food Delivery', 'Starbucks coffee', 'Dinner at Restaurant', 'Weekend brunch Cafe'];
  const travelDescriptions = ['Uber ride', 'Petrol refill', 'Metro card recharge', 'Auto-rickshaw fare'];
  const shoppingDescriptions = ['Myntra Apparel', 'Uniqlo Jacket', 'Amazon electronics purchase', 'Book from bookstore'];
  const billsDescriptions = ['Netflix Subscription', 'Electricity bill', 'Broadband Internet bill', 'Spotify Premium', 'Gym membership'];
  const entertainmentDescriptions = ['Movie tickets PVR', 'Concert ticket', 'Arcade games', 'Museum entry'];

  const now = new Date();

  // Add salary deposits (INR scale)
  mockExpenses.push(
    {
      id: 'income-1',
      amount: 180000,
      category: 'Salary',
      type: 'income',
      description: 'Monthly Salary Credit',
      date: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      isRecurring: true,
    },
    {
      id: 'income-2',
      amount: 25000,
      category: 'Freelance',
      type: 'income',
      description: 'UI/UX Freelance Milestone',
      date: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      isRecurring: false,
    }
  );

  // Generate around 25 distinct expense entries (INR scale) scattered over 30 days
  for (let i = 0; i < 25; i++) {
    const daysAgo = Math.floor(Math.random() * 28);
    const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const category = categories[Math.floor(Math.random() * categories.length)];
    let description = '';
    let amount = 0;
    
    switch (category) {
      case 'Food':
        description = foodDescriptions[Math.floor(Math.random() * foodDescriptions.length)];
        amount = Math.floor(Math.random() * 1200) + 150;
        break;
      case 'Travel':
        description = travelDescriptions[Math.floor(Math.random() * travelDescriptions.length)];
        amount = Math.floor(Math.random() * 800) + 80;
        break;
      case 'Shopping':
        description = shoppingDescriptions[Math.floor(Math.random() * shoppingDescriptions.length)];
        amount = Math.floor(Math.random() * 4500) + 500;
        break;
      case 'Bills':
        description = billsDescriptions[Math.floor(Math.random() * billsDescriptions.length)];
        amount = Math.floor(Math.random() * 2500) + 300;
        break;
      case 'Entertainment':
        description = entertainmentDescriptions[Math.floor(Math.random() * entertainmentDescriptions.length)];
        amount = Math.floor(Math.random() * 2000) + 200;
        break;
    }

    mockExpenses.push({
      id: `exp-${i}-${Math.random().toString(36).substr(2, 9)}`,
      amount,
      category,
      type: 'expense',
      description,
      date,
      isRecurring: category === 'Bills' && Math.random() > 0.4,
    });
  }

  return mockExpenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

const getSeededReminders = (): Reminder[] => {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 5).toISOString().split('T')[0];
  const nextWeek = new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return [
    {
      id: 'rem-1',
      title: 'Adobe Creative Cloud',
      amount: 4200.00,
      category: 'Bills',
      dueDate: nextWeek,
      frequency: 'monthly',
    },
    {
      id: 'rem-2',
      title: 'Office Rent Contribution',
      amount: 15000.00,
      category: 'Bills',
      dueDate: nextMonth,
      frequency: 'monthly',
    },
    {
      id: 'rem-3',
      title: 'Health Insurance Premium',
      amount: 6500.00,
      category: 'Bills',
      dueDate: nextMonth,
      frequency: 'monthly',
    }
  ];
};

export const ExpenseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget>({
    Food: 0,
    Travel: 0,
    Shopping: 0,
    Bills: 0,
    Entertainment: 0,
  });
  const [reminders, setReminders] = useState<Reminder[]>([]);

  // Synchronize loading states based on user session change
  useEffect(() => {
    if (!user) {
      setExpenses([]);
      setBudgets({ Food: 0, Travel: 0, Shopping: 0, Bills: 0, Entertainment: 0 });
      setReminders([]);
      return;
    }

    const emailKey = user.email.toLowerCase();
    const expKey = `smartspend_expenses_${emailKey}`;
    const budKey = `smartspend_budgets_${emailKey}`;
    const remKey = `smartspend_reminders_${emailKey}`;

    const savedExpenses = localStorage.getItem(expKey);
    const savedBudgets = localStorage.getItem(budKey);
    const savedReminders = localStorage.getItem(remKey);

    // Load or Seed Expenses
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    } else {
      if (emailKey === 'guest@smartspend.com') {
        const seeded = getSeededExpenses();
        setExpenses(seeded);
        localStorage.setItem(expKey, JSON.stringify(seeded));
      } else {
        setExpenses([]);
        localStorage.setItem(expKey, JSON.stringify([]));
      }
    }

    // Load or Seed Budgets
    if (savedBudgets) {
      setBudgets(JSON.parse(savedBudgets));
    } else {
      const initialBudgets = emailKey === 'guest@smartspend.com'
        ? { Food: 25000, Travel: 12000, Shopping: 20000, Bills: 35000, Entertainment: 12000 }
        : { Food: 0, Travel: 0, Shopping: 0, Bills: 0, Entertainment: 0 };
      setBudgets(initialBudgets);
      localStorage.setItem(budKey, JSON.stringify(initialBudgets));
    }

    // Load or Seed Reminders
    if (savedReminders) {
      setReminders(JSON.parse(savedReminders));
    } else {
      if (emailKey === 'guest@smartspend.com') {
        const seededRems = getSeededReminders();
        setReminders(seededRems);
        localStorage.setItem(remKey, JSON.stringify(seededRems));
      } else {
        setReminders([]);
        localStorage.setItem(remKey, JSON.stringify([]));
      }
    }
  }, [user]);

  // Auto-save values to user-scoped localStorage keys
  useEffect(() => {
    if (user && expenses.length > 0) {
      localStorage.setItem(`smartspend_expenses_${user.email.toLowerCase()}`, JSON.stringify(expenses));
    } else if (user && expenses.length === 0) {
      localStorage.setItem(`smartspend_expenses_${user.email.toLowerCase()}`, JSON.stringify([]));
    }
  }, [expenses, user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`smartspend_budgets_${user.email.toLowerCase()}`, JSON.stringify(budgets));
    }
  }, [budgets, user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`smartspend_reminders_${user.email.toLowerCase()}`, JSON.stringify(reminders));
    }
  }, [reminders, user]);

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expense,
      id: `exp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setExpenses((prev) => [newExpense, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((exp) => exp.id !== id));
  };

  const updateExpense = (id: string, updatedFields: Partial<Expense>) => {
    setExpenses((prev) =>
      prev.map((exp) => (exp.id === id ? { ...exp, ...updatedFields } : exp))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    );
  };

  const updateBudget = (category: keyof Budget, amount: number) => {
    setBudgets((prev) => ({
      ...prev,
      [category]: amount,
    }));
  };

  const addReminder = (reminder: Omit<Reminder, 'id'>) => {
    const newReminder: Reminder = {
      ...reminder,
      id: `rem-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setReminders((prev) => [...prev, newReminder]);
  };

  const deleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((rem) => rem.id !== id));
  };

  const clearAllData = () => {
    setExpenses([]);
    setBudgets({
      Food: 0,
      Travel: 0,
      Shopping: 0,
      Bills: 0,
      Entertainment: 0,
    });
    setReminders([]);
  };

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        budgets,
        reminders,
        addExpense,
        deleteExpense,
        updateExpense,
        updateBudget,
        addReminder,
        deleteReminder,
        clearAllData,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};

export const useExpenses = () => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
};
