import { Download, FileArchive, CheckCircle2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DownloadPage() {
  const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '');
  
  // Compressed version
  const compressedFileName = `bank-mitro-compressed-${timestamp}.zip`;
  const compressedUrl = '/api/download-compressed-project';
  const compressedSize = '~15-20 MB';
  
  // Full uncompressed version
  const fullFileName = `bank-mitro-full-project-${timestamp}.zip`;
  const fullUrl = '/api/download-full-project';
  const fullSize = '~80-100 MB';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-amber-50">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-amber-600 rounded-2xl mb-6">
              <Package className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-amber-600 bg-clip-text text-transparent">
              Bank Mitro Deployment Package
            </h1>
            <p className="text-lg text-muted-foreground">
              Complete production-ready application with all source code and documentation
            </p>
          </div>

          {/* Download Options */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Compressed Download */}
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileArchive className="w-5 h-5 text-blue-600" />
                  Compressed Package
                </CardTitle>
                <CardDescription>
                  Optimized for faster download
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* File Info */}
                <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium">File Size:</span>
                    <span className="text-xs text-muted-foreground">{compressedSize}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium">Compression:</span>
                    <span className="text-xs text-green-600 font-semibold">Maximum (Level 9)</span>
                  </div>
                </div>

                {/* Download Button */}
                <a href={compressedUrl} download={compressedFileName}>
                  <Button size="lg" className="w-full bg-gradient-to-r from-blue-600 to-amber-600 hover:from-blue-700 hover:to-amber-700">
                    <Download className="w-5 h-5 mr-2" />
                    Download Compressed
                  </Button>
                </a>

                <p className="text-xs text-muted-foreground text-center">
                  Recommended for most users
                </p>
              </CardContent>
            </Card>

            {/* Full Uncompressed Download */}
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  Full Package
                </CardTitle>
                <CardDescription>
                  Complete project without compression
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* File Info */}
                <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium">File Size:</span>
                    <span className="text-xs text-muted-foreground">{fullSize}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium">Compression:</span>
                    <span className="text-xs text-blue-600 font-semibold">None (Store Only)</span>
                  </div>
                </div>

                {/* Download Button */}
                <a href={fullUrl} download={fullFileName}>
                  <Button size="lg" variant="outline" className="w-full border-2 border-primary hover:bg-primary hover:text-primary-foreground">
                    <Download className="w-5 h-5 mr-2" />
                    Download Full
                  </Button>
                </a>

                <p className="text-xs text-muted-foreground text-center">
                  Faster extraction, larger download
                </p>
              </CardContent>
            </Card>
          </div>

          {/* What's Included Card */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>What's Included</CardTitle>
              <CardDescription>
                Version 1.0.0 • Production Build • VPS Ready • Generated February 24, 2026
              </CardDescription>
            </CardHeader>
            <CardContent>

              {/* What's Included */}
              <div className="pt-4 border-t">
                <h3 className="font-semibold mb-3">What's Included:</h3>
                <div className="grid gap-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Production build included (dist/ folder)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Complete source code (500+ files)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Database migrations (13 files)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">131 documentation files</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Deployment configurations (Nginx, PM2)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Automated deployment scripts</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">113 API endpoints</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">40+ UI components</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Start */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Start</CardTitle>
              <CardDescription>Extract and deploy in 3 simple steps</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Extract Package</h4>
                    <code className="text-sm bg-muted px-2 py-1 rounded block">
                      unzip {compressedFileName}
                    </code>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Upload to Server</h4>
                    <code className="text-sm bg-muted px-2 py-1 rounded block">
                      scp -r . user@server:/var/www/bank-mitro/
                    </code>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Run Deployment</h4>
                    <code className="text-sm bg-muted px-2 py-1 rounded block">
                      bash deployment/deploy.sh
                    </code>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>📚 Documentation:</strong> See <code className="bg-white px-1 rounded">QUICK_START_DEPLOYMENT.md</code> for detailed instructions
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Note */}
          <div className="mt-8 text-center text-sm text-muted-foreground">
            <p>✅ Production build included • Package excludes: node_modules, .git, .cache (run npm install after extraction)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
