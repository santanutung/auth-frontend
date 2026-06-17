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
      <div className="glass-container" style={{ maxWidth: '600px' }}>
        <h2>Your Profile</h2>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2rem', padding: '1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px' }}>
          <div style={{
            width: '120px', height: '120px', flexShrink: 0, borderRadius: '50%', overflow: 'hidden', 
            background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {user?.profilePicture ? (
              <img src={`${BACKEND_URL}${user.profilePicture}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ fontSize: '3rem', color: '#fff' }}>{user?.name?.charAt(0)?.toUpperCase()}</span>
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ margin: '0 0 0.5rem 0', wordBreak: 'break-word' }}>{user?.name}</h3>
            <p style={{ margin: '0 0 1rem 0', opacity: 0.8, wordBreak: 'break-all' }}>{user?.email}</p>
            <button onClick={() => setIsModalOpen(true)} className="btn" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', width: 'auto' }}>
              Edit Profile
            </button>
          </div>
        </div>

        {isModalOpen && (
          <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, backdropFilter: 'blur(4px)'
          }}>
            <div className="glass-container" style={{ width: '90%', maxWidth: '500px', position: 'relative' }}>
              <button 
                onClick={() => setIsModalOpen(false)} 
                style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                &times;
              </button>
              <h3 style={{ marginBottom: '1rem' }}>Update Profile Information</h3>

              {updateMessage && <div className="alert alert-success">{updateMessage}</div>}
              {updateError && <div className="alert alert-error">{updateError}</div>}

              <form onSubmit={handleProfileUpdate}>
                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    width: '100px', height: '100px', flexShrink: 0, borderRadius: '50%', overflow: 'hidden', 
                    background: 'rgba(0,0,0,0.2)', marginBottom: '1rem',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {profilePicPreview ? (
                      <img src={profilePicPreview} alt="Profile Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: '2rem', color: '#fff' }}>{name?.charAt(0)?.toUpperCase()}</span>
                    )}
                  </div>
                  <label className="btn" style={{ cursor: 'pointer', padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                    Change Picture
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageChange} />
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
                    className="form-input"
                    value={user?.email || ''}
                    disabled
                    style={{ opacity: 0.7, cursor: 'not-allowed' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                  <button type="submit" className="btn" disabled={updateLoading} style={{ flex: 1 }}>
                    {updateLoading ? 'Updating...' : 'Save Changes'}
                  </button>
                  <button type="button" className="btn" onClick={() => setIsModalOpen(false)} style={{ flex: 1, background: 'rgba(255,255,255,0.1)' }}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '1.5rem 0' }} />

        <h3 style={{ marginBottom: '1rem' }}>Change Password</h3>
        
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
