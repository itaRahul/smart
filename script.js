// Finsmart - Clean & Optimized
let currentUser = JSON.parse(localStorage.getItem('fs_current_user') || 'null');
let users = JSON.parse(localStorage.getItem('fs_users') || '{}');
let transactions = JSON.parse(localStorage.getItem('fs_transactions') || '[]');

// Immediate theme initialization (runs as soon as script loads)
(function() {
  const savedTheme = localStorage.getItem('fs_dark_mode');
  
  if (savedTheme === 'false') {
    // Apply light mode immediately
    document.documentElement.classList.add('light-mode');
    document.documentElement.style.setProperty('--bg-primary', '#FBFBFB');
    document.documentElement.style.setProperty('--text-primary', '#000000');
    document.documentElement.style.setProperty('--fs-bg', '#FBFBFB');
    document.documentElement.style.setProperty('--fs-text', '#000000');
    if (document.body) {
      document.body.classList.add('light-mode');
      document.body.style.setProperty('background', '#FBFBFB', 'important');
      document.body.style.setProperty('color', '#000000', 'important');
    }
  } else {
    // Apply dark mode immediately (default)
    document.documentElement.classList.remove('light-mode');
    document.documentElement.style.setProperty('--bg-primary', '#0a0a0a');
    document.documentElement.style.setProperty('--text-primary', '#ffffff');
    document.documentElement.style.setProperty('--fs-bg', '#0a0a0a');
    document.documentElement.style.setProperty('--fs-text', '#ffffff');
    if (document.body) {
      document.body.classList.remove('light-mode');
      document.body.style.setProperty('background', '#0a0a0a', 'important');
      document.body.style.setProperty('color', '#ffffff', 'important');
    }
  }
})();

