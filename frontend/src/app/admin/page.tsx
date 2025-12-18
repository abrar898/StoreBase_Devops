'use client';

import { useState, useEffect } from 'react';
import {
    Users, Files, HardDrive, TrendingUp, Download, Upload,
    Loader2, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { adminAPI } from '@/lib/api';
import { AdminStats } from '@/types';
import { formatBytes } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await adminAPI.getStats();
                setStats(response.data.stats);
            } catch (error) {
                toast.error('Failed to load dashboard stats');
            } finally {
                setIsLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
        );
    }

    if (!stats) return null;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold mb-2">Dashboard Overview</h1>
                <p className="text-[rgb(var(--text-secondary))]">
                    Monitor your cloud storage system
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="stat-card">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                            <Users className="w-6 h-6 text-indigo-500" />
                        </div>
                        <span className="badge success">Active</span>
                    </div>
                    <p className="text-3xl font-bold">{stats.users.total}</p>
                    <p className="text-[rgb(var(--text-secondary))]">Total Users</p>
                    <p className="text-sm text-green-400 mt-2 flex items-center gap-1">
                        <ArrowUpRight className="w-4 h-4" />
                        {stats.users.active} active users
                    </p>
                </div>

                <div className="stat-card">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                            <Files className="w-6 h-6 text-purple-500" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold">{stats.files.total}</p>
                    <p className="text-[rgb(var(--text-secondary))]">Total Files</p>
                    <p className="text-sm text-[rgb(var(--text-secondary))] mt-2">
                        {stats.files.deleted} in trash
                    </p>
                </div>

                <div className="stat-card">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <HardDrive className="w-6 h-6 text-green-500" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold">{stats.storage.formattedUsed}</p>
                    <p className="text-[rgb(var(--text-secondary))]">Storage Used</p>
                    <div className="mt-2">
                        <div className="storage-bar">
                            <div
                                className={`storage-fill ${parseFloat(stats.storage.percentage) > 80 ? 'warning' : ''}`}
                                style={{ width: `${Math.min(parseFloat(stats.storage.percentage), 100)}%` }}
                            />
                        </div>
                        <p className="text-xs text-[rgb(var(--text-secondary))] mt-1">
                            {stats.storage.percentage}% of {stats.storage.formattedLimit}
                        </p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-orange-500" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold">{stats.users.admins}</p>
                    <p className="text-[rgb(var(--text-secondary))]">Admin Users</p>
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* File Type Breakdown */}
                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-4">File Type Distribution</h3>
                    <div className="space-y-4">
                        {stats.fileTypes.map((type, index) => {
                            const totalSize = stats.fileTypes.reduce((acc, t) => acc + t.size, 0);
                            const percentage = totalSize > 0 ? ((type.size / totalSize) * 100).toFixed(1) : 0;
                            const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'];

                            return (
                                <div key={index}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-medium">{type._id}</span>
                                        <span className="text-sm text-[rgb(var(--text-secondary))]">
                                            {type.count} files ({formatBytes(type.size)})
                                        </span>
                                    </div>
                                    <div className="h-2 bg-[rgb(var(--bg-dark))] rounded-full overflow-hidden">
                                        <div
                                            className="h-full rounded-full transition-all"
                                            style={{
                                                width: `${percentage}%`,
                                                backgroundColor: colors[index % colors.length]
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Recent Users */}
                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-4">Recent Users</h3>
                    <div className="space-y-3">
                        {stats.recentUsers.map((user, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-3 p-3 bg-[rgb(var(--bg-dark))] rounded-lg"
                            >
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                    <span className="text-white font-medium">
                                        {user.name.charAt(0).toUpperCase()}
                                    </span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">{user.name}</p>
                                    <p className="text-sm text-[rgb(var(--text-secondary))] truncate">{user.email}</p>
                                </div>
                                <span className="text-xs text-[rgb(var(--text-secondary))]">
                                    {new Date(user.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Uploads */}
                <div className="glass-card p-6 lg:col-span-2">
                    <h3 className="text-lg font-semibold mb-4">Recent Uploads</h3>
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>File Name</th>
                                    <th>User</th>
                                    <th>Size</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recentUploads.map((upload, index) => (
                                    <tr key={index}>
                                        <td className="font-medium">{upload.name}</td>
                                        <td className="text-[rgb(var(--text-secondary))]">{upload.user}</td>
                                        <td>{upload.size}</td>
                                        <td className="text-[rgb(var(--text-secondary))]">
                                            {new Date(upload.date).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Daily Uploads Chart (Simple) */}
                <div className="glass-card p-6 lg:col-span-2">
                    <h3 className="text-lg font-semibold mb-4">Upload Activity (Last 7 Days)</h3>
                    <div className="flex items-end justify-between gap-4 h-48">
                        {stats.dailyUploads.map((day, index) => {
                            const maxCount = Math.max(...stats.dailyUploads.map(d => d.count), 1);
                            const height = (day.count / maxCount) * 100;

                            return (
                                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                    <div
                                        className="w-full bg-gradient-to-t from-indigo-600 to-purple-600 rounded-t-lg transition-all hover:opacity-80"
                                        style={{ height: `${Math.max(height, 5)}%` }}
                                    />
                                    <div className="text-center">
                                        <p className="text-sm font-medium">{day.count}</p>
                                        <p className="text-xs text-[rgb(var(--text-secondary))]">
                                            {new Date(day._id).toLocaleDateString('en-US', { weekday: 'short' })}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
