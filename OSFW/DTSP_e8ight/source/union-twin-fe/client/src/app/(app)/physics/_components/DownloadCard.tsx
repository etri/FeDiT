'use client';

import { useState } from 'react';

import { toast } from '@e8ight/ui/components/ui/sonner';
import { Download, FileArchive } from 'lucide-react';

import { getDownloadFiles, getLogicalFilesUFID } from '@/apis/ndxpro';
import { PendingButton } from '@/components/ui/PendingButton';

const FILENAME = 'DTEditor.zip';

export function DownloadCard() {
  const [progress, setProgress] = useState<number | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  async function handleDownload() {
    try {
      setIsDownloading(true);

      const ufidData = await getLogicalFilesUFID(FILENAME);

      const ufid = ufidData?.list[0]?.ufId;
      if (!ufid) {
        throw new Error('File not found');
      }

      const response = await getDownloadFiles(ufid, {
        onDownloadProgress: (progressEvent: {
          total?: number;
          loaded: number;
        }) => {
          if (!progressEvent.total) {
            return;
          }
          setProgress(
            Math.min(
              100,
              Math.round((progressEvent.loaded * 100) / progressEvent.total),
            ),
          );
        },
      });

      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', FILENAME);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Failed to download the file', error);
      toast.error(
        '파일을 다운로드하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      );
    } finally {
      setIsDownloading(false);
      setProgress(null);
    }
  }

  return (
    <div>
      <div className="border-border flex items-center justify-center rounded-lg border p-7">
        <FileArchive className="size-[60px]" />
      </div>
      <PendingButton
        type="button"
        onClick={handleDownload}
        className="mt-3 flex w-full items-center gap-1 tabular-nums"
        pending={isDownloading && progress === null}
        disabled={progress !== null}
      >
        <Download className="size-4" />
        {progress === null ? '사용하기' : `다운로드 중 ${progress}%`}
      </PendingButton>
    </div>
  );
}
