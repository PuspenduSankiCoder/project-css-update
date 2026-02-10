import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error for this field
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: '',
      });
    }
    setMessage('');
  };

  // const validate = () => {
  //   const newErrors = {};

  //   if (!formData.name.trim()) {
  //     newErrors.name = 'Name is required';
  //   }

  //   if (!formData.email.trim()) {
  //     newErrors.email = 'Email is required';
  //   } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
  //     newErrors.email = 'Email is invalid';
  //   }

  //   if (!formData.password) {
  //     newErrors.password = 'Password is required';
  //   } else if (formData.password.length < 6) {
  //     newErrors.password = 'Password must be at least 6 characters';
  //   }

  //   if (!formData.confirmPassword) {
  //     newErrors.confirmPassword = 'Please confirm your password';
  //   } else if (formData.password !== formData.confirmPassword) {
  //     newErrors.confirmPassword = 'Passwords do not match';
  //   }

  //   setErrors(newErrors);
  //   return Object.keys(newErrors).length === 0;
  // };

  // 1. Validation Schema (for reusable validation rules)
const validationSchema = {
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    maxLength: 254,
    validate: (value) => {
      if (!value) return true;
      const domain = value.split('@')[1];
      return !domain?.includes('tempmail');
    },
    message: {
      required: 'Email is required',
      pattern: 'Please enter a valid email address',
      maxLength: 'Email is too long (max 254 characters)',
      custom: 'Please use a permanent email address'
    }
  },
  password: {
    required: true,
    minLength: 8,
    maxLength: 128,
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    validate: (value, formData) => {
      if (!value || !formData?.email) return true;
      return !value.toLowerCase().includes(formData.email.split('@')[0]);
    },
    message: {
      required: 'Password is required',
      minLength: 'Password must be at least 8 characters',
      maxLength: 'Password is too long (max 128 characters)',
      pattern: 'Password must contain uppercase, lowercase, number and special character',
      custom: 'Password should not contain part of your email'
    }
  }
};

// Main validation function using schema
const validate = (formData) => {
  const newErrors = {};

  // Validate email using schema
  if (validationSchema.email.required && !formData.email?.trim()) {
    newErrors.email = validationSchema.email.message.required;
  } else if (formData.email?.trim()) {
    const email = formData.email.trim();
    
    if (email.length > validationSchema.email.maxLength) {
      newErrors.email = validationSchema.email.message.maxLength;
    } else if (!validationSchema.email.pattern.test(email)) {
      newErrors.email = validationSchema.email.message.pattern;
    } else if (!validationSchema.email.validate(email)) {
      newErrors.email = validationSchema.email.message.custom;
    }
  }

  // Validate password using schema
  if (validationSchema.password.required && !formData.password) {
    newErrors.password = validationSchema.password.message.required;
  } else if (formData.password) {
    const password = formData.password;
    
    if (password.length < validationSchema.password.minLength) {
      newErrors.password = validationSchema.password.message.minLength;
    } else if (password.length > validationSchema.password.maxLength) {
      newErrors.password = validationSchema.password.message.maxLength;
    } else if (!validationSchema.password.pattern.test(password)) {
      newErrors.password = validationSchema.password.message.pattern;
    } else if (!validationSchema.password.validate(password, formData)) {
      newErrors.password = validationSchema.password.message.custom;
    }
  }

  setErrors(newErrors);
  
  return {
    isValid: Object.keys(newErrors).length === 0,
    errorCount: Object.keys(newErrors).length,
    errors: newErrors
  };
};

// 2. Real-time validation function for individual fields
const validateField = (fieldName, value, formData) => {
  const fieldErrors = {};
  
  if (!validationSchema[fieldName]) {
    return true; // No validation schema for this field
  }
  
  const schema = validationSchema[fieldName];
  
  if (schema.required && (!value || (typeof value === 'string' && !value.trim()))) {
    fieldErrors[fieldName] = schema.message.required;
  } else if (value) {
    const val = typeof value === 'string' ? value.trim() : value;
    
    if (schema.minLength && val.length < schema.minLength) {
      fieldErrors[fieldName] = schema.message.minLength;
    } else if (schema.maxLength && val.length > schema.maxLength) {
      fieldErrors[fieldName] = schema.message.maxLength;
    } else if (schema.pattern && !schema.pattern.test(val)) {
      fieldErrors[fieldName] = schema.message.pattern;
    } else if (schema.validate && !schema.validate(val, formData)) {
      fieldErrors[fieldName] = schema.message.custom;
    }
  }
  
  setErrors(prev => ({ ...prev, ...fieldErrors }));
  return Object.keys(fieldErrors).length === 0;
};

