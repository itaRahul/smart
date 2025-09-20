// Finsmart - Common JavaScript Functions

// Form Validation
function validateEmail(email) {
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
  return emailRegex.test(email);
}

function validatePassword(password) {
  return password.length >= 6;
}

function validateName(name) {
  return name.length >= 2 && name.length <= 50;
}

// Form Handlers
function handleLoginForm(event) {
  event.preventDefault();
  
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  // Clear previous errors
  clearFormErrors();
  
  let isValid = true;
  
  if (!validateEmail(email)) {
    showFieldError('loginEmail', 'Please enter a valid email address');
    isValid = false;
  }
  
  if (!validatePassword(password)) {
    showFieldError('loginPassword', 'Password must be at least 6 characters');
    isValid = false;
  }
  
  if (isValid) {
    // Store user data (in real app, send to backend)
    const userName = email.split('@')[0]; // Extract name from email
    localStorage.setItem('fs_user_email', email);
    localStorage.setItem('fs_user_name', userName);
    localStorage.setItem('fs_logged_in', 'true');
    
    showNotification('Login Successful', 'Welcome back!', 'success');
    closeLoginModal();
    updateGreeting();
  }
}

function handleRegisterForm(event) {
  event.preventDefault();
  
  const name = document.getElementById('registerName').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  
  // Clear previous errors
  clearFormErrors();
  
  let isValid = true;
  
  if (!validateName(name)) {
    showFieldError('registerName', 'Name must be 2-50 characters');
    isValid = false;
  }
  
  if (!validateEmail(email)) {
    showFieldError('registerEmail', 'Please enter a valid email address');
    isValid = false;
  }
  
  if (!validatePassword(password)) {
    showFieldError('registerPassword', 'Password must be at least 6 characters');
    isValid = false;
  }
  
  if (password !== confirmPassword) {
    showFieldError('confirmPassword', 'Passwords do not match');
    isValid = false;
  }
  
  if (isValid) {
    // Store user data (in real app, send to backend)
    localStorage.setItem('fs_user_name', name);
    localStorage.setItem('fs_user_email', email);
    localStorage.setItem('fs_logged_in', 'true');
    
    showNotification('Account Created', 'Welcome to Finsmart!', 'success');
    closeLoginModal();
    updateGreeting();
  }
}

// Error Handling
function showFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  if (field) {
    field.style.borderColor = 'rgba(255,68,68,0.8)';
    
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
      existingError.remove();
    }
    
    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.style.color = '#ff4444';
    errorDiv.style.fontSize = '12px';
    errorDiv.style.marginTop = '4px';
    errorDiv.textContent = message;
    field.parentNode.insertBefore(errorDiv, field.nextSibling);
  }
}

function clearFormErrors() {
  // Reset border colors
  const inputs = document.querySelectorAll('.form-input');
  inputs.forEach(input => {
    input.style.borderColor = 'rgba(255,255,255,0.15)';
  });
  
  // Remove error messages
  const errors = document.querySelectorAll('.field-error');
  errors.forEach(error => error.remove());
}

// Modal Functions
function toggleLogin() {
  const isLoggedIn = localStorage.getItem('fs_logged_in') === 'true';
  
  if (isLoggedIn) {
    // User is logged in, so logout
    logout();
    return;
  }
  
  // User is not logged in, show login modal
  const modal = document.getElementById('loginModal');
  if (modal) {
    if (modal.style.display === 'none' || modal.style.display === '') {
      modal.style.display = 'flex';
    } else {
      modal.style.display = 'none';
    }
  }
}

function closeLoginModal() {
  const modal = document.getElementById('loginModal');
  if (modal) {
    modal.style.display = 'none';
  }
}

function showLogin() {
  document.getElementById('loginForm').style.display = 'flex';
  document.getElementById('registerForm').style.display = 'none';
  document.getElementById('loginTab').classList.add('active');
  document.getElementById('registerTab').classList.remove('active');
}

function showRegister() {
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registerForm').style.display = 'flex';
  document.getElementById('loginTab').classList.remove('active');
  document.getElementById('registerTab').classList.add('active');
}

// Greeting Update
function logout() {
  localStorage.removeItem('fs_logged_in');
  localStorage.removeItem('fs_user_name');
  localStorage.removeItem('fs_current_user');
  updateGreeting();
  showNotification('Logged Out', 'You have been logged out successfully', 'info');
}

function updateGreeting() {
  const greetingEl = document.getElementById('greeting');
  const loginBtn = document.querySelector('[onclick="toggleLogin()"]');
  const isLoggedIn = localStorage.getItem('fs_logged_in') === 'true';
  const userName = localStorage.getItem('fs_user_name');
  
  if (greetingEl) {
    if (isLoggedIn && userName) {
      greetingEl.textContent = `Welcome, ${userName}`;
    } else if (isLoggedIn) {
      greetingEl.textContent = 'Welcome Back';
    } else {
      greetingEl.textContent = 'Welcome';
    }
  }
  
  // Update login/logout button text
  if (loginBtn) {
    if (isLoggedIn) {
      loginBtn.textContent = '🚪 Logout';
      loginBtn.setAttribute('title', 'Click to logout');
    } else {
      loginBtn.textContent = '👤 Account';
      loginBtn.setAttribute('title', 'Click to login');
    }
  }
}

// Initialize form handlers when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  // Update greeting and button state on page load
  updateGreeting();
  
  // Login form handler
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLoginForm);
  }
  
  // Register form handler
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegisterForm);
  }
  
  // Update greeting on page load
  updateGreeting();
  
  // Close modal when clicking outside
  const modal = document.getElementById('loginModal');
  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        closeLoginModal();
      }
    });
  }
});

// Notification function (if not already defined)
if (typeof showNotification === 'undefined') {
  function showNotification(title, message, type = 'info') {
    // Simple notification implementation
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'success' ? '#00ff88' : type === 'error' ? '#ff4444' : '#667eea'};
      color: ${type === 'success' || type === 'error' ? '#000' : '#fff'};
      padding: 16px 20px;
      border-radius: 8px;
      z-index: 10000;
      font-weight: 500;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    notification.innerHTML = `<strong>${title}</strong><br>${message}`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }
}
