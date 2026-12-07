/**
 * Franchise Ready (فرنشايز ريدي السعودية) - Standalone Login Controller
 * Server-verified authentication via PHP/MySQL API, Bilingual (EN/AR RTL),
 * and automatic redirection to the dashboard upon successful verification.
 */

(function () {
  'use strict';

  const SESSION_STORAGE_KEY = 'franchise_ready_auth_session';
  const LANG_STORAGE_KEY = 'franchise_ready_lang';

  // Translation Dictionaries
  const i18n = {
    en: {
      langToggleText: 'العربية',
      liveStatus: 'Live Status',
      securedConnection: 'Secured Portal',
      appSubtitle: 'Franchise Ready Saudi Arabia • فرنشايز ريدي',
      loginPageTitle: 'Executive Portal Sign In',
      loginPageDesc: 'Enter your authorized credentials to access the Project & Updates Tracker.',
      lblUsername: 'Username',
      lblPassword: 'Password',
      btnSignIn: 'Sign In to Portal',
      appVersion: 'Version 1.1.0',
      loginRights: 'All rights reserved.',
      toastLoginSuccess: 'Welcome back',
      toastLoginError: 'Invalid username or password. Please try again.',
      toastServerError: 'Unable to reach authentication server. Please try again later.'
    },
    ar: {
      langToggleText: 'English',
      liveStatus: 'حالة مباشرة',
      securedConnection: 'بوابة مؤمّنة',
      appSubtitle: 'فرنشايز ريدي السعودية • المتابعة التنفيذية',
      loginPageTitle: 'تسجيل الدخول إلى البوابة التنفيذية',
      loginPageDesc: 'أدخل بيانات تسجيل الدخول المعتمدة للوصول إلى نظام متابعة المشاريع والتحديثات.',
      lblUsername: 'اسم المستخدم',
      lblPassword: 'كلمة المرور',
      btnSignIn: 'تسجيل الدخول إلى البوابة',
      appVersion: 'الإصدار 1.1.0',
      loginRights: 'جميع الحقوق محفوظة.',
      toastLoginSuccess: 'مرحباً بعودتك',
      toastLoginError: 'اسم المستخدم أو كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.',
      toastServerError: 'تعذر الاتصال بخادم التحقق. يرجى المحاولة لاحقاً.'
    }
  };

  let currentLang = 'en';

  const el = {
    htmlRoot: document.getElementById('htmlRoot'),
    btnLangToggle: document.getElementById('btnLangToggle'),
    langText: document.getElementById('langText'),
    loginForm: document.getElementById('standaloneLoginForm'),
    inputUsername: document.getElementById('inputUsername'),
    inputPassword: document.getElementById('inputPassword'),
    btnTogglePassword: document.getElementById('btnTogglePassword'),
    loginAlert: document.getElementById('loginAlert'),
    btnSubmitLogin: document.getElementById('btnSubmitLogin'),
    toastContainer: document.getElementById('toastContainer')
  };

  function init() {
    initLanguage();
    bindEvents();
    applyTranslations();
  }

  function initLanguage() {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ar' || saved === 'en') {
      currentLang = saved;
    } else {
      const browserLang = (navigator.language || '').toLowerCase();
      currentLang = browserLang.startsWith('ar') ? 'ar' : 'en';
    }
    setLanguage(currentLang);
  }

  function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem(LANG_STORAGE_KEY, lang);

    if (el.htmlRoot) {
      el.htmlRoot.setAttribute('lang', lang);
      el.htmlRoot.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    }

    if (el.langText) {
      el.langText.textContent = i18n[lang].langToggleText;
    }

    applyTranslations();
  }

  function applyTranslations() {
    const t = i18n[currentLang];
    document.querySelectorAll('[data-i18n]').forEach(elem => {
      const key = elem.getAttribute('data-i18n');
      if (t[key]) {
        elem.textContent = t[key];
      }
    });

    if (el.inputUsername) {
      el.inputUsername.placeholder = currentLang === 'ar' ? 'أدخل اسم المستخدم' : 'Enter your username';
    }
  }

  function bindEvents() {
    if (el.btnLangToggle) {
      el.btnLangToggle.addEventListener('click', () => {
        const next = currentLang === 'en' ? 'ar' : 'en';
        setLanguage(next);
        showToast(next === 'ar' ? 'تم تحويل اللغة إلى العربية' : 'Switched to English', 'info');
      });
    }

    if (el.btnTogglePassword && el.inputPassword) {
      el.btnTogglePassword.addEventListener('click', () => {
        const isPassword = el.inputPassword.type === 'password';
        el.inputPassword.type = isPassword ? 'text' : 'password';
        el.btnTogglePassword.textContent = isPassword ? '🙈' : '👁';
      });
    }

    if (el.loginForm) {
      el.loginForm.addEventListener('submit', handleLogin);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    const t = i18n[currentLang];
    const username = el.inputUsername.value.trim();
    const password = el.inputPassword.value;

    if (!username || !password) {
      showError(t.toastLoginError);
      return;
    }

    if (el.btnSubmitLogin) {
      el.btnSubmitLogin.disabled = true;
      el.btnSubmitLogin.style.opacity = '0.7';
    }

    try {
      if (typeof TrackerAPI === 'undefined' || !TrackerAPI.isHttpServer) {
        showError(t.toastServerError);
        return;
      }

      const res = await TrackerAPI.login(username, password);
      if (res.success && res.data) {
        const session = {
          id: res.data.id,
          username: res.data.username,
          fullName: res.data.fullName,
          role: res.data.role
        };
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));

        if (el.loginAlert) el.loginAlert.style.display = 'none';
        showToast(`${t.toastLoginSuccess}, ${res.data.fullName}!`, 'success');

        setTimeout(() => {
          window.location.replace('index.html');
        }, 450);
        return;
      }

      showError(res.networkError ? t.toastServerError : (res.message || t.toastLoginError));
    } catch (err) {
      console.error('Login error:', err);
      showError(t.toastServerError);
    } finally {
      if (el.btnSubmitLogin) {
        el.btnSubmitLogin.disabled = false;
        el.btnSubmitLogin.style.opacity = '1';
      }
    }
  }

  function showError(msg) {
    if (el.loginAlert) {
      el.loginAlert.textContent = msg;
      el.loginAlert.style.display = 'block';
    }
  }

  function showToast(message, type = 'info') {
    if (!el.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    let icon = 'ℹ️';
    if (type === 'success') icon = '✓';
    else if (type === 'error') icon = '✕';
    toast.innerHTML = `<span>${icon}</span> <span></span>`;
    toast.querySelectorAll('span')[1].textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 3200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
