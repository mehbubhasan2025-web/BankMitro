import type { Request, Response } from 'express';
import archiver from 'archiver';
import { existsSync } from 'fs';
import { readdir, stat } from 'fs/promises';
import { join } from 'path';

export default async function handler(req: Request, res: Response) {
  try {
    const projectRoot = process.cwd();
    const projectName = 'bank-mitro-full-project';
    const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const zipFileName = `${projectName}-${timestamp}.zip`;

    console.log('Starting full project ZIP creation (no compression)...');

    // Set headers for ZIP download
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipFileName}"`);

    // Create archiver instance with NO compression (store only)
    const archive = archiver('zip', {
      zlib: { level: 0 } // No compression - store only
    });

    // Handle archiver warnings
    archive.on('warning', (err) => {
      if (err.code === 'ENOENT') {
        console.warn('Archiver warning:', err);
      } else {
        throw err;
      }
    });

    // Handle archiver errors
    archive.on('error', (err) => {
      console.error('Archiver error:', err);
      throw err;
    });

    // Pipe archive to response
    archive.pipe(res);

    // Directories and files to include (EVERYTHING except node_modules)
    const includePatterns = [
      'src',
      'docs',
      'deployment',
      'drizzle',
      'public',
      'dist',
      'android',
      'production-package',
      'production-package-minimal',
    ];

    // Individual files to include
    const includeFiles = [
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
      '.gitignore',
      'eslint.config.js',
      'vitest.config.ts',
    ];

    // Root markdown files
    const rootMarkdownFiles = [
      'DEPLOYMENT_READY.md',
      'DEPLOYMENT_PACKAGE_SUMMARY.md',
      'DEPLOYMENT_PACKAGE.md',
      'DEPLOYMENT_GUIDE.md',
      'PRODUCTION_BUILD_SUMMARY.md',
      'HOSTINGER_QUICK_START.md',
      'QUICK_START_DEPLOYMENT.md',
      'VPS_DEPLOYMENT_SUMMARY.md',
    ];

    // Directories to exclude (only node_modules and git)
    const excludePatterns = [
      'node_modules',
      '.git',
      '.cache',
      'coverage',
      'tmp',
      '.DS_Store',
      'Thumbs.db',
    ];

    // Function to check if path should be excluded
    const shouldExclude = (path: string): boolean => {
      const parts = path.split('/');
      return excludePatterns.some(pattern => parts.includes(pattern));
    };

    // Function to recursively add directory
    const addDirectory = async (dirPath: string, archivePath: string = '') => {
      const fullPath = join(projectRoot, dirPath);
      
      if (!existsSync(fullPath)) {
        console.log(`Skipping non-existent path: ${dirPath}`);
        return;
      }

      const items = await readdir(fullPath);

      for (const item of items) {
        const itemPath = join(dirPath, item);
        const fullItemPath = join(projectRoot, itemPath);

        // Skip excluded items
        if (shouldExclude(itemPath) || excludePatterns.includes(item)) {
          continue;
        }

        try {
          const itemStat = await stat(fullItemPath);

          if (itemStat.isDirectory()) {
            await addDirectory(itemPath, join(archivePath, item));
          } else {
            const archiveFilePath = archivePath ? join(archivePath, item) : item;
            archive.file(fullItemPath, { name: archiveFilePath });
          }
        } catch (error) {
          console.warn(`Skipping ${itemPath}:`, error);
        }
      }
    };

    // Add directories
    console.log('Adding directories...');
    for (const pattern of includePatterns) {
      const fullPath = join(projectRoot, pattern);
      
      if (!existsSync(fullPath)) {
        console.log(`Skipping non-existent directory: ${pattern}`);
        continue;
      }

      console.log(`Adding directory: ${pattern}`);
      await addDirectory(pattern, pattern);
    }

    // Add individual files
    console.log('Adding individual files...');
    for (const file of includeFiles) {
      const fullPath = join(projectRoot, file);
      
      if (existsSync(fullPath)) {
        archive.file(fullPath, { name: file });
        console.log(`Added file: ${file}`);
      } else {
        console.log(`Skipping non-existent file: ${file}`);
      }
    }

    // Add root markdown files
    console.log('Adding root markdown files...');
    for (const file of rootMarkdownFiles) {
      const fullPath = join(projectRoot, file);
      
      if (existsSync(fullPath)) {
        archive.file(fullPath, { name: file });
        console.log(`Added markdown file: ${file}`);
      }
    }

    // Finalize the archive
    console.log('Finalizing archive (no compression)...');
    await archive.finalize();
    console.log('Full project ZIP archive created successfully (uncompressed)');
  } catch (error) {
    console.error('Error creating full project ZIP archive:', error);
    
    // If headers not sent yet, send error response
    if (!res.headersSent) {
      res.status(500).json({ 
        error: 'Failed to create full project ZIP archive',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}
