import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Download, Folder, FileText, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface FileItem {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  children?: FileItem[];
}

export default function ProjectDownload() {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['/']));
  const [downloading, setDownloading] = useState<Set<string>>(new Set());
  const [downloadingZip, setDownloadingZip] = useState(false);

  const projectStructure: FileItem[] = [
    {
      name: 'src',
      path: '/src',
      type: 'directory',
      children: [
        {
          name: 'pages',
          path: '/src/pages',
          type: 'directory',
          children: [
            { name: 'super-admin', path: '/src/pages/super-admin', type: 'directory' },
            { name: 'admin', path: '/src/pages/admin', type: 'directory' },
            { name: 'distributor', path: '/src/pages/distributor', type: 'directory' },
            { name: 'retailer', path: '/src/pages/retailer', type: 'directory' },
            { name: 'aeps-onboarding.tsx', path: '/src/pages/aeps-onboarding.tsx', type: 'file' },
            { name: 'login.tsx', path: '/src/pages/login.tsx', type: 'file' },
          ],
        },
        {
          name: 'server',
          path: '/src/server',
          type: 'directory',
          children: [
            { name: 'api', path: '/src/server/api', type: 'directory' },
            { name: 'db', path: '/src/server/db', type: 'directory' },
          ],
        },
        {
          name: 'components',
          path: '/src/components',
          type: 'directory',
          children: [
            { name: 'ui', path: '/src/components/ui', type: 'directory' },
          ],
        },
        { name: 'layouts', path: '/src/layouts', type: 'directory' },
        { name: 'lib', path: '/src/lib', type: 'directory' },
        { name: 'styles', path: '/src/styles', type: 'directory' },
      ],
    },
    {
      name: 'docs',
      path: '/docs',
      type: 'directory',
      children: [
        { name: 'WALLET_AND_AEPS_UPDATES.md', path: '/docs/WALLET_AND_AEPS_UPDATES.md', type: 'file' },
        { name: 'FINAL_3_REQUIREMENTS_COMPLETE.md', path: '/docs/FINAL_3_REQUIREMENTS_COMPLETE.md', type: 'file' },
      ],
    },
    {
      name: 'deployment',
      path: '/deployment',
      type: 'directory',
      children: [
        { name: 'deploy.sh', path: '/deployment/deploy.sh', type: 'file' },
        { name: 'ecosystem.config.cjs', path: '/deployment/ecosystem.config.cjs', type: 'file' },
        { name: 'nginx.conf', path: '/deployment/nginx.conf', type: 'file' },
      ],
    },
    { name: 'package.json', path: '/package.json', type: 'file' },
    { name: '.env.example', path: '/.env.example', type: 'file' },
    { name: 'README.md', path: '/README.md', type: 'file' },
  ];

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedFolders(newExpanded);
  };

  const handleDownloadZip = async () => {
    try {
      setDownloadingZip(true);
      toast.info('Creating ZIP archive... This may take a moment.');
      
      const response = await fetch('/api/download-project-zip');
      
      if (!response.ok) {
        throw new Error('Download failed');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      // Get filename from Content-Disposition header
      const contentDisposition = response.headers.get('Content-Disposition');
      const filenameMatch = contentDisposition?.match(/filename="(.+)"/);
      const filename = filenameMatch ? filenameMatch[1] : 'bank-mitro-project.zip';
      
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success(`Downloaded: ${filename}`);
    } catch (error) {
      toast.error('Failed to download ZIP file');
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleDownloadFile = async (filePath: string, fileName: string) => {
    try {
      setDownloading(new Set(downloading).add(filePath));
      
      // Create a download link
      const response = await fetch(`/api/download-file?path=${encodeURIComponent(filePath)}`);
      
      if (!response.ok) {
        throw new Error('Download failed');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success(`Downloaded: ${fileName}`);
    } catch (error) {
      toast.error(`Failed to download: ${fileName}`);
    } finally {
      const newDownloading = new Set(downloading);
      newDownloading.delete(filePath);
      setDownloading(newDownloading);
    }
  };

  const renderFileTree = (items: FileItem[], level: number = 0) => {
    return items.map((item) => {
      const isExpanded = expandedFolders.has(item.path);
      const isDownloading = downloading.has(item.path);
      const matchesSearch = searchTerm === '' || 
        item.name.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch && item.type === 'file') return null;

      return (
        <div key={item.path} className="space-y-1">
          <div
            className={`flex items-center gap-2 py-1.5 px-2 rounded hover:bg-muted cursor-pointer transition-colors`}
            style={{ paddingLeft: `${level * 20 + 8}px` }}
          >
            {item.type === 'directory' ? (
              <>
                <Folder
                  className="h-4 w-4 text-blue-500 flex-shrink-0"
                  onClick={() => toggleFolder(item.path)}
                />
                <span
                  className="flex-1 text-sm font-medium"
                  onClick={() => toggleFolder(item.path)}
                >
                  {item.name}
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {item.children?.length || 0} items
                </Badge>
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 text-gray-500 flex-shrink-0" />
                <span className="flex-1 text-sm">{item.name}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDownloadFile(item.path, item.name)}
                  disabled={isDownloading}
                  className="h-7 px-2"
                >
                  {isDownloading ? (
                    <div className="h-3 w-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Download className="h-3 w-3" />
                  )}
                </Button>
              </>
            )}
          </div>
          {item.type === 'directory' && isExpanded && item.children && (
            <div className="space-y-1">
              {renderFileTree(item.children, level + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Bank Mitro - Project Files
          </h1>
          <p className="text-muted-foreground">
            Download individual project files without compression
          </p>
        </div>

        {/* Download Full Project Button */}
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">Download Complete Project</h2>
                <p className="text-blue-100">
                  Get the entire project in a single ZIP file (~5-10 MB)
                </p>
                <div className="flex items-center gap-4 text-sm text-blue-100">
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" />
                    All source files
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" />
                    Documentation
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" />
                    Deployment scripts
                  </div>
                </div>
              </div>
              <Button
                size="lg"
                onClick={handleDownloadZip}
                disabled={downloadingZip}
                className="bg-white text-blue-600 hover:bg-blue-50 font-bold px-8 py-6 text-lg h-auto"
              >
                {downloadingZip ? (
                  <>
                    <div className="h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2" />
                    Creating ZIP...
                  </>
                ) : (
                  <>
                    <Download className="h-6 w-6 mr-2" />
                    Download ZIP
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                Latest Updates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                ✅ Wallet mobile search
                <br />
                ✅ AEPS OTP functionality
                <br />
                ✅ Message cards optimized
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-500" />
                Project Info
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Version: 1.0.0
                <br />
                Build: Production Ready
                <br />
                Date: Feb 20, 2026
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-orange-500" />
                Quick Links
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <Button
                  variant="link"
                  className="h-auto p-0 text-xs"
                  onClick={() => window.open('https://github.com', '_blank')}
                >
                  View on GitHub
                </Button>
                <br />
                <Button
                  variant="link"
                  className="h-auto p-0 text-xs"
                  onClick={() => window.open('/docs/WALLET_AND_AEPS_UPDATES.md', '_blank')}
                >
                  Documentation
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* File Browser */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Folder className="h-5 w-5 text-blue-500" />
              Project Files
            </CardTitle>
            <CardDescription>
              Click on any file to download it individually
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search files..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* File Tree */}
            <div className="border rounded-lg p-4 max-h-[600px] overflow-y-auto">
              {renderFileTree(projectStructure)}
            </div>

            {/* Instructions */}
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <h3 className="text-sm font-semibold">How to Use:</h3>
              <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                <li>Click on folder names to expand/collapse</li>
                <li>Click the download icon next to any file to download it</li>
                <li>Use the search box to find specific files</li>
                <li>All files are downloaded in their original format</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Deployment Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Deployment Instructions</CardTitle>
            <CardDescription>
              Follow these steps to deploy the project
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Download Files</h4>
                  <p className="text-xs text-muted-foreground">
                    Download the files you need from the file browser above
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Upload to Server</h4>
                  <p className="text-xs text-muted-foreground">
                    Upload files to your server via FTP, SSH, or your hosting panel
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Install Dependencies</h4>
                  <p className="text-xs text-muted-foreground">
                    Run: <code className="bg-muted px-1 rounded">npm install</code>
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                  4
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Build & Deploy</h4>
                  <p className="text-xs text-muted-foreground">
                    Run: <code className="bg-muted px-1 rounded">npm run build</code> then{' '}
                    <code className="bg-muted px-1 rounded">pm2 restart ecosystem.config.cjs</code>
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
