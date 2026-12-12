import API from './api';

// Get User Profile
export const getProfile = async (token) => {
  const response = await API.get('/profile', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Update User Profile
export const updateProfile = async (profileData, token) => {
  const response = await API.put('/profile', profileData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Change Password
export const changePassword = async (passwordData, token) => {
  const response = await API.put(
    '/auth/change-password',
    passwordData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};