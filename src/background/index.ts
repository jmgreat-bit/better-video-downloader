import type { Video } from '../lib/types';

// Store videos in memory (map tabId -> videos[])
// In a real app, maybe sync to storage, but memory is fine for a session
const detectedVideos: Record<number, Video[]> = {};

function addVideo(tabId: number, video: Video) {
    if (!detectedVideos[tabId]) {
        detectedVideos[tabId] = [];
    }
    // Avoid duplicates
    if (!detectedVideos[tabId].find(v => v.url === video.url)) {
        detectedVideos[tabId].push(video);
        chrome.action.setBadgeText({ tabId, text: String(detectedVideos[tabId].length) });
    }
}

// 1. Network Sniffing
const VIDEO_EXTENSIONS = ['.m3u8', '.mp4', '.mpd', '.mov'];
const VIDEO_MIME_TYPES = [
    'video/mp4', 'application/x-mpegurl', 'application/vnd.apple.mpegurl', 'application/dash+xml'
];

chrome.webRequest.onHeadersReceived.addListener(
    (details: any): any => {
        if (details.tabId === -1) return;

        const contentType = details.responseHeaders?.find((h: any) => h.name.toLowerCase() === 'content-type')?.value;
        const url = details.url;

        // Check MIME type
        let isVideo = VIDEO_MIME_TYPES.some(t => contentType?.includes(t));

        // Check Extension if MIME is generic or missing (fallback)
        if (!isVideo) {
            const path = new URL(url).pathname;
            isVideo = VIDEO_EXTENSIONS.some(ext => path.endsWith(ext));
        }

        if (isVideo) {
            const type = url.includes('.m3u8') ? 'm3u8' :
                url.includes('.mpd') ? 'dash' : 'mp4';

            addVideo(details.tabId, {
                url,
                title: 'Video stream', // Not available in BG
                type,
                tabId: details.tabId
            });
        }
    },
    { urls: ["<all_urls>"] },
    ["responseHeaders"]
);

// 2. Message Handling (from Content Script or Popup)
chrome.runtime.onMessage.addListener((message: any, sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
    if (message.type === 'VIDEO_DETECTED' && sender.tab) {
        if (sender.tab.id) {
            addVideo(sender.tab.id, message.video);
        }
    } else if (message.type === 'GET_VIDEOS') {
        // Request from Popup
        // We need to know which tab the popup is looking at. 
        // Usually popup queries current tab, then sends message with tabId.
        // OR popup gets active tab and asks us.
        // Let's assume message contains tabId
        const tabId = message.tabId;
        sendResponse(detectedVideos[tabId] || []);
    }
});

// Clean up on tab close
chrome.tabs.onRemoved.addListener((tabId) => {
    delete detectedVideos[tabId];
});
