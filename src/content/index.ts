import type { VideoMessage } from '../lib/types';

function scanForVideos() {
    const videos = document.querySelectorAll('video');
    videos.forEach((video) => {
        let src = video.currentSrc || video.src;
        if (src && !src.startsWith('blob:')) {
            // Found direct video file
            const msg: VideoMessage = {
                type: 'VIDEO_DETECTED',
                video: {
                    url: src,
                    title: document.title,
                    type: 'mp4', // Guess
                    tabId: 0 // Filled by BG
                }
            };
            chrome.runtime.sendMessage(msg);
        }
        // Handle Blob? (Requires more complex interception)
    });
}

// Initial scan
scanForVideos();

// Observer for dynamic content
const observer = new MutationObserver(() => {
    scanForVideos();
});
observer.observe(document.body, { childList: true, subtree: true });
