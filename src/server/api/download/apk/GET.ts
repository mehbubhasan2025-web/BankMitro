import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';

export default async function handler(req: Request, res: Response) {
  try {
    // Path to the APK file (if it exists)
    const apkPath = path.join(process.cwd(), 'public', 'BankMitro.apk');

    // Check if APK file exists
    if (!fs.existsSync(apkPath)) {
      return res.status(404).json({
        error: 'APK not found',
        message: 'The APK file is not available yet. Please build the Android app first.',
        instructions: [
          'Run: npm run build:pwa',
          'Run: npx cap sync android',
          'Build APK in Android Studio',
          'Copy APK to public/BankMitro.apk',
        ],
      });
    }

    // Get file stats
    const stats = fs.statSync(apkPath);
    const fileSize = stats.size;

    // Set headers for APK download
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="BankMitro.apk"');
    res.setHeader('Content-Length', fileSize.toString());
    res.setHeader('Cache-Control', 'no-cache');

    // Stream the file
    const fileStream = fs.createReadStream(apkPath);
    fileStream.pipe(res);

    fileStream.on('error', (error) => {
      console.error('Error streaming APK:', error);
      if (!res.headersSent) {
        res.status(500).json({
          error: 'Download failed',
          message: 'Failed to stream APK file',
        });
      }
    });
  } catch (error) {
    console.error('APK download error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to process APK download request',
    });
  }
}
