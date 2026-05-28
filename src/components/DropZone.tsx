import { Upload, Image as ImageIcon } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useCallback, useState } from 'react';

interface DropZoneProps {
  onFileSelect: (file: File) => void;
}

export default function DropZone({ onFileSelect }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto"
    >
      <label
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`
          relative flex flex-col items-center justify-center w-full h-64 
          border-2 border-dashed rounded-xl transition-all duration-300 cursor-pointer
          ${isDragging 
            ? 'border-ink bg-ink/5' 
            : 'border-ink/20 hover:border-ink/40 bg-white/50'
          }
        `}
        id="drop-zone-label"
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <motion.div
            animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
            className="mb-4 text-ink/60"
          >
            {isDragging ? <ImageIcon size={48} /> : <Upload size={48} />}
          </motion.div>
          <p className="mb-2 text-sm text-ink font-medium">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-ink/50 uppercase tracking-widest">
            JPG, JPEG, PNG, WEBP (MAX 20MB)
          </p>
        </div>
        <input 
          id="file-upload" 
          type="file" 
          className="hidden" 
          accept="image/*"
          onChange={handleChange}
        />
      </label>
    </motion.div>
  );
}
