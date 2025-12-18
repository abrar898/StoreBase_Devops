'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    Cloud, LayoutDashboard, Users, Files, Settings,
    LogOut, ChevronLeft, Menu, X, BarChart3, ArrowLeft
} from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';

interface AdminLayoutProps {
    children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { user, isAuthenticated, clearAuth, setLoading } = useAuthStore();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/auth/login');
            return;
        }

        // Check if user is admin
        if (user && user.role !== 'admin') {
            toast.error('Access denied. Admin privileges required.');
            router.push('/dashboard');
        }

        setLoading(false);
    }, [router, user, setLoading]);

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
        { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
        { href: '/admin/users', icon: Users, label: 'Users' },
        { href: '/admin/files', icon: Files, label: 'All Files' },
        { href: '/admin/settings', icon: Settings, label: 'Settings' },
    ];

    if (user && user.role !== 'admin') {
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
                className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[rgb(var(--bg-card))] border-r border-[rgb(var(--border-color))] flex flex-col transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                    }`}
            >
                {/* Logo */}
                <div className="p-4 flex items-center justify-between border-b border-[rgb(var(--border-color))]">
                    <Link href="/admin" className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                            <Cloud className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <span className="text-xl font-bold gradient-text">StoreBase</span>
                            <p className="text-xs text-[rgb(var(--text-secondary))]">Admin Panel</p>
                        </div>
                    </Link>
                    <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="lg:hidden text-[rgb(var(--text-secondary))]"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Back to Dashboard */}
                <div className="p-4 border-b border-[rgb(var(--border-color))]">
                    <Link href="/dashboard" className="btn-secondary w-full justify-start">
                        <ArrowLeft className="w-5 h-5" />
                        Back to Dashboard
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`sidebar-link ${pathname === link.href ? 'active' : ''}`}
                        >
                            <link.icon className="w-5 h-5 flex-shrink-0" />
                            <span>{link.label}</span>
                        </Link>
                    ))}
                </nav>

                {/* User Section */}
                <div className="p-4 border-t border-[rgb(var(--border-color))]">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center">
                                <span className="text-white font-medium">
                                    {user?.name?.charAt(0).toUpperCase() || 'A'}
                                </span>
                            </div>
                            <div className="min-w-0">
                                <p className="font-medium truncate">{user?.name || 'Admin'}</p>
                                <p className="text-xs text-[rgb(var(--text-secondary))]">Administrator</p>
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
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
                {/* Top Bar */}
                <header className="h-16 bg-[rgb(var(--bg-card))] border-b border-[rgb(var(--border-color))] flex items-center px-6">
                    <button
                        onClick={() => setMobileMenuOpen(true)}
                        className="lg:hidden text-[rgb(var(--text-secondary))] mr-4"
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    <h1 className="text-lg font-semibold flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-indigo-500" />
                        Admin Dashboard
                    </h1>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-auto p-6">
                    {children}
                </div>
            </main>
        </div>
    );
}