// Core Functions
function save() {
  localStorage.setItem('fs_transactions', JSON.stringify(transactions));
  localStorage.setItem('fs_users', JSON.stringify(users));
  localStorage.setItem('fs_current_user', JSON.stringify(currentUser));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function fmt(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

// Authentication
function handleLogin(email, password) {
  if (users[email] && users[email].password === password) {
    currentUser = users[email];
    save();
    return true;
  }
  return false;
}

function handleRegister(name, email, password) {
  if (users[email]) {
    return false; // User already exists
  }
  
  users[email] = {
    id: uid(),
    name: name,
    email: email,
    password: password,
    joinDate: new Date().toISOString()
  };
  
  currentUser = users[email];
  save();
  return true;
}

function logout() {
  currentUser = null;
  save();
  updateGreeting();
}

// Greeting Update
function updateGreeting() {
  const greetingElement = document.getElementById('greeting');
  const accountBtn = document.getElementById('accountBtn');
  
  if (greetingElement) {
    if (currentUser) {
      const hour = new Date().getHours();
      let greeting = 'Good evening';
      if (hour < 12) greeting = 'Good morning';
      else if (hour < 17) greeting = 'Good afternoon';
      
      greetingElement.textContent = `${greeting}, ${currentUser.name}!`;
    } else {
      greetingElement.textContent = 'Welcome to Finsmart';
    }
  }
  
  if (accountBtn) {
    accountBtn.textContent = currentUser ? 'Logout' : 'Account';
  }
}

// Transaction Management
function addTransaction(type, amount, description, category = 'Other') {
  if (!currentUser) return false;
  
  const transaction = {
    id: uid(),
    userId: currentUser.id,
    type: type,
    amount: parseFloat(amount),
    description: description,
    category: category,
    date: new Date().toISOString(),
    timestamp: Date.now()
  };
  
  transactions.push(transaction);
  save();
  return true;
}

function getUserTransactions() {
  if (!currentUser) return [];
  return transactions.filter(t => t.userId === currentUser.id);
}

function getBalance() {
  const userTransactions = getUserTransactions();
  return userTransactions.reduce((balance, transaction) => {
    return transaction.type === 'income' 
      ? balance + transaction.amount 
      : balance - transaction.amount;
  }, 0);
}

function getMonthlyData() {
  const userTransactions = getUserTransactions();
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  const monthlyTransactions = userTransactions.filter(t => {
    const transactionDate = new Date(t.date);
    return transactionDate.getMonth() === currentMonth && 
           transactionDate.getFullYear() === currentYear;
  });
  
  const income = monthlyTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const expenses = monthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  
  return { income, expenses, transactions: monthlyTransactions };
}

// Dashboard Updates
function updateDashboard() {
  const balance = getBalance();
  const monthlyData = getMonthlyData();
  
  // Update balance
  const balanceElement = document.getElementById('balance');
  if (balanceElement) {
    balanceElement.textContent = fmt(balance);
    balanceElement.style.color = balance >= 0 ? '#4ade80' : '#f87171';
  }
  
  // Update monthly income
  const incomeElement = document.getElementById('monthlyIncome');
  if (incomeElement) {
    incomeElement.textContent = fmt(monthlyData.income);
  }
  
  // Update monthly expenses
  const expensesElement = document.getElementById('monthlyExpenses');
  if (expensesElement) {
    expensesElement.textContent = fmt(monthlyData.expenses);
  }
}

function renderTransactions() {
  const container = document.getElementById('transactionsList');
  if (!container) return;
  
  const userTransactions = getUserTransactions()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 10); // Show last 10 transactions
  
  if (userTransactions.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: rgba(255,255,255,0.6); padding: 20px;">No transactions yet</p>';
    return;
  }
  
  container.innerHTML = userTransactions.map(transaction => `
    <div class="transaction-item" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.1);">
      <div>
        <div style="font-weight: 500; margin-bottom: 4px;">${transaction.description}</div>
        <div style="font-size: 12px; color: rgba(255,255,255,0.6);">${transaction.category} • ${new Date(transaction.date).toLocaleDateString()}</div>
      </div>
      <div style="font-weight: 600; color: ${transaction.type === 'income' ? '#4ade80' : '#f87171'};">
        ${transaction.type === 'income' ? '+' : '-'}${fmt(transaction.amount)}
      </div>
    </div>
  `).join('');
}

// Notification System
function showNotification(title, message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'error' ? '#dc2626' : type === 'success' ? '#16a34a' : '#2563eb'};
    color: white;
    padding: 16px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    z-index: 10000;
    max-width: 300px;
    transform: translateX(100%);
    transition: transform 0.3s ease;
  `;
  
  notification.innerHTML = `
    <div style="font-weight: 600; margin-bottom: 4px;">${title}</div>
    <div style="font-size: 14px; opacity: 0.9;">${message}</div>
  `;
  
  document.body.appendChild(notification);
  
  // Animate in
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// Theme Management
function initializeTheme() {
  const savedTheme = localStorage.getItem('fs_dark_mode');
  const themeBtn = document.querySelector('button[onclick="toggleDarkMode()"]');
  
  if (savedTheme === 'false') {
    // Apply light mode
    document.body.classList.add('light-mode');
    document.documentElement.classList.add('light-mode');
    document.body.style.setProperty('background', '#FBFBFB', 'important');
    document.body.style.setProperty('color', '#000000', 'important');
    document.documentElement.style.setProperty('--bg-primary', '#FBFBFB');
    document.documentElement.style.setProperty('--text-primary', '#000000');
    document.documentElement.style.setProperty('--fs-bg', '#FBFBFB');
    document.documentElement.style.setProperty('--fs-text', '#000000');
    if (themeBtn) {
      themeBtn.textContent = '🌙 Dark Mode';
    }
  } else {
    // Apply dark mode (default)
    document.body.classList.remove('light-mode');
    document.documentElement.classList.remove('light-mode');
    document.body.style.setProperty('background', '#0a0a0a', 'important');
    document.body.style.setProperty('color', '#ffffff', 'important');
    document.documentElement.style.setProperty('--bg-primary', '#0a0a0a');
    document.documentElement.style.setProperty('--text-primary', '#ffffff');
    document.documentElement.style.setProperty('--fs-bg', '#0a0a0a');
    document.documentElement.style.setProperty('--fs-text', '#ffffff');
    if (themeBtn) {
      themeBtn.textContent = '☀️ Light Mode';
    }
  }
  
  // Ensure theme is saved if not set
  if (savedTheme === null) {
    localStorage.setItem('fs_dark_mode', 'true'); // Default to dark mode
  }
}

// Form handlers function
function setupFormHandlers() {
  // This function handles form submissions across different pages
  // Currently used for premium features like shared budgets and quick expenses
  
  // Shared Budget Form Handler
  const sharedBudgetForm = document.getElementById('sharedBudgetForm');
  if (sharedBudgetForm) {
    sharedBudgetForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const name = document.getElementById('budgetName')?.value?.trim();
      const amount = parseFloat(document.getElementById('budgetAmount')?.value);
      const members = document.getElementById('budgetMembers')?.value?.trim();
      const category = document.getElementById('budgetCategory')?.value;
      
      // Enhanced validation
      if (!name) {
        showNotification('Validation Error', 'Budget name is required', 'error');
        return;
      }
      if (!amount || amount <= 0) {
        showNotification('Validation Error', 'Please enter a valid amount greater than 0', 'error');
        return;
      }
      if (!members) {
        showNotification('Validation Error', 'Please add at least one member', 'error');
        return;
      }
      
      try {
        if (typeof createSharedBudget === 'function') {
          createSharedBudget(name, amount, members.split(',').map(m => m.trim()), category);
        }
        this.reset();
        showNotification('Budget Created', `Shared budget "${name}" created successfully`, 'success');
      } catch (error) {
        console.error('Failed to create shared budget:', error);
        showNotification('Error', 'Failed to create shared budget', 'error');
      }
    });
  }

  // Quick Expense Form Handler
  const quickExpenseForm = document.getElementById('quickExpenseForm');
  if (quickExpenseForm) {
    quickExpenseForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const description = document.getElementById('expenseDesc')?.value?.trim();
      const amount = parseFloat(document.getElementById('expenseAmount')?.value);
      const budgetId = document.getElementById('expenseBudget')?.value;
      
      // Enhanced validation
      if (!description) {
        showNotification('Validation Error', 'Expense description is required', 'error');
        return;
      }
      if (!amount || amount <= 0) {
        showNotification('Validation Error', 'Please enter a valid amount greater than 0', 'error');
        return;
      }
      if (!budgetId) {
        showNotification('Validation Error', 'Please select a budget', 'error');
        return;
      }
      
      try {
        if (typeof addGroupExpense === 'function') {
          addGroupExpense(description, amount, budgetId);
        }
        this.reset();
      } catch (error) {
        console.error('Failed to add expense:', error);
      }
    });
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
  // Initialize theme
  initializeTheme();
  
  // Update greeting
  updateGreeting();
  
  // Initialize dashboard
  updateDashboard();
  renderTransactions();
  
  // Unified UI: apply consistent animations and micro-interactions across pages
  (function applyUnifiedUI() {
    const add = (sel, ...cls) => document.querySelectorAll(sel).forEach(el => el.classList.add(...cls));
    add('.card', 'u-hover-lift', 'u-soft-shadow', 'u-fade-in-up');
    add('.btn', 'u-btn-hover', 'u-ripple');
    add('.input', 'u-input-focus');
    add('.nav-item', 'u-nav-hover');
    
    // Add ripple effect to buttons
    document.querySelectorAll('.btn, button').forEach(btn => {
      btn.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
          position: absolute;
          width: ${size}px;
          height: ${size}px;
          left: ${x}px;
          top: ${y}px;
          background: rgba(255,255,255,0.3);
          border-radius: 50%;
          transform: scale(0);
          animation: ripple 0.6s ease-out;
          pointer-events: none;
        `;
        
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
      });
    });
  })();
  
  // Modal close functionality
  const modal = document.getElementById('loginModal');
  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        if (typeof closeLoginModal === 'function') {
          closeLoginModal();
        }
      }
    });
  }
  
  // Setup form handlers after all other initialization is complete
  setupFormHandlers();
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes ripple {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }
  
  .u-hover-lift {
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  
  .u-hover-lift:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0,0,0,0.15);
  }
  
  .u-soft-shadow {
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  }
  
  .u-fade-in-up {
    animation: fadeInUp 0.6s ease-out;
  }
  
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .u-btn-hover {
    transition: all 0.2s ease;
  }
  
  .u-btn-hover:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  }
  
  .u-input-focus {
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }
  
  .u-input-focus:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
  
  .u-nav-hover {
    transition: background-color 0.2s ease;
  }
  
  .u-nav-hover:hover {
    background-color: rgba(255,255,255,0.1);
  }
