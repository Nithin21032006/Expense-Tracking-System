// DOM Elements
const expensesTable = document.getElementById('expensesTable');
const recentExpensesTable = document.getElementById('recentExpensesTable');
const expenseForm = document.getElementById('expenseForm');
const searchInput = document.getElementById('searchExpenses');
const filterCategory = document.getElementById('filterCategory');
const filterPayment = document.getElementById('filterPayment');
const filterDateFrom = document.getElementById('filterDateFrom');
const filterDateTo = document.getElementById('filterDateTo');
const applyFiltersBtn = document.getElementById('applyFilters');
const clearFiltersBtn = document.getElementById('clearFilters');

// Global variables
let currentFilters = {
    search: '',
    category: '',
    paymentMethod: '',
    dateFrom: '',
    dateTo: ''
};
let currentPage = 1;
const itemsPerPage = 10;

// Event Listeners
if (expenseForm) {
    expenseForm.addEventListener('submit', handleExpenseSubmit);
}

if (searchInput) {
    searchInput.addEventListener('input', debounce(() => {
        currentFilters.search = searchInput.value;
        currentPage = 1;
        loadExpenses();
    }, 300));
}

if (filterCategory) {
    filterCategory.addEventListener('change', () => {
        currentFilters.category = filterCategory.value;
        currentPage = 1;
        loadExpenses();
    });
}

if (filterPayment) {
    filterPayment.addEventListener('change', () => {
        currentFilters.paymentMethod = filterPayment.value;
        currentPage = 1;
        loadExpenses();
    });
}

if (applyFiltersBtn) {
    applyFiltersBtn.addEventListener('click', () => {
        currentFilters.dateFrom = filterDateFrom.value;
        currentFilters.dateTo = filterDateTo.value;
        currentPage = 1;
        loadExpenses();
    });
}

if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        filterCategory.value = '';
        filterPayment.value = '';
        filterDateFrom.value = '';
        filterDateTo.value = '';
        
        currentFilters = {
            search: '',
            category: '',
            paymentMethod: '',
            dateFrom: '',
            dateTo: ''
        };
        currentPage = 1;
        loadExpenses();
    });
}

// Load expenses
async function loadExpenses() {
    const token = localStorage.getItem('token');
    if (!token) return;

    showLoading();

    try {
        // Build query string
        const params = new URLSearchParams({
            page: currentPage,
            limit: itemsPerPage,
            ...currentFilters
        });

        const response = await fetch(`${API_BASE_URL}/expenses?${params}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load expenses');
        }

        const data = await response.json();
        
        // Update expenses table
        if (expensesTable) {
            renderExpensesTable(data.expenses, false);
            renderPagination(data.total, data.page, data.pages);
        }

        // Update recent expenses table
        if (recentExpensesTable && data.expenses) {
            renderExpensesTable(data.expenses.slice(0, 5), true);
        }

    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Load categories for dropdowns
async function loadCategories() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE_URL}/categories`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load categories');
        }

        const categories = await response.json();
        
        // Store in localStorage
        localStorage.setItem('categories', JSON.stringify(categories));
        
        // Update category dropdowns
        updateCategoryDropdowns(categories);

    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Load payment methods
async function loadPaymentMethods() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE_URL}/payment-methods`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load payment methods');
        }

        const paymentMethods = await response.json();
        
        // Store in localStorage
        localStorage.setItem('paymentMethods', JSON.stringify(paymentMethods));
        
        // Update payment method dropdowns
        updatePaymentMethodDropdowns(paymentMethods);

    } catch (error) {
        console.error('Error loading payment methods:', error);
    }
}

// Update category dropdowns
function updateCategoryDropdowns(categories) {
    const expenseCategory = document.getElementById('expenseCategory');
    const filterCategory = document.getElementById('filterCategory');
    
    if (expenseCategory) {
        expenseCategory.innerHTML = '<option value="">Select Category</option>' +
            categories.map(cat => `
                <option value="${cat.id}" style="color: ${cat.color}">
                    ${cat.icon ? `<i class="fas ${cat.icon}"></i> ` : ''}${cat.name}
                </option>
            `).join('');
    }
    
    if (filterCategory) {
        filterCategory.innerHTML = '<option value="">All Categories</option>' +
            categories.map(cat => `
                <option value="${cat.id}">${cat.name}</option>
            `).join('');
    }
}

// Update payment method dropdowns
function updatePaymentMethodDropdowns(paymentMethods) {
    const expensePayment = document.getElementById('expensePayment');
    const filterPayment = document.getElementById('filterPayment');
    
    if (expensePayment) {
        expensePayment.innerHTML = '<option value="">Select Payment Method</option>' +
            paymentMethods.map(pm => `
                <option value="${pm.id}">${pm.name} (${pm.type})</option>
            `).join('');
    }
    
    if (filterPayment) {
        filterPayment.innerHTML = '<option value="">All Payment Methods</option>' +
            paymentMethods.map(pm => `
                <option value="${pm.id}">${pm.name}</option>
            `).join('');
    }
}

// Render expenses table
function renderExpensesTable(expenses, isRecent = false) {
    const tableBody = isRecent ? recentExpensesTable : expensesTable;
    const categories = JSON.parse(localStorage.getItem('categories') || '[]');
    const paymentMethods = JSON.parse(localStorage.getItem('paymentMethods') || '[]');

    if (!expenses || expenses.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="${isRecent ? 5 : 6}" class="text-center">
                    No expenses found
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = expenses.map(expense => {
        const category = categories.find(c => c.id === expense.categoryId);
        const paymentMethod = paymentMethods.find(p => p.id === expense.paymentMethodId);
        const date = new Date(expense.date).toLocaleDateString();
        const amount = parseFloat(expense.amount).toFixed(2);

        if (isRecent) {
            return `
                <tr>
                    <td>${expense.description}</td>
                    <td>
                        <span class="category-badge" style="background-color: ${category?.color || '#ccc'}">
                            ${category?.name || 'Unknown'}
                        </span>
                    </td>
                    <td class="amount">$${amount}</td>
                    <td>${date}</td>
                    <td>${paymentMethod?.name || 'Unknown'}</td>
                </tr>
            `;
        } else {
            return `
                <tr>
                    <td>${expense.description}</td>
                    <td>
                        <span class="category-badge" style="background-color: ${category?.color || '#ccc'}">
                            ${category?.name || 'Unknown'}
                        </span>
                    </td>
                    <td class="amount">$${amount}</td>
                    <td>${date}</td>
                    <td>${paymentMethod?.name || 'Unknown'}</td>
                    <td class="actions">
                        <button class="btn-icon" onclick="editExpense('${expense.id}')" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-danger" onclick="deleteExpense('${expense.id}')" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }
    }).join('');
}

