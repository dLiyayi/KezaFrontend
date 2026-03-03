"use client";
import { useState, useRef } from "react";
import { Upload, X, FileText, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  label: string;
  description?: string;
  accept?: string;
  maxSize?: number; // in MB
  onFileSelect: (file: File) => void;
  onRemove?: () => void;
  isUploading?: boolean;
  isUploaded?: boolean;
  fileName?: string;
  className?: string;
}

export function FileUpload({
  label,
  description,
  accept = ".pdf,.jpg,.jpeg,.png",
  maxSize = 10,
  onFileSelect,
  onRemove,
  isUploading,
  isUploaded,
  fileName,
  className,
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setError(null);
    if (file.size > maxSize * 1024 * 1024) {
      setError(`File size must be less than ${maxSize}MB`);
      return;
    }
    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      handleFile(e.target.files[0]);
    }
  };

  if (isUploaded && fileName) {
    return (
      <div className={cn("flex items-center gap-3 p-3 border rounded-lg bg-green-50 border-green-200", className)}>
        <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-green-800">{label}</p>
          <p className="text-xs text-green-600 truncate">{fileName}</p>
        </div>
        {onRemove && (
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={onRemove}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <p className="text-sm font-medium mb-2">{label}</p>
      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer",
          dragActive ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300",
          isUploading && "pointer-events-none opacity-60"
        )}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input ref={inputRef} type="file" accept={accept} onChange={handleChange} className="hidden" />
        {isUploading ? (
          <Loader2 className="h-8 w-8 mx-auto text-primary animate-spin" />
        ) : (
          <Upload className="h-8 w-8 mx-auto text-gray-400" />
        )}
        <p className="mt-2 text-sm text-gray-600">
          {isUploading ? "Uploading..." : "Drag & drop or click to upload"}
        </p>
        {description && <p className="text-xs text-gray-400 mt-1">{description}</p>}
        <p className="text-xs text-gray-400 mt-1">Max {maxSize}MB</p>
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
