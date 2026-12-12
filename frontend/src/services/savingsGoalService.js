import API from './api';

// 1. Get all savings goals
export const getSavingsGoals = async (token) => {
  const response = await API.get('/savings-goals', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// 2. Create a new savings goal
export const createSavingsGoal = async (goalData, token) => {
  const response = await API.post('/savings-goals', goalData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// 3. Update an existing savings goal
export const updateSavingsGoal = async (id, goalData, token) => {
  const response = await API.put(`/savings-goals/${id}`, goalData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// 4. Add money to a savings goal
export const contributeToGoal = async (id, amount, token) => {
  const response = await API.patch(
    `/savings-goals/${id}/contribute`,
    { amount },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// 5. Delete a savings goal
export const deleteSavingsGoal = async (id, token) => {
  const response = await API.delete(`/savings-goals/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};