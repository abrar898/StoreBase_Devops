'use client';

import { useState } from 'react';
import { Save, Server, Database, Shield, Loader2, Check, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
    const [isLoading, setIsLoading] = useState(false);

    const handleSave = async () => {
        setIsLoading(true);
        // Simulate save
        await new Promise(resolve => setTimeout(resolve, 1000));
        toast.success('Settings saved successfully');
        setIsLoading(false);
    };

    return (
        <div className="max-w-4xl">
            <div className="mb-6">
                <h1 className="text-2xl font-bold">System Settings</h1>
                <p className="text-[rgb(var(--text-secondary))]">
                    Configure system-wide settings and preferences
                </p>
            </div>

            <div className="space-y-6">
                {/* Server Settings */}
                <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                            <Server className="w-5 h-5 text-indigo-500" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold">Server Configuration</h2>
                            <p className="text-sm text-[rgb(var(--text-secondary))]">Manage server and upload settings</p>
                        </div>
                    </div>

                    <div className="grid gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">Maximum File Size (MB)</label>
                            <input
                                type="number"
                                defaultValue={100}
                                className="input-field w-full max-w-xs"
                            />
                            <p className="text-sm text-[rgb(var(--text-secondary))] mt-1">
                                Maximum size for individual file uploads
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Default User Storage Limit (GB)</label>
                            <select className="input-field w-full max-w-xs">
                                <option value="1">1 GB</option>
                                <option value="5" selected>5 GB</option>
                                <option value="10">10 GB</option>
                                <option value="50">50 GB</option>
                                <option value="100">100 GB</option>
                            </select>
                            <p className="text-sm text-[rgb(var(--text-secondary))] mt-1">
                                Default storage quota for new users
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Upload Directory</label>
                            <input
                                type="text"
                                defaultValue="./uploads"
                                className="input-field w-full max-w-md"
                                disabled
                            />
                        </div>
                    </div>
                </div>

                {/* Security Settings */}
                <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                            <Shield className="w-5 h-5 text-green-500" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold">Security Settings</h2>
                            <p className="text-sm text-[rgb(var(--text-secondary))]">Configure authentication and security</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-[rgb(var(--bg-dark))] rounded-lg">
                            <div>
                                <p className="font-medium">Allow User Registration</p>
                                <p className="text-sm text-[rgb(var(--text-secondary))]">Allow new users to create accounts</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-[rgb(var(--bg-dark))] rounded-lg">
                            <div>
                                <p className="font-medium">Require Email Verification</p>
                                <p className="text-sm text-[rgb(var(--text-secondary))]">Users must verify email before access</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" />
                                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-[rgb(var(--bg-dark))] rounded-lg">
                            <div>
                                <p className="font-medium">Enable File Sharing</p>
                                <p className="text-sm text-[rgb(var(--text-secondary))]">Allow users to generate public share links</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                            </label>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">JWT Token Expiry</label>
                            <select className="input-field w-full max-w-xs">
                                <option value="1d">1 Day</option>
                                <option value="7d" selected>7 Days</option>
                                <option value="30d">30 Days</option>
                                <option value="90d">90 Days</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Database Status */}
                <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                            <Database className="w-5 h-5 text-purple-500" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold">Database Status</h2>
                            <p className="text-sm text-[rgb(var(--text-secondary))]">MongoDB connection information</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-[rgb(var(--bg-dark))] rounded-lg">
                            <span className="text-[rgb(var(--text-secondary))]">Connection Status</span>
                            <span className="flex items-center gap-2 text-green-400">
                                <Check className="w-4 h-4" />
                                Connected
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-[rgb(var(--bg-dark))] rounded-lg">
                            <span className="text-[rgb(var(--text-secondary))]">Database Name</span>
                            <span>storebase</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-[rgb(var(--bg-dark))] rounded-lg">
                            <span className="text-[rgb(var(--text-secondary))]">Host</span>
                            <span>localhost:27017</span>
                        </div>
                    </div>
                </div>

                {/* Danger Zone */}
                <div className="glass-card p-6 border-red-500/30">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-red-400">Danger Zone</h2>
                            <p className="text-sm text-[rgb(var(--text-secondary))]">Irreversible and destructive actions</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 border border-red-500/30 rounded-lg">
                            <div>
                                <p className="font-medium">Clear All Trash</p>
                                <p className="text-sm text-[rgb(var(--text-secondary))]">Permanently delete all files in trash for all users</p>
                            </div>
                            <button className="btn-ghost text-red-400 hover:bg-red-500/10">
                                Clear Trash
                            </button>
                        </div>

                        <div className="flex items-center justify-between p-4 border border-red-500/30 rounded-lg">
                            <div>
                                <p className="font-medium">Reset All User Passwords</p>
                                <p className="text-sm text-[rgb(var(--text-secondary))]">Force all users to reset their passwords</p>
                            </div>
                            <button className="btn-ghost text-red-400 hover:bg-red-500/10">
                                Reset Passwords
                            </button>
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                    <button onClick={handleSave} disabled={isLoading} className="btn-primary">
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                <Save className="w-5 h-5" />
                                Save Settings
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
