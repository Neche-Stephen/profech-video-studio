# Setting up on your laptop (Windows or Mac)

Do this once on each laptop.

1. **Install the tools**
   - Node.js 22 LTS: https://nodejs.org
   - Git: https://git-scm.com (Windows: keep the defaults; it includes Git LFS)
   - Mac only: run `xcode-select --install` once (needed to build the free captions engine)
   - Claude Code: https://code.claude.com
2. **Get the project**
   ```
   git lfs install
   git clone https://github.com/<you>/profech-video-studio.git
   cd profech-video-studio
   npm install
   npx playwright install chromium ffmpeg
   ```
3. **Optional settings:** copy `.env.example` to `.env` and fill in only what you use (AI voice keys, Google Drive).
4. **Start Claude Code** in the folder (`claude`) and chat: "suggest 5 topics", "make videos for the top 3 topics", "show me what's in review".

Preview a Video visually any time with `npm run studio` (opens in your browser).

The first time captions run, the free Whisper engine and its model download (about 1.5 GB for `medium.en`). After that it works offline.
