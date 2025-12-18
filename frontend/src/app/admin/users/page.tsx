'use client';

import { useState, useEffect } from 'react';
import {
    Users, Search, Filter, MoreVertical, Edit, Trash2,
    Loader2, Check, X, Mail, HardDrive, Shield
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '@/lib/api';
import { formatBytes } from '@/lib/utils';

interface User {
    id: string;
    name: string;
    email: string;
    role: 'user' | 'admin';
    isActive: boolean;
    storageUsed: number;
    storageLimit: number;
    formattedStorageUsed: string;
    formattedStorageLimit: string;
    storagePercentage: string;
    fileCount: number;
    lastLogin: string | null;
    createdAt: string;
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const response = await adminAPI.getUsers({
                page,
                search: searchQuery,
                role: roleFilter,
                status: statusFilter
            });
            setUsers(response.data.users);
            setTotal(response.data.total);
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [page, searchQuery, roleFilter, statusFilter]);

    const handleUpdateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;

        try {
            await adminAPI.updateUser(editingUser.id, {
                name: editingUser.name,
                email: editingUser.email,
                role: editingUser.role,
                isActive: editingUser.isActive,
                storageLimit: editingUser.storageLimit
            });
            toast.success('User updated');
            setShowEditModal(false);
            setEditingUser(null);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update user');
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!confirm('Delete this user and all their files? This cannot be undone.')) return;

        try {
            await adminAPI.deleteUser(userId);
            toast.success('User deleted');
            fetchUsers();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to delete user');
        }
    };

    const handleToggleStatus = async (user: User) => {
        try {
            await adminAPI.updateUser(user.id, { isActive: !user.isActive });
            toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}`);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update user status');
        }
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold">User Management</h1>
                    <p className="text-[rgb(var(--text-secondary))]">
                        {total} registered users
                    </p>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgb(var(--text-secondary))]" />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input-field pl-12 w-full"
                    />
                </div>

                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="input-field min-w-[140px]"
                >
                    <option value="">All Roles</option>
                    <option value="user">Users</option>
                    <option value="admin">Admins</option>
                </select>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="input-field min-w-[140px]"
                >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>

            {/* Users Table */}
            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                </div>
            ) : users.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-24 h-24 rounded-full bg-indigo-500/10 flex items-center justify-center mb-6">
                        <Users className="w-12 h-12 text-indigo-500" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No users found</h3>
                    <p className="text-[rgb(var(--text-secondary))]">
                        Try adjusting your search or filters
                    </p>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Role</th>
                                <th>Storage</th>
                                <th>Files</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                                                <span className="text-white font-medium">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </span>
                                            </div>
                                            <div>
                                                <p className="font-medium">{user.name}</p>
                                                <p className="text-sm text-[rgb(var(--text-secondary))]">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge ${user.role === 'admin' ? 'warning' : ''}`}>
                                            {user.role === 'admin' && <Shield className="w-3 h-3 mr-1" />}
                                            {user.role}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="space-y-1 min-w-[120px]">
                                            <div className="text-sm">
                                                {user.formattedStorageUsed} / {user.formattedStorageLimit}
                                            </div>
                                            <div className="storage-bar h-1.5">
                                                <div
                                                    className={`storage-fill ${parseFloat(user.storagePercentage) > 80 ? 'warning' : ''}`}
                                                    style={{ width: `${Math.min(parseFloat(user.storagePercentage), 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                    <td>{user.fileCount}</td>
                                    <td>
                                        <button
                                            onClick={() => handleToggleStatus(user)}
                                            className={`badge cursor-pointer ${user.isActive ? 'success' : 'danger'}`}
                                        >
                                            {user.isActive ? 'Active' : 'Inactive'}
                                        </button>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => {
                                                    setEditingUser(user);
                                                    setShowEditModal(true);
                                                }}
                                                className="p-2 hover:bg-[rgb(var(--bg-hover))] rounded-lg"
                                                title="Edit"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUser(user.id)}
                                                className="p-2 hover:bg-red-500/20 rounded-lg text-red-400"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && editingUser && (
                <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
                    <div className="modal-content max-w-md" onClick={e => e.stopPropagation()}>
                        <h2 className="text-xl font-bold mb-6">Edit User</h2>
                        <form onSubmit={handleUpdateUser} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Name</label>
                                <input
                                    type="text"
                                    value={editingUser.name}
                                    onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                                    className="input-field"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Email</label>
                                <input
                                    type="email"
                                    value={editingUser.email}
                                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                                    className="input-field"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Role</label>
                                <select
                                    value={editingUser.role}
                                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as 'user' | 'admin' })}
                                    className="input-field"
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Storage Limit (bytes)</label>
                                <select
                                    value={editingUser.storageLimit}
                                    onChange={(e) => setEditingUser({ ...editingUser, storageLimit: parseInt(e.target.value) })}
                                    className="input-field"
                                >
                                    <option value={1073741824}>1 GB</option>
                                    <option value={5368709120}>5 GB</option>
                                    <option value={10737418240}>10 GB</option>
                                    <option value={53687091200}>50 GB</option>
                                    <option value={107374182400}>100 GB</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-3">
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={editingUser.isActive}
                                        onChange={(e) => setEditingUser({ ...editingUser, isActive: e.target.checked })}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                </label>
                                <span className="text-sm">Active Account</span>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="btn-ghost"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
