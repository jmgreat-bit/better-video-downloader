import { useEffect, useState } from 'react';
import type { Video } from './lib/types';
import { VideoItem } from './components/VideoItem';
import './index.css';

function App() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTabId, setCurrentTabId] = useState<number | null>(null);

  useEffect(() => {
    // Get current tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length > 0 && tabs[0].id) {
        const tabId = tabs[0].id;
        setCurrentTabId(tabId);

        // Request videos from Background
        chrome.runtime.sendMessage({ type: 'GET_VIDEOS', tabId }, (response) => {
          if (response) {
            setVideos(response);
          }
          setLoading(false);
        });
      }
    });
  }, []);

  const handleScan = () => {
    // Reload page to trigger network requests again? 
    // Or just re-scan DOM?
    // Let's reload to catch network requests if empty.
    if (currentTabId) {
      chrome.tabs.reload(currentTabId);
      window.close(); // Close popup
    }
  };

  return (
    <div className="p-4 w-full h-full flex flex-col">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-white tracking-tight">
          Better<span className="text-blue-500">Downloader</span>
        </h1>
        <div className="text-xs text-slate-500">v1.0</div>
      </header>

      <main className="flex-1 overflow-y-auto pr-1">
        {loading ? (
          <div className="text-center text-slate-500 mt-10">Scanning...</div>
        ) : videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center mt-8 text-slate-400">
            <p className="mb-4">No videos detected yet.</p>
            <button
              onClick={handleScan}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm transition-colors"
            >
              Refresh Page & Scan
            </button>
            <p className="text-xs mt-4 text-slate-600 text-center max-w-[200px]">
              Tip: Play the video to help detection.
            </p>
          </div>
        ) : (
          <div>
            {videos.map((v, i) => (
              <VideoItem key={i} video={v} />
            ))}
          </div>
        )}
      </main>

      <footer className="mt-4 pt-3 border-t border-slate-800 text-center text-xs text-slate-600">
        <p>Supports HLS, MP4, DASH</p>
      </footer>
    </div>
  );
}

export default App;
