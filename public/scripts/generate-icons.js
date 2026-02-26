// Script to generate PWA icons from a source image
// Run: node scripts/generate-icons.js

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconsDir = path.join(__dirname, '../public/assets/icons');

// Create icons directory if it doesn't exist
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
  console.log('Created icons directory:', iconsDir);
}

console.log('\n📱 PWA Icon Generation Guide\n');
console.log('To generate PWA icons, you need to:');
console.log('\n1. Create a 1024x1024 source icon (PNG format)');
console.log('2. Use an online tool like:');
console.log('   - https://realfavicongenerator.net/');
console.log('   - https://www.pwabuilder.com/imageGenerator');
console.log('   - https://favicon.io/favicon-converter/');
console.log('\n3. Or use ImageMagick/Sharp to resize:');
console.log('\nUsing ImageMagick:');
sizes.forEach(size => {
  console.log(`   convert source.png -resize ${size}x${size} public/assets/icons/icon-${size}x${size}.png`);
});

console.log('\nUsing Sharp (Node.js):');
console.log('   npm install sharp');
console.log('   // Then use the resize script below\n');

console.log('\n✅ Icon sizes needed:');
sizes.forEach(size => {
  console.log(`   - ${size}x${size}`);
});

console.log('\n💡 For now, placeholder icons will be created.');
console.log('   Replace them with actual branded icons later.\n');

// Create placeholder SVG icons
sizes.forEach(size => {
  const svgContent = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#2563eb"/>
  <text x="50%" y="50%" font-size="${size/4}" fill="white" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-weight="bold">BM</text>
</svg>`;
  
  const filename = path.join(iconsDir, `icon-${size}x${size}.svg`);
  fs.writeFileSync(filename, svgContent);
  console.log(`✓ Created placeholder: icon-${size}x${size}.svg`);
});

console.log('\n✅ Placeholder icons created successfully!');
console.log('📝 Note: These are SVG placeholders. For production, use PNG icons.\n');
