// Analytics JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Analytics
    initAnalytics();
    
    // Setup event listeners
    setupAnalyticsListeners();
    
    // Load initial data
    loadAnalyticsData();
});

// Initialize Analytics
function initAnalytics() {
    // Set current date in date inputs
    const today = new Date();
    const lastMonth = new Date(today);
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    document.getElementById('analyticsDateFrom').value = lastMonth.toISOString().split('T')[0];
    document.getElementById('analyticsDateTo').value = today.toISOString().split('T')[0];
    
    // Initialize charts
    initAnalyticsCharts();
    
    // Load categories for filter
    loadCategoriesForFilter();
}

// Setup event listeners
function setupAnalyticsListeners() {
    // Period selector
    document.getElementById('analyticsPeriod').addEventListener('change', function() {
        const period = this.value;
        const customRange = document.getElementById('analyticsCustomRange');
        
        if (period === 'custom') {
            customRange.style.display = 'flex';
        } else {
            customRange.style.display = 'none';
            updateAnalyticsForPeriod(period);
        }
    });
    
    // View toggle
    document.querySelectorAll('.view-btn').forEach(button => {
        button.addEventListener('click', function() {
            const view = this.dataset.view;
            
            // Update active button
            document.querySelectorAll('.view-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            this.classList.add('active');
            
            // Show selected view
            document.querySelectorAll('.charts-section').forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById(`${view}View`).classList.add('active');
        });
    });
    
    // Chart type buttons
    document.querySelectorAll('[data-chart]').forEach(button => {
        button.addEventListener('click', function() {
            const chart = this.dataset.chart;
            const type = this.dataset.type;
            
            // Update active button
            document.querySelectorAll(`[data-chart="${chart}"]`).forEach(btn => {
                btn.classList.remove('active');
            });
            this.classList.add('active');
            
            // Update chart type
            switch(chart) {
                case 'category':
                    updateCategoryChartType(type);
                    break;
                case 'payment':
                    updatePaymentChartType(type);
                    break;
            }
        });
    });
    
    // Chart controls
    document.getElementById('dailySpendingPeriod').addEventListener('change', updateDailySpendingChart);
    document.getElementById('timeOfDayPeriod').addEventListener('change', updateTimeOfDayChart);
    document.getElementById('dayOfWeekPeriod').addEventListener('change', updateDayOfWeekChart);
    document.getElementById('trendMonths').addEventListener('change', updateMonthlyTrendsChart);
    document.getElementById('trendMetric').addEventListener('change', updateMonthlyTrendsChart);
    document.getElementById('categoryTrendSelect').addEventListener('change', updateCategoryTrendChart);
    document.getElementById('growthPeriod').addEventListener('change', updateGrowthRateChart);
    document.getElementById('seasonalYear').addEventListener('change', updateSeasonalPatternsChart);
    document.getElementById('comparePeriod1').addEventListener('change', updatePeriodComparisonChart);
    document.getElementById('comparePeriod2').addEventListener('change', updatePeriodComparisonChart);
    document.getElementById('percentageChangeCategory').addEventListener('change', updatePercentageChangeChart);
    document.getElementById('budgetVsActualPeriod').addEventListener('change', updateBudgetVsActualChart);
    document.getElementById('comparisonDemographic').addEventListener('change', updateDemographicComparisonChart);
    
    // Report tabs
    document.querySelectorAll('.report-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const report = this.dataset.report;
            
            // Update active tab
            document.querySelectorAll('.report-tab').forEach(t => {
                t.classList.remove('active');
            });
            this.classList.add('active');
            
            // Show selected report
            document.querySelectorAll('.report-table').forEach(table => {
                table.classList.remove('active');
            });
            document.getElementById(`${report}Report`).classList.add('active');
            
            // Load report data if needed
            if (report === 'category') {
                loadCategoryReport();
            } else if (report === 'monthly') {
                loadMonthlyReport();
            }
        });
    });
    
    // Export buttons
    document.getElementById('exportReportBtn').addEventListener('click', function() {
        document.getElementById('exportModal').classList.add('active');
    });
    
    document.getElementById('comparePeriodsBtn').addEventListener('click', function() {
        // Switch to comparison view
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector('[data-view="comparison"]').classList.add('active');
        
        document.querySelectorAll('.charts-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById('comparisonView').classList.add('active');
    });
    
    document.getElementById('refreshInsights').addEventListener('click', loadInsights);
    document.getElementById('generateReport').addEventListener('click', generatePDFReport);
    document.getElementById('exportCSV').addEventListener('click', exportCSVReport);
    document.getElementById('confirmExport').addEventListener('click', exportAnalyticsReport);
    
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

// Initialize analytics charts
let categoryBreakdownChart, paymentMethodsChart, dailySpendingChart, timeOfDayChart, 
    dayOfWeekChart, monthlyTrendsChart, categoryTrendChart, growthRateChart, 
    seasonalPatternsChart, periodComparisonChart, percentageChangeChart,
    budgetVsActualChart, demographicComparisonChart;

function initAnalyticsCharts() {
    // Category Breakdown Chart
    const categoryCtx = document.getElementById('categoryBreakdownChart').getContext('2d');
    categoryBreakdownChart = new Chart(categoryCtx, {
        type: 'pie',
        data: getCategoryData(),
        options: getChartOptions('Category Breakdown')
    });
    
    // Payment Methods Chart
    const paymentCtx = document.getElementById('paymentMethodsChart').getContext('2d');
    paymentMethodsChart = new Chart(paymentCtx, {
        type: 'pie',
        data: getPaymentData(),
        options: getChartOptions('Payment Methods')
    });
    
    // Daily Spending Chart
    const dailyCtx = document.getElementById('dailySpendingChart').getContext('2d');
    dailySpendingChart = new Chart(dailyCtx, {
        type: 'bar',
        data: getDailySpendingData(),
        options: getChartOptions('Daily Spending', 'bar')
    });
    
    // Time of Day Chart
    const timeCtx = document.getElementById('timeOfDayChart').getContext('2d');
    timeOfDayChart = new Chart(timeCtx, {
        type: 'radar',
        data: getTimeOfDayData(),
        options: getChartOptions('Time of Day', 'radar')
    });
    
    // Day of Week Chart
    const dayCtx = document.getElementById('dayOfWeekChart').getContext('2d');
    dayOfWeekChart = new Chart(dayCtx, {
        type: 'polarArea',
        data: getDayOfWeekData(),
        options: getChartOptions('Day of Week', 'polarArea')
    });
    
    // Monthly Trends Chart
    const monthlyCtx = document.getElementById('monthlyTrendsChart').getContext('2d');
    monthlyTrendsChart = new Chart(monthlyCtx, {
        type: 'line',
        data: getMonthlyTrendsData(),
        options: getChartOptions('Monthly Trends', 'line')
    });
    
    // Category Trend Chart
    const categoryTrendCtx = document.getElementById('categoryTrendChart').getContext('2d');
    categoryTrendChart = new Chart(categoryTrendCtx, {
        type: 'line',
        data: getCategoryTrendData(),
        options: getChartOptions('Category Trends', 'line')
    });
    
    // Growth Rate Chart
    const growthCtx = document.getElementById('growthRateChart').getContext('2d');
    growthRateChart = new Chart(growthCtx, {
        type: 'bar',
        data: getGrowthRateData(),
        options: getChartOptions('Growth Rate', 'bar')
    });
    
    // Seasonal Patterns Chart
    const seasonalCtx = document.getElementById('seasonalPatternsChart').getContext('2d');
    seasonalPatternsChart = new Chart(seasonalCtx, {
        type: 'line',
        data: getSeasonalPatternsData(),
        options: getChartOptions('Seasonal Patterns', 'line')
    });
    
    // Period Comparison Chart
    const periodCtx = document.getElementById('periodComparisonChart').getContext('2d');
    periodComparisonChart = new Chart(periodCtx, {
        type: 'bar',
        data: getPeriodComparisonData(),
        options: getChartOptions('Period Comparison', 'bar')
    });
    
    // Percentage Change Chart
    const percentageCtx = document.getElementById('percentageChangeChart').getContext('2d');
    percentageChangeChart = new Chart(percentageCtx, {
        type: 'bar',
        data: getPercentageChangeData(),
        options: getChartOptions('Percentage Change', 'bar')
    });
    
    // Budget vs Actual Chart
    const budgetCtx = document.getElementById('budgetVsActualChart').getContext('2d');
    budgetVsActualChart = new Chart(budgetCtx, {
        type: 'bar',
        data: getBudgetVsActualData(),
        options: getChartOptions('Budget vs Actual', 'bar')
    });
    
    // Demographic Comparison Chart
    const demographicCtx = document.getElementById('demographicComparisonChart').getContext('2d');
    demographicComparisonChart = new Chart(demographicCtx, {
        type: 'bar',
        data: getDemographicComparisonData(),
        options: getChartOptions('Demographic Comparison', 'bar')
    });
}

// Chart data generators (mock data)
function getCategoryData() {
    return {
        labels: ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Bills', 'Health', 'Education', 'Other'],
        datasets: [{
            data: [25, 18, 15, 12, 10, 8, 7, 5],
            backgroundColor: [
                '#ef4444', '#f97316', '#f59e0b', '#84cc16',
                '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6'
            ],
            borderWidth: 2,
            borderColor: 'white'
        }]
    };
}

function getPaymentData() {
    return {
        labels: ['Credit Card', 'Debit Card', 'Cash', 'Bank Transfer', 'Digital Wallet'],
        datasets: [{
            data: [40, 25, 15, 12, 8],
            backgroundColor: [
                '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6'
            ]
        }]
    };
}

function getDailySpendingData() {
    const labels = [];
    const data = [];
    
    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        data.push(Math.floor(Math.random() * 200) + 50);
    }
    
    return {
        labels: labels,
        datasets: [{
            label: 'Daily Spending',
            data: data,
            backgroundColor: '#4f46e5',
            borderColor: '#4f46e5',
            borderWidth: 1
        }]
    };
}

