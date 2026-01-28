# 🎮 Exam Game - Ai Là Triệu Phú & Xé Túi Mù

Game trắc nghiệm vui nhộn với 2 chế độ chơi: **Ai Là Triệu Phú** và **Xé Túi Mù**.

## 📸 Screenshots

![Game Selection](screenshots/game-selection.png)
![Millionaire](screenshots/millionaire.png)
![Lucky Bag](screenshots/luckybag.png)

## ✨ Tính năng

### 🎯 Ai Là Triệu Phú
- Timer đếm ngược 30 giây mỗi câu
- Trợ giúp 50:50
- Hệ thống giải thưởng leo cấp
- Âm thanh đúng/sai
- Hiệu ứng confetti khi đúng

### 🎁 Xé Túi Mù  
- Chọn túi ngẫu nhiên để mở câu hỏi
- Không giới hạn thời gian
- Xem kết quả ngay sau khi trả lời
- Theo dõi tiến độ

### 📝 Parser Word
- Đọc file Word (.docx)
- Hỗ trợ LaTeX với MathJax
- Đáp án đúng = chữ cái gạch chân

## 🚀 Cài đặt

### Yêu cầu
- Node.js 18+
- npm hoặc yarn

### Cài đặt dependencies
```bash
npm install
```

### Chạy development server
```bash
npm run dev
```

### Build production
```bash
npm run build
```

## 🎵 Thêm âm thanh

### Cấu trúc thư mục âm thanh:
```
public/
└── sounds/
    ├── correct.mp3      # Âm thanh khi đúng
    ├── incorrect.mp3    # Âm thanh khi sai
    ├── select.mp3       # Âm thanh khi chọn
    ├── tick.mp3         # Âm thanh timer
    ├── win.mp3          # Âm thanh chiến thắng
    └── gameover.mp3     # Âm thanh kết thúc
```

### Tìm file âm thanh miễn phí:
- [Freesound.org](https://freesound.org/)
- [Mixkit](https://mixkit.co/free-sound-effects/)
- [Zapsplat](https://www.zapsplat.com/)

### Gợi ý tìm kiếm:
- "correct answer sound" - âm thanh đúng
- "wrong buzzer" - âm thanh sai
- "button click" - âm thanh chọn
- "victory fanfare" - âm thanh thắng

## 📦 Deploy lên Vercel

### Cách 1: Qua GitHub

1. **Tạo repository trên GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/exam-game.git
   git push -u origin main
   ```

2. **Kết nối Vercel:**
   - Vào [vercel.com](https://vercel.com)
   - Click "Add New" → "Project"
   - Import repository từ GitHub
   - Framework: Vite
   - Click "Deploy"

3. **Upload file âm thanh:**
   - Tạo thư mục `public/sounds/` trong repo
   - Upload các file .mp3 vào thư mục này
   - Commit và push

### Cách 2: Vercel CLI

```bash
# Cài đặt Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## 📄 Định dạng file Word

### Cấu trúc câu hỏi:
```
Câu 1. Nội dung câu hỏi có thể chứa $LaTeX$ công thức.
A. Phương án A
B. Phương án B (gạch chân B nếu đây là đáp án đúng)
C. Phương án C
D. Phương án D

Câu 2. Câu hỏi tiếp theo...
```

### Quy tắc:
- Câu hỏi bắt đầu bằng "Câu X." hoặc "Câu X:"
- Mỗi phương án trên 1 dòng: A. B. C. D.
- **Đáp án đúng**: Gạch chân chữ cái (A, B, C, hoặc D)
- LaTeX: dùng `$công thức$` cho inline math

## 🛠️ Tech Stack

- **React 18** - UI Framework
- **Vite** - Build tool
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **JSZip** - Parse .docx files
- **MathJax** - LaTeX rendering

## 📁 Cấu trúc dự án

```
exam-game/
├── public/
│   └── sounds/           # File âm thanh (.mp3)
├── src/
│   ├── components/
│   │   ├── MathText.tsx       # Render LaTeX
│   │   ├── MillionaireGame.tsx # Game Ai Là Triệu Phú
│   │   └── LuckyBagGame.tsx    # Game Xé Túi Mù
│   ├── services/
│   │   ├── simpleWordParser.ts # Parse file Word
│   │   └── soundService.ts     # Quản lý âm thanh
│   ├── App.tsx
│   ├── types.ts
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## 📝 License

MIT License

## 🤝 Contributing

Pull requests are welcome!
