// Finance Tracker Pro with Transaction Management & Budgeting
class FinanceTracker {
  constructor() {
    this.currentUser = null;
    this.categories = [
      'food', 'transport', 'bills', 'shopping', 
      'entertainment', 'health', 'education', 'other'
    ];
    this.categoryNames = {
      'food': 'Food & Dining',
      'transport': 'Transportation',
      'bills': 'Bills & Utilities',
      'shopping': 'Shopping',
      'entertainment': 'Entertainment',
      'health': 'Health & Medical',
      'education': 'Education',
      'other': 'Other'
    };
    this.initializeElements();
    this.attachEventListeners();
    this.populateCategorySelects();
  }

  // DOM Elements
  initializeElements() {
    // Views
    this.loginView = document.getElementById('loginView');
    this.registerView = document.getElementById('registerView');
    this.dashboardView = document.getElementById('dashboardView');
    this.budgetView = document.getElementById('budgetView');

    // Forms
    this.loginForm = document.getElementById('loginForm');
    this.registerForm = document.getElementById('registerForm');
    this.transactionForm = document.getElementById('transactionForm');
    this.budgetForm = document.getElementById('budgetForm');
    this.editTransactionForm = document.getElementById('editTransactionForm');

    // Dashboard elements
    this.transactionList = document.getElementById('transactionList');
    this.balanceAmount = document.getElementById('balanceAmount');
    this.incomeAmount = document.getElementById('incomeAmount');
    this.expenseAmount = document.getElementById('expenseAmount');
    this.welcomeMessage = document.getElementById('welcomeMessage');
    this.budgetUsed = document.getElementById('budgetUsed');
    this.transactionCount = document.getElementById('transactionCount');

    // Filter elements
    this.categoryFilter = document.getElementById('categoryFilter');
    this.typeFilter = document.getElementById('typeFilter');
    this.searchFilter = document.getElementById('searchFilter');

    // Budget elements
    this.totalBudget = document.getElementById('totalBudget');
    this.remainingBudget = document.getElementById('remainingBudget');
    this.overspentBudget = document.getElementById('overspentBudget');
    this.budgetList = document.getElementById('budgetList');

    // Modal
    this.editModal = document.getElementById('editModal');
  }

  // Event Listeners
  attachEventListeners() {
    // Navigation
    document.getElementById('toRegister').addEventListener('click', (e) => {
      e.preventDefault();
      this.showView('register');
    });
    document.getElementById('toLogin').addEventListener('click', (e) => {
      e.preventDefault();
      this.showView('login');
    });
    document.getElementById('toBudgetView').addEventListener('click', () => this.showView('budget'));
    document.getElementById('toDashboard').addEventListener('click', () => this.showView('dashboard'));

    // Forms
    this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    this.registerForm.addEventListener('submit', (e) => this.handleRegister(e));
    this.transactionForm.addEventListener('submit', (e) => this.handleAddTransaction(e));
    this.budgetForm.addEventListener('submit', (e) => this.handleSetBudget(e));
    this.editTransactionForm.addEventListener('submit', (e) => this.handleEditTransaction(e));

    // Filters
    this.categoryFilter.addEventListener('change', () => this.renderTransactions());
    this.typeFilter.addEventListener('change', () => this.renderTransactions());
    this.searchFilter.addEventListener('input', () => this.renderTransactions());

    // Logout
    document.getElementById('logoutButton').addEventListener('click', () => this.handleLogout());
    document.getElementById('cancelEdit').addEventListener('click', () => this.hideEditModal());
  }

  // Populate category dropdowns
  populateCategorySelects() {
    const selects = [
      document.getElementById('transCategory'),
      document.getElementById('editTransCategory'),
      document.getElementById('budgetCategory')
    ];

    selects.forEach(select => {
      if (select) {
        select.innerHTML = '<option value="other">Select Category</option>';
        this.categories.forEach(cat => {
          const option = document.createElement('option');
          option.value = cat;
          option.textContent = this.categoryNames[cat];
          select.appendChild(option);
        });
      }
    });

    // Populate filter
    this.categoryFilter.innerHTML = '<option value="all">All Categories</option>';
    this.categories.forEach(cat => {
      const option = document.createElement('option');
      option.value = cat;
      option.textContent = this.categoryNames[cat];
      this.categoryFilter.appendChild(option);
    });
  }

