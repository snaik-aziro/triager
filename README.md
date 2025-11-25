# Triager - GitHub Diff Downloader

Downloads and processes GitHub commit diffs for analysis. Prepares readable diff files for the commits analyzer.

## Project Structure

```
triager/
├── download_readable_diffs.js  # Main diff downloader script
├── readable_diffs/             # Downloaded diff files
│   ├── 00_MASTER_INDEX.txt    # Master index
│   ├── acc-backend/           # Backend diffs
│   └── acc-frontend/          # Frontend diffs
├── package.json
└── node_modules/
```

## How to Run

### Prerequisites
- Node.js (v14 or higher)
- GitHub Personal Access Token

### Installation

```bash
cd triager
npm install
```

### Configuration

Create a `.env` file:

```env
GITHUB_PAT=your_github_personal_access_token
```

### Run Downloader

```bash
# Using npm script
npm start

# Or directly
node download_readable_diffs.js
```

## Access Points

**No server port** - This is a CLI script that:
- Downloads GitHub commit diffs
- Processes and formats them
- Saves to `readable_diffs/` directory

## Port

**No server port** - Command-line tool only.

## Features

- Multi-repository support
- Readable diff formatting
- Master index generation
- GitHub API integration
- Date range filtering
