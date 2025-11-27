
import React, { useState, useRef, useEffect } from 'react';
import { Folder, FileText, Image, MoreHorizontal, Download, UploadCloud, File as FileIcon, Archive, Box } from 'lucide-react';
import { MOCK_PROJECT_FOLDERS, MOCK_RECENT_FILES } from '../services/mockData';
import { FileAsset, ProjectFolder } from '../types';

const Files: React.FC = () => {
  const [folders] = useState<ProjectFolder[]>(MOCK_PROJECT_FOLDERS);
  const [recentFiles, setRecentFiles] = useState<FileAsset[]>(MOCK_RECENT_FILES);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  
  // Track created object URLs to revoke ONLY on component unmount
  const createdUrls = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      // Cleanup all created blob URLs when component unmounts
      if (createdUrls.current) {
        createdUrls.current.forEach(url => {
          if (url) URL.revokeObjectURL(url);
        });
      }
    };
  }, []);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileType = (fileName: string): FileAsset['type'] => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext || '')) return 'image';
    if (['pdf', 'doc', 'docx', 'txt', 'rtf', 'xls', 'xlsx'].includes(ext || '')) return 'doc';
    if (['zip', 'rar', '7z', 'tar'].includes(ext || '')) return 'archive';
    return 'other';
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const now = new Date();

    const newAssets: FileAsset[] = Array.from(files).map((file: File) => {
      const url = URL.createObjectURL(file);
      createdUrls.current.push(url); // Track for cleanup

      return {
        id: Math.random().toString(36).slice(2, 11),
        name: file.name,
        sizeBytes: file.size,
        sizeLabel: formatFileSize(file.size),
        uploadedAt: now.toISOString(),
        type: getFileType(file.name),
        downloadUrl: url,
        isNew: true,
      };
    });

    setRecentFiles((prev) => [...newAssets, ...prev]);

    // Allow re-selecting same file
    event.target.value = "";
  };

  const handleDownload = (file: FileAsset) => {
    let url = file.downloadUrl;
    let shouldRevoke = false;

    // Fallback if no valid URL (e.g. for mock files without a real link)
    if (!url || url === '#') {
      const blob = new Blob([`Placeholder content for ${file.name}.\nSize: ${file.sizeLabel}`], { type: 'text/plain;charset=utf-8' });
      url = URL.createObjectURL(blob);
      shouldRevoke = true;
    }

    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (shouldRevoke) {
      URL.revokeObjectURL(url);
    }
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    // Check if yesterday
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();

    if (isToday) {
      return `Today, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    if (isYesterday) {
      return `Yesterday, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getFileIcon = (type: FileAsset['type']) => {
    switch (type) {
      case 'image': return <Image size={16} />;
      case 'doc': return <FileText size={16} />;
      case 'archive': return <Archive size={16} />;
      default: return <FileIcon size={16} />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Assets & Files</h2>
        
        <input
          type="file"
          multiple
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={handleFileChange}
        />
        
        <button 
          onClick={handleUploadClick}
          className="flex items-center gap-2 bg-[#1DCD9C] text-black font-semibold px-4 py-2 rounded-lg hover:bg-[#1abe90] transition-colors text-sm"
        >
          <UploadCloud size={18} /> Upload New
        </button>
      </div>

      <div>
        <h3 className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-4">Project Folders</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {folders.map((folder) => (
            <div key={folder.id} className="bg-[#222] border border-gray-800 p-4 rounded-xl hover:border-[#1DCD9C]/50 cursor-pointer transition-colors group">
              <div className="flex justify-between items-start mb-4">
                <Folder size={40} className="text-[#1DCD9C] fill-[#1DCD9C]/20" />
                <button className="text-gray-500 hover:text-white"><MoreHorizontal size={20} /></button>
              </div>
              <h4 className="text-white font-medium group-hover:text-[#1DCD9C] transition-colors">{folder.name}</h4>
              <p className="text-xs text-gray-500 mt-1">{folder.fileCount} files • {folder.totalSizeLabel}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-4">Recent Uploads</h3>
        <div className="bg-[#222] border border-gray-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-800 text-xs text-gray-500">
                  <th className="p-4 font-normal">Name</th>
                  <th className="p-4 font-normal hidden md:table-cell">Date Uploaded</th>
                  <th className="p-4 font-normal hidden md:table-cell">Size</th>
                  <th className="p-4 font-normal text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {recentFiles.map((file) => (
                  <tr key={file.id} className={`border-b border-gray-800 last:border-0 hover:bg-white/5 transition-colors ${file.isNew ? 'bg-[#1DCD9C]/5' : ''}`}>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded bg-gray-800 text-gray-400">
                          {getFileIcon(file.type)}
                        </div>
                        <div className="flex flex-col">
                           <div className="flex items-center gap-2">
                             <span className="text-gray-200 font-medium">{file.name}</span>
                             {file.isNew && (
                               <span className="text-[10px] bg-[#1DCD9C] text-black px-1.5 rounded font-bold">New</span>
                             )}
                           </div>
                           {/* Mobile only details */}
                           <div className="md:hidden text-xs text-gray-500 mt-0.5">
                              {file.sizeLabel} • {formatDate(file.uploadedAt)}
                           </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-gray-500 hidden md:table-cell">{formatDate(file.uploadedAt)}</td>
                    <td className="p-4 text-gray-500 hidden md:table-cell font-mono text-xs">{file.sizeLabel}</td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleDownload(file)}
                        className="text-gray-400 hover:text-[#1DCD9C] p-2 transition-colors rounded-lg hover:bg-white/5"
                        aria-label="Download file"
                      >
                        <Download size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Files;
