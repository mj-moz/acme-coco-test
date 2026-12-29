import React from 'react';
import { GatedFrame } from '@cookieyes/react';
import './YouTubeEmbed.css';

interface YouTubeEmbedProps {
  videoId: string;
  title?: string;
  width?: number;
  height?: number;
  usePrivacyMode?: boolean;
}

export function YouTubeEmbed({
  videoId,
  title = 'YouTube video player',
  width = 560,
  height = 315,
  usePrivacyMode = true,
}: YouTubeEmbedProps) {
  const extractVideoId = (idOrUrl: string): string => {
    if (!idOrUrl.includes('youtube.com') && !idOrUrl.includes('youtu.be')) {
      return idOrUrl;
    }
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
    ];
    for (const pattern of patterns) {
      const match = idOrUrl.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    return idOrUrl;
  };

  const finalVideoId = extractVideoId(videoId);
  const youtubeDomain = usePrivacyMode ? 'www.youtube-nocookie.com' : 'www.youtube.com';
  const embedUrl = `https://${youtubeDomain}/embed/${finalVideoId}?enablejsapi=1&origin=${window.location.origin}`;

  return (
    <div className="youtube-embed-container">
      <GatedFrame
        src={embedUrl}
        category="advertisement"
        placeholder={<div style={{ width, height, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', border: '1px solid #ddd' }}>Accept advertisement cookies to play this video</div>}
        width={width}
        height={height}
        title={title}
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="youtube-embed"
      />
    </div>
  );
}

export function extractYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}
