import { useEffect, useState } from 'react';

import {
  getProfile,
  updateProfile,
  changePassword,
} from './services/profileService';

function Settings({ token, onProfileUpdated, onClose }) {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Fetch Profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getProfile(token);

        setProfile({
          name: response.user.name || '',
          email: response.user.email || '',
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load profile.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  // Update Profile
  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage('');
    setError('');

    try {
      const response = await updateProfile(profile, token);

      const updatedUser = response.user;

      localStorage.setItem(
        'fintrack_user',
        JSON.stringify(updatedUser)
      );

      onProfileUpdated(updatedUser);

      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Change Password
  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage('');
    setError('');

    try {
      await changePassword(passwordData, token);

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      setMessage('Password changed successfully!');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to change password.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading profile...</p>;
  }

  return (
    <div style={{
      padding: '25px',
      background: '#f8fafc',
      borderRadius: '12px',
    }}>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
      }}>
        <h2>Profile & Settings</h2>

        <button onClick={onClose}>
          Back to Dashboard
        </button>
      </div>

      {message && (
        <p style={{ color: 'green' }}>{message}</p>
      )}

      {error && (
        <p style={{ color: 'red' }}>{error}</p>
      )}

      {/* Edit Profile */}
      <div style={{
        background: '#fff',
        padding: '20px',
        borderRadius: '10px',
        marginBottom: '20px',
      }}>

        <h3>Edit Profile</h3>

        <form onSubmit={handleProfileSubmit}>

          <label>Name</label>

          <input
            type="text"
            value={profile.name}
            onChange={(e) =>
              setProfile({
                ...profile,
                name: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <label>Email</label>

          <input
            type="email"
            value={profile.email}
            onChange={(e) =>
              setProfile({
                ...profile,
                email: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Update Profile'}
          </button>

        </form>
      </div>

      {/* Change Password */}
      <div style={{
        background: '#fff',
        padding: '20px',
        borderRadius: '10px',
      }}>

        <h3>Change Password</h3>

        <form onSubmit={handlePasswordSubmit}>

          <label>Current Password</label>

          <input
            type="password"
            value={passwordData.currentPassword}
            onChange={(e) =>
              setPasswordData({
                ...passwordData,
                currentPassword: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <label>New Password</label>

          <input
            type="password"
            value={passwordData.newPassword}
            onChange={(e) =>
              setPasswordData({
                ...passwordData,
                newPassword: e.target.value,
              })
            }
            minLength="6"
            required
            style={inputStyle}
          />

          <label>Confirm New Password</label>

          <input
            type="password"
            value={passwordData.confirmPassword}
            onChange={(e) =>
              setPasswordData({
                ...passwordData,
                confirmPassword: e.target.value,
              })
            }
            minLength="6"
            required
            style={inputStyle}
          />

          <button type="submit" disabled={saving}>
            {saving ? 'Please wait...' : 'Change Password'}
          </button>

        </form>
      </div>

    </div>
  );
}

const inputStyle = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px',
  margin: '8px 0 15px',
  border: '1px solid #cbd5e1',
  borderRadius: '8px',
};

export default Settings;