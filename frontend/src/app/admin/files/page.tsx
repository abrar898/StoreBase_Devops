'use client';

import { useState, useEffect } from 'react';
import {
    Files, Search, Filter, Download, Trash2,
    Loader2, Eye, User
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '@/lib/api';
import { getFileIcon, getFileColor, formatDate } from '@/lib/utils';

interface AdminFile {
    id: string;
    originalName: string;
    mimeType: string;
    size: number;
    formattedSize: string;
    user: {
        id: string;
        name: string;
        email: string;
    } | null;
    downloadCount: number;
    isPublic: boolean;
    createdAt: string;
}

export default function AdminFilesPage() {
    const [files, setFiles] = useState<AdminFile[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);

    const fetchFiles = async () => {
        setIsLoading(true);
        try {
            const response = await adminAPI.getAllFiles({
                page,
                search: searchQuery,
                type: typeFilter
            });
            setFiles(response.data.files);
            setTotal(response.data.total);
        } catch (error) {
            toast.error('Failed to load files');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, [page, searchQuery, typeFilter]);

    const FileIcon = ({ mimeType }: { mimeType: string }) => {
        const Icon = getFileIcon(mimeType);
        const color = getFileColor(mimeType);
        return (
            <div
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${color}20` }}
            >
                <Icon className="w-5 h-5" style={{ color }} />
            </div>
        );
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold">All Files</h1>
                    <p className="text-[rgb(var(--text-secondary))]">
                        {total} files in the system
                    </p>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgb(var(--text-secondary))]" />
                    <input
                        type="text"
                        placeholder="Search files..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input-field pl-12 w-full"
                    />
                </div>

                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="input-field min-w-[160px]"
                >
                    <option value="">All Types</option>
                    <option value="image">Images</option>
                    <option value="video">Videos</option>
                    <option value="audio">Audio</option>
                    <option value="document">Documents</option>
                </select>
            </div>

            {/* Files Table */}
            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                </div>
            ) : files.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-24 h-24 rounded-full bg-indigo-500/10 flex items-center justify-center mb-6">
                        <Files className="w-12 h-12 text-indigo-500" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No files found</h3>
                    <p className="text-[rgb(var(--text-secondary))]">
                        Try adjusting your search or filters
                    </p>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>File</th>
                                <th>Owner</th>
                                <th>Size</th>
                                <th>Downloads</th>
                                <th>Uploaded</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {files.map((file) => (
                                <tr key={file.id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <FileIcon mimeType={file.mimeType} />
                                            <span className="font-medium truncate max-w-[200px]">{file.originalName}</span>
                                        </div>
                                    </td>
                                    <td>
                                        {file.user ? (
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center">
                                                    <User className="w-3 h-3 text-indigo-400" />
                                                </div>
                                                <span className="text-sm">{file.user.name}</span>
                                            </div>
                                        ) : (
                                            <span className="text-[rgb(var(--text-secondary))]">Unknown</span>
                                        )}
                                    </td>
                                    <td>{file.formattedSize}</td>
                                    <td>
                                        <div className="flex items-center gap-1">
                                            <Download className="w-4 h-4 text-[rgb(var(--text-secondary))]" />
                                            {file.downloadCount}
                                        </div>
                                    </td>
                                    <td className="text-[rgb(var(--text-secondary))]">
                                        {formatDate(file.createdAt)}
                                    </td>
                                    <td>
                                        {file.isPublic ? (
                                            <span className="badge success">Public</span>
                                        ) : (
                                            <span className="badge">Private</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination */}
            {total > 20 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                    <button
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="btn-ghost disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <span className="text-[rgb(var(--text-secondary))]">
                        Page {page} of {Math.ceil(total / 20)}
                    </span>
                    <button
                        onClick={() => setPage(page + 1)}
                        disabled={page >= Math.ceil(total / 20)}
                        className="btn-ghost disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}
