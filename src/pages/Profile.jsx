import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Profile = () => {
  const { user, api, setUser } = useContext(AuthContext);
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001';
  
  const [name, setName] = useState(user?.name || '');
  const [profilePic, setProfilePic] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState(
    user?.profilePicture ? `${BACKEND_URL}${user.profilePicture}` : ''
  );
  const [updateMessage, setUpdateMessage] = useState('');
  const [updateError, setUpdateError] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Update states if user loads late
  React.useEffect(() => {
    if (user) {
      setName(user.name);
      if (user.profilePicture) {
        setProfilePicPreview(`${BACKEND_URL}${user.profilePicture}`);
      }
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdateMessage('');
    setUpdateError('');
    setUpdateLoading(true);

    const formData = new FormData();
    formData.append('name', name);
    if (profilePic) {
      formData.append('profilePicture', profilePic);
    }

    try {
      const res = await api.put('/users/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setUpdateMessage(res.data.message);
      setUser(res.data.data);
      setTimeout(() => {
        setIsModalOpen(false);
        setUpdateMessage('');
      }, 1500);
    } catch (err) {
      setUpdateError(err.response?.data?.message || 'Error updating profile');
    }
    setUpdateLoading(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePic(file);
      setProfilePicPreview(URL.createObjectURL(file));
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    
    if (!oldPassword || !newPassword) {
      return setError('Please fill in all fields');
    }
    if (newPassword.length < 6) {
      return setError('New password must be at least 6 characters');
    }

    setLoading(true);
    try {
      const res = await api.put('/users/change-password', { oldPassword, newPassword });
      setMessage(res.data.message);
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating password');
    }
    setLoading(false);
  };

  return (
    <main>
      <div className="glass-container profile-container">
        <h2>Your Profile</h2>
        
        <div className="profile-header">
          <div className="profile-picture-container">
            {user?.profilePicture ? (
              <img src={`${BACKEND_URL}${user.profilePicture}`} alt="Profile" className="profile-picture" />
            ) : (
              <span className="profile-initial">{user?.name?.charAt(0)?.toUpperCase()}</span>
            )}
          </div>
          <div className="profile-info">
            <h3 className="profile-name">{user?.name}</h3>
            <p className="profile-email">{user?.email}</p>
            <button onClick={() => setIsModalOpen(true)} className="btn btn-small">
              Edit Profile
            </button>
          </div>
        </div>

        {isModalOpen && (
          <div className="modal-overlay">
            <div className="glass-container modal-content">
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="modal-close"
              >
                &times;
              </button>
              <h3 className="mb-1">Update Profile Information</h3>

              {updateMessage && <div className="alert alert-success">{updateMessage}</div>}
              {updateError && <div className="alert alert-error">{updateError}</div>}

              <form onSubmit={handleProfileUpdate}>
                <div className="form-group form-group-centered">
                  <div className="profile-picture-container sm">
                    {profilePicPreview ? (
                      <img src={profilePicPreview} alt="Profile Preview" className="profile-picture" />
                    ) : (
                      <span className="profile-initial sm">{name?.charAt(0)?.toUpperCase()}</span>
                    )}
                  </div>
                  <label className="btn btn-small file-input-label">
                    Change Picture
                    <input type="file" accept="image/*" className="hidden-input" onChange={handleImageChange} />
                  </label>
                </div>

                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Email (cannot be changed)</label>
                  <input
                    type="email"
                    className="form-input input-disabled"
                    value={user?.email || ''}
                    disabled
                  />
                </div>

                <div className="modal-actions">
                  <button type="submit" className="btn flex-1" disabled={updateLoading}>
                    {updateLoading ? 'Updating...' : 'Save Changes'}
                  </button>
                  <button type="button" className="btn btn-secondary flex-1" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <hr className="divider" />

        <h3 className="mb-1">Change Password</h3>
        
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handlePasswordChange}>
          <div className="form-group">
            <label>Current Password</label>
            <input
              type="password"
              className="form-input"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              className="form-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </main>
  );
};

export default Profile;
