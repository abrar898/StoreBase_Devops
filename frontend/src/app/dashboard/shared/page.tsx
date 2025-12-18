'use client';

import { useState, useEffect } from 'react';
import { Share2, Link, Download, Loader2, Copy, ExternalLink, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { filesAPI } from '@/lib/api';
import { FileItem } from '@/types';
import { getFileIcon, getFileColor, formatDate } from '@/lib/utils';

export default function SharedPage() {
    const [files, setFiles] = useState<FileItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchSharedFiles = async () => {
        setIsLoading(true);
        try {
            const response = await filesAPI.getFiles({});
            // Filter files that have share tokens
            const sharedFiles = response.data.files.filter((file: FileItem) => file.isPublic && file.shareToken);
            setFiles(sharedFiles);
        } catch (error) {
            toast.error('Failed to load shared files');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchSharedFiles();
    }, []);

    const handleCopyLink = async (shareToken: string) => {
        const shareUrl = `${window.location.origin}/share/${shareToken}`;
        try {
            await navigator.clipboard.writeText(shareUrl);
            toast.success('Link copied to clipboard!');
        } catch (error) {
            toast.error('Failed to copy link');
        }
    };

    const handleRevokeShare = async (fileId: string) => {
        if (!confirm('This will revoke the share link. Anyone with the link will no longer be able to access this file.')) return;

        try {
            await filesAPI.revokeShareLink(fileId);
            toast.success('Share link revoked');
            fetchSharedFiles();
        } catch (error) {
            toast.error('Failed to revoke share link');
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
                <h1 className="text-2xl font-bold">Shared Files</h1>
                <p className="text-[rgb(var(--text-secondary))]">
                    {files.length} files shared publicly
                </p>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                </div>
            ) : files.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-24 h-24 rounded-full bg-indigo-500/10 flex items-center justify-center mb-6">
                        <Share2 className="w-12 h-12 text-indigo-500" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No shared files</h3>
                    <p className="text-[rgb(var(--text-secondary))]">
                        Files you share will appear here
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {files.map((file) => (
                        <div key={file.id} className="glass-card p-4">
                            <div className="flex items-center gap-4">
                                <FileIcon mimeType={file.mimeType} />

                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">{file.originalName}</p>
                                    <div className="flex items-center gap-4 text-sm text-[rgb(var(--text-secondary))]">
                                        <span>{file.formattedSize}</span>
                                        <span className="flex items-center gap-1">
                                            <Download className="w-3 h-3" />
                                            {file.downloadCount} downloads
                                        </span>
                                        {file.shareExpiry && (
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                Expires {formatDate(file.shareExpiry)}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => file.shareToken && handleCopyLink(file.shareToken)}
                                        className="btn-secondary"
                                    >
                                        <Copy className="w-4 h-4" />
                                        Copy Link
                                    </button>
                                    <a
                                        href={`/share/${file.shareToken}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn-ghost"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                    <button
                                        onClick={() => handleRevokeShare(file.id)}
                                        className="btn-ghost text-red-400 hover:bg-red-500/10"
                                    >
                                        Revoke
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
