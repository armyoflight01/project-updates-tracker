/**
 * Franchise Ready Saudi Arabia (فرنشايز ريدي السعودية)
 * Central API Client - Bridges Frontend to PHP / MySQL Enterprise Backend
 */

const TrackerAPI = (function () {
  'use strict';

  const BASE_URL = 'api/';
  const TOKEN_STORAGE_KEY = 'franchise_ready_auth_token';

  // Detect whether running via HTTP/HTTPS server (e.g. XAMPP Apache or live domain)
  const isHttpServer = window.location.protocol.startsWith('http');
  let isBackendAvailable = null;

  function getToken() {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function setToken(token) {
    try {
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch (e) {
      // Ignore storage errors in private browsing
    }
  }

  function clearToken() {
    setToken('');
  }

  async function request(endpoint, options = {}) {
    const url = BASE_URL + endpoint;
    const defaultHeaders = {
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest'
    };

    const token = getToken();
    if (token) {
      defaultHeaders['X-Auth-Token'] = token;
      defaultHeaders['Authorization'] = 'Bearer ' + token;
    }

    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
      defaultHeaders['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }

    const config = {
      ...options,
      cache: 'no-store',
      credentials: 'same-origin',
      headers: {
        ...defaultHeaders,
        ...(options.headers || {})
      }
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json().catch(() => ({
        success: false,
        message: 'Invalid server response'
      }));

      return {
        ok: response.ok,
        status: response.status,
        ...data
      };
    } catch (err) {
      console.warn('API fetch failed:', err);
      return {
        ok: false,
        success: false,
        message: 'Cannot connect to PHP backend. Verify Apache/MySQL are running.',
        networkError: true
      };
    }
  }

  return {
    isHttpServer,
    getToken,
    setToken,
    clearToken,

    /**
     * Check if PHP API is responsive and MySQL is accessible
     */
    async ping() {
      if (!isHttpServer) {
        isBackendAvailable = false;
        return false;
      }
      try {
        const res = await request('auth.php?action=check', { method: 'GET' });
        isBackendAvailable = !res.networkError;
        return isBackendAvailable;
      } catch (e) {
        isBackendAvailable = false;
        return false;
      }
    },

    getBackendStatus() {
      return isBackendAvailable;
    },

    // ----------------------------------------------------
    // Authentication
    // ----------------------------------------------------
    async checkSession() {
      const res = await request('auth.php?action=check', { method: 'GET' });
      if (res.success && res.data && res.data.token) {
        setToken(res.data.token);
      }
      return res;
    },

    async login(username, password) {
      const res = await request('auth.php?action=login', {
        method: 'POST',
        body: { username, password }
      });
      if (res.success && res.data && res.data.token) {
        setToken(res.data.token);
      }
      return res;
    },

    async logout() {
      clearToken();
      return request('auth.php?action=logout', { method: 'POST' });
    },

    async changePassword(oldPassword, newPassword, newUsername, newFullName, currentUsername = '') {
      const res = await request('auth.php?action=change_password', {
        method: 'POST',
        body: { oldPassword, newPassword, newUsername, newFullName, currentUsername }
      });
      if (res.success && res.data && res.data.token) {
        setToken(res.data.token);
      }
      return res;
    },

    // ----------------------------------------------------
    // Projects
    // ----------------------------------------------------
    async getProjects(filters = {}) {
      const params = new URLSearchParams();
      if (filters.status && filters.status !== 'all') params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      const query = params.toString() ? '?' + params.toString() : '';
      return request('projects.php' + query, { method: 'GET' });
    },

    async getNextProjectCode() {
      return request('projects.php?action=next_code', { method: 'GET' });
    },

    async createProject(projectData) {
      return request('projects.php?action=create', {
        method: 'POST',
        body: projectData
      });
    },

    async updateProject(projectData) {
      return request('projects.php?action=update', {
        method: 'POST',
        body: projectData
      });
    },

    async quickUpdate(id, payload) {
      return request('projects.php?action=quick_update', {
        method: 'POST',
        body: { id, ...payload }
      });
    },

    async deleteProject(idOrPayload) {
      const body = typeof idOrPayload === 'object' ? idOrPayload : { id: idOrPayload };
      return request('projects.php?action=delete', {
        method: 'POST',
        body
      });
    },

    // ----------------------------------------------------
    // Departments
    // ----------------------------------------------------
    async getDepartments() {
      return request('departments.php', { method: 'GET' });
    },

    async addDepartment(name, code = '', description = '') {
      return request('departments.php', {
        method: 'POST',
        body: { name, code, description }
      });
    },

    // ----------------------------------------------------
    // User Management (Admin Only)
    // ----------------------------------------------------
    async getUsers() {
      return request('users.php', { method: 'GET' });
    },

    async createUser(userData) {
      return request('users.php?action=create', {
        method: 'POST',
        body: userData
      });
    },

    async updateUser(userData) {
      return request('users.php?action=update', {
        method: 'POST',
        body: userData
      });
    },

    async deleteUser(idOrPayload) {
      const body = typeof idOrPayload === 'object' ? idOrPayload : { id: idOrPayload };
      return request('users.php?action=delete', {
        method: 'POST',
        body
      });
    },

    // ----------------------------------------------------
    // Database Backup (Admin Only)
    // ----------------------------------------------------
    async downloadBackup() {
      const url = BASE_URL + 'backup.php?action=download';
      const headers = { 'X-Requested-With': 'XMLHttpRequest' };
      const token = getToken();
      if (token) {
        headers['X-Auth-Token'] = token;
        headers['Authorization'] = 'Bearer ' + token;
      }

      try {
        const res = await fetch(url, {
          method: 'GET',
          cache: 'no-store',
          credentials: 'same-origin',
          headers
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({ message: 'Backup failed' }));
          return { ok: false, success: false, message: errData.message || 'Backup failed' };
        }

        const blob = await res.blob();
        const disposition = res.headers.get('Content-Disposition') || '';
        const match = disposition.match(/filename="?([^"]+)"?/i);
        const filename = match ? match[1] : `franchise_ready_backup_${new Date().toISOString().slice(0, 10)}.sql`;

        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);

        return { ok: true, success: true, filename };
      } catch (err) {
        return { ok: false, success: false, message: 'Unable to download backup.' };
      }
    }
  };
})();
