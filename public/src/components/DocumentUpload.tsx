import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Camera, Upload, X, CheckCircle2, AlertCircle, Loader2, FileText, Eye } from 'lucide-react';
import { toast } from 'sonner';
import CameraCapture from './CameraCapture';

interface DocumentUploadProps {
  documentType: 'aadhaar_front' | 'aadhaar_back' | 'pan_card' | 'business_proof' | 'photo';
  label: string;
  description: string;
  onUploadComplete: (documentType: string, fileUrl: string) => void;
  existingDocument?: {
    id?: number;
    url: string;
    status: 'pending' | 'verified' | 'rejected';
    rejectionReason?: string;
  };
}

export default function DocumentUpload({
  documentType,
  label,
  description,
  onUploadComplete,
  existingDocument,
}: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(existingDocument?.url || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load existing document preview when existingDocument changes
  useEffect(() => {
    if (existingDocument?.id) {
      const token = localStorage.getItem('token');
      setPreviewUrl(`/api/eko/documents/${existingDocument.id}?token=${token}`);
    } else if (existingDocument?.url) {
      setPreviewUrl(existingDocument.url);
    }
  }, [existingDocument?.id, existingDocument?.url]);

  const handleFileSelect = async (file: File) => {
    // Validate file
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    await uploadDocument(file);
  };

  const uploadDocument = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', documentType);

      const token = localStorage.getItem('token');
      const response = await fetch('/api/eko/upload-document', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setPreviewUrl(data.data.fileUrl);
        onUploadComplete(documentType, data.data.fileUrl);
        
        // Show success toast with verification status
        if (data.data.status === 'verified') {
          toast.success(`${label} uploaded and verified successfully! ✓`);
        } else {
          toast.success(`${label} uploaded successfully!`);
        }
      } else {
        const errorMsg = data.error || data.message || 'Upload failed. Please try again.';
        toast.error(errorMsg);
      }
    } catch (error) {
      console.error('Upload error:', error);
      const errorMsg = error instanceof Error ? error.message : 'Failed to upload document. Please check your connection.';
      toast.error(errorMsg);
    } finally {
      setUploading(false);
    }
  };

  const handleCameraCapture = async (imageData: string) => {
    setShowCamera(false);
    
    // Convert base64 to blob
    const response = await fetch(imageData);
    const blob = await response.blob();
    const file = new File([blob], `${documentType}_${Date.now()}.jpg`, { type: 'image/jpeg' });
    
    await uploadDocument(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getStatusBadge = () => {
    if (!existingDocument) return null;

    switch (existingDocument.status) {
      case 'verified':
        return (
          <Badge variant="default" className="bg-green-500">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Verified
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="destructive">
            <AlertCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="secondary">
            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
            Pending
          </Badge>
        );
    }
  };

  return (
    <>
      <Card>
        <CardContent className="p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-semibold">{label}</Label>
                <p className="text-xs text-muted-foreground mt-1">{description}</p>
              </div>
              {getStatusBadge()}
            </div>

            {existingDocument?.status === 'rejected' && existingDocument.rejectionReason && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                <p className="text-xs text-destructive">
                  <strong>Rejection Reason:</strong> {existingDocument.rejectionReason}
                </p>
              </div>
            )}

            {previewUrl ? (
              <div className="space-y-2">
                <div className="relative">
                  <img
                    src={previewUrl}
                    alt={label}
                    className="w-full h-48 object-cover rounded-lg border border-border"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={handleRemove}
                    disabled={uploading}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => window.open(previewUrl, '_blank')}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Full Size
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Replace
                  </Button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground mb-4">No document uploaded</p>
                <div className="flex gap-2 justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCamera(true)}
                    disabled={uploading}
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Take Photo
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload File
                  </Button>
                </div>
              </div>
            )}

            {uploading && (
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading document...
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileInputChange}
            />
          </div>
        </CardContent>
      </Card>

      {showCamera && (
        <div className="fixed inset-0 bg-background/95 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl">
            <CameraCapture
              onCapture={handleCameraCapture}
              onClose={() => setShowCamera(false)}
              title="Capture Document"
              guidanceText="Position the document within the frame and ensure it's clearly visible"
            />
          </div>
        </div>
      )}
    </>
  );
}
