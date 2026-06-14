import React, { useState, useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { ShieldAlert, FileText, Upload, Lock, Mail, Phone, User, CheckCircle } from 'lucide-react';

const Auth = () => {
  const { 
    registerUser, 
    loginUser, 
    setCurrentUser,
    users,
    activeTab,
    setActiveTab,
    triggerNotification
  } = useContext(AppContext);

  const [isLogin, setIsLogin] = useState(true);
  const [roleType, setRoleType] = useState('user'); // 'user' | 'chef'

  // Input states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  
  // Chef details
  const [specialty, setSpecialty] = useState('');
  const [bio, setBio] = useState('');
  const [uploadedId, setUploadedId] = useState(null);
  const [uploadedCert, setUploadedCert] = useState(null);

  // OTP Simulation States
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSentTime, setOtpSentTime] = useState(0);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [otpFailures, setOtpFailures] = useState(0);
  const [lockoutTimer, setLockoutTimer] = useState(0); // in seconds

  // Validation Errors
  const [errors, setErrors] = useState({});

  // OTP resend timer ticks
  useEffect(() => {
    let timer;
    if (otpCooldown > 0) {
      timer = setInterval(() => setOtpCooldown(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [otpCooldown]);

  // Lockout timer ticks (10-minute lock after 3 OTP failures)
  useEffect(() => {
    let timer;
    if (lockoutTimer > 0) {
      timer = setInterval(() => setLockoutTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [lockoutTimer]);

  const validateForm = () => {
    const errs = {};
    if (!isLogin && !name.trim()) errs.name = 'Full name is required';
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) errs.email = 'Please enter a valid email';
    if (!isLogin && (!phone.trim() || phone.length < 10)) errs.phone = 'Please enter a valid phone number';
    
    // Password validation (EC-AUTH-05: Weak password < 8 chars, no number)
    const hasNumber = /\d/.test(password);
    if (password.length < 8 || !hasNumber) {
      errs.password = 'Password must be at least 8 characters and include a number.';
    }

    if (!isLogin && roleType === 'user' && !address.trim()) {
      errs.address = 'Delivery address is required';
    }

    if (!isLogin && roleType === 'chef') {
      if (!specialty.trim()) errs.specialty = 'Specialty is required';
      if (!bio.trim()) errs.bio = 'Chef bio is required';
      if (!uploadedId) errs.id = 'Please upload a government-issued ID';
      if (!uploadedCert) errs.cert = 'Please upload a Food handler certificate';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (lockoutTimer > 0) {
      triggerNotification('Account Locked', `Please wait ${Math.ceil(lockoutTimer / 60)} minutes before trying again.`, 'warning');
      return;
    }

    if (isLogin) {
      // Login flow
      const res = loginUser(email, password);
      if (res.success) {
        if (res.user.role === 'chef') {
          setActiveTab('chef-dashboard');
        } else if (res.user.role === 'admin') {
          setActiveTab('admin-dashboard');
        } else {
          setActiveTab('user-home');
        }
      } else {
        setErrors({ submit: res.message });
        triggerNotification('Login Failed', res.message, 'error');
      }
    } else {
      // Registration flow: Trigger OTP simulation first
      // Check if email duplicate exists first (EC-AUTH-01)
      const duplicate = users.find(u => u.email === email);
      if (duplicate) {
        setErrors({ email: 'An account with this email already exists. Log in instead?' });
        triggerNotification('Email Duplicate', 'An account with this email already exists.', 'warning');
        return;
      }

      setShowOtp(true);
      setOtpSentTime(Date.now());
      setOtpCooldown(30);
      triggerNotification('OTP Sent', 'SMS OTP verification code sent to your phone! (Code is: 1234)', 'info');
    }
  };

  const handleOtpVerify = (e) => {
    e.preventDefault();
    if (lockoutTimer > 0) {
      triggerNotification('Account Locked', 'Your OTP trials are locked. Please wait.', 'error');
      return;
    }

    // OTP Code Check (We simulate 1234 as correct passcode)
    if (otpCode === '1234') {
      // OTP Expired after 5 minutes (300 seconds) check
      if (Date.now() - otpSentTime > 300000) {
        triggerNotification('OTP Expired', 'Your code has expired. Tap Resend to get a new one.', 'warning');
        return;
      }

      // Success register
      const userData = {
        name,
        email,
        phone,
        password,
        role: roleType,
        address: roleType === 'user' ? address : '',
        specialty: roleType === 'chef' ? specialty : '',
        bio: roleType === 'chef' ? bio : '',
        docs: roleType === 'chef' ? { idCard: uploadedId, cert: uploadedCert } : null
      };

      const res = registerUser(userData);
      if (res.success) {
        setShowOtp(false);
        setOtpFailures(0);
        if (roleType === 'chef') {
          // Stay in Auth, showing Under Review dashboard
          setIsLogin(true);
          setEmail(userData.email);
          setPassword(userData.password);
        } else {
          setActiveTab('user-home');
        }
      }
    } else {
      // Wrong OTP (EC-AUTH-03)
      const nextFailures = otpFailures + 1;
      setOtpFailures(nextFailures);
      setOtpCode('');

      if (nextFailures >= 3) {
        setLockoutTimer(600); // 10 minutes lockout (600s)
        setShowOtp(false);
        triggerNotification('Lockout Triggered', 'OTP entered incorrectly 3 times. Account locked for 10 minutes.', 'error');
      } else {
        triggerNotification('Wrong OTP', `Incorrect code. You have ${3 - nextFailures} attempts left.`, 'warning');
      }
    }
  };

  const handleResendOtp = () => {
    if (lockoutTimer > 0) return;
    setOtpSentTime(Date.now());
    setOtpCooldown(30);
    setOtpCode('');
    triggerNotification('OTP Resent', 'A new SMS OTP verification code has been sent. (Code is: 1234)', 'success');
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }} id="auth-container-element">
      <div className="glass-panel" style={{
        maxWidth: '480px',
        width: '100%',
        padding: '32px',
        background: 'white',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--border-light)'
      }}>
        {/* OTP Screen */}
        {showOtp ? (
          <div className="animate-fade-in-up">
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{
                background: 'var(--primary-light)',
                color: 'var(--primary)',
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px auto'
              }}>
                <Phone size={24} />
              </div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Phone Verification</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                We sent a 4-digit verification code to <strong>{phone}</strong>. Enter the code to verify your phone number.
              </p>
            </div>

            <form onSubmit={handleOtpVerify}>
              <div className="form-group">
                <label className="form-label" htmlFor="otp-input-field">Enter 4-Digit Code</label>
                <input 
                  type="text" 
                  className="form-input" 
                  maxLength={4}
                  placeholder="e.g. 1234"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  style={{ textAlign: 'center', letterSpacing: '8px', fontSize: '1.5rem', fontWeight: 'bold' }}
                  id="otp-input-field"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '16px' }} id="otp-submit-btn">
                Verify Phone Number
              </button>

              <div style={{ textAlign: 'center', fontSize: '0.85rem' }}>
                {otpCooldown > 0 ? (
                  <span style={{ color: 'var(--text-muted)' }}>
                    Resend code in {otpCooldown}s
                  </span>
                ) : (
                  <button 
                    type="button" 
                    onClick={handleResendOtp}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 'bold', cursor: 'pointer' }}
                    id="otp-resend-btn"
                  >
                    Resend Code
                  </button>
                )}
              </div>
            </form>
          </div>
        ) : (
          /* Login/Register Form */
          <div>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.6rem', marginBottom: '6px' }}>
                {isLogin ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {isLogin ? 'Log in to your HomeServe account' : 'Join HomeServe as a user or home chef'}
              </p>
            </div>

            {/* Lockout Timer Overlay */}
            {lockoutTimer > 0 && (
              <div style={{
                background: 'hsl(0, 75%, 95%)',
                border: '1px solid var(--color-error)',
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--color-error)',
                fontSize: '0.85rem',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }} id="auth-lockout-banner">
                <ShieldAlert size={18} />
                <span>Account temporarily locked. Cooldown: {Math.floor(lockoutTimer / 60)}m {lockoutTimer % 60}s</span>
              </div>
            )}

            {/* General Submission Errors */}
            {errors.submit && (
              <div style={{
                background: 'hsl(0, 75%, 95%)',
                border: '1px solid var(--color-error)',
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--color-error)',
                fontSize: '0.85rem',
                marginBottom: '16px'
              }}>
                {errors.submit}
              </div>
            )}

            {/* Form Mode Selector tabs */}
            {!showOtp && (
              <div style={{
                display: 'flex',
                background: 'rgba(0,0,0,0.04)',
                padding: '4px',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '20px'
              }}>
                <button
                  onClick={() => { setIsLogin(true); setErrors({}); }}
                  style={{
                    flex: 1,
                    padding: '8px 0',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    background: isLogin ? 'white' : 'transparent',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: isLogin ? 'var(--shadow-sm)' : 'none'
                  }}
                  id="tab-login-mode"
                >
                  Log In
                </button>
                <button
                  onClick={() => { setIsLogin(false); setErrors({}); }}
                  style={{
                    flex: 1,
                    padding: '8px 0',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    background: !isLogin ? 'white' : 'transparent',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: !isLogin ? 'var(--shadow-sm)' : 'none'
                  }}
                  id="tab-register-mode"
                >
                  Register
                </button>
              </div>
            )}

            {/* Registration Role Selection */}
            {!isLogin && (
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                <button
                  type="button"
                  onClick={() => setRoleType('user')}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${roleType === 'user' ? 'var(--primary)' : 'var(--border-light)'}`,
                    background: roleType === 'user' ? 'var(--primary-light)' : 'white',
                    color: roleType === 'user' ? 'var(--primary)' : 'var(--text-main)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                  id="role-user-selector"
                >
                  Join as Customer
                </button>
                <button
                  type="button"
                  onClick={() => setRoleType('chef')}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${roleType === 'chef' ? 'var(--secondary)' : 'var(--border-light)'}`,
                    background: roleType === 'chef' ? 'var(--secondary-light)' : 'white',
                    color: roleType === 'chef' ? 'var(--secondary)' : 'var(--text-main)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                  id="role-chef-selector"
                >
                  Join as Chef
                </button>
              </div>
            )}

            <form onSubmit={handleAuthSubmit}>
              {/* Full Name */}
              {!isLogin && (
                <div className="form-group">
                  <label className="form-label" htmlFor="name-input">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Sreehari Reddy"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    id="name-input"
                    required
                  />
                  {errors.name && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{errors.name}</span>}
                </div>
              )}

              {/* Email Address */}
              <div className="form-group">
                <label className="form-label" htmlFor="email-input">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="sree@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  id="email-input"
                  required
                />
                {errors.email && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{errors.email}</span>}
              </div>

              {/* Phone (Register only) */}
              {!isLogin && (
                <div className="form-group">
                  <label className="form-label" htmlFor="phone-input">Phone Number</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="1234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    id="phone-input"
                    required
                  />
                  {errors.phone && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{errors.phone}</span>}
                </div>
              )}

              {/* Password */}
              <div className="form-group">
                <label className="form-label" htmlFor="password-input">Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Min. 8 characters + 1 number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  id="password-input"
                  required
                />
                {errors.password && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{errors.password}</span>}
              </div>

              {/* Customer Delivery Address */}
              {!isLogin && roleType === 'user' && (
                <div className="form-group">
                  <label className="form-label" htmlFor="address-input">Delivery Address</label>
                  <textarea
                    className="form-input"
                    rows={2}
                    placeholder="Enter street name, house number, Columbus, OH"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    id="address-input"
                    required
                  />
                  {errors.address && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{errors.address}</span>}
                </div>
              )}

              {/* Chef Onboarding Fields (Cuisine, Bio, Document Uploader) */}
              {!isLogin && roleType === 'chef' && (
                <div className="animate-fade-in-up" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px', marginTop: '16px' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="chef-specialty-input">Cuisine Specialty</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Indian, Italian, Mexican"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      id="chef-specialty-input"
                      required
                    />
                    {errors.specialty && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{errors.specialty}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="chef-bio-input">Bio / Story</label>
                    <textarea
                      className="form-input"
                      rows={2}
                      placeholder="Tell customers about your kitchen and story..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      id="chef-bio-input"
                      required
                    />
                    {errors.bio && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{errors.bio}</span>}
                  </div>

                  {/* Document uploads */}
                  <div className="form-group">
                    <label className="form-label">Upload Documents (Identity & Certificate)</label>
                    
                    {/* ID Upload */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      background: 'rgba(0,0,0,0.02)',
                      border: '1px dashed var(--border-light)',
                      padding: '12px',
                      borderRadius: 'var(--radius-sm)',
                      marginBottom: '10px',
                      position: 'relative',
                      cursor: 'pointer'
                    }} onClick={() => setUploadedId('gov_id_document.jpg')} id="upload-id-btn">
                      {uploadedId ? (
                        <>
                          <CheckCircle style={{ color: 'var(--color-success)' }} size={18} />
                          <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>gov_id_document.jpg uploaded</span>
                        </>
                      ) : (
                        <>
                          <Upload size={18} style={{ color: 'var(--text-muted)' }} />
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Upload Government-issued ID</span>
                        </>
                      )}
                    </div>
                    {errors.id && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem', display: 'block', marginBottom: '8px' }}>{errors.id}</span>}

                    {/* Food Safety Certification Upload */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      background: 'rgba(0,0,0,0.02)',
                      border: '1px dashed var(--border-light)',
                      padding: '12px',
                      borderRadius: 'var(--radius-sm)',
                      position: 'relative',
                      cursor: 'pointer'
                    }} onClick={() => setUploadedCert('food_safety_cert.jpg')} id="upload-cert-btn">
                      {uploadedCert ? (
                        <>
                          <CheckCircle style={{ color: 'var(--color-success)' }} size={18} />
                          <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>food_safety_cert.jpg uploaded</span>
                        </>
                      ) : (
                        <>
                          <Upload size={18} style={{ color: 'var(--text-muted)' }} />
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Upload Food Handler Certificate</span>
                        </>
                      )}
                    </div>
                    {errors.cert && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem', display: 'block', marginTop: '4px' }}>{errors.cert}</span>}
                  </div>
                </div>
              )}

              <button
                type="submit"
                className={`btn ${roleType === 'chef' && !isLogin ? 'btn-secondary' : 'btn-primary'}`}
                style={{ width: '100%', marginTop: '16px' }}
                disabled={lockoutTimer > 0}
                id="auth-submit-btn"
              >
                {isLogin ? 'Access Account' : 'Request OTP & Register'}
              </button>
            </form>

            {/* Quick Helper Credentials in UI */}
            <div style={{
              marginTop: '24px',
              padding: '12px',
              background: 'var(--primary-light)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.75rem',
              color: 'var(--text-main)',
              border: '1px solid rgba(255, 126, 64, 0.15)'
            }}>
              <strong>Mock Credentials:</strong>
              <div style={{ marginTop: '4px' }}>• Customer: <code>sree@gmail.com</code> / <code>Password123</code></div>
              <div>• Chef: <code>mario@gmail.com</code> / <code>Password123</code></div>
              <div>• Admin: <code>admin@homeserve.com</code> / <code>Password123</code></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Auth;
