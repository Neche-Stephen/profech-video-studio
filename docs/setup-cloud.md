# Using cloud sessions (claude.ai/code)

The repo works in cloud sessions with no changes: rendering uses the session's built-in Chromium.

- **Getting your Videos:** Claude sends each rendered Video to you as a file in the chat. Download it before the session ends, or set up Google Drive delivery (docs/setup-google-drive.md).
- **Own Voiceover:** attach your recording to your message in the chat.
- **Captions** need network access the default cloud network blocks:
  - free local Whisper downloads from `github.com` and `huggingface.co`. Allow those hosts in the cloud environment's network settings, **or**
  - set `TRANSCRIBE_PROVIDER=openai` and give an OpenAI key for `api.openai.com` when Claude asks.
- **AI Voiceover** calls `api.elevenlabs.io` or `api.openai.com`. Claude will ask for the key with a secure form when needed.
- **Portfolio Recordings** need the school site's host to be allowed by the network settings.
- **Git LFS bandwidth:** every new cloud session downloads the LFS files. See docs/adr/0001-all-media-in-git-lfs.md.
