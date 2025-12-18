'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Cloud, Download, File, Loader2, AlertCircle, Clock, FileImage, FileVideo, FileAudio, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { filesAPI } from '@/lib/api';
import { getFileIcon, getFileColor } from '@/lib/utils';

interface SharedFileInfo {
    id: string;
    originalName: string;
    mimeType: string;
    size: number;
    formattedSize: string;
    category: string;
}

export default function SharePage({ params }: { params: Promise<{ token: string }> }) {
    const resolvedParams = use(params);
    const [file, setFile] = useState<SharedFileInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isDownloading, setIsDownloading] = useState(false);

    useEffect(() => {
        const fetchSharedFile = async () => {
            try {
                const response = await filesAPI.getSharedFile(resolvedParams.token);
                setFile(response.data.file);
            } catch (error: any) {
                setError(error.response?.data?.message || 'File not found or link has expired');
            } finally {
                setIsLoading(false);
            }
        };

        fetchSharedFile();
    }, [resolvedParams.token]);

    const handleDownload = async () => {
        if (!file) return;

        setIsDownloading(true);
        try {
            const response = await filesAPI.downloadSharedFile(resolvedParams.token);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', file.originalName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success('Download started');
        } catch (error) {
            toast.error('Failed to download file');
        } finally {
            setIsDownloading(false);
        }
    };

    const FileIcon = ({ mimeType }: { mimeType: string }) => {
        const Icon = getFileIcon(mimeType);
        const color = getFileColor(mimeType);
        return (
            <div
                className="w-24 h-24 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: `${color}20` }}
            >
                <Icon className="w-12 h-12" style={{ color }} />
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[rgb(var(--bg-dark))] flex flex-col">
            {/* Header */}
            <header className="border-b border-[rgb(var(--border-color))] bg-[rgb(var(--bg-card))]">
                <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                            <Cloud className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold gradient-text">StoreBase</span>
                    </Link>

                    <Link href="/auth/login" className="btn-secondary">
                        Sign In
                    </Link>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center p-6">
                {isLoading ? (
                    <div className="text-center">
                        <Loader2 className="w-12 h-12 animate-spin text-indigo-500 mx-auto mb-4" />
                        <p className="text-[rgb(var(--text-secondary))]">Loading shared file...</p>
                    </div>
                ) : error ? (
                    <div className="text-center max-w-md">
                        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-6">
                            <AlertCircle className="w-10 h-10 text-red-500" />
                        </div>
                        <h1 className="text-2xl font-bold mb-2">File Not Available</h1>
                        <p className="text-[rgb(var(--text-secondary))] mb-6">{error}</p>
                        <Link href="/" className="btn-primary">
                            Go to Homepage
                        </Link>
                    </div>
                ) : file ? (
                    <div className="glass-card p-8 max-w-lg w-full text-center">
                        <FileIcon mimeType={file.mimeType} />

                        <h1 className="text-2xl font-bold mt-6 mb-2 break-words">{file.originalName}</h1>

                        <div className="flex items-center justify-center gap-4 text-[rgb(var(--text-secondary))] mb-6">
                            <span>{file.formattedSize}</span>
                            <span>•</span>
                            <span className="capitalize">{file.category}</span>
                        </div>

                        <button
                            onClick={handleDownload}
                            disabled={isDownloading}
                            className="btn-primary w-full justify-center py-4 text-lg"
                        >
                            {isDownloading ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                <>
                                    <Download className="w-6 h-6" />
                                    Download File
                                </>
                            )}
                        </button>

                        <p className="text-sm text-[rgb(var(--text-secondary))] mt-6 flex items-center justify-center gap-2">
                            <Clock className="w-4 h-4" />
                            Shared via StoreBase
                        </p>
                    </div>
                ) : null}
            </main>

            {/* Footer */}
            <footer className="border-t border-[rgb(var(--border-color))] py-4 px-6">
                <div className="max-w-4xl mx-auto text-center text-sm text-[rgb(var(--text-secondary))]">
                    <p>
                        Powered by <Link href="/" className="text-indigo-400 hover:underline">StoreBase</Link> - Self-Hosted Cloud Storage
                    </p>
                </div>
            </footer>
        </div>
    );
}
