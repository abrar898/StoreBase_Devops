'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    setAuth: (user: User, token: string) => void;
    clearAuth: () => void;
    updateUser: (user: Partial<User>) => void;
    setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: true,

            setAuth: (user, token) => {
                localStorage.setItem('token', token);
                set({ user, token, isAuthenticated: true, isLoading: false });
            },

            clearAuth: () => {
                localStorage.removeItem('token');
                set({ user: null, token: null, isAuthenticated: false, isLoading: false });
            },

            updateUser: (userData) => {
                set((state) => ({
                    user: state.user ? { ...state.user, ...userData } : null
                }));
            },

            setLoading: (loading) => set({ isLoading: loading }),
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
        }
    )
);

interface FileState {
    currentFolder: string | null;
    selectedFiles: string[];
    viewMode: 'grid' | 'list';
    sortBy: string;
    searchQuery: string;
    setCurrentFolder: (folderId: string | null) => void;
    selectFile: (fileId: string) => void;
    deselectFile: (fileId: string) => void;
    toggleSelectFile: (fileId: string) => void;
    selectAll: (fileIds: string[]) => void;
    clearSelection: () => void;
    setViewMode: (mode: 'grid' | 'list') => void;
    setSortBy: (sort: string) => void;
    setSearchQuery: (query: string) => void;
}

export const useFileStore = create<FileState>()(
    persist(
        (set) => ({
            currentFolder: null,
            selectedFiles: [],
            viewMode: 'grid',
            sortBy: 'newest',
            searchQuery: '',

            setCurrentFolder: (folderId) => set({ currentFolder: folderId, selectedFiles: [] }),

            selectFile: (fileId) => set((state) => ({
                selectedFiles: [...state.selectedFiles, fileId]
            })),

            deselectFile: (fileId) => set((state) => ({
                selectedFiles: state.selectedFiles.filter(id => id !== fileId)
            })),

            toggleSelectFile: (fileId) => set((state) => ({
                selectedFiles: state.selectedFiles.includes(fileId)
                    ? state.selectedFiles.filter(id => id !== fileId)
                    : [...state.selectedFiles, fileId]
            })),

            selectAll: (fileIds) => set({ selectedFiles: fileIds }),

            clearSelection: () => set({ selectedFiles: [] }),

            setViewMode: (mode) => set({ viewMode: mode }),

            setSortBy: (sort) => set({ sortBy: sort }),

            setSearchQuery: (query) => set({ searchQuery: query }),
        }),
        {
            name: 'file-storage',
            partialize: (state) => ({ viewMode: state.viewMode, sortBy: state.sortBy }),
        }
    )
);

interface UIState {
    sidebarOpen: boolean;
    uploadModalOpen: boolean;
    shareModalOpen: boolean;
    deleteModalOpen: boolean;
    selectedFileForAction: string | null;
    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;
    openUploadModal: () => void;
    closeUploadModal: () => void;
    openShareModal: (fileId: string) => void;
    closeShareModal: () => void;
    openDeleteModal: (fileId: string) => void;
    closeDeleteModal: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
    sidebarOpen: true,
    uploadModalOpen: false,
    shareModalOpen: false,
    deleteModalOpen: false,
    selectedFileForAction: null,

    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    setSidebarOpen: (open) => set({ sidebarOpen: open }),

    openUploadModal: () => set({ uploadModalOpen: true }),
    closeUploadModal: () => set({ uploadModalOpen: false }),

    openShareModal: (fileId) => set({ shareModalOpen: true, selectedFileForAction: fileId }),
    closeShareModal: () => set({ shareModalOpen: false, selectedFileForAction: null }),

    openDeleteModal: (fileId) => set({ deleteModalOpen: true, selectedFileForAction: fileId }),
    closeDeleteModal: () => set({ deleteModalOpen: false, selectedFileForAction: null }),
}));
