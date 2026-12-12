import API from './api';

export const getUserProfile = async (token) => {
  const response = await API.get('/users/profile', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};