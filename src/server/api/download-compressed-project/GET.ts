import type { Request, Response } from 'express';
import archiver from 'archiver';
import { promises as fs } from 'fs';
import path from 'path';

export default async function handler(req: Request, res: Response) {
  try {
    const projectRoot = process.cwd();
    const projectName = 'bank-mitro-compressed';
    const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const zipFilename = `${projectName}-${timestamp}.zip`;

    // Set response headers
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipFilename}"`);

    // Create archiver instance with maximum compression
    const archive = archiver('zip', {
      zlib: { level: 9 }, // Maximum compression
    });

    // Pipe archive to response
    archive.pipe(res);

    // Essential files and directories to include (optimized for size)
    const includePatterns = [
      'src',
      'deployment',
      'drizzle',
      'docs/QUICK_START.md',
      'docs/DEPLOYMENT_GUIDE.md',
      'docs/EKO_QUICK_SETUP.md',
      'docs/PRODUCTION_QUICK_START.md',
      'docs/README.md',
    ];

    // Root files to include
    const rootFiles = [
      'package.json',
      'package-lock.json',
      '.env.example',
      'README.md',
      'tsconfig.json',
      'vite.config.ts',
      'tailwind.config.ts',
      'postcss.config.js',
      'drizzle.config.ts',
      'bundle.js',
      'capacitor.config.ts',
    ];

    // Directories to exclude (to reduce size)
    const excludePatterns = [
      'node_modules',
      'dist',
      '.git',
      '.cache',
      'coverage',
      'tmp',
      '.next',
      'build',
      '.DS_Store',
      'Thumbs.db',
      'public/assets/uploads',
      'android',
      '*.log',
      '*.tar.gz',
      '*.zip',
    ];

    // Helper function to check if path should be excluded
    const shouldExclude = (filePath: string): boolean => {
      return excludePatterns.some((pattern) => {
        if (pattern.includes('*')) {
          const regex = new RegExp(pattern.replace(/\*/g, '.*'));
          return regex.test(filePath);
        }
        return filePath.includes(pattern);
      });
    };

    // Helper function to add directory recursively
    const addDirectory = async (dirPath: string, archivePath: string = '') => {
      try {
        const entries = await fs.readdir(dirPath, { withFileTypes: true });

        for (const entry of entries) {
          const fullPath = path.join(dirPath, entry.name);
          const relativePath = path.relative(projectRoot, fullPath);
          const archiveEntryPath = archivePath
            ? path.join(archivePath, entry.name)
            : entry.name;

          if (shouldExclude(relativePath)) {
            continue;
          }

          if (entry.isDirectory()) {
            await addDirectory(fullPath, archiveEntryPath);
          } else {
            archive.file(fullPath, { name: archiveEntryPath });
          }
        }
      } catch (error) {
        console.error(`Error reading directory ${dirPath}:`, error);
      }
    };

    // Add included directories
    for (const pattern of includePatterns) {
      const fullPath = path.join(projectRoot, pattern);
      try {
        const stats = await fs.stat(fullPath);
        if (stats.isDirectory()) {
          await addDirectory(fullPath, pattern);
        } else if (stats.isFile()) {
          archive.file(fullPath, { name: pattern });
        }
      } catch (error) {
        console.log(`Skipping ${pattern}: not found`);
      }
    }

    // Add root files
    for (const file of rootFiles) {
      const fullPath = path.join(projectRoot, file);
      try {
        await fs.access(fullPath);
        archive.file(fullPath, { name: file });
      } catch (error) {
        console.log(`Skipping ${file}: not found`);
      }
    }

    // Add essential public assets (only icons, no uploads)
    const publicAssetsPath = path.join(projectRoot, 'public/assets');
    try {
      const assetsEntries = await fs.readdir(publicAssetsPath, {
        withFileTypes: true,
      });
      for (const entry of assetsEntries) {
        if (entry.name === 'icons' || entry.name === 'brands') {
          const fullPath = path.join(publicAssetsPath, entry.name);
          await addDirectory(fullPath, `public/assets/${entry.name}`);
        }
      }
    } catch (error) {
      console.log('Skipping public/assets: not found');
    }

    // Add public root files
    const publicFiles = ['favicon.ico', 'robots.txt', 'manifest.json'];
    for (const file of publicFiles) {
      const fullPath = path.join(projectRoot, 'public', file);
      try {
        await fs.access(fullPath);
        archive.file(fullPath, { name: `public/${file}` });
      } catch (error) {
        console.log(`Skipping public/${file}: not found`);
      }
    }

    // Finalize archive
    await archive.finalize();

    console.log('Compressed project archive created successfully');
  } catch (error) {
    console.error('Error creating compressed project archive:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: 'Failed to create compressed project archive',
        message: String(error),
      });
    }
  }
}
