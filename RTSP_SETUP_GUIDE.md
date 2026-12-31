# RTSP Stream Setup Guide for Decibel Watch

## Why RTSP Doesn't Work in Browsers

Web browsers **cannot play RTSP (Real-Time Streaming Protocol) streams directly** due to security restrictions and lack of native support. RTSP is a server-side protocol that requires special handling.

## Solutions to Make Your CCTV Cameras Work

You need to convert RTSP to a browser-compatible format (HLS, WebRTC, or MJPEG). Here are 3 proven solutions:

---

## Option 1: MediaMTX (Recommended - Easiest)

**Best for:** Quick setup, supports multiple protocols

### Installation:

```bash
# Using Docker (easiest)
docker run --rm -it \
  -p 8554:8554 \
  -p 8888:8888 \
  -p 8889:8889 \
  bluenviron/mediamtx

# Or download binary from: https://github.com/bluenviron/mediamtx/releases
```

### Configuration:

1. Create `mediamtx.yml`:
```yaml
paths:
  mycamera:
    source: rtsp://username:password@192.168.1.100:554/stream
    sourceProtocol: rtsp
    sourceOnDemand: yes
```

2. Access stream in browser:
   - **WebRTC**: `http://localhost:8889/mycamera`
   - **HLS**: `http://localhost:8888/mycamera/index.m3u8`

3. In Decibel Watch, use:
```
http://localhost:8888/mycamera/index.m3u8
```

---

## Option 2: go2rtc

**Best for:** Advanced users, multi-protocol support

### Installation:

```bash
# Using Docker
docker run -p 1984:1984 alexxit/go2rtc

# Or download from: https://github.com/AlexxIT/go2rtc
```

### Configuration:

1. Create `go2rtc.yaml`:
```yaml
streams:
  camera1: rtsp://username:password@192.168.1.100:554/stream
  camera2: rtsp://admin:admin123@192.168.1.101:554/h264
```

2. Access web UI: `http://localhost:1984/`

3. Stream URLs:
   - **WebRTC**: `http://localhost:1984/api/stream.html?src=camera1`
   - **HLS**: `http://localhost:1984/api/stream.m3u8?src=camera1`

---

## Option 3: FFmpeg + Nginx (For Production)

**Best for:** High-scale deployments, custom requirements

### Installation:

1. **Install Nginx with RTMP module:**
```bash
# Ubuntu/Debian
sudo apt install nginx libnginx-mod-rtmp

# Or build from source with rtmp module
```

2. **Configure Nginx** (`/etc/nginx/nginx.conf`):
```nginx
rtmp {
    server {
        listen 1935;
        chunk_size 4096;

        application live {
            live on;
            record off;
            
            # HLS settings
            hls on;
            hls_path /tmp/hls;
            hls_fragment 3;
            hls_playlist_length 60;
        }
    }
}

http {
    server {
        listen 8080;
        
        location /hls {
            types {
                application/vnd.apple.mpegurl m3u8;
                video/mp2t ts;
            }
            root /tmp;
            add_header Cache-Control no-cache;
            add_header 'Access-Control-Allow-Origin' '*';
        }
    }
}
```

3. **Convert RTSP to RTMP using FFmpeg:**
```bash
ffmpeg -i rtsp://username:password@192.168.1.100:554/stream \
  -c:v copy -c:a aac -f flv rtmp://localhost/live/camera1
```

4. **Access HLS stream:**
```
http://localhost:8080/hls/camera1.m3u8
```

---

## Quick Comparison

| Solution | Difficulty | Latency | CPU Usage | Best For |
|----------|-----------|---------|-----------|----------|
| **MediaMTX** | ⭐ Easy | Low (1-2s) | Low | Quick setup, multiple cameras |
| **go2rtc** | ⭐⭐ Medium | Very Low (<1s) | Medium | Advanced features, WebRTC |
| **FFmpeg+Nginx** | ⭐⭐⭐ Hard | Medium (2-5s) | High | Production, custom needs |

---

## Testing Your Stream

Once you set up a proxy, test if it works:

1. **Open browser console** (F12)
2. **Test in video element:**
```javascript
const video = document.createElement('video');
video.src = 'http://localhost:8888/mycamera/index.m3u8';
video.autoplay = true;
document.body.appendChild(video);
```

3. If video plays → Your stream works! ✅
4. If error → Check CORS, firewall, or proxy logs

---

## Common Issues & Fixes

### Issue: "CORS policy blocking"
**Fix:** Add CORS headers to your proxy:
```nginx
add_header 'Access-Control-Allow-Origin' '*';
```

### Issue: "Stream timeout"
**Fix:** Check camera is reachable:
```bash
ffprobe rtsp://username:password@camera-ip:554/stream
```

### Issue: "No video, only audio"
**Fix:** Use compatible codec (H.264 video + AAC audio):
```bash
ffmpeg -i rtsp://... -c:v libx264 -c:a aac output.m3u8
```

---

## Using HTTP Streams (No Proxy Needed)

If your camera already supports HTTP/MJPEG:

```
http://camera-ip/video.mjpeg
http://camera-ip/stream.m3u8
```

These work directly in Decibel Watch without any proxy!

---

## Need Help?

- MediaMTX Docs: https://github.com/bluenviron/mediamtx
- go2rtc Docs: https://github.com/AlexxIT/go2rtc
- FFmpeg Guide: https://trac.ffmpeg.org/wiki/StreamingGuide

For issues, check your camera's documentation for supported stream formats.
