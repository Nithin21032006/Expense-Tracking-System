// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Dashboard
    initDashboard();
    
    // Setup event listeners
    setupDashboardListeners();
    
    // Load initial data
    loadDashboardData();
});

// Initialize Dashboard
function initDashboard() {
    // Set current date in date inputs
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 30);
    
    document.getElementById('dateFrom').value = yesterday.toISOString().split('T')[0];
    document.getElementById('dateTo').value = today.toISOString().split('T')[0];
    
    // Initialize charts
    initCharts();
}

// Setup event listeners
function setupDashboardListeners() {
    // Date range buttons
    document.querySelectorAll('.date-btn').forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            document.querySelectorAll('.date-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Handle custom range toggle
            const period = this.dataset.period;
            const customRange = document.getElementById('customRange');
            
            if (period === 'custom') {
                customRange.style.display = 'flex';
            } else {
                customRange.style.display = 'none';
                updateDashboardForPeriod(period);
            }
        });
    });
    
    // Apply custom range
    document.getElementById('applyCustomRange').addEventListener('click', function() {
        const from = document.getElementById('dateFrom').value;
        const to = document.getElementById('dateTo').value;
        
        if (from && to) {
            updateDashboardForCustomRange(from, to);
        }
    });
    
    // Quick add button
    document.getElementById('quickAddBtn').addEventListener('click', function() {
        document.getElementById('quickAddModal').classList.add('active');
    });
    
    // Quick add form submission
    document.getElementById('quickAddForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addQuickExpense();
    });
    
    // View reports button
    document.getElementById('viewReportsBtn').addEventListener('click', function() {
        window.location.href = 'analytics.html';
    });
    
    // Chart type changes
    document.getElementById('overviewChartType').addEventListener('change', function() {
        updateSpendingChart();
    });
    
    document.getElementById('overviewTimeframe').addEventListener('change', function() {
        updateSpendingChart();
    });
    
    document.getElementById('categoryTimeframe').addEventListener('change', function() {
        updateCategoryChart();
    });
    
    document.getElementById('topCategoriesTimeframe').addEventListener('change', function() {
        loadTopCategories();
    });
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        logout();
    });
    
    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(button => {
        button.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });
    
    // Close modal when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
}

// Initialize charts
let spendingChart, categoryChart;

