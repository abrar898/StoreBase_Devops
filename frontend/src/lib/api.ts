import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
    },
    withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Handle unauthorized - redirect to login
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/auth/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data: { name: string; email: string; password: string }) =>
        api.post('/auth/register', data),
    login: (data: { email: string; password: string }) =>
        api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
    updateDetails: (data: { name?: string; email?: string }) =>
        api.put('/auth/updatedetails', data),
    updatePassword: (data: { currentPassword: string; newPassword: string }) =>
        api.put('/auth/updatepassword', data),
    updateAvatar: (formData: FormData) =>
        api.put('/auth/avatar', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }),
    logout: () => api.get('/auth/logout'),
};

// Files API
export const filesAPI = {
    getFiles: (params?: {
        folder?: string;
        search?: string;
        type?: string;
        sort?: string;
        favorite?: string;
        page?: number;
        limit?: number;
    }) => api.get('/files', { params }),

    getFile: (id: string) => api.get(`/files/${id}`),

    uploadFile: (formData: FormData, onProgress?: (progress: number) => void) =>
        api.post('/files/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (progressEvent) => {
                if (onProgress && progressEvent.total) {
                    const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    onProgress(progress);
                }
            },
        }),

    downloadFile: (id: string) =>
        api.get(`/files/${id}/download`, { responseType: 'blob' }),

    deleteFile: (id: string) => api.delete(`/files/${id}`),

    permanentDelete: (id: string) => api.delete(`/files/${id}/permanent`),

    restoreFile: (id: string) => api.put(`/files/${id}/restore`),

    toggleFavorite: (id: string) => api.put(`/files/${id}/favorite`),

    generateShareLink: (id: string, expiryDays?: number) =>
        api.post(`/files/${id}/share`, { expiryDays }),

    revokeShareLink: (id: string) => api.delete(`/files/${id}/share`),

    getSharedFile: (token: string) => api.get(`/files/share/${token}`),

    downloadSharedFile: (token: string) =>
        api.get(`/files/share/${token}/download`, { responseType: 'blob' }),

    getTrash: () => api.get('/files/trash'),

    emptyTrash: () => api.delete('/files/trash/empty'),

    updateTags: (id: string, tags: string[]) => api.put(`/files/${id}/tags`, { tags }),

    moveFile: (id: string, folderId: string | null) =>
        api.put(`/files/${id}/move`, { folderId }),

    getStats: () => api.get('/files/stats'),
};

// Folders API
export const foldersAPI = {
    getFolders: (parent?: string) => api.get('/folders', { params: { parent } }),

    getFolder: (id: string) => api.get(`/folders/${id}`),

    createFolder: (data: { name: string; parentId?: string; color?: string }) =>
        api.post('/folders', data),

    updateFolder: (id: string, data: { name?: string; color?: string }) =>
        api.put(`/folders/${id}`, data),

    deleteFolder: (id: string) => api.delete(`/folders/${id}`),

    moveFolder: (id: string, targetFolderId: string | null) =>
        api.put(`/folders/${id}/move`, { targetFolderId }),

    getBreadcrumb: (id: string) => api.get(`/folders/${id}/breadcrumb`),
};

// Admin API
export const adminAPI = {
    getStats: () => api.get('/admin/stats'),

    getUsers: (params?: {
        page?: number;
        limit?: number;
        search?: string;
        role?: string;
        status?: string;
    }) => api.get('/admin/users', { params }),

    getUser: (id: string) => api.get(`/admin/users/${id}`),

    updateUser: (id: string, data: {
        name?: string;
        email?: string;
        role?: string;
        isActive?: boolean;
        storageLimit?: number;
    }) => api.put(`/admin/users/${id}`, data),

    deleteUser: (id: string) => api.delete(`/admin/users/${id}`),

    getAllFiles: (params?: {
        page?: number;
        limit?: number;
        search?: string;
        type?: string;
        userId?: string;
    }) => api.get('/admin/files', { params }),
};

export default api;
