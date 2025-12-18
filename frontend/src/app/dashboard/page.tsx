'use client';

import { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import {
    Upload, Grid, List, Search, Filter, MoreVertical, Download,
    Trash2, Star, Share2, Eye, X, FolderPlus, ChevronDown, Loader2,
    File, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { filesAPI, foldersAPI } from '@/lib/api';
import { FileItem, Folder } from '@/types';
import { useFileStore, useUIStore } from '@/lib/store';
import { getFileIcon, getFileColor, formatDate, cn } from '@/lib/utils';

export default function DashboardPage() {
    const [files, setFiles] = useState<FileItem[]>([]);
    const [folders, setFolders] = useState<Folder[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('newest');
    const [filterType, setFilterType] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [selectedFile, setSelectedFile] = useState<string | null>(null);
    const [showNewFolderModal, setShowNewFolderModal] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; fileId: string } | null>(null);

    const { viewMode, setViewMode, currentFolder } = useFileStore();
    const { uploadModalOpen, closeUploadModal, openUploadModal } = useUIStore();

    // Fetch files and folders
    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [filesRes, foldersRes] = await Promise.all([
                filesAPI.getFiles({
                    folder: currentFolder || undefined,
                    search: searchQuery || undefined,
                    type: filterType || undefined,
                    sort: sortBy
                }),
                foldersAPI.getFolders(currentFolder || undefined)
            ]);

            setFiles(filesRes.data.files);
            setFolders(foldersRes.data.folders);
        } catch (error: any) {
            toast.error('Failed to load files');
            console.error('Error fetching files:', error);
        } finally {
            setIsLoading(false);
        }
    }, [currentFolder, searchQuery, filterType, sortBy]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // File upload handler
    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        if (acceptedFiles.length === 0) return;

        setIsUploading(true);
        setUploadProgress(0);

        for (let i = 0; i < acceptedFiles.length; i++) {
            const file = acceptedFiles[i];
            const formData = new FormData();
            formData.append('file', file);
            if (currentFolder) {
                formData.append('folderId', currentFolder);
            }

            try {
                await filesAPI.uploadFile(formData, (progress) => {
                    const totalProgress = ((i * 100) + progress) / acceptedFiles.length;
                    setUploadProgress(Math.round(totalProgress));
                });
                toast.success(`${file.name} uploaded successfully`);
            } catch (error: any) {
                toast.error(`Failed to upload ${file.name}`);
            }
        }

        setIsUploading(false);
        closeUploadModal();
        fetchData();
    }, [currentFolder, closeUploadModal, fetchData]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        noClick: !uploadModalOpen
    });

    // File actions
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
            toast.success('Download started');
        } catch (error) {
            toast.error('Failed to download file');
        }
        setContextMenu(null);
    };

    const handleDelete = async (fileId: string) => {
        if (!confirm('Move this file to trash?')) return;

        try {
            await filesAPI.deleteFile(fileId);
            toast.success('File moved to trash');
            fetchData();
        } catch (error) {
            toast.error('Failed to delete file');
        }
        setContextMenu(null);
    };

    const handleToggleFavorite = async (fileId: string) => {
        try {
            const response = await filesAPI.toggleFavorite(fileId);
            toast.success(response.data.isFavorite ? 'Added to favorites' : 'Removed from favorites');
            fetchData();
        } catch (error) {
            toast.error('Failed to update favorite');
        }
        setContextMenu(null);
    };

    const handleShare = async (fileId: string) => {
        try {
            const response = await filesAPI.generateShareLink(fileId);
            await navigator.clipboard.writeText(response.data.shareUrl);
            toast.success('Share link copied to clipboard!');
        } catch (error) {
            toast.error('Failed to generate share link');
        }
        setContextMenu(null);
    };

    const handleCreateFolder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newFolderName.trim()) return;

        try {
            await foldersAPI.createFolder({
                name: newFolderName,
                parentId: currentFolder || undefined
            });
            toast.success('Folder created');
            setNewFolderName('');
            setShowNewFolderModal(false);
            fetchData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to create folder');
        }
    };

    // Close context menu when clicking outside
    useEffect(() => {
        const handleClick = () => setContextMenu(null);
        if (contextMenu) {
            document.addEventListener('click', handleClick);
            return () => document.removeEventListener('click', handleClick);
        }
    }, [contextMenu]);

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
        <div {...getRootProps()} className="min-h-full">
            <input {...getInputProps()} />

            {/* Drag overlay */}
            {isDragActive && (
                <div className="fixed inset-0 bg-indigo-500/10 backdrop-blur-sm z-50 flex items-center justify-center">
                    <div className="glass-card p-12 text-center">
                        <Upload className="w-16 h-16 mx-auto mb-4 text-indigo-500" />
                        <h3 className="text-2xl font-bold mb-2">Drop files here</h3>
                        <p className="text-[rgb(var(--text-secondary))]">Release to upload your files</p>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold">My Files</h1>
                    <p className="text-[rgb(var(--text-secondary))]">
                        {files.length} files, {folders.length} folders
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button onClick={openUploadModal} className="btn-primary">
                        <Upload className="w-5 h-5" />
                        Upload
                    </button>
                    <button
                        onClick={() => setShowNewFolderModal(true)}
                        className="btn-secondary"
                    >
                        <FolderPlus className="w-5 h-5" />
                        New Folder
                    </button>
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

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="btn-secondary"
                        >
                            <Filter className="w-5 h-5" />
                            Filter
                            <ChevronDown className="w-4 h-4" />
                        </button>

                        {showFilters && (
                            <div className="dropdown-menu mt-2 p-2 min-w-[200px]">
                                <p className="text-xs text-[rgb(var(--text-secondary))] px-3 py-2 uppercase">File Type</p>
                                {['', 'image', 'video', 'audio', 'document'].map((type) => (
                                    <button
                                        key={type}
                                        onClick={() => { setFilterType(type); setShowFilters(false); }}
                                        className={`dropdown-item w-full ${filterType === type ? 'bg-indigo-500/20 text-indigo-400' : ''}`}
                                    >
                                        {type || 'All Files'}
                                    </button>
                                ))}
                                <div className="h-px bg-[rgb(var(--border-color))] my-2" />
                                <p className="text-xs text-[rgb(var(--text-secondary))] px-3 py-2 uppercase">Sort By</p>
                                {[
                                    { value: 'newest', label: 'Newest First' },
                                    { value: 'oldest', label: 'Oldest First' },
                                    { value: 'name', label: 'Name' },
                                    { value: 'size', label: 'Size' }
                                ].map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => { setSortBy(option.value); setShowFilters(false); }}
                                        className={`dropdown-item w-full ${sortBy === option.value ? 'bg-indigo-500/20 text-indigo-400' : ''}`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        onClick={fetchData}
                        className="btn-ghost"
                        disabled={isLoading}
                    >
                        <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>

                    <div className="flex items-center border border-[rgb(var(--border-color))] rounded-lg overflow-hidden">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 ${viewMode === 'grid' ? 'bg-indigo-500 text-white' : 'text-[rgb(var(--text-secondary))]'}`}
                        >
                            <Grid className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 ${viewMode === 'list' ? 'bg-indigo-500 text-white' : 'text-[rgb(var(--text-secondary))]'}`}
                        >
                            <List className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Content */}
            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                </div>
            ) : files.length === 0 && folders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-24 h-24 rounded-full bg-indigo-500/10 flex items-center justify-center mb-6">
                        <File className="w-12 h-12 text-indigo-500" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No files yet</h3>
                    <p className="text-[rgb(var(--text-secondary))] mb-6">Upload your first file to get started</p>
                    <button onClick={openUploadModal} className="btn-primary">
                        <Upload className="w-5 h-5" />
                        Upload Files
                    </button>
                </div>
            ) : (
                <>
                    {/* Folders */}
                    {folders.length > 0 && (
                        <div className="mb-8">
                            <h3 className="text-lg font-semibold mb-4">Folders</h3>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                                {folders.map((folder) => (
                                    <button
                                        key={folder.id}
                                        className="glass-card p-4 text-left group"
                                    >
                                        <div
                                            className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
                                            style={{ backgroundColor: `${folder.color}20` }}
                                        >
                                            <FolderPlus className="w-6 h-6" style={{ color: folder.color }} />
                                        </div>
                                        <p className="font-medium truncate">{folder.name}</p>
                                        <p className="text-sm text-[rgb(var(--text-secondary))]">
                                            {folder.fileCount || 0} files
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Files */}
                    {files.length > 0 && (
                        <div>
                            <h3 className="text-lg font-semibold mb-4">Files</h3>
                            {viewMode === 'grid' ? (
                                <div className="file-grid">
                                    {files.map((file) => (
                                        <div
                                            key={file.id}
                                            className={`file-card ${selectedFile === file.id ? 'selected' : ''}`}
                                            onClick={() => setSelectedFile(selectedFile === file.id ? null : file.id)}
                                            onContextMenu={(e) => {
                                                e.preventDefault();
                                                setContextMenu({ x: e.clientX, y: e.clientY, fileId: file.id });
                                            }}
                                        >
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

                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="font-medium truncate text-sm">{file.originalName}</p>
                                                    <p className="text-xs text-[rgb(var(--text-secondary))]">
                                                        {file.formattedSize} • {formatDate(file.createdAt)}
                                                    </p>
                                                </div>
                                                {file.isFavorite && (
                                                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 flex-shrink-0" />
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="table-container">
                                    <table className="table">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Size</th>
                                                <th>Modified</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {files.map((file) => (
                                                <tr key={file.id}>
                                                    <td>
                                                        <div className="flex items-center gap-3">
                                                            <FileIcon mimeType={file.mimeType} />
                                                            <div>
                                                                <p className="font-medium">{file.originalName}</p>
                                                                <p className="text-sm text-[rgb(var(--text-secondary))]">{file.category}</p>
                                                            </div>
                                                            {file.isFavorite && (
                                                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td>{file.formattedSize}</td>
                                                    <td>{formatDate(file.createdAt)}</td>
                                                    <td>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => handleDownload(file.id, file.originalName)}
                                                                className="p-2 hover:bg-[rgb(var(--bg-hover))] rounded-lg"
                                                                title="Download"
                                                            >
                                                                <Download className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleShare(file.id)}
                                                                className="p-2 hover:bg-[rgb(var(--bg-hover))] rounded-lg"
                                                                title="Share"
                                                            >
                                                                <Share2 className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleToggleFavorite(file.id)}
                                                                className="p-2 hover:bg-[rgb(var(--bg-hover))] rounded-lg"
                                                                title="Favorite"
                                                            >
                                                                <Star className={`w-4 h-4 ${file.isFavorite ? 'text-yellow-500 fill-yellow-500' : ''}`} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(file.id)}
                                                                className="p-2 hover:bg-red-500/20 rounded-lg text-red-400"
                                                                title="Delete"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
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
                    )}
                </>
            )}

            {/* Context Menu */}
            {contextMenu && (
                <div
                    className="fixed z-50 dropdown-menu py-2"
                    style={{ left: contextMenu.x, top: contextMenu.y }}
                >
                    <button
                        onClick={() => {
                            const file = files.find(f => f.id === contextMenu.fileId);
                            if (file) handleDownload(file.id, file.originalName);
                        }}
                        className="dropdown-item w-full"
                    >
                        <Download className="w-4 h-4" />
                        Download
                    </button>
                    <button
                        onClick={() => handleShare(contextMenu.fileId)}
                        className="dropdown-item w-full"
                    >
                        <Share2 className="w-4 h-4" />
                        Share
                    </button>
                    <button
                        onClick={() => handleToggleFavorite(contextMenu.fileId)}
                        className="dropdown-item w-full"
                    >
                        <Star className="w-4 h-4" />
                        Toggle Favorite
                    </button>
                    <div className="h-px bg-[rgb(var(--border-color))] my-1" />
                    <button
                        onClick={() => handleDelete(contextMenu.fileId)}
                        className="dropdown-item w-full text-red-400 hover:bg-red-500/10"
                    >
                        <Trash2 className="w-4 h-4" />
                        Delete
                    </button>
                </div>
            )}

            {/* Upload Modal */}
            {uploadModalOpen && (
                <div className="modal-overlay" onClick={closeUploadModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold">Upload Files</h2>
                            <button onClick={closeUploadModal} className="text-[rgb(var(--text-secondary))] hover:text-white">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div
                            {...getRootProps()}
                            className={`upload-zone cursor-pointer ${isDragActive ? 'active' : ''}`}
                        >
                            <input {...getInputProps()} />
                            {isUploading ? (
                                <div>
                                    <Loader2 className="w-12 h-12 mx-auto mb-4 text-indigo-500 animate-spin" />
                                    <p className="text-lg font-medium mb-2">Uploading...</p>
                                    <div className="progress-bar max-w-xs mx-auto">
                                        <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
                                    </div>
                                    <p className="text-sm text-[rgb(var(--text-secondary))] mt-2">{uploadProgress}%</p>
                                </div>
                            ) : (
                                <div>
                                    <Upload className="w-12 h-12 mx-auto mb-4 text-indigo-500" />
                                    <p className="text-lg font-medium mb-2">
                                        {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
                                    </p>
                                    <p className="text-[rgb(var(--text-secondary))]">or click to browse</p>
                                    <p className="text-sm text-[rgb(var(--text-secondary))] mt-4">
                                        Maximum file size: 100MB
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* New Folder Modal */}
            {showNewFolderModal && (
                <div className="modal-overlay" onClick={() => setShowNewFolderModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold">Create New Folder</h2>
                            <button onClick={() => setShowNewFolderModal(false)} className="text-[rgb(var(--text-secondary))] hover:text-white">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateFolder}>
                            <input
                                type="text"
                                placeholder="Folder name"
                                value={newFolderName}
                                onChange={(e) => setNewFolderName(e.target.value)}
                                className="input-field mb-4"
                                autoFocus
                            />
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
        </div>
    );
}
