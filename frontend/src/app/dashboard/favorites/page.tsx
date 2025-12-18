'use client';

import { useState, useEffect } from 'react';
import { Star, Download, Share2, Trash2, Loader2, File } from 'lucide-react';
import toast from 'react-hot-toast';
import { filesAPI } from '@/lib/api';
import { FileItem } from '@/types';
import { getFileIcon, getFileColor, formatDate } from '@/lib/utils';

export default function FavoritesPage() {
    const [files, setFiles] = useState<FileItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchFavorites = async () => {
        setIsLoading(true);
        try {
            const response = await filesAPI.getFiles({ favorite: 'true' });
            setFiles(response.data.files);
        } catch (error) {
            toast.error('Failed to load favorites');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchFavorites();
    }, []);

    const handleRemoveFavorite = async (fileId: string) => {
        try {
            await filesAPI.toggleFavorite(fileId);
            toast.success('Removed from favorites');
            fetchFavorites();
        } catch (error) {
            toast.error('Failed to remove from favorites');
        }
    };

    const handleDownload = async (fileId: string, fileName: string) => {
        try {
            const response = await filesAPI.downloadFile(fileId);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            toast.error('Failed to download file');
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
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Favorites</h1>
                <p className="text-[rgb(var(--text-secondary))]">
                    {files.length} favorite files
                </p>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                </div>
            ) : files.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-24 h-24 rounded-full bg-yellow-500/10 flex items-center justify-center mb-6">
                        <Star className="w-12 h-12 text-yellow-500" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
                    <p className="text-[rgb(var(--text-secondary))]">
                        Star files to add them to your favorites
                    </p>
                </div>
            ) : (
                <div className="file-grid">
                    {files.map((file) => (
                        <div key={file.id} className="file-card">
                            <div className="file-preview">
                                {file.mimeType.startsWith('image/') ? (
                                    <img
                                        src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/uploads/${file.filename}`}
                                        alt={file.originalName}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <FileIcon mimeType={file.mimeType} />
                                )}
                            </div>

                            <div>
                                <p className="font-medium truncate text-sm">{file.originalName}</p>
                                <p className="text-xs text-[rgb(var(--text-secondary))]">
                                    {file.formattedSize} • {formatDate(file.createdAt)}
                                </p>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-[rgb(var(--border-color))]">
                                <button
                                    onClick={() => handleDownload(file.id, file.originalName)}
                                    className="p-2 hover:bg-[rgb(var(--bg-hover))] rounded-lg"
                                    title="Download"
                                >
                                    <Download className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleRemoveFavorite(file.id)}
                                    className="p-2 hover:bg-[rgb(var(--bg-hover))] rounded-lg"
                                    title="Remove from favorites"
                                >
                                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
