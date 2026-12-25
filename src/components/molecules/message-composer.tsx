'use client';

import { useState, useRef } from 'react';
import { Send, Paperclip, Smile, Mic, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { IconButton } from '@/components/atoms/icon-button';
import { uploadImageToCloudinary } from '@/lib/cloudinary';
import type { MessageAttachment } from '@/types';

export interface MessageComposerProps {
  onSend?: (message: string, attachment?: MessageAttachment) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export function MessageComposer({
  onSend,
  disabled = false,
  placeholder = 'Type a message...',
  className,
}: MessageComposerProps) {
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(file, 'friendspace/messages');
      const attachment: MessageAttachment = {
        id: `att-${Date.now()}`,
        name: file.name,
        size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        type: file.type.startsWith('image/') ? 'image' : 'other',
        url,
      };
      onSend?.(message.trim() || file.name, attachment);
      setMessage('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleSend = () => {
    if (message.trim()) {
      onSend?.(message);
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className={cn(
        'flex items-end gap-2 p-4 border-t border-gray-200 bg-white',
        className
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <IconButton
        icon={uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
        variant="ghost"
        tooltip="Attach image"
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled || uploading}
      />

      <div className="flex-1 flex flex-col gap-2">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm placeholder-gray-500 resize-none focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 disabled:bg-gray-50 disabled:text-gray-500"
        />
      </div>

      <IconButton
        icon={<Smile className="w-5 h-5" />}
        variant="ghost"
        tooltip="Emoji"
        disabled={disabled}
      />

      <IconButton
        icon={<Mic className="w-5 h-5" />}
        variant="ghost"
        tooltip="Voice message"
        disabled={disabled}
      />

      <IconButton
        icon={<Send className="w-5 h-5" />}
        variant="default"
        onClick={handleSend}
        disabled={disabled || !message.trim()}
        tooltip="Send message"
      />
    </div>
  );
}
