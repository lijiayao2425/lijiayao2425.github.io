# Blog

基于 Hugo + GitHub Pages 的纯文本静态博客。

## 常用命令

```bash
# 本地预览
hugo server -D

# 新建笔记
hugo new content posts/note.md

# 新建复盘
hugo new content reviews/review.md
```

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库，进入 `Settings -> Pages -> Build and deployment`，将 `Source` 设为 `GitHub Actions`。
2. 推送分支：
   ```bash
   git remote add origin git@github.com:<username>/<repo>.git
   git push -u origin main
   ```
