import {
    FileImage,
    FileVideo,
    FileAudio,
    FileText,
    File,
    FileSpreadsheet,
    Presentation,
    FileArchive,
    FileCode,
} from 'lucide-react';

export const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return FileImage;
    if (mimeType.startsWith('video/')) return FileVideo;
    if (mimeType.startsWith('audio/')) return FileAudio;
    if (mimeType === 'application/pdf') return FileText;
    if (mimeType.includes('document') || mimeType.includes('word')) return FileText;
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return FileSpreadsheet;
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return Presentation;
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return FileArchive;
    if (mimeType.includes('javascript') || mimeType.includes('json') || mimeType.includes('html') || mimeType.includes('css')) return FileCode;
    return File;
};

export const getFileColor = (mimeType: string): string => {
    if (mimeType.startsWith('image/')) return '#10b981';
    if (mimeType.startsWith('video/')) return '#f59e0b';
    if (mimeType.startsWith('audio/')) return '#8b5cf6';
    if (mimeType === 'application/pdf') return '#ef4444';
    if (mimeType.includes('document') || mimeType.includes('word')) return '#3b82f6';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return '#22c55e';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return '#f97316';
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return '#6b7280';
    return '#6366f1';
};

export const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
        const diffHours = Math.floor(diff / (1000 * 60 * 60));
        if (diffHours === 0) {
            const diffMinutes = Math.floor(diff / (1000 * 60));
            return diffMinutes <= 1 ? 'Just now' : `${diffMinutes} minutes ago`;
        }
        return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
    }

    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

export const getFilePreviewUrl = (file: { id: string; mimeType: string }): string | null => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

    if (file.mimeType.startsWith('image/')) {
        return `${apiUrl}/files/${file.id}/download`;
    }

    return null;
};

export const isPreviewable = (mimeType: string): boolean => {
    return mimeType.startsWith('image/') ||
        mimeType === 'application/pdf' ||
        mimeType.startsWith('video/') ||
        mimeType.startsWith('audio/');
};

export const validateFile = (file: File): { valid: boolean; error?: string } => {
    const maxSize = 100 * 1024 * 1024; // 100MB

    if (file.size > maxSize) {
        return { valid: false, error: 'File size exceeds 100MB limit' };
    }

    return { valid: true };
};

export const cn = (...classes: (string | boolean | undefined)[]) => {
    return classes.filter(Boolean).join(' ');
};
