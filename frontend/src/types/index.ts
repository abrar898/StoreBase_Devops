export interface User {
    id: string;
    name: string;
    email: string;
    role: 'user' | 'admin';
    avatar?: string;
    storageUsed: number;
    storageLimit: number;
    storagePercentage?: string;
    createdAt: string;
    lastLogin?: string;
}

export interface FileItem {
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    formattedSize: string;
    folder?: {
        id: string;
        name: string;
    } | null;
    isFavorite: boolean;
    isPublic: boolean;
    shareToken?: string;
    shareExpiry?: string;
    downloadCount: number;
    tags: string[];
    metadata?: {
        width?: number;
        height?: number;
        pageCount?: number;
        extractedText?: string;
        compressed?: boolean;
        originalSize?: number;
    };
    createdAt: string;
    updatedAt?: string;
    deletedAt?: string;
    category: 'image' | 'video' | 'audio' | 'pdf' | 'document' | 'spreadsheet' | 'presentation' | 'archive' | 'other';
}

export interface Folder {
    id: string;
    name: string;
    parent?: { id: string; name: string } | null;
    path: string;
    color: string;
    fileCount?: number;
    subfolderCount?: number;
    createdAt: string;
}

export interface StorageStats {
    storageUsed: number;
    storageLimit: number;
    storagePercentage: string;
    formattedUsed: string;
    formattedLimit: string;
    typeBreakdown: Array<{
        _id: string;
        count: number;
        size: number;
    }>;
    recentUploads: Array<{
        id: string;
        name: string;
        size: string;
        date: string;
    }>;
}

export interface AdminStats {
    users: {
        total: number;
        active: number;
        admins: number;
    };
    files: {
        total: number;
        deleted: number;
    };
    storage: {
        used: number;
        limit: number;
        formattedUsed: string;
        formattedLimit: string;
        percentage: string;
    };
    fileTypes: Array<{
        _id: string;
        count: number;
        size: number;
    }>;
    recentUploads: Array<{
        id: string;
        name: string;
        size: string;
        user: string;
        date: string;
    }>;
    recentUsers: Array<{
        id: string;
        name: string;
        email: string;
        createdAt: string;
    }>;
    dailyUploads: Array<{
        _id: string;
        count: number;
        size: number;
    }>;
}

export interface BreadcrumbItem {
    id: string | null;
    name: string;
}
