import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import { promises as fs } from 'fs';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function convertIcon() {
  const iconPath = path.join(__dirname, 'build', 'icon.png');
  
  try {
    // 检查 PNG 图标是否存在
    await fs.access(iconPath);
    
    // 对于 macOS (icns)
    if (process.platform === 'darwin') {
      console.log('Creating .iconset for macOS...');
      
      // 创建 iconset 目录
      const iconsetPath = path.join(__dirname, 'build', 'icon.iconset');
      await fs.mkdir(iconsetPath, { recursive: true });
      
      // 需要的图标尺寸
      const sizes = [
        { size: 16, name: 'icon_16x16.png' },
        { size: 32, name: 'icon_16x16@2x.png' },
        { size: 32, name: 'icon_32x32.png' },
        { size: 64, name: 'icon_32x32@2x.png' },
        { size: 128, name: 'icon_128x128.png' },
        { size: 256, name: 'icon_128x128@2x.png' },
        { size: 256, name: 'icon_256x256.png' },
        { size: 512, name: 'icon_256x256@2x.png' },
        { size: 512, name: 'icon_512x512.png' },
        { size: 1024, name: 'icon_512x512@2x.png' }
      ];
      
      // 生成各种尺寸的图标
      console.log('Generating icon sizes...');
      for (const { size, name } of sizes) {
        await sharp(iconPath)
          .resize(size, size)
          .png()
          .toFile(path.join(iconsetPath, name));
      }
      
      // 使用 iconutil 转换为 icns
      console.log('Converting to .icns...');
      const icnsPath = path.join(__dirname, 'build', 'icon.icns');
      await execAsync(`iconutil -c icns "${iconsetPath}" -o "${icnsPath}"`);
      
      // 清理 iconset 目录
      console.log('Cleaning up...');
      await fs.rm(iconsetPath, { recursive: true, force: true });
      
      console.log('Successfully created icon.icns');
    }
    
    console.log('Icon conversion completed!');
  } catch (error) {
    console.error('Error during icon conversion:', error);
  }
}

convertIcon().catch(console.error);