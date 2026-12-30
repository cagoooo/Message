"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus, X, Loader2 } from "lucide-react";
import {
  processImage,
  formatBytes,
  type ProcessedImage,
} from "@/lib/image-processor";
import { useToast } from "@/hooks/use-toast";

interface ImageUploadProps {
  value: ProcessedImage | null;
  onChange: (image: ProcessedImage | null) => void;
  disabled?: boolean;
}

export function ImageUpload({ value, onChange, disabled }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  const handlePick = () => inputRef.current?.click();

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);
    try {
      const processed = await processImage(file);
      onChange(processed);
      toast({
        title: "截圖附好了",
        description: `原始 ${formatBytes(processed.originalSizeBytes)} → 壓縮後 ${formatBytes(processed.sizeBytes)}（${processed.width}×${processed.height}）`,
        variant: "success",
      });
    } catch (err) {
      console.error("[ImageUpload] processImage failed", err);
      toast({
        variant: "destructive",
        title: "圖片處理失敗",
        description: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setProcessing(false);
      // 清空 input value，讓使用者可以再次選同一個檔案
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  if (value) {
    return (
      <div className="flex items-center gap-4 rounded-2xl bg-muted p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={value.dataUrl}
          alt="已附上的對話截圖"
          className="max-h-28 max-w-[9rem] rounded-lg border border-border"
        />
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-foreground">截圖附好了</p>
          <p className="text-sm text-muted-foreground">
            小幫手會直接看圖，大小 {formatBytes(value.sizeBytes)}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          onClick={() => onChange(null)}
          disabled={disabled}
          className="h-11 shrink-0 text-base"
          aria-label="移除截圖"
        >
          <X aria-hidden />
          移除
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFile}
        className="hidden"
        aria-label="選擇對話截圖"
      />
      <Button
        type="button"
        variant="outline"
        onClick={handlePick}
        disabled={disabled || processing}
        className="btn-quiet"
      >
        {processing ? <Loader2 className="animate-spin" aria-hidden /> : <ImagePlus aria-hidden />}
        {processing ? "處理中" : "附上對話截圖"}
      </Button>
      <p className="text-sm text-muted-foreground">JPG、PNG、WebP 都可以，最大 10 MB</p>
    </div>
  );
}