// Render pagination
function renderPagination(total, currentPage, totalPages) {
    const pagination = document.getElementById('expensesPagination');
    if (!pagination) return;

    let html = '';
    
    // Previous button
    html += `
        <button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} 
                onclick="changePage(${currentPage - 1})">
            &laquo; Prev
        </button>
    `;

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            html += `
                <button class="page-btn ${i === currentPage ? 'active' : ''}" 
                        onclick="changePage(${i})">
                    ${i}
                </button>
            `;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            html += `<span class="page-dots">...</span>`;
        }
    }

    // Next button
    html += `
        <button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} 
                onclick="changePage(${currentPage + 1})">
            Next &raquo;
        </button>
    `;

    pagination.innerHTML = html;
}

// Change page
function changePage(page) {
    currentPage = page;
    loadExpenses();
}

// Handle expense form submission
async function handleExpenseSubmit(e) {
    e.preventDefault();
    
    const token = localStorage.getItem('token');
    if (!token) return;

    const expenseId = document.getElementById('expenseId').value;
    const description = document.getElementById('expenseDescription').value;
    const amount = document.getElementById('expenseAmount').value;
    const categoryId = document.getElementById('expenseCategory').value;
    const paymentMethodId = document.getElementById('expensePayment').value;
    const date = document.getElementById('expenseDate').value;
    const notes = document.getElementById('expenseNotes').value;

    if (!description || !amount || !categoryId || !paymentMethodId || !date) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    showLoading();

    try {
        const url = expenseId 
            ? `${API_BASE_URL}/expenses/${expenseId}`
            : `${API_BASE_URL}/expenses`;
        
        const method = expenseId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                description,
                amount: parseFloat(amount),
                categoryId,
                paymentMethodId,
                date,
                notes
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to save expense');
        }

        // Close modal
        document.getElementById('expenseModal').classList.remove('active');
        
        // Show success message
        showToast(`Expense ${expenseId ? 'updated' : 'added'} successfully!`, 'success');
        
        // Reload expenses and dashboard
        loadExpenses();
        loadDashboardData();
        
        // Reset form
        expenseForm.reset();

    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Edit expense
async function editExpense(expenseId) {
    const token = localStorage.getItem('token');
    if (!token) return;

    showLoading();

    try {
        const response = await fetch(`${API_BASE_URL}/expenses/${expenseId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load expense');
        }

        const expense = await response.json();
        showExpenseModal(expense);

    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Delete expense
async function deleteExpense(expenseId) {
    if (!confirm('Are you sure you want to delete this expense?')) {
        return;
    }

    const token = localStorage.getItem('token');
    if (!token) return;

    showLoading();

    try {
        const response = await fetch(`${API_BASE_URL}/expenses/${expenseId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to delete expense');
        }

        showToast('Expense deleted successfully!', 'success');
        
        // Reload expenses and dashboard
        loadExpenses();
        loadDashboardData();

    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export functions to global scope
window.editExpense = editExpense;
window.deleteExpense = deleteExpense;
window.changePage = changePage;