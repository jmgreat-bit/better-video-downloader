export interface Video {
    url: string;
    title: string;
    type: 'm3u8' | 'mp4' | 'dash' | 'blob';
    quality?: string;
    site?: string;
    tabId: number;
}

export interface VideoMessage {
    type: 'VIDEO_DETECTED';
    video: Video;
}

export type Message = VideoMessage;
