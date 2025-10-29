import React, { useState, useRef } from 'react';
import { supabase } from '../../../lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { 
  Upload, 
  Image as ImageIcon, 
  Palette, 
  Eye,
  X,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

export default function BrandingConfiguration({ configuration, company, onUpdate }) {
  const [uploading, setUploading] = useState({});
  const [uploadError, setUploadError] = useState(null);
  const logoInputRef = useRef(null);
  const logoDarkInputRef = useRef(null);
  const faviconInputRef = useRef(null);

  const handleFileUpload = async (file, type) => {
    if (!file || !company?.id) return;

    // Validate file
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (type === 'favicon') {
      validTypes?.push('image/x-icon');
    }

    if (!validTypes?.includes(file?.type)) {
      setUploadError(`Invalid file type for ${type}. Please use JPG, PNG, WebP${type === 'favicon' ? ', ICO' : ''} or SVG.`);
      return;
    }

    if (file?.size > 5 * 1024 * 1024) {
      setUploadError('File size must be less than 5MB');
      return;
    }

    setUploading(prev => ({ ...prev, [type]: true }));
    setUploadError(null);

    try {
      // Create file path
      const fileExt = file?.name?.split('.')?.pop();
      const fileName = `${type}-${Date.now()}.${fileExt}`;
      const filePath = `${company?.id}/${fileName}`;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase?.storage?.from('platform-branding')?.upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase?.storage?.from('platform-branding')?.getPublicUrl(filePath);

      if (!urlData?.publicUrl) {
        throw new Error('Failed to get public URL');
      }

      // Update configuration
      const urlField = type === 'logo' ? 'logo_url' 
        : type === 'logo_dark' ? 'logo_dark_url' : 'favicon_url';

      onUpdate?.({
        [urlField]: urlData?.publicUrl
      });

    } catch (error) {
      setUploadError(`Upload failed: ${error?.message || 'Unknown error'}`);
    } finally {
      setUploading(prev => ({ ...prev, [type]: false }));
    }
  };

  const removeImage = async (type) => {
    const urlField = type === 'logo' ? 'logo_url' 
      : type === 'logo_dark' ? 'logo_dark_url' : 'favicon_url';

    // Extract file path from URL
    const currentUrl = configuration?.[urlField];
    if (currentUrl) {
      try {
        const urlParts = currentUrl?.split('/');
        const fileName = urlParts?.[urlParts?.length - 1];
        const filePath = `${company?.id}/${fileName}`;

        // Delete from storage
        await supabase?.storage?.from('platform-branding')?.remove([filePath]);
      } catch (error) {
        console.error('Error removing file:', error);
      }
    }

    // Update configuration
    onUpdate?.({
      [urlField]: null
    });
  };

  const ImageUploadCard = ({ title, description, type, currentUrl, inputRef }) => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <ImageIcon className="w-5 h-5" />
          <span>{title}</span>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Image Preview */}
        {currentUrl && (
          <div className="relative">
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 bg-gray-50">
              <img 
                src={currentUrl} 
                alt={title}
                className="max-h-32 max-w-full mx-auto object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => removeImage(type)}
              className="absolute top-2 right-2 p-1"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Upload Area */}
        <div 
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors
            ${uploading?.[type] ? 'border-blue-300 bg-blue-50' : 'border-gray-300 hover:border-gray-400 cursor-pointer'}
          `}
          onClick={() => !uploading?.[type] && inputRef?.current?.click()}
        >
          {uploading?.[type] ? (
            <div className="flex flex-col items-center space-y-2">
              <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
              <span className="text-sm text-blue-600">Uploading...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-2">
              <Upload className="w-8 h-8 text-gray-400" />
              <div className="text-sm text-gray-600">
                <span className="font-medium text-blue-600 hover:text-blue-500">
                  Click to upload
                </span>
                <span> or drag and drop</span>
              </div>
              <span className="text-xs text-gray-500">
                PNG, JPG, WebP, SVG{type === 'favicon' ? ', ICO' : ''} up to 5MB
              </span>
            </div>
          )}
        </div>

        {/* Hidden File Input */}
        <input
          ref={inputRef}
          type="file"
          accept={`image/*${type === 'favicon' ? ',.ico' : ''}`}
          onChange={(e) => {
            const file = e?.target?.files?.[0];
            if (file) {
              handleFileUpload(file, type);
            }
          }}
          className="hidden"
        />
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Upload Error */}
      {uploadError && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <div className="ml-3">
              <p className="text-sm text-red-800">{uploadError}</p>
            </div>
          </div>
        </div>
      )}
      {/* Brand Identity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Palette className="w-5 h-5" />
            <span>Brand Identity</span>
          </CardTitle>
          <CardDescription>
            Configure your platform's visual identity and branding elements
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand Name
              </label>
              <Input
                value={configuration?.brand_name || ''}
                onChange={(e) => onUpdate?.({ brand_name: e?.target?.value })}
                placeholder="Enter your brand name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Primary Brand Color
              </label>
              <div className="flex items-center space-x-2">
                <Input
                  type="color"
                  value={configuration?.brand_color || '#2563eb'}
                  onChange={(e) => onUpdate?.({ brand_color: e?.target?.value })}
                  className="w-12 h-10 p-1 rounded"
                />
                <Input
                  value={configuration?.brand_color || '#2563eb'}
                  onChange={(e) => onUpdate?.({ brand_color: e?.target?.value })}
                  placeholder="#2563eb"
                />
              </div>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Secondary Color
              </label>
              <div className="flex items-center space-x-2">
                <Input
                  type="color"
                  value={configuration?.secondary_color || '#64748b'}
                  onChange={(e) => onUpdate?.({ secondary_color: e?.target?.value })}
                  className="w-12 h-10 p-1 rounded"
                />
                <Input
                  value={configuration?.secondary_color || '#64748b'}
                  onChange={(e) => onUpdate?.({ secondary_color: e?.target?.value })}
                  placeholder="#64748b"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Logo Upload */}
      <div className="grid lg:grid-cols-3 gap-6">
        <ImageUploadCard
          title="Primary Logo"
          description="Main logo for light backgrounds (recommended: 200x60px)"
          type="logo"
          currentUrl={configuration?.logo_url}
          inputRef={logoInputRef}
        />

        <ImageUploadCard
          title="Dark Mode Logo"
          description="Logo for dark backgrounds (optional)"
          type="logo_dark"
          currentUrl={configuration?.logo_dark_url}
          inputRef={logoDarkInputRef}
        />

        <ImageUploadCard
          title="Favicon"
          description="Browser tab icon (16x16px, 32x32px)"
          type="favicon"
          currentUrl={configuration?.favicon_url}
          inputRef={faviconInputRef}
        />
      </div>
      {/* Brand Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Eye className="w-5 h-5" />
            <span>Brand Preview</span>
          </CardTitle>
          <CardDescription>
            Preview how your branding will appear across the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Header Preview */}
          <div className="border rounded-lg overflow-hidden">
            <div 
              className="px-6 py-4 flex items-center justify-between"
              style={{ backgroundColor: configuration?.brand_color || '#2563eb' }}
            >
              <div className="flex items-center space-x-3">
                {configuration?.logo_url ? (
                  <img 
                    src={configuration?.logo_url} 
                    alt="Logo"
                    className="h-8 object-contain"
                  />
                ) : (
                  <div className="w-8 h-8 bg-white/20 rounded flex items-center justify-center">
                    <ImageIcon className="w-4 h-4 text-white" />
                  </div>
                )}
                <span className="text-white font-semibold">
                  {configuration?.brand_name || 'sistemax.pro ECO-SISTEMA on demand'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-white/20 rounded-full"></div>
                <span className="text-white text-sm">User Menu</span>
              </div>
            </div>
            <div className="px-6 py-3 bg-gray-50 text-sm text-gray-600">
              Platform Header Preview
            </div>
          </div>

          {/* Card Preview */}
          <div className="border rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b">
              <h3 className="font-semibold text-gray-900">Sample Dashboard Card</h3>
              <p className="text-gray-600 text-sm">This shows how cards will appear with your branding</p>
            </div>
            <div className="px-6 py-4 space-y-3">
              <div 
                className="inline-flex items-center px-3 py-1 rounded-full text-white text-sm"
                style={{ backgroundColor: configuration?.brand_color || '#2563eb' }}
              >
                Active Status
              </div>
              <div 
                className="inline-flex items-center px-3 py-1 rounded-full text-sm ml-2"
                style={{ 
                  backgroundColor: configuration?.secondary_color + '20' || '#64748b20',
                  color: configuration?.secondary_color || '#64748b'
                }}
              >
                Secondary Badge
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}