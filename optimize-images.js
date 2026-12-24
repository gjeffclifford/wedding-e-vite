// Image Optimization Script for Wedding E-Vite
// This script optimizes images in the allyzza-kenneth folder for web performance

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const sourceDir = 'public/weddings/allyzza-kenneth';
const backupDir = 'public/weddings/allyzza-kenneth/backup';
const outputDir = 'public/weddings/allyzza-kenneth/optimized';

// Create backup directory
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
  console.log('Created backup directory:', backupDir);
}

// Create output directory
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
  console.log('Created output directory:', outputDir);
}

// Get all image files (excluding SVGs and backup folder)
const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
const imageFiles = [];

function scanDirectory(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory() && file !== 'backup' && file !== 'optimized' && !file.includes('_optimized')) {
      scanDirectory(filePath);
    } else if (stat.isFile()) {
      const ext = path.extname(file).toLowerCase();
      if (imageExtensions.includes(ext) && !file.includes('_optimized')) {
        imageFiles.push(filePath);
      }
    }
  });
}

scanDirectory(sourceDir);

console.log(`Found ${imageFiles.length} images to optimize`);

// Check for sharp (preferred) or ImageMagick
let useSharp = false;
let useImageMagick = false;

try {
  import('sharp');
  useSharp = true;
  console.log('Using sharp for image optimization');
} catch (e) {
  console.log('sharp not found, checking for ImageMagick...');
  try {
    execSync('magick -version', { stdio: 'ignore' });
    useImageMagick = true;
    console.log('Using ImageMagick for image optimization');
  } catch (e) {
    console.log('Neither sharp nor ImageMagick found.');
    console.log('Please install one of the following:');
    console.log('  - sharp: npm install sharp');
    console.log('  - ImageMagick: https://imagemagick.org/script/download.php');
    console.log('Alternatively, use online tools like: https://squoosh.app/');
    process.exit(1);
  }
}

async function optimizeImage(filePath) {
  const fileName = path.basename(filePath);
  console.log(`Processing: ${fileName}`);
  
  // Backup original file
  const backupPath = path.join(backupDir, fileName);
  fs.copyFileSync(filePath, backupPath);
  
  const originalSize = fs.statSync(filePath).size / 1024;
  
  const outputPath = path.join(outputDir, fileName);
  
  if (useSharp) {
    const sharp = (await import('sharp')).default;
    
    const ext = path.extname(filePath).toLowerCase();
    
    if (ext === '.jpg' || ext === '.jpeg') {
      await sharp(filePath)
        .jpeg({ quality: 80, progressive: true })
        .toFile(outputPath);
    } else if (ext === '.png') {
      await sharp(filePath)
        .png({ quality: 85, compressionLevel: 9 })
        .toFile(outputPath);
    } else if (ext === '.webp') {
      await sharp(filePath)
        .webp({ quality: 80 })
        .toFile(outputPath);
    }
  } else if (useImageMagick) {
    const ext = path.extname(filePath).toLowerCase();
    
    if (ext === '.jpg' || ext === '.jpeg') {
      execSync(`magick "${filePath}" -quality 80 -strip -interlace Plane "${outputPath}"`);
    } else if (ext === '.png') {
      execSync(`magick "${filePath}" -quality 85 -strip "${outputPath}"`);
    } else if (ext === '.webp') {
      execSync(`magick "${filePath}" -quality 80 -strip "${outputPath}"`);
    }
  }
  
  const newSize = fs.statSync(outputPath).size / 1024;
  const reduction = ((originalSize - newSize) / originalSize * 100).toFixed(2);
  
  console.log(`  Original: ${originalSize.toFixed(2)} KB -> New: ${newSize.toFixed(2)} KB (Reduced by ${reduction}%)`);
}

async function main() {
  for (const filePath of imageFiles) {
    await optimizeImage(filePath);
  }
  
  console.log('Image optimization complete!');
  console.log('Original files backed up to:', backupDir);
  console.log('Optimized files can be found in:', outputDir);
  console.log('');
  console.log('NEXT STEPS:');
  console.log('1. Stop your dev server if it is running');
  console.log('2. Manually copy the optimized files from', outputDir, 'to replace the originals');
  console.log('3. Restart your dev server');
  console.log("4. If you're satisfied with the results, you can delete the backup and optimized folders.");
}

main().catch(console.error);
