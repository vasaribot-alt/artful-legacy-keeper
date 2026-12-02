import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ArtworkImageDropzoneProps {
  onFiles: (files: File[]) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

const imageFileName = /\.(avif|gif|heic|heif|jpe?g|png|tiff?|webp)$/i;

export function ArtworkImageDropzone({
  onFiles,
  label = "Drop photos here or click to browse",
  description = "Add one or several image files.",
  disabled = false,
  className,
}: ArtworkImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const [dragActive, setDragActive] = useState(false);

  const acceptFiles = (files: File[]) => {
    const images = files.filter((file) => file.type.startsWith("image/") || imageFileName.test(file.name));
    if (images.length === 0) {
      if (files.length > 0) toast.error("Drop image files only");
      return;
    }
    if (images.length < files.length) toast.error("Non-image files were skipped");
    onFiles(images);
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (disabled) return;
    dragDepthRef.current += 1;
    setDragActive(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragActive(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setDragActive(false);
    if (!disabled) acceptFiles(Array.from(event.dataTransfer.files));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    inputRef.current?.click();
  };

  return (
    <>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-disabled={disabled}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex w-full cursor-pointer items-center justify-center gap-3 rounded-sm border-2 border-dashed border-border bg-secondary/20 px-4 py-4 text-left transition-colors hover:border-foreground/40 hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          dragActive && "border-foreground bg-accent",
          disabled && "cursor-not-allowed opacity-50",
          className,
        )}
      >
        <ImagePlus className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <div>
          <p className="text-sm font-medium">{label}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        disabled={disabled}
        className="hidden"
        aria-label="Choose artwork photos"
        onChange={(event) => {
          acceptFiles(Array.from(event.target.files || []));
          event.target.value = "";
        }}
      />
    </>
  );
}
