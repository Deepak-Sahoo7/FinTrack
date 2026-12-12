import { useState, useEffect, useCallback } from 'react'
import './App.css'
import Auth from './Auth'
import Settings from './Settings'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

import {
  getTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
} from './services/transactionService'

import {
  getSavingsGoals,
  createSavingsGoal,
  contributeToGoal,
  deleteSavingsGoal,
} from './services/savingsGoalService'


const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`

const getToday = () => new Date().toISOString().split('T')[0]

const getTransactionData = (item) => {
  const parsedDate = item.date ? new Date(item.date) : new Date()

  const safeDate = Number.isNaN(parsedDate.getTime())
    ? getToday()
    : parsedDate.toISOString().split('T')[0]

  const category = item.category || 'Other'
  const description = item.description || ''

  return {
    id: item._id || item.id,
    name: description.trim() || category,
    category,
    date: safeDate,
    amount: Number(item.amount) || 0,
    type: item.type,
    description,
    icon: item.type === 'income' ? '💰' : '💳',
  }
}

function App() {
  // Authentication
  const [token, setToken] = useState(
    localStorage.getItem('fintrack_token')
  )

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('fintrack_user'))
    } catch {
      return null
    }
  })

  // Transactions
  const [transactions, setTransactions] = useState([])
  const [loadingTransactions, setLoadingTransactions] = useState(false)
  const [apiError, setApiError] = useState('')

  // Savings Goals
  const [savingsGoals, setSavingsGoals] = useState([])
  const [loadingGoals, setLoadingGoals] = useState(false)
  const [goalSaving, setGoalSaving] = useState(false)

  const [goalForm, setGoalForm] = useState({
    goalName: '',
    targetAmount: '',
    deadline: '',
  })

  const [contributionAmounts, setContributionAmounts] = useState({})

  // Profile and Settings
  const [showSettingsModal, setShowSettingsModal] = useState(false)

  // Modal and form
  const [showModal, setShowModal] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category: 'Food',
    date: getToday(),
    description: '',
  })

  // Search and filter
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')

  // Login success
  const handleAuthSuccess = (userData, userToken) => {
    localStorage.setItem('fintrack_token', userToken)
    localStorage.setItem('fintrack_user', JSON.stringify(userData))

    setUser(userData)
    setToken(userToken)
  }

  // Logout
  const handleLogout = useCallback(() => {
    localStorage.removeItem('fintrack_token')
    localStorage.removeItem('fintrack_user')
    localStorage.removeItem('fintrack_transactions')

    setToken(null)
    setUser(null)
    setTransactions([])
    setSavingsGoals([])
    setContributionAmounts({})
    setShowSettingsModal(false)
    setApiError('')
    setShowModal(false)
    setEditingTransaction(null)
  }, [])

  // Open Settings modal
  const handleOpenSettings = () => {
    setShowSettingsModal(true)
  }

  // Keep the updated profile in App state and localStorage
  const handleProfileUpdated = (updatedUser) => {
    setUser((previousUser) => {
      const nextUser = { ...previousUser, ...updatedUser }
      localStorage.setItem('fintrack_user', JSON.stringify(nextUser))
      return nextUser
    })
  }

  // Fetch transactions from MongoDB
  const fetchTransactions = useCallback(async () => {
    if (!token) {
      setTransactions([])
      return
    }

    setLoadingTransactions(true)
    setApiError('')

    try {
      const response = await getTransactions(token)

      const list = Array.isArray(response.transactions)
        ? response.transactions
        : []

      setTransactions(list.map(getTransactionData))
    } catch (error) {
      console.error('Fetch transactions error:', error)

      if (error.response?.status === 401) {
        handleLogout()
        return
      }

      setApiError(
        error.response?.data?.message ||
        'Unable to load transactions. Please try again.'
      )
    } finally {
      setLoadingTransactions(false)
    }
  }, [token, handleLogout])

  // Fetch Savings Goals from MongoDB
  const fetchSavingsGoals = useCallback(async () => {
    if (!token) {
      setSavingsGoals([])
      return
    }

    setLoadingGoals(true)

    try {
      const response = await getSavingsGoals(token)

      const goals = Array.isArray(response.goals)
        ? response.goals
        : []

      setSavingsGoals(goals)
    } catch (error) {
      console.error('Fetch savings goals error:', error)

      if (error.response?.status === 401) {
        handleLogout()
        return
      }

      setApiError(
        error.response?.data?.message ||
        'Unable to load savings goals. Please try again.'
      )
    } finally {
      setLoadingGoals(false)
    }
  }, [token, handleLogout])

  // Create a new savings goal
  const handleCreateGoal = async (event) => {
    event.preventDefault()

    const targetAmount = Number(goalForm.targetAmount)

    if (
      !goalForm.goalName.trim() ||
      !Number.isFinite(targetAmount) ||
      targetAmount <= 0
    ) {
      alert('Please enter a valid goal name and target amount.')
      return
    }

    setGoalSaving(true)

    try {
      await createSavingsGoal(
        {
          goalName: goalForm.goalName.trim(),
          targetAmount,
          ...(goalForm.deadline
            ? { deadline: goalForm.deadline }
            : {}),
        },
        token
      )

      setGoalForm({
        goalName: '',
        targetAmount: '',
        deadline: '',
      })

      await fetchSavingsGoals()

      alert('Savings goal created successfully!')
    } catch (error) {
      console.error('Create savings goal error:', error)

      alert(
        error.response?.data?.message ||
        'Unable to create savings goal.'
      )
    } finally {
      setGoalSaving(false)
    }
  }

  // Add money to a savings goal
  const handleContribute = async (goalId) => {
    const amount = Number(contributionAmounts[goalId])

    if (!Number.isFinite(amount) || amount <= 0) {
      alert('Please enter a valid contribution amount.')
      return
    }

    try {
      await contributeToGoal(goalId, amount, token)

      setContributionAmounts((previous) => ({
        ...previous,
        [goalId]: '',
      }))

      await fetchSavingsGoals()

      alert('Money added to your savings goal!')
    } catch (error) {
      console.error('Savings contribution error:', error)

      alert(
        error.response?.data?.message ||
        'Unable to add contribution.'
      )
    }
  }

  // Delete a savings goal
  const handleDeleteGoal = async (goalId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this savings goal?'
    )

    if (!confirmed) return

    try {
      await deleteSavingsGoal(goalId, token)
      await fetchSavingsGoals()

      alert('Savings goal deleted successfully!')
    } catch (error) {
      console.error('Delete savings goal error:', error)

      alert(
        error.response?.data?.message ||
        'Unable to delete savings goal.'
      )
    }
  }

  // Load savings goals after login
  useEffect(() => {
    if (!token || !user) return undefined

    const timer = setTimeout(() => {
      fetchSavingsGoals()
    }, 0)

    return () => clearTimeout(timer)
  }, [token, user, fetchSavingsGoals])

  // Load transactions after login
  useEffect(() => {
    if (!token || !user) return undefined

    const timer = setTimeout(() => {
      fetchTransactions()
    }, 0)

    return () => clearTimeout(timer)
  }, [token, user, fetchTransactions])

  // Form input
  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      type: 'expense',
      amount: '',
      category: 'Food',
      date: getToday(),
      description: '',
    })

    setEditingTransaction(null)
  }

  // Open Add Modal
  const handleAddNew = () => {
    resetForm()
    setShowModal(true)
  }

  // Add or Update Transaction
  const handleSubmit = async (event) => {
    event.preventDefault()

    const amount = Number(formData.amount)

    if (!Number.isFinite(amount) || amount <= 0) {
      alert('Please enter a valid amount greater than zero.')
      return
    }

    const transactionData = {
      type: formData.type,
      amount,
      category: formData.category,
      date: formData.date,
      description: formData.description.trim(),
    }

    setSaving(true)
    setApiError('')

    try {
      if (editingTransaction) {
        await updateTransaction(
          editingTransaction.id,
          transactionData,
          token
        )
      } else {
        await addTransaction(transactionData, token)
      }

      await fetchTransactions()

      setShowModal(false)
      resetForm()
    } catch (error) {
      console.error('Save transaction error:', error)

      setApiError(
        error.response?.data?.message ||
        'Unable to save transaction.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Edit Transaction
  const handleEdit = (item) => {
    setEditingTransaction(item)

    setFormData({
      type: item.type,
      amount: item.amount,
      category: item.category,
      date: item.date,
      description: item.description || '',
    })

    setShowModal(true)
  }

  // Delete Transaction
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this transaction?'
    )

    if (!confirmDelete) return

    try {
      await deleteTransaction(id, token)
      await fetchTransactions()
    } catch (error) {
      console.error('Delete transaction error:', error)

      alert(
        error.response?.data?.message ||
        'Unable to delete transaction.'
      )
    }
  }

  // Calculate totals
  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + item.amount, 0)

  const totalExpenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + item.amount, 0)

  const balance = totalIncome - totalExpenses

  // Monthly Analytics - Last 6 Months
  const monthlyData = (() => {
    const months = []

    for (let i = 5; i >= 0; i--) {
      const date = new Date()

      date.setDate(1)
      date.setMonth(date.getMonth() - i)

      const year = date.getFullYear()
      const monthNumber = String(date.getMonth() + 1).padStart(2, '0')
      const monthKey = `${year}-${monthNumber}`

      const monthName = date.toLocaleString('en-IN', {
        month: 'short',
        year: '2-digit',
      })

      const monthTransactions = transactions.filter(
        (item) => String(item.date).slice(0, 7) === monthKey
      )

      const monthIncome = monthTransactions
        .filter((item) => item.type === 'income')
        .reduce((total, item) => total + item.amount, 0)

      const monthExpense = monthTransactions
        .filter((item) => item.type === 'expense')
        .reduce((total, item) => total + item.amount, 0)

      months.push({
        month: monthName,
        income: monthIncome,
        expense: monthExpense,
      })
    }

    return months
  })()

  // Monthly totals
  const monthlyIncomeTotal = monthlyData.reduce(
    (total, item) => total + item.income,
    0
  )

  const monthlyExpenseTotal = monthlyData.reduce(
    (total, item) => total + item.expense,
    0
  )

  // Expense categories
  const categoryTotals = transactions
    .filter((item) => item.type === 'expense')
    .reduce((result, item) => {
      result[item.category] =
        (result[item.category] || 0) + item.amount

      return result
    }, {})

  const categoryColors = {
    Food: '#6366f1',
    Shopping: '#06b6d4',
    Transport: '#f59e0b',
    Bills: '#ec4899',
    Entertainment: '#8b5cf6',
    Health: '#10b981',
    Other: '#64748b',
  }

  const categoryEntries = Object.entries(categoryTotals)

  // Search and Filter
  const availableCategories = [
    ...new Set(transactions.map((item) => item.category)),
  ]

  const filteredTransactions = transactions.filter((item) => {
    const search = searchTerm.trim().toLowerCase()

    const matchesSearch =
      item.name.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search) ||
      item.description.toLowerCase().includes(search)

    const matchesType =
      filterType === 'all' || item.type === filterType

    const matchesCategory =
      filterCategory === 'all' ||
      item.category === filterCategory

    return matchesSearch && matchesType && matchesCategory
  })

  // Login page
  if (!token || !user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />
  }

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">₹</div>
          <h2>FinTrack</h2>
        </div>

        <p className="menu-label">MENU</p>

        <nav className="navigation">

          <a href="#" className="nav-item active">
            <span>▦</span> Dashboard
          </a>

          <a href="#transactions" className="nav-item">
            <span>↔</span> Transactions
          </a>

          <a href="#analytics" className="nav-item">
            <span>▤</span> Analytics
          </a>

          <a href="#categories" className="nav-item">
            <span>◎</span> Categories
          </a>

          <a href="#savings" className="nav-item">
            <span>🎯</span> Savings Goals
          </a>

        </nav>

        <div className="sidebar-bottom">

          <button
            type="button"
            className="nav-item"
            onClick={handleOpenSettings}
            style={{
              width: '100%',
              border: 'none',
              background: 'transparent',
              textAlign: 'left',
              cursor: 'pointer',
              font: 'inherit',
            }}
          >
            <span>⚙</span> Settings
          </button>

          <div className="profile">

            <div className="avatar">
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div>
              <h4>{user.name || 'User'}</h4>
              <p>Personal Account</p>
            </div>

          </div>

          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '10px',
              marginTop: '15px',
              border: 'none',
              borderRadius: '8px',
              background: '#fee2e2',
              color: '#b91c1c',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Logout
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Header */}
        <header className="topbar">

          <div>
            <h1>Dashboard</h1>

            <p>
              Welcome back, {user.name}! Here's your financial overview.
            </p>
          </div>

          <div className="header-actions">

            <button className="notification">
              ♧
            </button>

            <button
              className="add-button"
              onClick={handleAddNew}
            >
              + Add Transaction
            </button>

          </div>

        </header>

        {/* API Error */}
        {apiError && (
          <div
            style={{
              padding: '12px',
              marginBottom: '15px',
              background: '#fee2e2',
              color: '#991b1b',
              borderRadius: '8px',
            }}
          >
            {apiError}
          </div>
        )}

        {/* Summary Cards */}
        <section className="summary-grid">

          <div className="summary-card balance-card">

            <div className="card-top">
              <span>Total Balance</span>
              <span className="card-icon">₹</span>
            </div>

            <h2>{formatCurrency(balance)}</h2>
            <p>Available balance</p>
            <span className="growth">Your current balance</span>

          </div>

          <div className="summary-card">

            <div className="card-top">
              <span>Total Income</span>
              <span className="card-icon income-icon">↗</span>
            </div>

            <h2>{formatCurrency(totalIncome)}</h2>
            <p>Total recorded income</p>
            <span className="growth">Money received</span>

          </div>

          <div className="summary-card">

            <div className="card-top">
              <span>Total Expenses</span>
              <span className="card-icon expense-icon">↙</span>
            </div>

            <h2>{formatCurrency(totalExpenses)}</h2>
            <p>Total recorded expenses</p>
            <span className="expense-growth">Money spent</span>

          </div>

          <div className="summary-card">

            <div className="card-top">
              <span>Total Savings</span>
              <span className="card-icon savings-icon">♧</span>
            </div>

            <h2>{formatCurrency(Math.max(balance, 0))}</h2>
            <p>Current remaining balance</p>
            <span className="growth">Based on transactions</span>

          </div>

        </section>

        {/* Monthly Analytics */}
        <section
          id="analytics"
          className="content-card"
          style={{ marginBottom: '25px' }}
        >

          <div className="section-heading">

            <div>
              <h3>Monthly Analytics</h3>
              <p>Income vs Expenses - Last 6 Months</p>
            </div>

          </div>

          {/* Monthly Summary */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '15px',
              margin: '20px 0',
            }}
          >

            <div
              style={{
                padding: '15px',
                borderRadius: '10px',
                background: '#eef2ff',
              }}
            >

              <p style={{ margin: 0, color: '#64748b' }}>
                6-Month Income
              </p>

              <h3 style={{ marginBottom: 0, color: '#4f46e5' }}>
                {formatCurrency(monthlyIncomeTotal)}
              </h3>

            </div>

            <div
              style={{
                padding: '15px',
                borderRadius: '10px',
                background: '#fff7ed',
              }}
            >

              <p style={{ margin: 0, color: '#64748b' }}>
                6-Month Expenses
              </p>

              <h3 style={{ marginBottom: 0, color: '#ea580c' }}>
                {formatCurrency(monthlyExpenseTotal)}
              </h3>

            </div>

            <div
              style={{
                padding: '15px',
                borderRadius: '10px',
                background: '#ecfdf5',
              }}
            >

              <p style={{ margin: 0, color: '#64748b' }}>
                6-Month Savings
              </p>

              <h3 style={{ marginBottom: 0, color: '#059669' }}>
                {formatCurrency(monthlyIncomeTotal - monthlyExpenseTotal)}
              </h3>

            </div>

          </div>

          {/* Monthly Bar Chart */}
          <div
            style={{
              width: '100%',
              height: '350px',
              marginTop: '20px',
            }}
          >

            <ResponsiveContainer width="100%" height="100%">

              <BarChart
                data={monthlyData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 10,
                  bottom: 5,
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />

                <YAxis
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(value) =>
                    value >= 1000
                      ? `₹${(value / 1000).toFixed(0)}k`
                      : `₹${value}`
                  }
                />

                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                  }}
                />

                <Legend />

                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#6366f1"
                  radius={[5, 5, 0, 0]}
                />

                <Bar
                  dataKey="expense"
                  name="Expenses"
                  fill="#f59e0b"
                  radius={[5, 5, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

          {transactions.length === 0 && (
            <p
              style={{
                textAlign: 'center',
                color: '#94a3b8',
                marginTop: '10px',
              }}
            >
              Add transactions to see your monthly analytics.
            </p>
          )}

        </section>

        {/* Middle Section */}
        <section className="middle-grid">

          {/* Financial Overview */}
          <div className="content-card overview-card">

            <div className="section-heading">
              <div>
                <h3>Financial Overview</h3>
                <p>Your income and expenses</p>
              </div>
            </div>

            <div className="chart-placeholder">

              <div className="chart-value">
                <h2>{formatCurrency(totalIncome)}</h2>
                <p>Total Income</p>
              </div>

              <div className="bar-chart">

                {[
                  45, 65, 50, 80, 60, 90,
                  70, 55, 85, 65, 75, 95,
                ].map((height, index) => (
                  <div className="bar-group" key={index}>

                    <div
                      className="income-bar"
                      style={{ height: `${height}%` }}
                    ></div>

                    <div
                      className="expense-bar"
                      style={{ height: `${height * 0.45}%` }}
                    ></div>

                  </div>
                ))}

              </div>

              <div className="chart-legend">

                <span>
                  <i className="legend-income"></i> Income
                </span>

                <span>
                  <i className="legend-expense"></i> Expenses
                </span>

              </div>

            </div>

          </div>

          {/* Expense Categories */}
          <div
            id="categories"
            className="content-card category-card"
          >

            <div className="section-heading">
              <div>
                <h3>Expense Categories</h3>
                <p>Where your money goes</p>
              </div>
            </div>

            <div className="category-total">
              <h2>{formatCurrency(totalExpenses)}</h2>
              <p>Total Expenses</p>
            </div>

            {categoryEntries.length === 0 ? (
              <p className="empty-message">
                No expenses recorded yet.
              </p>
            ) : (
              categoryEntries.map(([name, amount]) => (
                <div className="category-item" key={name}>

                  <div className="category-info">
                    <span>{name}</span>
                    <strong>{formatCurrency(amount)}</strong>
                  </div>

                  <div className="progress-track">

                    <div
                      className="progress-fill"
                      style={{
                        width: `${
                          totalExpenses > 0
                            ? (amount / totalExpenses) * 100
                            : 0
                        }%`,
                        background: categoryColors[name] || '#64748b',
                      }}
                    ></div>

                  </div>

                </div>
              ))
            )}

          </div>

        </section>

        {/* Bottom Section */}
        <section className="bottom-grid">

          {/* Transactions */}
          <div
            id="transactions"
            className="content-card transactions-card"
          >

            <div className="section-heading">

              <div>
                <h3>Recent Transactions</h3>
                <p>Your latest financial activities</p>
              </div>

              <span>{filteredTransactions.length} records</span>

            </div>

            {/* Search and Filters */}
            <div
              style={{
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap',
                margin: '15px 0',
              }}
            >

              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  padding: '10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  flex: '1',
                  minWidth: '150px',
                }}
              />

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                style={{
                  padding: '10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                }}
              >

                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>

              </select>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                style={{
                  padding: '10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                }}
              >

                <option value="all">All Categories</option>

                {availableCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}

              </select>

              <button
                onClick={() => {
                  setSearchTerm('')
                  setFilterType('all')
                  setFilterCategory('all')
                }}
                style={{
                  padding: '10px',
                  border: 'none',
                  borderRadius: '8px',
                  background: '#e2e8f0',
                  cursor: 'pointer',
                }}
              >
                Clear
              </button>

            </div>

            {/* Transaction List */}
            <div className="transaction-list">

              {loadingTransactions ? (
                <p className="empty-message">
                  Loading transactions...
                </p>
              ) : filteredTransactions.length === 0 ? (
                <p className="empty-message">
                  No transactions found.
                </p>
              ) : (
                filteredTransactions.map((item) => (
                  <div
                    className="transaction-item"
                    key={item.id}
                  >

                    <div className="transaction-left">

                      <div className="transaction-icon">
                        {item.icon}
                      </div>

                      <div>
                        <h4>{item.name}</h4>
                        <p>
                          {item.category} • {item.date}
                        </p>
                      </div>

                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >

                      <strong className={item.type}>
                        {item.type === 'income' ? '+' : '-'}
                        {formatCurrency(item.amount)}
                      </strong>

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        title="Edit transaction"
                        style={{
                          border: 'none',
                          background: '#e0e7ff',
                          padding: '7px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        ✏️
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        title="Delete transaction"
                        style={{
                          border: 'none',
                          background: '#fee2e2',
                          padding: '7px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        🗑️
                      </button>

                    </div>

                  </div>
                ))
              )}

            </div>

          </div>

          {/* Savings Goals */}
          <div
            id="savings"
            className="content-card goal-card"
          >

            <div className="section-heading">

              <div>
                <h3>Savings Goals</h3>
                <p>Track your financial goals</p>
              </div>

              <span className="goal-icon">🎯</span>

            </div>

            {/* Create Goal Form */}
            <form
              onSubmit={handleCreateGoal}
              style={{
                display: 'grid',
                gap: '10px',
                margin: '20px 0',
              }}
            >

              <input
                type="text"
                placeholder="Goal name (e.g. New Laptop)"
                value={goalForm.goalName}
                onChange={(event) =>
                  setGoalForm((previous) => ({
                    ...previous,
                    goalName: event.target.value,
                  }))
                }
                maxLength="80"
                required
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                }}
              />

              <input
                type="number"
                placeholder="Target amount (₹)"
                min="1"
                step="0.01"
                value={goalForm.targetAmount}
                onChange={(event) =>
                  setGoalForm((previous) => ({
                    ...previous,
                    targetAmount: event.target.value,
                  }))
                }
                required
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                }}
              />

              <input
                type="date"
                value={goalForm.deadline}
                onChange={(event) =>
                  setGoalForm((previous) => ({
                    ...previous,
                    deadline: event.target.value,
                  }))
                }
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                }}
              />

              <button
                type="submit"
                disabled={goalSaving}
                style={{
                  padding: '11px',
                  border: 'none',
                  borderRadius: '8px',
                  background: '#4f46e5',
                  color: '#fff',
                  cursor: goalSaving ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  opacity: goalSaving ? 0.7 : 1,
                }}
              >
                {goalSaving
                  ? 'Creating...'
                  : '+ Create Savings Goal'}
              </button>

            </form>

            {/* Goals List */}
            {loadingGoals ? (
              <p className="empty-message">
                Loading savings goals...
              </p>
            ) : savingsGoals.length === 0 ? (
              <p className="empty-message">
                No savings goals yet. Create your first goal!
              </p>
            ) : (
              savingsGoals.map((goal) => {
                const target = Number(goal.targetAmount) || 0
                const saved = Number(goal.savedAmount) || 0

                const percentage =
                  target > 0
                    ? Math.min((saved / target) * 100, 100)
                    : 0

                return (
                  <div
                    key={goal._id}
                    style={{
                      padding: '15px',
                      marginBottom: '15px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                    }}
                  >

                    <h3 style={{ marginTop: 0 }}>
                      {goal.goalName}
                    </h3>

                    <div className="goal-amount">
                      <strong>{formatCurrency(saved)}</strong>
                      <span> of {formatCurrency(target)}</span>
                    </div>

                    <p
                      style={{
                        color: '#64748b',
                        margin: '8px 0',
                      }}
                    >
                      {percentage.toFixed(1)}% Completed
                    </p>

                    <div className="progress-track goal-progress">

                      <div
                        className="progress-fill"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />

                    </div>

                    {goal.deadline && (
                      <p
                        style={{
                          color: '#64748b',
                          fontSize: '13px',
                        }}
                      >
                        Deadline:{' '}
                        {new Date(goal.deadline).toLocaleDateString('en-IN')}
                      </p>
                    )}

                    {saved < target ? (

                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          marginTop: '12px',
                        }}
                      >

                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          placeholder="Enter amount"
                          value={contributionAmounts[goal._id] || ''}
                          onChange={(event) =>
                            setContributionAmounts((previous) => ({
                              ...previous,
                              [goal._id]: event.target.value,
                            }))
                          }
                          style={{
                            flex: 1,
                            minWidth: 0,
                            padding: '9px',
                            border: '1px solid #cbd5e1',
                            borderRadius: '7px',
                          }}
                        />

                        <button
                          type="button"
                          onClick={() => handleContribute(goal._id)}
                          style={{
                            padding: '9px 12px',
                            border: 'none',
                            borderRadius: '7px',
                            background: '#059669',
                            color: '#fff',
                            cursor: 'pointer',
                          }}
                        >
                          + Add
                        </button>

                      </div>

                    ) : (

                      <p
                        style={{
                          color: '#059669',
                          fontWeight: 'bold',
                        }}
                      >
                        🎉 Goal Completed!
                      </p>

                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteGoal(goal._id)}
                      style={{
                        marginTop: '12px',
                        padding: '8px 12px',
                        border: 'none',
                        borderRadius: '7px',
                        background: '#fee2e2',
                        color: '#b91c1c',
                        cursor: 'pointer',
                      }}
                    >
                      🗑️ Delete Goal
                    </button>

                  </div>
                )
              })
            )}

          </div>

        </section>

        <footer>
          © 2026 FinTrack. Manage your money smarter.
        </footer>

      </main>

      {/* Profile & Settings Modal */}
      {showSettingsModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            className="transaction-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>Profile & Settings</h2>
                <p>Update your profile and change your password.</p>
              </div>

              <button
                className="modal-close"
                type="button"
                onClick={() => setShowSettingsModal(false)}
              >
                ×
              </button>
            </div>

            <Settings
              token={token}
              onProfileUpdated={handleProfileUpdated}
              onClose={() => setShowSettingsModal(false)}
            />
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (

        <div
          className="modal-overlay"
          onClick={() => {
            setShowModal(false)
            resetForm()
          }}
        >

          <div
            className="transaction-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="modal-header">

              <div>
                <h2>
                  {editingTransaction
                    ? 'Edit Transaction'
                    : 'Add Transaction'}
                </h2>

                <p>
                  Enter your income or expense details.
                </p>
              </div>

              <button
                className="modal-close"
                onClick={() => {
                  setShowModal(false)
                  resetForm()
                }}
                type="button"
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <label>Transaction Type</label>

              <div className="type-selector">

                <button
                  type="button"
                  className={
                    formData.type === 'income'
                      ? 'type-button selected-income'
                      : 'type-button'
                  }
                  onClick={() =>
                    setFormData((previous) => ({
                      ...previous,
                      type: 'income',
                      category: 'Salary',
                    }))
                  }
                >
                  + Income
                </button>

                <button
                  type="button"
                  className={
                    formData.type === 'expense'
                      ? 'type-button selected-expense'
                      : 'type-button'
                  }
                  onClick={() =>
                    setFormData((previous) => ({
                      ...previous,
                      type: 'expense',
                      category: 'Food',
                    }))
                  }
                >
                  - Expense
                </button>

              </div>

              <label htmlFor="amount">
                Amount (₹)
              </label>

              <input
                id="amount"
                type="number"
                name="amount"
                placeholder="Enter amount"
                value={formData.amount}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                required
              />

              <label htmlFor="category">
                Category
              </label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
              >

                {formData.type === 'income' ? (
                  <>
                    <option value="Salary">Salary</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Business">Business</option>
                    <option value="Investment">Investment</option>
                    <option value="Other">Other</option>
                  </>
                ) : (
                  <>
                    <option value="Food">Food</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Transport">Transport</option>
                    <option value="Bills">Bills</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Health">Health</option>
                    <option value="Other">Other</option>
                  </>
                )}

              </select>

              <label htmlFor="date">
                Date
              </label>

              <input
                id="date"
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />

              <label htmlFor="description">
                Description
              </label>

              <input
                id="description"
                type="text"
                name="description"
                placeholder="e.g. Monthly grocery shopping"
                value={formData.description}
                onChange={handleChange}
                maxLength="100"
              />

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setShowModal(false)
                    resetForm()
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Please wait...'
                    : editingTransaction
                      ? 'Update Transaction'
                      : 'Save Transaction'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

export default App