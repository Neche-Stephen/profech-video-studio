# All media, including rendered Videos, lives in the repo via Git LFS

The system must work identically on a Windows laptop, a Mac and Claude Code cloud sessions, so the GitHub repo is the single source of truth for everything: Brand Kit, photos and footage, the Music Track library, Portfolio Recordings and every rendered Video. Large files are stored with Git LFS. Rendered Videos are *also* copied to a Google Drive folder for Review, but that is delivery only. Drive is not the store of record.

## Considered Options

- **Google Drive as the media store**: keeps the repo small, but adds a sync step and Drive credentials to every environment.
- **LFS for source media only; regenerate Portfolio Recordings and keep renders out of git**: cheapest, but loses a permanent history of what was actually posted.

## Consequences

- GitHub's free LFS allowance is small, and every fresh cloud-session clone downloads LFS content and uses up bandwidth. Expect to buy an LFS data pack eventually, and set up clones to fetch only the LFS files a task needs.
- The Video history in the repo doubles as an archive of everything posted.
