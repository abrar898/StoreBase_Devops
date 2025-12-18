'use client';

import { useState, useEffect, useRef } from 'react';
import { User, Lock, Bell, Palette, Loader2, Check, Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import { authAPI } from '@/lib/api';
import { useThemeStore, applyTheme, applyAccentColor } from '@/lib/themeStore';

export default function SettingsPage() {
    const { user, updateUser } = useAuthStore();
    const { theme, accentColor, setTheme, setAccentColor } = useThemeStore();
    const [activeTab, setActiveTab] = useState('profile');
    const [isLoading, setIsLoading] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        email: user?.email || ''
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [notifications, setNotifications] = useState({
        emailUploads: true,
        storageWarnings: true,
        shareNotifications: true,
        weeklySummary: false
    });

    // Apply theme on mount
    useEffect(() => {
        applyTheme(theme);
        applyAccentColor(accentColor);
    }, []);

    // Set avatar preview from user data
    useEffect(() => {
        if (user?.avatar) {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
            setAvatarPreview(`${apiUrl}/${user.avatar}`);
        }
    }, [user?.avatar]);

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image must be less than 5MB');
            return;
        }

        // Show preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setAvatarPreview(reader.result as string);
        };
        reader.readAsDataURL(file);

        // Upload to server
        setIsUploadingAvatar(true);
        try {
            const formData = new FormData();
            formData.append('avatar', file);
            const response = await authAPI.updateAvatar(formData);
            updateUser({ avatar: response.data.avatar });
            toast.success('Profile picture updated!');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to upload avatar');
            // Reset preview on error
            if (user?.avatar) {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
                setAvatarPreview(`${apiUrl}/${user.avatar}`);
            } else {
                setAvatarPreview(null);
            }
        } finally {
            setIsUploadingAvatar(false);
        }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const response = await authAPI.updateDetails(profileData);
            updateUser(response.data.user);
            toast.success('Profile updated successfully');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setIsLoading(true);
        try {
            await authAPI.updatePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            toast.success('Password updated successfully');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to update password');
        } finally {
            setIsLoading(false);
        }
    };

    const handleThemeChange = (newTheme: 'dark' | 'light' | 'system') => {
        setTheme(newTheme);
        toast.success(`Theme changed to ${newTheme}`);
    };

    const handleAccentColorChange = (color: string) => {
        setAccentColor(color);
        toast.success('Accent color updated');
    };

    const handleNotificationChange = (key: keyof typeof notifications) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
        toast.success('Notification preference updated');
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'security', label: 'Security', icon: Lock },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'appearance', label: 'Appearance', icon: Palette }
    ];

    const accentColors = [
        { color: '#6366f1', name: 'Indigo' },
        { color: '#8b5cf6', name: 'Purple' },
        { color: '#ec4899', name: 'Pink' },
        { color: '#10b981', name: 'Emerald' },
        { color: '#f59e0b', name: 'Amber' },
        { color: '#3b82f6', name: 'Blue' }
    ];

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Settings</h1>
                <p className="text-[rgb(var(--text-secondary))]">
                    Manage your account settings and preferences
                </p>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Tabs */}
                <div className="md:w-64">
                    <div className="glass-card p-2">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === tab.id
                                    ? 'bg-indigo-500/20 text-indigo-400'
                                    : 'hover:bg-[rgb(var(--bg-hover))] text-[rgb(var(--text-secondary))]'
                                    }`}
                            >
                                <tab.icon className="w-5 h-5" />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1">
                    {activeTab === 'profile' && (
                        <div className="glass-card p-6">
                            <h2 className="text-lg font-semibold mb-6">Profile Information</h2>

                            <form onSubmit={handleUpdateProfile} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Profile Picture</label>
                                    <div className="flex items-center gap-4">
                                        <div
                                            className="relative w-20 h-20 rounded-full overflow-hidden cursor-pointer group"
                                            onClick={handleAvatarClick}
                                        >
                                            {avatarPreview ? (
                                                <img
                                                    src={avatarPreview}
                                                    alt="Avatar"
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                                    <span className="text-2xl font-bold text-white">
                                                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                                                    </span>
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                {isUploadingAvatar ? (
                                                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                                                ) : (
                                                    <Camera className="w-6 h-6 text-white" />
                                                )}
                                            </div>
                                        </div>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleAvatarChange}
                                            className="hidden"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAvatarClick}
                                            disabled={isUploadingAvatar}
                                            className="btn-secondary"
                                        >
                                            {isUploadingAvatar ? 'Uploading...' : 'Change Photo'}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        value={profileData.name}
                                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                        className="input-field"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">Email Address</label>
                                    <input
                                        type="email"
                                        value={profileData.email}
                                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                                        className="input-field"
                                    />
                                </div>

                                <div className="pt-4">
                                    <button type="submit" disabled={isLoading} className="btn-primary">
                                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="glass-card p-6">
                            <h2 className="text-lg font-semibold mb-6">Change Password</h2>

                            <form onSubmit={handleUpdatePassword} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Current Password</label>
                                    <input
                                        type="password"
                                        value={passwordData.currentPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                        className="input-field"
                                        placeholder="Enter current password"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">New Password</label>
                                    <input
                                        type="password"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                        className="input-field"
                                        placeholder="Enter new password"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">Confirm New Password</label>
                                    <input
                                        type="password"
                                        value={passwordData.confirmPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                        className="input-field"
                                        placeholder="Confirm new password"
                                    />
                                </div>

                                <div className="pt-4">
                                    <button type="submit" disabled={isLoading} className="btn-primary">
                                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update Password'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {activeTab === 'notifications' && (
                        <div className="glass-card p-6">
                            <h2 className="text-lg font-semibold mb-6">Notification Preferences</h2>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-[rgb(var(--bg-dark))] rounded-lg">
                                    <div>
                                        <p className="font-medium">Email notifications for uploads</p>
                                        <p className="text-sm text-[rgb(var(--text-secondary))]">Receive an email when files are uploaded</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={notifications.emailUploads}
                                            onChange={() => handleNotificationChange('emailUploads')}
                                        />
                                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-[rgb(var(--bg-dark))] rounded-lg">
                                    <div>
                                        <p className="font-medium">Storage limit warnings</p>
                                        <p className="text-sm text-[rgb(var(--text-secondary))]">Get notified when reaching storage limits</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={notifications.storageWarnings}
                                            onChange={() => handleNotificationChange('storageWarnings')}
                                        />
                                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-[rgb(var(--bg-dark))] rounded-lg">
                                    <div>
                                        <p className="font-medium">Share notifications</p>
                                        <p className="text-sm text-[rgb(var(--text-secondary))]">Notify when shared files are downloaded</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={notifications.shareNotifications}
                                            onChange={() => handleNotificationChange('shareNotifications')}
                                        />
                                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-[rgb(var(--bg-dark))] rounded-lg">
                                    <div>
                                        <p className="font-medium">Weekly summary</p>
                                        <p className="text-sm text-[rgb(var(--text-secondary))]">Receive a weekly usage summary</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={notifications.weeklySummary}
                                            onChange={() => handleNotificationChange('weeklySummary')}
                                        />
                                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                    </label>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'appearance' && (
                        <div className="glass-card p-6">
                            <h2 className="text-lg font-semibold mb-6">Appearance Settings</h2>

                            <div className="space-y-6">
                                <div>
                                    <p className="font-medium mb-3">Theme</p>
                                    <div className="grid grid-cols-3 gap-4">
                                        {[
                                            { id: 'dark', label: 'Dark' },
                                            { id: 'light', label: 'Light' },
                                            { id: 'system', label: 'System' }
                                        ].map((themeOption) => (
                                            <button
                                                key={themeOption.id}
                                                onClick={() => handleThemeChange(themeOption.id as 'dark' | 'light' | 'system')}
                                                className={`p-4 rounded-lg border-2 transition-colors ${theme === themeOption.id
                                                    ? 'border-indigo-500 bg-indigo-500/10'
                                                    : 'border-[rgb(var(--border-color))] hover:border-indigo-500/50'
                                                    }`}
                                            >
                                                <div className={`w-full h-20 rounded-lg mb-2 ${themeOption.id === 'dark' ? 'bg-gray-900' :
                                                    themeOption.id === 'light' ? 'bg-gray-100' :
                                                        'bg-gradient-to-r from-gray-900 to-gray-100'
                                                    }`} />
                                                <p className="font-medium">{themeOption.label}</p>
                                                {theme === themeOption.id && (
                                                    <Check className="w-4 h-4 text-indigo-500 mx-auto mt-1" />
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <p className="font-medium mb-3">Accent Color</p>
                                    <div className="flex gap-3 flex-wrap">
                                        {accentColors.map((colorOption) => (
                                            <button
                                                key={colorOption.color}
                                                onClick={() => handleAccentColorChange(colorOption.color)}
                                                title={colorOption.name}
                                                className={`w-12 h-12 rounded-full transition-transform hover:scale-110 flex items-center justify-center ${accentColor === colorOption.color ? 'ring-2 ring-white ring-offset-2 ring-offset-[rgb(var(--bg-card))] scale-110' : ''
                                                    }`}
                                                style={{ backgroundColor: colorOption.color }}
                                            >
                                                {accentColor === colorOption.color && (
                                                    <Check className="w-5 h-5 text-white" />
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                    <p className="text-sm text-[rgb(var(--text-secondary))] mt-2">
                                        Current: {accentColors.find(c => c.color === accentColor)?.name || 'Custom'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
