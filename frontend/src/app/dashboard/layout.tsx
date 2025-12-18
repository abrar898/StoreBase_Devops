'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    Cloud, Home, Folder, Star, Trash2, Share2, Settings,
    LogOut, ChevronLeft, ChevronRight, Upload, Plus, HardDrive,
    Menu, X, Shield
} from 'lucide-react';
import { useAuthStore, useUIStore } from '@/lib/store';
import { authAPI, filesAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { formatBytes } from '@/lib/utils';
import { initializeTheme } from '@/lib/themeStore';

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { user, isAuthenticated, clearAuth, setLoading, updateUser } = useAuthStore();
    const { sidebarOpen, toggleSidebar, openUploadModal } = useUIStore();
    const [storageStats, setStorageStats] = useState({ used: 0, limit: 5368709120, percentage: '0' });
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Initialize theme on mount
    useEffect(() => {
        initializeTheme();
    }, []);

    useEffect(() => {
        // Check authentication
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/auth/login');
            return;
        }

        // Fetch user data and storage stats
        const fetchData = async () => {
            try {
                const [userRes, statsRes] = await Promise.all([
                    authAPI.getMe(),
                    filesAPI.getStats()
                ]);

                updateUser(userRes.data.user);
                setStorageStats({
                    used: statsRes.data.stats.storageUsed,
                    limit: statsRes.data.stats.storageLimit,
                    percentage: statsRes.data.stats.storagePercentage
                });
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [router, setLoading, updateUser]);

    const handleLogout = async () => {
        try {
            await authAPI.logout();
            clearAuth();
            toast.success('Logged out successfully');
            router.push('/auth/login');
        } catch (error) {
            clearAuth();
            router.push('/auth/login');
        }
    };

    const navLinks = [
        { href: '/dashboard', icon: Home, label: 'My Files' },
        { href: '/dashboard/folders', icon: Folder, label: 'Folders' },
        { href: '/dashboard/favorites', icon: Star, label: 'Favorites' },
        { href: '/dashboard/shared', icon: Share2, label: 'Shared' },
        { href: '/dashboard/trash', icon: Trash2, label: 'Trash' },
    ];

    if (!isAuthenticated && typeof window !== 'undefined' && !localStorage.getItem('token')) {
        return null;
    }

    return (
        <div className="min-h-screen bg-[rgb(var(--bg-dark))] flex">
            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed lg:static inset-y-0 left-0 z-50 bg-[rgb(var(--bg-card))] border-r border-[rgb(var(--border-color))] flex flex-col transition-all duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                    } ${sidebarOpen ? 'w-64' : 'w-20'}`}
            >
                {/* Logo */}
                <div className="p-4 flex items-center justify-between border-b border-[rgb(var(--border-color))]">
                    <Link href="/dashboard" className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                            <Cloud className="w-6 h-6 text-white" />
                        </div>
                        {sidebarOpen && (
                            <span className="text-xl font-bold gradient-text">StoreBase</span>
                        )}
                    </Link>
                    <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="lg:hidden text-[rgb(var(--text-secondary))]"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Upload Button */}
                <div className="p-4">
                    <button
                        onClick={openUploadModal}
                        className={`btn-primary w-full ${sidebarOpen ? 'justify-start' : 'justify-center px-0'}`}
                    >
                        <Upload className="w-5 h-5 flex-shrink-0" />
                        {sidebarOpen && <span>Upload File</span>}
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`sidebar-link ${pathname === link.href ? 'active' : ''} ${!sidebarOpen && 'justify-center'}`}
                        >
                            <link.icon className="w-5 h-5 flex-shrink-0" />
                            {sidebarOpen && <span>{link.label}</span>}
                        </Link>
                    ))}

                    {/* Admin Link */}
                    {user?.role === 'admin' && (
                        <>
                            <div className="h-px bg-[rgb(var(--border-color))] my-4" />
                            <Link
                                href="/admin"
                                className={`sidebar-link ${pathname.startsWith('/admin') ? 'active' : ''} ${!sidebarOpen && 'justify-center'}`}
                            >
                                <Shield className="w-5 h-5 flex-shrink-0" />
                                {sidebarOpen && <span>Admin Panel</span>}
                            </Link>
                        </>
                    )}
                </nav>

                {/* Storage Usage */}
                {sidebarOpen && (
                    <div className="p-4 border-t border-[rgb(var(--border-color))]">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <HardDrive className="w-4 h-4 text-[rgb(var(--text-secondary))]" />
                                <span className="text-sm text-[rgb(var(--text-secondary))]">Storage</span>
                            </div>
                            <span className="text-sm font-medium">{storageStats.percentage}%</span>
                        </div>
                        <div className="storage-bar">
                            <div
                                className={`storage-fill ${parseFloat(storageStats.percentage) > 80 ? 'warning' : ''}`}
                                style={{ width: `${Math.min(parseFloat(storageStats.percentage), 100)}%` }}
                            />
                        </div>
                        <p className="text-xs text-[rgb(var(--text-secondary))] mt-2">
                            {formatBytes(storageStats.used)} of {formatBytes(storageStats.limit)} used
                        </p>
                    </div>
                )}

                {/* User Section */}
                <div className="p-4 border-t border-[rgb(var(--border-color))]">
                    {sidebarOpen ? (
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                    <span className="text-white font-medium">
                                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                                    </span>
                                </div>
                                <div className="min-w-0">
                                    <p className="font-medium truncate">{user?.name || 'User'}</p>
                                    <p className="text-xs text-[rgb(var(--text-secondary))] truncate">{user?.email}</p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="text-[rgb(var(--text-secondary))] hover:text-red-400 transition-colors"
                                title="Logout"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center p-2 text-[rgb(var(--text-secondary))] hover:text-red-400 transition-colors"
                            title="Logout"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    )}
                </div>

                {/* Collapse Toggle - Desktop Only */}
                <button
                    onClick={toggleSidebar}
                    className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-[rgb(var(--bg-card))] border border-[rgb(var(--border-color))] rounded-full items-center justify-center text-[rgb(var(--text-secondary))] hover:text-white transition-colors"
                >
                    {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
                {/* Top Bar */}
                <header className="h-16 bg-[rgb(var(--bg-card))] border-b border-[rgb(var(--border-color))] flex items-center justify-between px-6">
                    <button
                        onClick={() => setMobileMenuOpen(true)}
                        className="lg:hidden text-[rgb(var(--text-secondary))]"
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    <div className="flex-1" />

                    <div className="flex items-center gap-4">
                        <Link href="/dashboard/settings" className="btn-ghost">
                            <Settings className="w-5 h-5" />
                            <span className="hidden sm:inline">Settings</span>
                        </Link>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-auto p-6">
                    {children}
                </div>
            </main>
        </div>
    );
}
