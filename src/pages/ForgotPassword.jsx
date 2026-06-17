import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { api } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    
    if (!email) {
      return setError('Please enter your email');
    }

    setLoading(true);
    try {
      const res = await api.post('/users/forgot-password', { email });
      // The backend currently returns the token for testing purposes
      setMessage(`Success! Reset token: ${res.data.resetToken} (In a real app, this would be emailed to you)`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error requesting reset');
    }
    setLoading(false);
  };

  return (
    <main>
      <div className="glass-container">
        <h2>Forgot Password</h2>
        <p className="subtitle">Enter your email to receive a reset link</p>
        
        {message && <div className="alert alert-success" style={{ wordBreak: 'break-all' }}>{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="form-footer">
          <p>
            Remember your password? <Link to="/login">Sign in</Link>
          </p>
          <p style={{ marginTop: '0.5rem' }}>
            <Link to="/reset-password/REPLACE_WITH_TOKEN">Go to Reset Password Page (Test)</Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default ForgotPassword;
