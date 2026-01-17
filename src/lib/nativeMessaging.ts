const NATIVE_HOST_NAME = 'com.betterdownloader.ffmpeg';

export interface NativeResponse {
    status: 'started' | 'complete' | 'error' | 'ok';
    message?: string;
    path?: string;
}

export function sendToNativeHost(message: {
    action: 'download' | 'ping';
    url?: string;
    title?: string;
    referer?: string;
}): Promise<NativeResponse> {
    return new Promise((resolve, reject) => {
        try {
            chrome.runtime.sendNativeMessage(NATIVE_HOST_NAME, message, (response: NativeResponse) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                } else {
                    resolve(response);
                }
            });
        } catch (e) {
            reject(e);
        }
    });
}

export async function downloadWithFFmpeg(url: string, title: string, referer?: string): Promise<NativeResponse> {
    return sendToNativeHost({
        action: 'download',
        url,
        title,
        referer
    });
}

export async function pingNativeHost(): Promise<boolean> {
    try {
        const response = await sendToNativeHost({ action: 'ping' });
        return response.status === 'ok';
    } catch {
        return false;
    }
}
