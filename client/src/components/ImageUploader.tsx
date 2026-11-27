'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, X, CheckCircle2, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'sonner';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  allowUrlInput?: boolean;
  label?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  allowUrlInput = false,
  label = 'Service Image',
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [useUrlMode, setUseUrlMode] = useState(!value.startsWith('data:') && !value.includes('blob:') && allowUrlInput);
  const [urlInput, setUrlInput] = useState(value);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB.');
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading('Uploading image...');

    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.url) {
        onChange(res.data.url);
        setUrlInput(res.data.url);
        toast.success('Image uploaded successfully!', { id: toastId });
      } else {
        throw new Error('Upload did not return image URL');
      }
    } catch (err: any) {
      // Local preview fallback if upload endpoint has issue
      const localUrl = URL.createObjectURL(file);
      onChange(localUrl);
      toast.info('Using local image preview', { id: toastId });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUrlSubmit = () => {
    if (!urlInput.trim()) return;
    onChange(urlInput.trim());
    toast.success('Image URL applied');
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-semibold text-slate-700">{label}</label>
        {allowUrlInput && (
          <button
            type="button"
            onClick={() => setUseUrlMode(!useUrlMode)}
            className="text-xs text-salon-600 hover:text-salon-700 font-medium underline"
          >
            {useUrlMode ? 'Switch to File Upload' : 'Use Image URL'}
          </button>
        )}
      </div>

      {useUrlMode && allowUrlInput ? (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-salon-500"
          />
          <button
            type="button"
            onClick={handleUrlSubmit}
            className="px-4 py-2 bg-salon-600 text-white rounded-xl text-sm font-medium hover:bg-salon-700 transition"
          >
            Apply
          </button>
        </div>
      ) : (
        <div
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition ${
            value ? 'border-salon-300 bg-salon-50/30' : 'border-slate-200 hover:border-salon-400 bg-slate-50/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
          />

          {isUploading ? (
            <div className="py-6 flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 text-salon-600 animate-spin" />
              <p className="text-sm text-slate-600 font-medium">Uploading to cloud...</p>
            </div>
          ) : value ? (
            <div className="relative group">
              <img
                src={value}
                alt="Uploaded preview"
                className="w-full h-44 object-cover rounded-xl shadow-sm"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition rounded-xl flex items-center justify-center gap-2 text-white text-xs font-medium">
                <UploadCloud className="w-4 h-4" /> Click to change image
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange('');
                  setUrlInput('');
                }}
                className="absolute top-2 right-2 p-1.5 bg-white/90 text-red-600 rounded-full shadow hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="py-6 flex flex-col items-center gap-2 text-slate-500">
              <div className="p-3 bg-white rounded-full shadow-sm text-salon-600">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-700">
                Click to browse or drop image here
              </p>
              <p className="text-xs text-slate-400">PNG, JPG, or WebP up to 5MB</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
