'use client';

import { useState, useEffect } from 'react';
import { FolderPlus, Folder, MoreVertical, Edit, Trash2, Loader2, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { foldersAPI } from '@/lib/api';
import { Folder as FolderType } from '@/types';
import { useFileStore } from '@/lib/store';
import { useRouter } from 'next/navigation';

export default function FoldersPage() {
    const router = useRouter();
    const { setCurrentFolder } = useFileStore();
    const [folders, setFolders] = useState<FolderType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showNewFolderModal, setShowNewFolderModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingFolder, setEditingFolder] = useState<FolderType | null>(null);
    const [folderName, setFolderName] = useState('');
    const [folderColor, setFolderColor] = useState('#6366f1');

    const colors = [
        '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b',
        '#10b981', '#14b8a6', '#3b82f6', '#6b7280', '#84cc16'
    ];

    const fetchFolders = async () => {
        setIsLoading(true);
        try {
            const response = await foldersAPI.getFolders('root');
            setFolders(response.data.folders);
        } catch (error) {
            toast.error('Failed to load folders');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchFolders();
    }, []);

    const handleCreateFolder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!folderName.trim()) return;

        try {
            await foldersAPI.createFolder({
                name: folderName,
                color: folderColor
            });
            toast.success('Folder created');
            setShowNewFolderModal(false);
            setFolderName('');
            setFolderColor('#6366f1');
            fetchFolders();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to create folder');
        }
    };

    const handleUpdateFolder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!folderName.trim() || !editingFolder) return;

        try {
            await foldersAPI.updateFolder(editingFolder.id, {
                name: folderName,
                color: folderColor
            });
            toast.success('Folder updated');
            setShowEditModal(false);
            setEditingFolder(null);
            setFolderName('');
            setFolderColor('#6366f1');
            fetchFolders();
        } catch (error) {
            toast.error('Failed to update folder');
        }
    };

    const handleDeleteFolder = async (folderId: string) => {
        if (!confirm('Delete this folder? Files inside will be moved to root.')) return;

        try {
            await foldersAPI.deleteFolder(folderId);
            toast.success('Folder deleted');
            fetchFolders();
        } catch (error) {
            toast.error('Failed to delete folder');
        }
    };

    const handleOpenFolder = (folderId: string) => {
        setCurrentFolder(folderId);
        router.push('/dashboard');
    };

    const openEditModal = (folder: FolderType) => {
        setEditingFolder(folder);
        setFolderName(folder.name);
        setFolderColor(folder.color);
        setShowEditModal(true);
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Folders</h1>
                    <p className="text-[rgb(var(--text-secondary))]">
                        {folders.length} folders
                    </p>
                </div>

                <button
                    onClick={() => setShowNewFolderModal(true)}
                    className="btn-primary"
                >
                    <FolderPlus className="w-5 h-5" />
                    New Folder
                </button>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                </div>
            ) : folders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-24 h-24 rounded-full bg-indigo-500/10 flex items-center justify-center mb-6">
                        <Folder className="w-12 h-12 text-indigo-500" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No folders yet</h3>
                    <p className="text-[rgb(var(--text-secondary))] mb-6">Create folders to organize your files</p>
                    <button onClick={() => setShowNewFolderModal(true)} className="btn-primary">
                        <FolderPlus className="w-5 h-5" />
                        Create Folder
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    {folders.map((folder) => (
                        <div
                            key={folder.id}
                            className="glass-card p-4 group cursor-pointer"
                            onClick={() => handleOpenFolder(folder.id)}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div
                                    className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                                    style={{ backgroundColor: `${folder.color}20` }}
                                >
                                    <Folder className="w-6 h-6" style={{ color: folder.color }} />
                                </div>
                                <div className="relative opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            openEditModal(folder);
                                        }}
                                        className="p-1 hover:bg-[rgb(var(--bg-hover))] rounded"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteFolder(folder.id);
                                        }}
                                        className="p-1 hover:bg-red-500/20 rounded text-red-400"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            <p className="font-medium truncate">{folder.name}</p>
                            <p className="text-sm text-[rgb(var(--text-secondary))]">
                                {folder.fileCount || 0} files
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {/* New Folder Modal */}
            {showNewFolderModal && (
                <div className="modal-overlay" onClick={() => setShowNewFolderModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h2 className="text-xl font-bold mb-6">Create New Folder</h2>
                        <form onSubmit={handleCreateFolder}>
                            <input
                                type="text"
                                placeholder="Folder name"
                                value={folderName}
                                onChange={(e) => setFolderName(e.target.value)}
                                className="input-field mb-4"
                                autoFocus
                            />

                            <div className="mb-4">
                                <p className="text-sm font-medium mb-2">Choose color</p>
                                <div className="flex flex-wrap gap-2">
                                    {colors.map((color) => (
                                        <button
                                            key={color}
                                            type="button"
                                            onClick={() => setFolderColor(color)}
                                            className={`w-8 h-8 rounded-lg transition-transform ${folderColor === color ? 'scale-110 ring-2 ring-white' : ''}`}
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowNewFolderModal(false)}
                                    className="btn-ghost"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary">
                                    Create Folder
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Folder Modal */}
            {showEditModal && editingFolder && (
                <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h2 className="text-xl font-bold mb-6">Edit Folder</h2>
                        <form onSubmit={handleUpdateFolder}>
                            <input
                                type="text"
                                placeholder="Folder name"
                                value={folderName}
                                onChange={(e) => setFolderName(e.target.value)}
                                className="input-field mb-4"
                                autoFocus
                            />

                            <div className="mb-4">
                                <p className="text-sm font-medium mb-2">Choose color</p>
                                <div className="flex flex-wrap gap-2">
                                    {colors.map((color) => (
                                        <button
                                            key={color}
                                            type="button"
                                            onClick={() => setFolderColor(color)}
                                            className={`w-8 h-8 rounded-lg transition-transform ${folderColor === color ? 'scale-110 ring-2 ring-white' : ''}`}
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3">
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