  // Local Storage Helpers
  getUsers() {
    return JSON.parse(localStorage.getItem('users') || '{}');
  }

  saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
  }

  // View Management
  showView(viewName) {
    // Hide all views
    this.loginView.classList.add('hidden');
    this.registerView.classList.add('hidden');
    this.dashboardView.classList.add('hidden');
    this.budgetView.classList.add('hidden');

    // Show selected view
    switch(viewName) {
      case 'login':
        this.loginView.classList.remove('hidden');
        break;
      case 'register':
        this.registerView.classList.remove('hidden');
        break;
      case 'dashboard':
        this.dashboardView.classList.remove('hidden');
        this.renderTransactions();
        this.updateBudgetProgress();
        break;
      case 'budget':
        this.budgetView.classList.remove('hidden');
        this.renderBudgets();
        break;
    }
  }

  // Authentication
  handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const users = this.getUsers();

    // Validation
    if (!users[username] || users[username].password !== password) {
      document.getElementById('loginError').innerText = "Invalid credentials";
      document.getElementById('loginError').classList.remove('hidden');
      return;
    }

    // Successful login
    this.currentUser = username;
    this.showDashboard();
  }

  handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('registerUsername').value.trim();
    const password = document.getElementById('registerPassword').value;
    const users = this.getUsers();

    // Check if username exists
    if (users[username]) {
      document.getElementById('registerError').innerText = "Username already exists";
      document.getElementById('registerError').classList.remove('hidden');
      return;
    }

    // Create new user with default budgets
    users[username] = { 
      password, 
      transactions: [],
      budgets: {}
    };
    this.saveUsers(users);
    
    // Redirect to login
    this.showView('login');
  }

  handleLogout() {
    this.currentUser = null;
    this.showView('login');
  }

  // Dashboard
  showDashboard() {
    this.showView('dashboard');
    this.welcomeMessage.innerText = "Welcome, " + this.currentUser;
    this.renderTransactions();
    this.updateBudgetProgress();
  }

  // Transaction Management
  handleAddTransaction(e) {
    e.preventDefault();
    const desc = document.getElementById('transDesc').value;
    const amount = parseFloat(document.getElementById('transAmount').value);
    const type = document.getElementById('transType').value;
    const category = document.getElementById('transCategory').value;

    const users = this.getUsers();
    users[this.currentUser].transactions.push({ 
      id: Date.now().toString(),
      desc, 
      amount, 
      type,
      category,
      date: new Date().toISOString()
    });
    this.saveUsers(users);

    this.transactionForm.reset();
    this.renderTransactions();
    this.updateBudgetProgress();
  }

  handleEditTransaction(e) {
    e.preventDefault();
    const id = document.getElementById('editTransId').value;
    const desc = document.getElementById('editTransDesc').value;
    const amount = parseFloat(document.getElementById('editTransAmount').value);
    const type = document.getElementById('editTransType').value;
    const category = document.getElementById('editTransCategory').value;

    const users = this.getUsers();
    const transactionIndex = users[this.currentUser].transactions.findIndex(t => t.id === id);
    
    if (transactionIndex !== -1) {
      users[this.currentUser].transactions[transactionIndex] = {
        ...users[this.currentUser].transactions[transactionIndex],
        desc,
        amount,
        type,
        category
      };
      this.saveUsers(users);
      this.renderTransactions();
      this.updateBudgetProgress();
    }

    this.hideEditModal();
  }

  deleteTransaction(id) {
    const users = this.getUsers();
    users[this.currentUser].transactions = users[this.currentUser].transactions.filter(t => t.id !== id);
    this.saveUsers(users);
    this.renderTransactions();
    this.updateBudgetProgress();
  }

  showEditModal(transaction) {
    document.getElementById('editTransId').value = transaction.id;
    document.getElementById('editTransDesc').value = transaction.desc;
    document.getElementById('editTransAmount').value = transaction.amount;
    document.getElementById('editTransType').value = transaction.type;
    document.getElementById('editTransCategory').value = transaction.category;
    this.editModal.classList.remove('hidden');
  }

  hideEditModal() {
    this.editModal.classList.add('hidden');
  }

  // Budget Management
  handleSetBudget(e) {
    e.preventDefault();
    const category = document.getElementById('budgetCategory').value;
    const amount = parseFloat(document.getElementById('budgetAmount').value);

    if (!category) {
      alert('Please select a category');
      return;
    }

    const users = this.getUsers();
    users[this.currentUser].budgets[category] = amount;
    this.saveUsers(users);

    this.budgetForm.reset();
    this.renderBudgets();
    this.updateBudgetProgress();
  }

  deleteBudget(category) {
    const users = this.getUsers();
    delete users[this.currentUser].budgets[category];
    this.saveUsers(users);
    this.renderBudgets();
    this.updateBudgetProgress();
  }

  // Rendering
  renderTransactions() {
    const users = this.getUsers();
    let transactions = users[this.currentUser].transactions || [];
    
    // Apply filters
    const categoryFilter = this.categoryFilter.value;
    const typeFilter = this.typeFilter.value;
    const searchFilter = this.searchFilter.value.toLowerCase();

    if (categoryFilter !== 'all') {
      transactions = transactions.filter(t => t.category === categoryFilter);
    }

    if (typeFilter !== 'all') {
      transactions = transactions.filter(t => t.type === typeFilter);
    }

    if (searchFilter) {
      transactions = transactions.filter(t => 
        t.desc.toLowerCase().includes(searchFilter)
      );
    }

    this.transactionList.innerHTML = "";
    let balance = 0, income = 0, expense = 0;

    // Display transactions in reverse chronological order
    transactions.slice().reverse().forEach(tx => {
      const li = document.createElement('li');
      li.className = "flex justify-between items-center py-3 px-2 hover:bg-gray-50 rounded";
      
      const categoryColor = this.getCategoryColor(tx.category);
      
      li.innerHTML = `
        <div class="flex-1">
          <div class="flex items-center space-x-3">
            <div class="w-3 h-3 rounded-full ${categoryColor}"></div>
            <div>
              <span class="block font-medium">${tx.desc}</span>
              <div class="flex items-center space-x-2 text-xs text-gray-500">
                <span class="px-2 py-1 bg-gray-100 rounded">${this.categoryNames[tx.category]}</span>
                <span>${new Date(tx.date).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <span class="${tx.type === 'income' ? 'text-green-600' : 'text-red-600'} font-bold">
            ${tx.type === 'income' ? '+' : '-'}₱${tx.amount.toFixed(2)}
          </span>
          <button class="edit-btn p-1 text-blue-600 hover:text-blue-800" data-id="${tx.id}">
            <i class="fas fa-edit"></i>
          </button>
          <button class="delete-btn p-1 text-red-600 hover:text-red-800" data-id="${tx.id}">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      `;
      this.transactionList.appendChild(li);

      // Calculate totals
      if (tx.type === 'income') income += tx.amount;
      else expense += tx.amount;
    });

    balance = income - expense;

    // Update summary
    this.balanceAmount.innerText = "₱" + balance.toFixed(2);
    this.incomeAmount.innerText = "₱" + income.toFixed(2);
    this.expenseAmount.innerText = "₱" + expense.toFixed(2);
    this.transactionCount.innerText = `${transactions.length} transactions`;

    // Attach event listeners to edit/delete buttons
    this.attachTransactionButtonListeners();
  }

  renderBudgets() {
    const users = this.getUsers();
    const budgets = users[this.currentUser].budgets || {};
    const transactions = users[this.currentUser].transactions || [];
    
    this.budgetList.innerHTML = "";
    
    let totalBudget = 0;
    let totalSpent = 0;
    let totalRemaining = 0;
    let totalOverspent = 0;

    // Calculate category spending
    const categorySpending = {};
    this.categories.forEach(cat => {
      categorySpending[cat] = transactions
        .filter(t => t.category === cat && t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    });

    Object.entries(budgets).forEach(([category, budgetAmount]) => {
      const spent = categorySpending[category] || 0;
      const remaining = Math.max(0, budgetAmount - spent);
      const overspent = Math.max(0, spent - budgetAmount);
      const percentage = budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0;

      totalBudget += budgetAmount;
      totalSpent += spent;
      totalRemaining += remaining;
      totalOverspent += overspent;

      const budgetItem = document.createElement('div');
      budgetItem.className = 'p-4 border rounded-lg bg-white';
      budgetItem.innerHTML = `
        <div class="flex justify-between items-start mb-2">
          <div>
            <h3 class="font-semibold">${this.categoryNames[category]}</h3>
            <p class="text-sm text-gray-600">Budget: ₱${budgetAmount.toFixed(2)}</p>
          </div>
          <button class="delete-budget-btn text-red-600 hover:text-red-800" data-category="${category}">
            <i class="fas fa-trash"></i>
          </button>
        </div>
        
        <div class="mb-2">
          <div class="flex justify-between text-sm mb-1">
            <span>Spent: ₱${spent.toFixed(2)}</span>
            <span>${percentage.toFixed(1)}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div class="h-2 rounded-full ${percentage > 100 ? 'bg-red-600' : percentage > 80 ? 'bg-yellow-500' : 'bg-green-600'}" 
                 style="width: ${Math.min(percentage, 100)}%"></div>
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-2 text-sm">
          <div class="text-green-600">Remaining: ₱${remaining.toFixed(2)}</div>
          <div class="text-red-600">Overspent: ₱${overspent.toFixed(2)}</div>
        </div>
      `;
      this.budgetList.appendChild(budgetItem);
    });

    // Update budget summary
    this.totalBudget.innerText = "₱" + totalBudget.toFixed(2);
    this.remainingBudget.innerText = "₱" + totalRemaining.toFixed(2);
    this.overspentBudget.innerText = "₱" + totalOverspent.toFixed(2);

    // Attach delete listeners
    this.attachBudgetButtonListeners();

    // Show empty state
    if (Object.keys(budgets).length === 0) {
      this.budgetList.innerHTML = `
        <div class="text-center py-8 text-gray-500">
          <i class="fas fa-chart-pie text-4xl mb-4"></i>
          <p>No budgets set yet. Create your first budget above!</p>
        </div>
      `;
    }
  }

  updateBudgetProgress() {
    const users = this.getUsers();
    const budgets = users[this.currentUser].budgets || {};
    const transactions = users[this.currentUser].transactions || [];

    if (Object.keys(budgets).length === 0) {
      this.budgetUsed.innerText = "0%";
      return;
    }

    let totalBudget = 0;
    let totalSpent = 0;

    Object.entries(budgets).forEach(([category, budgetAmount]) => {
      totalBudget += budgetAmount;
      const spent = transactions
        .filter(t => t.category === category && t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      totalSpent += spent;
    });

    const percentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    this.budgetUsed.innerText = `${percentage.toFixed(1)}%`;
  }

  // Helper Methods
  getCategoryColor(category) {
    const colors = {
      'food': 'bg-red-500',
      'transport': 'bg-blue-500',
      'bills': 'bg-green-500',
      'shopping': 'bg-purple-500',
      'entertainment': 'bg-yellow-500',
      'health': 'bg-pink-500',
      'education': 'bg-indigo-500',
      'other': 'bg-gray-500'
    };
    return colors[category] || 'bg-gray-500';
  }

  attachTransactionButtonListeners() {
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const users = this.getUsers();
        const transaction = users[this.currentUser].transactions.find(t => t.id === id);
        if (transaction) {
          this.showEditModal(transaction);
        }
      });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        if (confirm('Are you sure you want to delete this transaction?')) {
          this.deleteTransaction(id);
        }
      });
    });
  }

  attachBudgetButtonListeners() {
    document.querySelectorAll('.delete-budget-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const category = e.currentTarget.getAttribute('data-category');
        if (confirm('Are you sure you want to delete this budget?')) {
          this.deleteBudget(category);
        }
      });
    });
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new FinanceTracker();
});