function initCharts() {
    // Spending Overview Chart
    const spendingCtx = document.getElementById('spendingChart').getContext('2d');
    spendingChart = new Chart(spendingCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
            datasets: [{
                label: 'Spending',
                data: [1200, 1900, 1500, 2200, 1800, 2500, 2000],
                borderColor: '#4f46e5',
                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `$${context.raw.toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
    
    // Category Distribution Chart
    const categoryCtx = document.getElementById('categoryChart').getContext('2d');
    categoryChart = new Chart(categoryCtx, {
        type: 'doughnut',
        data: {
            labels: ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Bills', 'Others'],
            datasets: [{
                data: [30, 20, 15, 10, 15, 10],
                backgroundColor: [
                    '#ef4444',
                    '#3b82f6',
                    '#8b5cf6',
                    '#ec4899',
                    '#10b981',
                    '#f59e0b'
                ],
                borderWidth: 2,
                borderColor: 'white'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

// Load dashboard data
function loadDashboardData() {
    showLoading();
    
    // Simulate API call with timeout
    setTimeout(() => {
        updateDashboardStats();
        loadRecentTransactions();
        loadTopCategories();
        updateBudgetStatus();
        hideLoading();
    }, 1000);
}

// Update dashboard statistics
function updateDashboardStats() {
    // Mock data - replace with actual API data
    const stats = {
        totalExpenses: 2450.75,
        averageDaily: 81.69,
        transactionCount: 42,
        budgetUsed: 65,
        budgetTotal: 3000,
        change: 12.5
    };
    
    document.getElementById('totalExpenses').textContent = `$${stats.totalExpenses.toFixed(2)}`;
    document.getElementById('averageDaily').textContent = `$${stats.averageDaily.toFixed(2)}`;
    document.getElementById('transactionCount').textContent = stats.transactionCount;
    document.getElementById('budgetUsed').textContent = `${stats.budgetUsed}%`;
    document.getElementById('budgetProgress').style.width = `${stats.budgetUsed}%`;
    document.getElementById('budgetText').textContent = `$${(stats.totalExpenses).toFixed(2)} / $${stats.budgetTotal}`;
    
    const changeElement = document.getElementById('totalChange');
    const changeIndicator = changeElement.querySelector('.change-indicator');
    changeIndicator.textContent = `${stats.change >= 0 ? '+' : ''}${stats.change.toFixed(1)}%`;
    changeIndicator.className = `change-indicator ${stats.change >= 0 ? 'up' : 'down'}`;
}

// Load recent transactions
function loadRecentTransactions() {
    const container = document.getElementById('recentTransactions');
    
    // Mock data - replace with actual API data
    const transactions = [
        { description: 'Dinner at Restaurant', category: 'Food & Dining', amount: 45.50, time: 'Today, 7:30 PM', icon: 'fa-utensils' },
        { description: 'Gas Station', category: 'Transportation', amount: 32.00, time: 'Yesterday, 5:15 PM', icon: 'fa-gas-pump' },
        { description: 'Grocery Shopping', category: 'Food & Dining', amount: 85.75, time: 'Yesterday, 3:45 PM', icon: 'fa-shopping-cart' },
        { description: 'Netflix Subscription', category: 'Entertainment', amount: 15.99, time: '2 days ago', icon: 'fa-tv' },
        { description: 'Electricity Bill', category: 'Bills & Utilities', amount: 120.50, time: '3 days ago', icon: 'fa-bolt' }
    ];
    
    container.innerHTML = transactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-icon">
                <i class="fas ${transaction.icon}"></i>
            </div>
            <div class="transaction-info">
                <h4>${transaction.description}</h4>
                <p class="transaction-category">${transaction.category}</p>
            </div>
            <div class="transaction-amount">
                <span class="amount">$${transaction.amount.toFixed(2)}</span>
                <span class="time">${transaction.time}</span>
            </div>
        </div>
    `).join('');
}

// Load top categories
function loadTopCategories() {
    const container = document.getElementById('topCategoriesList');
    
    // Mock data - replace with actual API data
    const categories = [
        { name: 'Food & Dining', amount: 450.00, percentage: 25, color: '#ef4444' },
        { name: 'Transportation', amount: 324.00, percentage: 18, color: '#3b82f6' },
        { name: 'Shopping', amount: 270.00, percentage: 15, color: '#8b5cf6' },
        { name: 'Bills & Utilities', amount: 216.00, percentage: 12, color: '#10b981' },
        { name: 'Entertainment', amount: 180.00, percentage: 10, color: '#ec4899' }
    ];
    
    container.innerHTML = categories.map(category => `
        <div class="category-item">
            <div class="category-info">
                <div class="category-color" style="background-color: ${category.color}"></div>
                <div>
                    <h4>${category.name}</h4>
                    <p class="category-percentage">${category.percentage}% of total</p>
                </div>
            </div>
            <div class="category-amount">$${category.amount.toFixed(2)}</div>
        </div>
    `).join('');
}

// Update budget status
function updateBudgetStatus() {
    const container = document.getElementById('budgetList');
    
    // Mock data - replace with actual API data
    const budgets = [
        { name: 'Food & Dining', spent: 450, total: 600, status: 'good' },
        { name: 'Shopping', spent: 380, total: 400, status: 'warning' },
        { name: 'Transportation', spent: 200, total: 300, status: 'good' },
        { name: 'Entertainment', spent: 120, total: 200, status: 'good' }
    ];
    
    container.innerHTML = budgets.map(budget => {
        const percentage = (budget.spent / budget.total) * 100;
        const statusClass = budget.status === 'warning' ? 'warning' : '';
        
        return `
            <div class="budget-item ${statusClass}">
                <div class="budget-info">
                    <h4>${budget.name}</h4>
                    <p>$${budget.spent.toFixed(2)} / $${budget.total.toFixed(2)}</p>
                </div>
                <div class="budget-progress-bar">
                    <div class="progress" style="width: ${percentage}%"></div>
                </div>
                <div class="budget-status">
                    <span class="status-${budget.status}">${budget.status.charAt(0).toUpperCase() + budget.status.slice(1)}</span>
                </div>
            </div>
        `;
    }).join('');
}

// Update spending chart
function updateSpendingChart() {
    const chartType = document.getElementById('overviewChartType').value;
    const timeframe = document.getElementById('overviewTimeframe').value;
    
    // Mock data based on timeframe
    let labels, data;
    
    switch(timeframe) {
        case '7d':
            labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
            data = [45, 32, 85, 28, 67, 42, 39];
            break;
        case '30d':
            labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
            data = [450, 520, 480, 510];
            break;
        case '90d':
            labels = ['Month 1', 'Month 2', 'Month 3'];
            data = [1450, 1520, 1480];
            break;
        case '1y':
            labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            data = [1200, 1900, 1500, 2200, 1800, 2500, 2000, 2300, 2100, 2400, 2200, 2600];
            break;
    }
    
    // Update chart
    spendingChart.config.type = chartType;
    spendingChart.data.labels = labels;
    spendingChart.data.datasets[0].data = data;
    spendingChart.update();
    
    showToast('Chart updated successfully', 'success');
}

// Update category chart
function updateCategoryChart() {
    const timeframe = document.getElementById('categoryTimeframe').value;
    
    // Mock data based on timeframe
    let data;
    
    switch(timeframe) {
        case 'month':
            data = [30, 20, 15, 10, 15, 10];
            break;
        case 'quarter':
            data = [28, 22, 16, 12, 14, 8];
            break;
        case 'year':
            data = [32, 18, 14, 11, 16, 9];
            break;
    }
    
    // Update chart
    categoryChart.data.datasets[0].data = data;
    categoryChart.update();
    
    showToast('Category chart updated', 'success');
}

// Update dashboard for period
function updateDashboardForPeriod(period) {
    showLoading();
    
    // Update current period text
    const periodTexts = {
        'today': 'today',
        'week': 'this week',
        'month': 'this month',
        'quarter': 'this quarter',
        'year': 'this year'
    };
    
    document.getElementById('currentPeriod').textContent = periodTexts[period];
    
    // Simulate API call
    setTimeout(() => {
        // Update all dashboard data for the selected period
        updateDashboardStats();
        loadRecentTransactions();
        loadTopCategories();
        updateBudgetStatus();
        updateSpendingChart();
        updateCategoryChart();
        
        hideLoading();
        showToast(`Dashboard updated for ${periodTexts[period]}`, 'success');
    }, 1500);
}

// Update dashboard for custom range
function updateDashboardForCustomRange(from, to) {
    showLoading();
    
    // Update current period text
    const fromDate = new Date(from).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const toDate = new Date(to).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    document.getElementById('currentPeriod').textContent = `${fromDate} - ${toDate}`;
    
    // Simulate API call
    setTimeout(() => {
        // Update all dashboard data for custom range
        updateDashboardStats();
        loadRecentTransactions();
        loadTopCategories();
        updateBudgetStatus();
        updateSpendingChart();
        updateCategoryChart();
        
        hideLoading();
        showToast(`Dashboard updated for custom range`, 'success');
    }, 1500);
}

// Add quick expense
function addQuickExpense() {
    const amount = parseFloat(document.getElementById('quickAmount').value);
    const category = document.getElementById('quickCategory').value;
    const description = document.getElementById('quickDescription').value;
    
    if (!amount || !category) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    showLoading();
    
    // Simulate API call
    setTimeout(() => {
        // Reset form
        document.getElementById('quickAddForm').reset();
        document.getElementById('quickAddModal').classList.remove('active');
        
        // Update dashboard
        updateDashboardStats();
        loadRecentTransactions();
        
        hideLoading();
        showToast('Expense added successfully!', 'success');
    }, 1000);
}

// Show loading spinner
function showLoading() {
    document.getElementById('loadingSpinner').classList.add('active');
}

// Hide loading spinner
function hideLoading() {
    document.getElementById('loadingSpinner').classList.remove('active');
}

// Show toast notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'auth.html';
}

// Initialize user greeting
function initUserGreeting() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const greeting = document.getElementById('userGreeting');
    
    if (user.name) {
        greeting.textContent = user.name.split(' ')[0];
    } else if (user.email) {
        greeting.textContent = user.email.split('@')[0];
    }
    
    // Update user avatar and name in dropdown
    if (user.name || user.email) {
        const userName = user.name || user.email;
        document.getElementById('userName').textContent = userName;
        document.getElementById('userAvatar').src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=4f46e5&color=fff`;
    }
}

// Call initUserGreeting when DOM is loaded
document.addEventListener('DOMContentLoaded', initUserGreeting);