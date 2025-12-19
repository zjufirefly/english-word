#!/bin/bash

# 设置变量
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
PROJECT_NAME="english"
DIST_DIR="dist"
ARCHIVE_NAME="notus-blog.tar.gz"

# 创建dist目录（如果不存在）
mkdir -p "$DIST_DIR"

# 清理旧的构建文件
echo "清理旧的构建文件..."
rm -f "$DIST_DIR"/*.tar.gz

# 创建新的压缩包，排除不需要的文件和目录
echo "创建新的压缩包: $ARCHIVE_NAME"
tar --exclude='.vercel' \
    --exclude='dist' \
    --exclude='*.sh' \
    --exclude='.git' \
    --exclude='node_modules' \
    -czf "$DIST_DIR/$ARCHIVE_NAME" .

echo "打包完成！"
echo "压缩包位置: $DIST_DIR/$ARCHIVE_NAME"