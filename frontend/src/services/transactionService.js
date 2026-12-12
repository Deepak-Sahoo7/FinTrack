import API from './api';

// Get All Transactions
export const getTransactions = async (token) => {
  const response = await API.get('/transactions', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Add Transaction
export const addTransaction = async (transactionData, token) => {
  const response = await API.post('/transactions', transactionData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Update Transaction
export const updateTransaction = async (id, transactionData, token) => {
  const response = await API.put(`/transactions/${id}`, transactionData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Delete Transaction
export const deleteTransaction = async (id, token) => {
  const response = await API.delete(`/transactions/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};