function getTimeOfDayData() {
    return {
        labels: ['Morning', 'Afternoon', 'Evening', 'Night'],
        datasets: [{
            label: 'Spending by Time',
            data: [20, 35, 40, 15],
            backgroundColor: 'rgba(79, 70, 229, 0.2)',
            borderColor: '#4f46e5',
            borderWidth: 2
        }]
    };
}

function getDayOfWeekData() {
    return {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
            label: 'Spending by Day',
            data: [120, 140, 130, 150, 180, 220, 160],
            backgroundColor: [
                '#ef4444', '#f97316', '#f59e0b', '#84cc16',
                '#10b981', '#06b6d4', '#3b82f6'
            ]
        }]
    };
}

function getMonthlyTrendsData() {
    const labels = [];
    const data = [];
    
    for (let i = 11; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        labels.push(date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
        data.push(Math.floor(Math.random() * 1000) + 1500);
    }
    
    return {
        labels: labels,
        datasets: [{
            label: 'Monthly Spending',
            data: data,
            borderColor: '#4f46e5',
            backgroundColor: 'rgba(79, 70, 229, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4
        }]
    };
}

function getChartOptions(title, type = 'pie') {
    const baseOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: type === 'pie' || type === 'doughnut' ? 'right' : 'top',
                labels: {
                    padding: 20,
                    usePointStyle: true
                }
            },
            title: {
                display: false
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        if (type === 'pie' || type === 'doughnut' || type === 'polarArea') {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: $${value} (${percentage}%)`;
                        }
                        return `$${context.raw}`;
                    }
                }
            }
        }
    };
    
    if (type === 'bar' || type === 'line') {
        baseOptions.scales = {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: function(value) {
                        return '$' + value;
                    }
                }
            }
        };
    }
    
    return baseOptions;
}

// Load analytics data
function loadAnalyticsData() {
    showLoading();
    
    // Simulate API calls
    setTimeout(() => {
        updateMetrics();
        loadInsights();
        loadCategoryReport();
        hideLoading();
    }, 1500);
}

// Update metrics
function updateMetrics() {
    const metrics = {
        total: 2450.75,
        avg: 58.35,
        transactions: 42,
        topCategory: 'Food & Dining',
        topCategoryAmount: 612.50,
        totalChange: 12.5,
        avgChange: -5.2
    };
    
    document.getElementById('metricTotal').textContent = `$${metrics.total.toFixed(2)}`;
    document.getElementById('metricAvg').textContent = `$${metrics.avg.toFixed(2)}`;
    document.getElementById('metricTransactions').textContent = metrics.transactions;
    document.getElementById('metricTopCategory').textContent = metrics.topCategory;
    document.getElementById('metricTopCategoryAmount').textContent = `$${metrics.topCategoryAmount.toFixed(2)}`;
    
    const totalChange = document.getElementById('metricTotalChange');
    totalChange.querySelector('.change').textContent = `${metrics.totalChange >= 0 ? '+' : ''}${metrics.totalChange.toFixed(1)}%`;
    totalChange.querySelector('.change').className = `change ${metrics.totalChange >= 0 ? 'up' : 'down'}`;
}

// Load insights
function loadInsights() {
    const insights = [
        {
            type: 'warning',
            title: 'High Spending Alert',
            category: 'Food & Dining',
            message: 'Your spending on Food & Dining is 35% higher than your monthly average. Consider reducing restaurant visits.',
            stats: {
                current: 450,
                average: 333
            }
        },
        {
            type: 'good',
            title: 'Savings Opportunity',
            category: 'Transportation',
            message: 'Great job! Your transportation costs are 20% lower than last month. Keep up the good work!',
            stats: {
                current: 200,
                lastMonth: 250
            }
        },
        {
            type: 'info',
            title: 'Trend Analysis',
            category: 'Overall Spending',
            message: 'Your overall spending shows a decreasing trend over the last 3 months. Total savings: $150.',
            stats: {
                trend: 'Decreasing',
                savings: 150
            }
        },
        {
            type: 'default',
            title: 'Budget Status',
            category: 'All Categories',
            message: 'You\'re on track with your budget! 65% of the month completed, 60% of budget used.',
            budgetUsed: 60
        }
    ];
    
    const container = document.querySelector('.insights-grid');
    container.innerHTML = insights.map(insight => {
        let statsHTML = '';
        
        if (insight.type === 'warning' || insight.type === 'good') {
            statsHTML = `
                <div class="insight-stats">
                    <span>Current: $${insight.stats.current}</span>
                    <span>${insight.type === 'warning' ? 'Average' : 'Last Month'}: $${insight.type === 'warning' ? insight.stats.average : insight.stats.lastMonth}</span>
                </div>
            `;
        } else if (insight.type === 'info') {
            statsHTML = `
                <div class="insight-stats">
                    <span>Trend: ${insight.stats.trend}</span>
                    <span>Savings: $${insight.stats.savings}</span>
                </div>
            `;
        } else if (insight.type === 'default') {
            statsHTML = `
                <div class="budget-progress">
                    <div class="progress-bar">
                        <div class="progress" style="width: ${insight.budgetUsed}%"></div>
                    </div>
                    <span class="progress-text">${insight.budgetUsed}% used</span>
                </div>
            `;
        }
        
        let actionsHTML = '';
        if (insight.type === 'warning') {
            actionsHTML = `
                <div class="insight-actions">
                    <button class="btn btn-outline btn-sm">Set Budget</button>
                    <button class="btn btn-outline btn-sm">View Details</button>
                </div>
            `;
        } else if (insight.type === 'good') {
            actionsHTML = `
                <div class="insight-actions">
                    <button class="btn btn-outline btn-sm">Track Progress</button>
                </div>
            `;
        } else if (insight.type === 'info') {
            actionsHTML = `
                <div class="insight-actions">
                    <button class="btn btn-outline btn-sm">View Trends</button>
                </div>
            `;
        } else {
            actionsHTML = `
                <div class="insight-actions">
                    <button class="btn btn-outline btn-sm">Adjust Budget</button>
                </div>
            `;
        }
        
        return `
            <div class="insight-card ${insight.type}">
                <div class="insight-header">
                    <div class="insight-icon">
                        <i class="fas ${getInsightIcon(insight.type)}"></i>
                    </div>
                    <div class="insight-title">
                        <h3>${insight.title}</h3>
                        <span class="insight-category">${insight.category}</span>
                    </div>
                </div>
                <div class="insight-content">
                    <p>${insight.message}</p>
                    ${statsHTML}
                </div>
                ${actionsHTML}
            </div>
        `;
    }).join('');
}

function getInsightIcon(type) {
    switch(type) {
        case 'warning': return 'fa-exclamation-triangle';
        case 'good': return 'fa-check-circle';
        case 'info': return 'fa-chart-line';
        default: return 'fa-bullseye';
    }
}

// Load categories for filter
function loadCategoriesForFilter() {
    const categories = ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Bills & Utilities', 'Health & Fitness', 'Education', 'Travel', 'Gifts', 'Other'];
    
    const select = document.getElementById('filterByCategory');
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.toLowerCase().replace(/ & /g, '_').replace(/ /g, '_');
        option.textContent = category;
        select.appendChild(option);
    });
}

// Load category report
function loadCategoryReport() {
    const data = [
        { category: 'Food & Dining', amount: 612.50, percentage: 25, transactions: 28, avgTransaction: 21.88, trend: 'up' },
        { category: 'Transportation', amount: 441.00, percentage: 18, transactions: 22, avgTransaction: 20.05, trend: 'down' },
        { category: 'Shopping', amount: 367.50, percentage: 15, transactions: 18, avgTransaction: 20.42, trend: 'up' },
        { category: 'Entertainment', amount: 294.00, percentage: 12, transactions: 15, avgTransaction: 19.60, trend: 'stable' },
        { category: 'Bills & Utilities', amount: 245.00, percentage: 10, transactions: 8, avgTransaction: 30.63, trend: 'up' },
        { category: 'Health & Fitness', amount: 196.00, percentage: 8, transactions: 12, avgTransaction: 16.33, trend: 'down' },
        { category: 'Education', amount: 147.00, percentage: 6, transactions: 6, avgTransaction: 24.50, trend: 'stable' },
        { category: 'Other', amount: 98.00, percentage: 4, transactions: 5, avgTransaction: 19.60, trend: 'up' }
    ];
    
    const tbody = document.getElementById('categoryReportBody');
    tbody.innerHTML = data.map(item => `
        <tr>
            <td><strong>${item.category}</strong></td>
            <td>$${item.amount.toFixed(2)}</td>
            <td>${item.percentage}%</td>
            <td>${item.transactions}</td>
            <td>$${item.avgTransaction.toFixed(2)}</td>
            <td>
                <span class="trend-indicator ${item.trend}">
                    <i class="fas fa-arrow-${item.trend === 'up' ? 'up' : item.trend === 'down' ? 'down' : 'right'}"></i>
                    ${item.trend}
                </span>
            </td>
        </tr>
    `).join('');
}

// Load monthly report
function loadMonthlyReport() {
    const data = [
        { month: 'Jan 2024', total: 2200, transactions: 38, avgDaily: 71.0, change: 5.2, topCategory: 'Shopping' },
        { month: 'Feb 2024', total: 2350, transactions: 42, avgDaily: 83.9, change: 6.8, topCategory: 'Food & Dining' },
        { month: 'Mar 2024', total: 2100, transactions: 35, avgDaily: 67.7, change: -10.6, topCategory: 'Transportation' },
        { month: 'Apr 2024', total: 2450, transactions: 45, avgDaily: 81.7, change: 16.7, topCategory: 'Food & Dining' },
        { month: 'May 2024', total: 2300, transactions: 40, avgDaily: 74.2, change: -6.1, topCategory: 'Entertainment' },
        { month: 'Jun 2024', total: 2550, transactions: 48, avgDaily: 85.0, change: 10.9, topCategory: 'Shopping' }
    ];
    
    const tbody = document.getElementById('monthlyReportBody');
    tbody.innerHTML = data.map(item => `
        <tr>
            <td><strong>${item.month}</strong></td>
            <td>$${item.total.toFixed(2)}</td>
            <td>${item.transactions}</td>
            <td>$${item.avgDaily.toFixed(1)}</td>
            <td>
                <span class="change-indicator ${item.change >= 0 ? 'up' : 'down'}">
                    ${item.change >= 0 ? '+' : ''}${item.change.toFixed(1)}%
                </span>
            </td>
            <td>${item.topCategory}</td>
        </tr>
    `).join('');
}

// Chart update functions
function updateCategoryChartType(type) {
    categoryBreakdownChart.config.type = type;
    categoryBreakdownChart.update();
}

function updatePaymentChartType(type) {
    paymentMethodsChart.config.type = type;
    paymentMethodsChart.update();
}

function updateDailySpendingChart() {
    // Update with new data
    showToast('Daily spending chart updated', 'success');
}

function updateTimeOfDayChart() {
    showToast('Time of day chart updated', 'success');
}

function updateDayOfWeekChart() {
    showToast('Day of week chart updated', 'success');
}

function updateMonthlyTrendsChart() {
    showToast('Monthly trends chart updated', 'success');
}

function updateCategoryTrendChart() {
    showToast('Category trend chart updated', 'success');
}

function updateGrowthRateChart() {
    showToast('Growth rate chart updated', 'success');
}

function updateSeasonalPatternsChart() {
    showToast('Seasonal patterns chart updated', 'success');
}

function updatePeriodComparisonChart() {
    showToast('Period comparison chart updated', 'success');
}

function updatePercentageChangeChart() {
    showToast('Percentage change chart updated', 'success');
}

function updateBudgetVsActualChart() {
    showToast('Budget vs actual chart updated', 'success');
}

function updateDemographicComparisonChart() {
    showToast('Demographic comparison chart updated', 'success');
}

// Export functions
function exportAnalyticsReport() {
    const format = document.querySelector('input[name="exportFormat"]:checked').value;
    const period = document.getElementById('exportPeriod').value;
    
    showLoading();
    
    setTimeout(() => {
        document.getElementById('exportModal').classList.remove('active');
        hideLoading();
        
        showToast(`${format.toUpperCase()} report exported successfully!`, 'success');
        
        // Create download link
        const link = document.createElement('a');
        link.href = '#';
        link.download = `expense-analytics-${period}-${new Date().toISOString().split('T')[0]}.${format}`;
        link.click();
    }, 2000);
}

function generatePDFReport() {
    showLoading();
    
    setTimeout(() => {
        hideLoading();
        showToast('PDF report generated successfully!', 'success');
    }, 1500);
}

function exportCSVReport() {
    showLoading();
    
    setTimeout(() => {
        hideLoading();
        showToast('CSV report exported successfully!', 'success');
        
        // Create CSV data
        const csvContent = "data:text/csv;charset=utf-8," + 
            "Category,Amount,Percentage,Transactions,Avg Transaction,Trend\n" +
            "Food & Dining,612.50,25%,28,21.88,up\n" +
            "Transportation,441.00,18%,22,20.05,down\n" +
            "Shopping,367.50,15%,18,20.42,up\n" +
            "Entertainment,294.00,12%,15,19.60,stable\n" +
            "Bills & Utilities,245.00,10%,8,30.63,up";
        
        const link = document.createElement('a');
        link.href = encodeURI(csvContent);
        link.download = "expense-analytics-report.csv";
        link.click();
    }, 1500);
}

// Update analytics for period
function updateAnalyticsForPeriod(period) {
    showLoading();
    
    setTimeout(() => {
        updateMetrics();
        updateAllCharts();
        loadInsights();
        hideLoading();
        
        showToast(`Analytics updated for ${period}`, 'success');
    }, 2000);
}

function updateAllCharts() {
    // Update all charts with new data
    categoryBreakdownChart.update();
    paymentMethodsChart.update();
    dailySpendingChart.update();
    timeOfDayChart.update();
    dayOfWeekChart.update();
    monthlyTrendsChart.update();
    categoryTrendChart.update();
    growthRateChart.update();
    seasonalPatternsChart.update();
    periodComparisonChart.update();
    percentageChangeChart.update();
    budgetVsActualChart.update();
    demographicComparisonChart.update();
}

// Utility functions
function showLoading() {
    document.getElementById('loadingSpinner').classList.add('active');
}

function hideLoading() {
    document.getElementById('loadingSpinner').classList.remove('active');
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'auth.html';
}

// CSS for trend indicators
const style = document.createElement('style');
style.textContent = `
    .trend-indicator {
        padding: 4px 10px;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 5px;
    }
    
    .trend-indicator.up {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
    }
    
    .trend-indicator.down {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
    }
    
    .trend-indicator.stable {
        background: rgba(107, 114, 128, 0.1);
        color: #6b7280;
    }
    
    .change-indicator {
        padding: 4px 10px;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
    }
    
    .change-indicator.up {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
    }
    
    .change-indicator.down {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
    }
`;
document.head.appendChild(style);