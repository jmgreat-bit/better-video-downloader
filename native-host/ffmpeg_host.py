#!/usr/bin/env python3
"""
Native Messaging Host for Better Video Downloader
Receives video URLs from the extension and downloads using FFmpeg
"""

import sys
import json
import struct
import subprocess
import os
import re
import threading

def get_message():
    """Read a message from stdin."""
    raw_length = sys.stdin.buffer.read(4)
    if len(raw_length) == 0:
        sys.exit(0)
    message_length = struct.unpack('@I', raw_length)[0]
    message = sys.stdin.buffer.read(message_length).decode('utf-8')
    return json.loads(message)

def send_message(message):
    """Send a message to stdout."""
    encoded = json.dumps(message).encode('utf-8')
    sys.stdout.buffer.write(struct.pack('@I', len(encoded)))
    sys.stdout.buffer.write(encoded)
    sys.stdout.buffer.flush()

def sanitize_filename(name):
    """Remove invalid characters from filename."""
    return re.sub(r'[<>:"/\\|?*]', '_', name)[:100]

def download_video(url, title, referer=None):
    """Download video using FFmpeg."""
    downloads_folder = os.path.join(os.path.expanduser('~'), 'Downloads')
    filename = sanitize_filename(title or 'video') + '.mp4'
    output_path = os.path.join(downloads_folder, filename)
    
    # Build FFmpeg command - using explicit path
    FFMPEG_PATH = r'C:\Users\JGREAT\Downloads\ffmpeg.exe'
    cmd = [FFMPEG_PATH, '-y']
    
    # Add referer if provided (helps with some sites)
    if referer:
        cmd.extend(['-headers', f'Referer: {referer}\r\n'])
    
    cmd.extend([
        '-i', url,
        '-c', 'copy',  # Just copy streams, no re-encoding (fast!)
        '-bsf:a', 'aac_adtstoasc',  # Fix for HLS audio
        output_path
    ])
    
    try:
        send_message({'status': 'started', 'message': f'Downloading to {filename}...'})
        
        process = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == 'win32' else 0
        )
        
        _, stderr = process.communicate()
        
        if process.returncode == 0:
            send_message({'status': 'complete', 'path': output_path})
        else:
            error_msg = stderr.decode('utf-8', errors='ignore')[-500:]  # Last 500 chars
            send_message({'status': 'error', 'message': f'FFmpeg error: {error_msg}'})
            
    except FileNotFoundError:
        send_message({'status': 'error', 'message': 'FFmpeg not found. Please install FFmpeg and add it to PATH.'})
    except Exception as e:
        send_message({'status': 'error', 'message': str(e)})

def main():
    while True:
        message = get_message()
        
        if message.get('action') == 'download':
            url = message.get('url')
            title = message.get('title', 'video')
            referer = message.get('referer')
            
            # Run in thread to not block message loop
            thread = threading.Thread(target=download_video, args=(url, title, referer))
            thread.start()
        
        elif message.get('action') == 'ping':
            send_message({'status': 'ok', 'message': 'Native host is running!'})

if __name__ == '__main__':
    main()
