// Chart instances
let categoryChart = null;
let trendChart = null;
let overviewChart = null;
let paymentChart = null;
let comparisonChart = null;

// Render category spending chart
function renderCategoryChart(data) {
    const ctx = document.getElementById('categoryChart');
    if (!ctx) return;

    // Destroy existing chart
    if (categoryChart) {
        categoryChart.destroy();
    }

    const labels = data.map(item => item.category);
    const amounts = data.map(item => item.amount);
    const colors = data.map(item => item.color || '#4f46e5');

    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: amounts,
                backgroundColor: colors,
                borderColor: 'white',
                borderWidth: 2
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
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${context.label}: $${value.toFixed(2)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Render trend chart
function renderTrendChart(data) {
    const ctx = document.getElementById('trendChart');
    if (!ctx) return;

    // Destroy existing chart
    if (trendChart) {
        trendChart.destroy();
    }

    const labels = data.map(item => {
        const [year, month] = item.month.split('-');
        return new Date(year, month - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    });
    const amounts = data.map(item => item.total);

    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Monthly Spending',
                data: amounts,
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
}

// Render overview chart (for analytics page)
function renderOverviewChart(data) {
    const ctx = document.getElementById('overviewChart');
    if (!ctx) return;

    if (overviewChart) {
        overviewChart.destroy();
    }

    // Sample data - replace with actual API call
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const expenseData = [1200, 1900, 1500, 2200, 1800, 2500];
    const incomeData = [2000, 2400, 2200, 2600, 2400, 2800];

    overviewChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Expenses',
                    data: expenseData,
                    backgroundColor: 'rgba(239, 68, 68, 0.7)',
                    borderColor: 'rgb(239, 68, 68)',
                    borderWidth: 1
                },
                {
                    label: 'Income',
                    data: incomeData,
                    backgroundColor: 'rgba(16, 185, 129, 0.7)',
                    borderColor: 'rgb(16, 185, 129)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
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
}

// Render payment method chart
function renderPaymentChart(data) {
    const ctx = document.getElementById('paymentChart');
    if (!ctx) return;

    if (paymentChart) {
        paymentChart.destroy();
    }

    // Sample data - replace with actual API call
    const labels = ['Credit Card', 'Cash', 'Bank Transfer', 'Digital Wallet'];
    const amounts = [1200, 400, 800, 300];
    const colors = ['#4f46e5', '#10b981', '#f59e0b', '#8b5cf6'];

    paymentChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: amounts,
                backgroundColor: colors,
                borderColor: 'white',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });
}

// Render comparison chart
function renderComparisonChart(data) {
    const ctx = document.getElementById('comparisonChart');
    if (!ctx) return;

    if (comparisonChart) {
        comparisonChart.destroy();
    }

    // Sample data - replace with actual API call
    const labels = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills'];
    const currentMonth = [300, 150, 200, 100, 250];
    const lastMonth = [280, 130, 180, 120, 240];

    comparisonChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Current Month',
                    data: currentMonth,
                    backgroundColor: 'rgba(79, 70, 229, 0.2)',
                    borderColor: '#4f46e5',
                    borderWidth: 2
                },
                {
                    label: 'Last Month',
                    data: lastMonth,
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    borderColor: '#10b981',
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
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
}

// Initialize analytics charts when section is active
document.addEventListener('DOMContentLoaded', () => {
    const analyticsSection = document.getElementById('analytics');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Load analytics data when section becomes visible
                loadAnalyticsData();
            }
        });
    }, { threshold: 0.1 });

    if (analyticsSection) {
        observer.observe(analyticsSection);
    }
});

// Load analytics data
async function loadAnalyticsData() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        // Load all analytics data
        // Note: You'll need to implement these API endpoints
        // For now, we'll use sample data
        renderOverviewChart();
        renderPaymentChart();
        renderComparisonChart();

    } catch (error) {
        console.error('Error loading analytics data:', error);
    }
}