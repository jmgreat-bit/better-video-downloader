import React, { useState } from 'react';
import type { Video } from '../lib/types';
import { downloadWithFFmpeg } from '../lib/nativeMessaging';

interface VideoItemProps {
    video: Video;
}

export const VideoItem: React.FC<VideoItemProps> = ({ video }) => {
    const [downloading, setDownloading] = useState(false);
    const [status, setStatus] = useState<string | null>(null);

    const handleDownload = () => {
        chrome.downloads.download({ url: video.url, filename: 'video.' + video.type });
    };

    const handleStreamDownload = async () => {
        setDownloading(true);
        setStatus('Starting FFmpeg...');

        try {
            const response = await downloadWithFFmpeg(video.url, video.title || 'video');

            if (response.status === 'complete') {
                setStatus('✓ Downloaded!');
                setTimeout(() => setStatus(null), 3000);
            } else if (response.status === 'error') {
                setStatus('✗ ' + (response.message || 'Failed'));
            } else {
                setStatus(response.message || 'Downloading...');
            }
        } catch (e: any) {
            setStatus('✗ Native host not found. Run install.bat first!');
        } finally {
            setDownloading(false);
        }
    };

    const handleCopyYtDlp = () => {
        const cmd = `yt-dlp "${video.url}"`;
        navigator.clipboard.writeText(cmd);
        alert('Copied to clipboard!');
    };

    const handleCopyUrl = () => {
        navigator.clipboard.writeText(video.url);
        alert('URL Copied!');
    };

    const isStream = video.type === 'm3u8' || video.type === 'dash';

    return (
        <div className="bg-slate-800 p-4 rounded-lg mb-2 shadow-md hover:bg-slate-750 transition-colors">
            <div className="flex justify-between items-start mb-2">
                <h3 className="text-white font-medium truncate w-3/4" title={video.title || video.url}>
                    {video.title || 'Unknown Video'}
                </h3>
                <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded uppercase">
                    {video.type}
                </span>
            </div>
            <div className="text-xs text-slate-400 font-mono mb-3 truncate">
                {video.url}
            </div>

            {status && (
                <div className={`text-xs mb-2 px-2 py-1 rounded ${status.includes('✓') ? 'bg-green-900 text-green-300' : status.includes('✗') ? 'bg-red-900 text-red-300' : 'bg-blue-900 text-blue-300'}`}>
                    {status}
                </div>
            )}

            <div className="flex gap-2">
                {isStream ? (
                    <button
                        onClick={handleStreamDownload}
                        disabled={downloading}
                        className={`flex-1 py-1.5 px-3 rounded text-sm font-medium transition-colors ${downloading
                                ? 'bg-yellow-600 text-white cursor-wait'
                                : 'bg-green-600 hover:bg-green-700 text-white'
                            }`}
                        title="Download using FFmpeg"
                    >
                        {downloading ? 'Downloading...' : '⬇ Download (FFmpeg)'}
                    </button>
                ) : (
                    <button
                        onClick={handleDownload}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-1.5 px-3 rounded text-sm font-medium transition-colors"
                        title="Download Video File"
                    >
                        Download
                    </button>
                )}
                <button
                    onClick={handleCopyUrl}
                    className="bg-slate-700 hover:bg-slate-600 text-white py-1.5 px-3 rounded text-sm transition-colors"
                    title="Copy URL"
                >
                    URL
                </button>
                <button
                    onClick={handleCopyYtDlp}
                    className="bg-slate-700 hover:bg-slate-600 text-white py-1.5 px-3 rounded text-sm transition-colors"
                    title="Copy yt-dlp command"
                >
                    yt-dlp
                </button>
            </div>
        </div>
    );
};