// 3. Debounced validation for better UX
// Note: You need to import or define debounce function
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

const debouncedValidate = debounce((fieldName, value, formData) => {
  validateField(fieldName, value, formData);
}, 500);

// 4. Server-side validation integration
const validateWithServer = async (formData) => {
  const localValidation = validate(formData);
  
  if (!localValidation.isValid) {
    return localValidation;
  }
  
  try {
    const response = await fetch('/api/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    if (!response.ok) {
      throw new Error('Validation request failed');
    }
    
    const serverResponse = await response.json();
    
    if (serverResponse.errors && Object.keys(serverResponse.errors).length > 0) {
      setErrors(serverResponse.errors);
      return {
        isValid: false,
        errorCount: Object.keys(serverResponse.errors).length,
        errors: serverResponse.errors,
        serverErrors: true
      };
    }
    
    return { 
      isValid: true, 
      errorCount: 0, 
      errors: {},
      serverResponse: serverResponse
    };
  } catch (error) {
    console.error('Validation error:', error);
    const serverError = { 
      _server: 'Validation service unavailable. Please try again.' 
    };
    setErrors(serverError);
    return {
      isValid: false,
      errorCount: 1,
      errors: serverError,
      serverErrors: true
    };
  }
};

// Utility function to validate all fields
const validateAllFields = (formData) => {
  const newErrors = {};
  
  Object.keys(validationSchema).forEach(fieldName => {
    const schema = validationSchema[fieldName];
    const value = formData[fieldName];
    
    if (schema.required && (!value || (typeof value === 'string' && !value.trim()))) {
      newErrors[fieldName] = schema.message.required;
    }
  });
  
  if (Object.keys(newErrors).length > 0) {
    setErrors(newErrors);
    return false;
  }
  
  return validate(formData).isValid;
};

// Example usage in a component:
const LoginForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  
  // Handle input change with debounced validation
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Debounced validation for better UX
    debouncedValidate(name, value, formData);
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Local validation
    const localResult = validate(formData);
    
    if (!localResult.isValid) {
      return;
    }
    
    // Optional: Server-side validation
    const serverResult = await validateWithServer(formData);
    
    if (serverResult.isValid) {
      // Submit form
      console.log('Form submitted successfully');
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        name="email"
        value={formData.email}
        onChange={handleChange}
        placeholder="Email"
      />
      {errors.email && <span className="error">{errors.email}</span>}
      
      <input
        type="password"
        name="password"
        value={formData.password}
        onChange={handleChange}
        placeholder="Password"
      />
      {errors.password && <span className="error">{errors.password}</span>}
      
      <button type="submit">Submit</button>
    </form>
  );
};
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!validate()) {
      return;
    }

    setLoading(true);

    const result = await register(
      formData.name,
      formData.email,
      formData.password,
      formData.role
    );

    setLoading(false);

    if (result.success) {
      setMessage({ type: 'success', text: result.message });
      setTimeout(() => {
        navigate('/profile');
      }, 1500);
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Create Account</h2>
        {message && (
          <div className={message.type === 'success' ? 'success-message' : 'error-message'}>
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              className={`form-control ${errors.name ? 'error' : ''}`}
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
            />
            {errors.name && <div className="error-message">{errors.name}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              className={`form-control ${errors.email ? 'error' : ''}`}
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
            />
            {errors.email && <div className="error-message">{errors.email}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              className={`form-control ${errors.password ? 'error' : ''}`}
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
            />
            {errors.password && <div className="error-message">{errors.password}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              className={`form-control ${errors.confirmPassword ? 'error' : ''}`}
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
            />
            {errors.confirmPassword && <div className="error-message">{errors.confirmPassword}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="role">Role</label>
            <select
              id="role"
              name="role"
              className="form-control"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="student">Student</option>
              <option value="researcher">Researcher</option>
              <option value="faculty">Faculty</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="auth-link">
          Already have an account? <Link to="/login">Sign In</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;