`;
document.head.appendChild(style);

// Onboarding system
function showOnboarding() {
  if (localStorage.getItem('fs_onboarding_dismissed') === 'true') return;
  
  const container = document.createElement('div');
  container.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.3);
    z-index: 10000;
    max-width: 320px;
    animation: slideIn 0.5s ease-out;
  `;
  
  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
      <h3 style="margin: 0; font-size: 18px; font-weight: 600;">Welcome to Finsmart! 🎉</h3>
      <button id="onboardingClose" style="background: none; border: none; color: white; font-size: 20px; cursor: pointer; padding: 0; margin-left: 10px;">&times;</button>
    </div>
    <p style="margin: 0; font-size: 14px; line-height: 1.5; opacity: 0.9;">
      Track your finances, set budgets, and achieve your financial goals with our comprehensive platform.
    </p>
  `;
  
  document.body.appendChild(container);
  
  const closeBtn = container.querySelector('#onboardingClose');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      localStorage.setItem('fs_onboarding_dismissed', 'true');
      container.remove();
    });
  }
}

// Theme Toggle Function
function toggleDarkMode() {
  const currentTheme = localStorage.getItem('fs_dark_mode');
  const newTheme = currentTheme === 'false' ? 'true' : 'false';
  
  localStorage.setItem('fs_dark_mode', newTheme);
  
  const themeBtn = document.querySelector('button[onclick="toggleDarkMode()"]');
  
  if (newTheme === 'false') {
    // Switch to light mode
    document.body.classList.add('light-mode');
    document.documentElement.classList.add('light-mode');
    document.body.style.setProperty('background', '#FBFBFB', 'important');
    document.body.style.setProperty('color', '#000000', 'important');
    document.documentElement.style.setProperty('--bg-primary', '#FBFBFB');
    document.documentElement.style.setProperty('--text-primary', '#000000');
    document.documentElement.style.setProperty('--fs-bg', '#FBFBFB');
    document.documentElement.style.setProperty('--fs-text', '#000000');
    if (themeBtn) {
      themeBtn.textContent = '🌙 Dark Mode';
    }
  } else {
    // Switch to dark mode
    document.body.classList.remove('light-mode');
    document.documentElement.classList.remove('light-mode');
    document.body.style.setProperty('background', '#0a0a0a', 'important');
    document.body.style.setProperty('color', '#ffffff', 'important');
    document.documentElement.style.setProperty('--bg-primary', '#0a0a0a');
    document.documentElement.style.setProperty('--text-primary', '#ffffff');
    document.documentElement.style.setProperty('--fs-bg', '#0a0a0a');
    document.documentElement.style.setProperty('--fs-text', '#ffffff');
    if (themeBtn) {
      themeBtn.textContent = '☀️ Light Mode';
    }
  }
}

// Make toggleDarkMode globally available
window.toggleDarkMode = toggleDarkMode;

// Ensure function is available when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function() {
    window.toggleDarkMode = toggleDarkMode;
    // Update button text based on current theme
    const themeBtn = document.querySelector('button[onclick="toggleDarkMode()"]');
    if (themeBtn) {
      const currentTheme = localStorage.getItem('fs_dark_mode');
      themeBtn.textContent = currentTheme === 'false' ? '🌙 Dark Mode' : '☀️ Light Mode';
    }
  });
} else {
  // DOM already loaded, assign immediately
  window.toggleDarkMode = toggleDarkMode;
}

// Initialize theme on page load
document.addEventListener('DOMContentLoaded', initializeTheme);

// Also initialize immediately if DOM is already loaded
if (document.readyState !== 'loading') {
  initializeTheme();
}
