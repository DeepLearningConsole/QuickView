import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function generateIcon() {
  // Create a 1024x1024 PNG icon
  // 为 macOS 圆角遮罩增加安全区域，保持内容在中心 85% 区域内
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- 背景圆形 - 缩小以适应 macOS 圆角 -->
    <circle cx="512" cy="512" r="435" fill="url(#gradient)" />
    
    <!-- 速览图标主体 - 简化的"速"字，整体缩小并居中 -->
    <rect x="362" y="362" width="300" height="300" rx="40" ry="40"
          fill="white" fill-opacity="0.95"/>
    
    <!-- 动态线条效果 - 调整位置和长度 -->
    <path d="M412 432L612 432M412 512L562 512M412 592L587 592" 
          stroke="#1D4ED8" stroke-width="36" stroke-linecap="round"/>
    
    <!-- 渐变定义 -->
    <defs>
        <linearGradient id="gradient" x1="0" y1="0" x2="1024" y2="1024" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#3B82F6"/>
            <stop offset="100%" stop-color="#1D4ED8"/>
        </linearGradient>
    </defs>
</svg>`;

  // 确保构建目录存在
  await fs.mkdir(path.join(__dirname, 'build'), { recursive: true });

  // 将 SVG 转换为 PNG
  await sharp(Buffer.from(svg))
    .png()
    .toFile(path.join(__dirname, 'build', 'icon.png'));

  console.log('Icon generated successfully!');
}

generateIcon().catch(console.error);