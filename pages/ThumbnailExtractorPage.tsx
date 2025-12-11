import React, { useState } from "react";
import { FiDownload, FiCopy, FiCheck } from "react-icons/fi";

interface ThumbnailQuality {
  label: string;
  key: string;
  url: string;
}

const ThumbnailExtractorPage: React.FC = () => {
  const [videoUrl, setVideoUrl] = useState("");
  const [videoId, setVideoId] = useState("");
  const [thumbnails, setThumbnails] = useState<ThumbnailQuality[]>([]);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [error, setError] = useState("");

  const extractVideoId = (url: string): string | null => {
    // YouTube URL에서 Video ID 추출
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/v\/([a-zA-Z0-9_-]{11})/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }

    // 직접 Video ID를 입력한 경우 (11자리)
    if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
      return url;
    }

    return null;
  };

  const handleExtract = () => {
    setError("");
    const id = extractVideoId(videoUrl);

    if (!id) {
      setError("올바른 YouTube URL 또는 Video ID를 입력해주세요.");
      return;
    }

    setVideoId(id);

    const thumbnailQualities: ThumbnailQuality[] = [
      {
        label: "최고 화질 (1920x1080)",
        key: "maxresdefault",
        url: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
      },
      {
        label: "표준 화질 (640x480)",
        key: "sddefault",
        url: `https://img.youtube.com/vi/${id}/sddefault.jpg`,
      },
      {
        label: "고화질 (480x360)",
        key: "hqdefault",
        url: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
      },
      {
        label: "중간 화질 (320x180)",
        key: "mqdefault",
        url: `https://img.youtube.com/vi/${id}/mqdefault.jpg`,
      },
      {
        label: "기본 화질 (120x90)",
        key: "default",
        url: `https://img.youtube.com/vi/${id}/default.jpg`,
      },
    ];

    setThumbnails(thumbnailQualities);
  };

  const handleDownload = async (url: string, quality: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `youtube-thumbnail-${videoId}-${quality}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Download failed:", error);
      alert("다운로드에 실패했습니다.");
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🖼️ YouTube 썸네일 추출기
          </h1>
          <p className="text-lg text-gray-600">
            YouTube 영상의 썸네일을 다양한 화질로 추출하고 다운로드하세요
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                YouTube URL 또는 Video ID
              </label>
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleExtract()}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              onClick={handleExtract}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg"
            >
              썸네일 추출하기
            </button>
          </div>
        </div>

        {/* Thumbnails Grid */}
        {thumbnails.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">
              추출된 썸네일
            </h2>
            <div className="grid gap-6">
              {thumbnails.map((thumbnail) => (
                <div
                  key={thumbnail.key}
                  className="bg-white rounded-xl shadow-lg overflow-hidden"
                >
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      {thumbnail.label}
                    </h3>

                    {/* Thumbnail Image */}
                    <div className="mb-4 bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={thumbnail.url}
                        alt={thumbnail.label}
                        className="w-full h-auto"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          e.currentTarget.parentElement!.innerHTML =
                            '<div class="p-8 text-center text-gray-500">이 화질의 썸네일을 사용할 수 없습니다</div>';
                        }}
                      />
                    </div>

                    {/* URL Display */}
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <code className="text-sm text-gray-700 break-all">
                        {thumbnail.url}
                      </code>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <button
                        onClick={() =>
                          handleDownload(thumbnail.url, thumbnail.key)
                        }
                        className="flex-1 flex items-center justify-center gap-2 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        <FiDownload />
                        다운로드
                      </button>
                      <button
                        onClick={() => handleCopyUrl(thumbnail.url)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-colors ${
                          copiedUrl === thumbnail.url
                            ? "bg-green-500 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                      >
                        {copiedUrl === thumbnail.url ? (
                          <>
                            <FiCheck />
                            복사됨!
                          </>
                        ) : (
                          <>
                            <FiCopy />
                            URL 복사
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            💡 사용 방법
          </h3>
          <ul className="space-y-2 text-gray-700">
            <li>• YouTube 영상 URL을 입력하거나 Video ID를 직접 입력하세요</li>
            <li>• 다양한 화질의 썸네일이 자동으로 추출됩니다</li>
            <li>• 원하는 화질의 썸네일을 다운로드하거나 URL을 복사하세요</li>
            <li>
              • 일부 영상은 최고 화질(maxresdefault)을 제공하지 않을 수 있습니다
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ThumbnailExtractorPage;
