import type { Request, Response } from 'express';
import archiver from 'archiver';
import { existsSync } from 'fs';
import { readdir, stat } from 'fs/promises';
import { join } from 'path';

export default async function handler(req: Request, res: Response) {
  try {
    const projectRoot = process.cwd();
    const projectName = 'bank-mitro-complete-project';
    const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const zipFileName = `${projectName}-${timestamp}.zip`;

    console.log('Starting ZIP creation...');

    // Set headers for ZIP download
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipFileName}"`);

    // Create archiver instance
    const archive = archiver('zip', {
      zlib: { level: 9 } // Maximum compression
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

    // Directories and files to include
    const includePatterns = [
      'src',
      'docs',
      'deployment',
      'drizzle',
      'public/assets',
      'dist', // Include built files (client + server)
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
      'bundle.js',
      'capacitor.config.ts',
    ];

    // Directories to exclude
    const excludePatterns = [
      'node_modules',
      '.git',
      '.cache',
      'coverage',
      'tmp',
      '.next',
      'build',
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
            console.log(`Added file: ${archiveFilePath}`);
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

    // Finalize the archive
    console.log('Finalizing archive...');
    await archive.finalize();
    console.log('ZIP archive created successfully');
  } catch (error) {
    console.error('Error creating ZIP archive:', error);
    
    // If headers not sent yet, send error response
    if (!res.headersSent) {
      res.status(500).json({ 
        error: 'Failed to create ZIP archive',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}
