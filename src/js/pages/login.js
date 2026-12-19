/**
 * Login Page with Clean Corporate SVG Icons & Authentication
 */
import { store } from '../store.js';
import { showToast } from '../components/toast.js';
import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';

export function renderLoginPage() {
  return `
    <div style="min-height: 100vh; background: radial-gradient(circle at 10% 20%, #1e3a5f 0%, #0f172a 90%); display: flex; align-items: center; justify-content: center; padding: 24px; position: relative; overflow: hidden;">
      <!-- Subtle Ambient Glow Orbs -->
      <div style="position: absolute; width: 450px; height: 450px; border-radius: 50%; background: radial-gradient(circle, rgba(37,99,235,0.25) 0%, transparent 70%); top: -100px; left: -100px; filter: blur(50px); pointer-events: none;"></div>
      <div style="position: absolute; width: 400px; height: 400px; border-radius: 50%; background: radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%); bottom: -80px; right: -80px; filter: blur(50px); pointer-events: none;"></div>

      <div class="card animate-fade-in" style="width: 100%; max-width: 440px; padding: 36px 32px; background: rgba(255, 255, 255, 0.96); backdrop-filter: blur(24px); border: 1px solid rgba(255, 255, 255, 0.3); border-radius: var(--radius-xl); box-shadow: 0 25px 60px rgba(0, 0, 0, 0.3); position: relative; z-index: 10;">
        <div style="text-align: center; margin-bottom: 24px;">
          <img src="/lvd-logo.png" alt="PT LVD Induction Indonesia" style="width: 76px; height: 76px; object-fit: contain; display: inline-block; filter: drop-shadow(0 8px 24px rgba(0, 144, 216, 0.35)); margin-bottom: 14px;" />
          <h1 style="font-size: 22px; font-weight: 800; color: var(--text-main); margin-bottom: 4px;">HRMS Enterprise</h1>
          <p style="font-size: 13px; color: var(--text-muted);">PT LVD Induction Indonesia</p>
        </div>

        <!-- Quick Demo Switcher Banner -->
        <div style="background: var(--primary-50); border: 1px solid var(--primary-200); border-radius: var(--radius-md); padding: 12px; margin-bottom: 22px;">
          <div style="font-size: 11px; font-weight: 700; color: var(--primary-700); text-transform: uppercase; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
            ${icon('shield', { size: 14 })}
            <span>Akses Cepat Demo Pengguna:</span>
          </div>
          <div style="display: flex; gap: 8px;">
            <button type="button" class="btn btn-sm btn-primary" id="quick-login-admin" style="flex: 1; font-size: 12px; padding: 6px 10px; display: flex; align-items: center; justify-content: center; gap: 6px;">
              ${icon('shield', { size: 14 })} HR Admin
            </button>
            <button type="button" class="btn btn-sm btn-secondary" id="quick-login-emp" style="flex: 1; font-size: 12px; padding: 6px 10px; display: flex; align-items: center; justify-content: center; gap: 6px;">
              ${icon('smartphone', { size: 14 })} Karyawan
            </button>
          </div>
        </div>

        <form id="login-form">
          <div class="form-group">
            <label class="form-label" for="login-email">Email / NIP</label>
            <input type="text" id="login-email" class="form-control" placeholder="demo-user@example.invalid atau EMP-001" required />
          </div>

          <div class="form-group" style="position: relative;">
            <label class="form-label" for="login-password">Kata Sandi</label>
            <div style="position: relative;">
              <input type="password" id="login-password" class="form-control" placeholder="••••••••" required />
              <button type="button" id="toggle-password" style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); cursor: pointer; background: transparent; border: none; display: flex; align-items: center;" aria-label="Toggle password">
                ${icon('eye', { size: 16 })}
              </button>
            </div>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; font-size: 13px;">
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer; color: var(--text-muted);">
              <input type="checkbox" id="remember-me" checked />
              <span>Ingat saya</span>
            </label>
            <a href="javascript:void(0)" id="btn-forgot-password" style="color: var(--primary-600); font-weight: 500;">Lupa Sandi?</a>
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%; height: 46px; font-size: 15px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; gap: 8px;">
            <span>Masuk ke Sistem</span>
            ${icon('logIn', { size: 16 })}
          </button>
        </form>

        <div style="text-align: center; margin-top: 24px; font-size: 12px; color: var(--text-muted);">
          &copy; 2026 PT LVD Induction Indonesia. All rights reserved.
        </div>
      </div>
    </div>
  `;
}

export function initLoginPage() {
  const form = document.getElementById('login-form');
  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const togglePass = document.getElementById('toggle-password');
  const forgotBtn = document.getElementById('btn-forgot-password');
  const quickAdmin = document.getElementById('quick-login-admin');
  const quickEmp = document.getElementById('quick-login-emp');

  if (togglePass && passwordInput) {
    togglePass.addEventListener('click', () => {
      const type = passwordInput.type === 'password' ? 'text' : 'password';
      passwordInput.type = type;
      togglePass.innerHTML = type === 'password' ? icon('eye', { size: 16 }) : icon('eyeOff', { size: 16 });
    });
  }

  if (forgotBtn) {
    forgotBtn.addEventListener('click', () => {
      showToast('Silakan hubungi IT Department di support@example.invalid', 'info', 5000);
    });
  }

  if (quickAdmin) {
    quickAdmin.addEventListener('click', () => {
      store.setCurrentUser({
        id: 'EMP-002',
        name: 'Demo Employee 002',
        email: 'admin@example.invalid',
        role: 'admin',
        title: 'HR Manager',
        department: 'Human Resources & GA',
        avatar: 'SR'
      });
      showToast('Login berhasil sebagai HR Admin', 'success');
      window.location.hash = '#/dashboard';
    });
  }

  if (quickEmp) {
    quickEmp.addEventListener('click', () => {
      store.setCurrentUser({
        id: 'EMP-001',
        name: 'Demo Employee 001',
        email: 'employee@example.invalid',
        role: 'employee',
        title: 'Fullstack Developer',
        department: 'Information Technology',
        avatar: 'AP'
      });
      showToast('Login berhasil sebagai Karyawan (Mobile Mode)', 'success');
      window.location.hash = '#/m-home';
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      const password = passwordInput.value.trim();

      if (!email || !password) {
        showToast('Email dan Kata Sandi wajib diisi', 'error');
        return;
      }

      // Try database authentication via API
      try {
        const authData = await api.login(email, password);
        if (authData && authData.user) {
          store.setCurrentUser({
            id: authData.user.employeeId || authData.user.id,
            name: authData.user.name,
            email: authData.user.email,
            role: authData.user.role,
            title: authData.user.role === 'admin' ? 'HR Administrator' : 'Staf Karyawan',
            department: 'PT LVD Induction',
            avatar: authData.user.avatar || 'US'
          });
          showToast(`Selamat datang, ${authData.user.name}!`, 'success');
          if (authData.user.role === 'admin') {
            window.location.hash = '#/dashboard';
          } else {
            window.location.hash = '#/m-home';
          }
          return;
        }
      } catch (err) {
        console.warn('Backend auth unavailable:', err.message);
        showToast('Layanan login tidak tersedia. Coba lagi nanti.', 'error');
        return;
      }

      showToast('Email atau kata sandi tidak valid.', 'error');
    });
  }
}
