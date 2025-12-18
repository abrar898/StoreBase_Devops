'use client';

import { useState, useEffect } from 'react';
import { Trash2, RotateCcw, Loader2, File, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { filesAPI } from '@/lib/api';
import { FileItem } from '@/types';
import { getFileIcon, getFileColor, formatDate } from '@/lib/utils';

export default function TrashPage() {
    const [files, setFiles] = useState<FileItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchTrash = async () => {
        setIsLoading(true);
        try {
            const response = await filesAPI.getTrash();
            setFiles(response.data.files);
        } catch (error) {
            toast.error('Failed to load trash');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTrash();
    }, []);

    const handleRestore = async (fileId: string) => {
        try {
            await filesAPI.restoreFile(fileId);
            toast.success('File restored');
            fetchTrash();
        } catch (error) {
            toast.error('Failed to restore file');
        }
    };

    const handlePermanentDelete = async (fileId: string) => {
        if (!confirm('This will permanently delete the file. This action cannot be undone.')) return;

        try {
            await filesAPI.permanentDelete(fileId);
            toast.success('File permanently deleted');
            fetchTrash();
        } catch (error) {
            toast.error('Failed to delete file');
        }
    };

    const handleEmptyTrash = async () => {
        if (!confirm('This will permanently delete all files in trash. This action cannot be undone.')) return;

        try {
            await filesAPI.emptyTrash();
            toast.success('Trash emptied');
            setFiles([]);
        } catch (error) {
            toast.error('Failed to empty trash');
        }
    };

    const FileIcon = ({ mimeType }: { mimeType: string }) => {
        const Icon = getFileIcon(mimeType);
        const color = getFileColor(mimeType);
        return (
            <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${color}20` }}
            >
                <Icon className="w-6 h-6" style={{ color }} />
            </div>
        );
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Trash</h1>
                    <p className="text-[rgb(var(--text-secondary))]">
                        {files.length} files in trash
                    </p>
                </div>

                {files.length > 0 && (
                    <button
                        onClick={handleEmptyTrash}
                        className="btn-secondary text-red-400 border-red-400/30 hover:bg-red-500/10"
                    >
                        <Trash2 className="w-5 h-5" />
                        Empty Trash
                    </button>
                )}
            </div>

            {/* Warning */}
            <div className="glass-card p-4 mb-6 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div>
                    <p className="font-medium">Files in trash will be permanently deleted</p>
                    <p className="text-sm text-[rgb(var(--text-secondary))]">
                        Files stay in trash for 30 days before automatic deletion. You can restore them anytime before that.
                    </p>
                </div>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                </div>
            ) : files.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-24 h-24 rounded-full bg-gray-500/10 flex items-center justify-center mb-6">
                        <Trash2 className="w-12 h-12 text-gray-500" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Trash is empty</h3>
                    <p className="text-[rgb(var(--text-secondary))]">
                        Deleted files will appear here
                    </p>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Size</th>
                                <th>Deleted</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {files.map((file) => (
                                <tr key={file.id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <FileIcon mimeType={file.mimeType} />
                                            <span className="font-medium">{file.originalName}</span>
                                        </div>
                                    </td>
                                    <td>{file.formattedSize}</td>
                                    <td>{file.deletedAt ? formatDate(file.deletedAt) : 'Unknown'}</td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleRestore(file.id)}
                                                className="btn-ghost text-indigo-400"
                                            >
                                                <RotateCcw className="w-4 h-4" />
                                                Restore
                                            </button>
                                            <button
                                                onClick={() => handlePermanentDelete(file.id)}
                                                className="btn-ghost text-red-400 hover:bg-red-500/10"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
