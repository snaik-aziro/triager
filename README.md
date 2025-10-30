# GitHub Diff Downloader - Multi-Repository Support

Download commit diffs from **multiple GitHub repositories** for a specified date range with organized folder structure.

## 📋 Overview

This enhanced tool fetches commits from **multiple repositories** and creates beautifully formatted BEFORE/AFTER comparison files, organized by repository in separate folders.

## ⚙️ Configuration

The script is currently configured to download commits from:
- **Owner**: `snaik-aziro`
- **Repositories**: `acc-backend`, `acc-frontend` (configurable array)
- **Date Range**: October 30, 2025 (12:00 AM IST to 11:59 PM IST)

### Configure Multiple Repositories

Edit `download_readable_diffs.js`:
```javascript
const REPOS = [
  'acc-backend',
  'acc-frontend',
  'acc-api',        // Add more as needed
  'acc-mobile'
];
```

### Time Zone Conversion
- IST (Indian Standard Time) is UTC+5:30
- The script automatically converts IST to UTC for GitHub API
- Start: Oct 30, 12:00 AM IST = Oct 29, 6:30 PM UTC
- End: Oct 30, 11:59 PM IST = Oct 30, 6:29 PM UTC

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. GitHub Personal Access Token

The script requires a GitHub Personal Access Token (PAT) with `repo` scope.

#### Get Your GitHub PAT

1. Go to [GitHub Settings → Developer settings → Personal access tokens](https://github.com/settings/tokens)
2. Click "Generate new token" (classic)
3. Give it a name (e.g., "Diff Downloader")
4. Select scope: **`repo`** (Full control of private repositories)
5. Click "Generate token"
6. Copy the token (it starts with `ghp_`)

#### Configure the Token

Create a `.env` file in the `triager` directory:

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your token
echo "GITHUB_PAT=ghp_your_actual_token_here" > .env
```

**⚠️ Important**: The `.env` file is already in `.gitignore` and will not be committed to version control.
```

## 📖 Usage

### Run the script

```bash
npm start
# or
npm run download
```

### Output Structure

```
readable_diffs/
├── 00_MASTER_INDEX.txt          # Overview of all repositories
├── acc-backend/
│   ├── 00_INDEX.txt            # Index for this repo
│   └── 8f05bcc_author.txt      # Commit with BEFORE/AFTER
└── acc-frontend/
    ├── 00_INDEX.txt
    └── abc1234_author.txt
```

### Viewing Results

```bash
# Start with master index
cat readable_diffs/00_MASTER_INDEX.txt

# Navigate to specific repo
cat readable_diffs/acc-backend/00_INDEX.txt

# View specific commit changes
cat readable_diffs/acc-backend/8f05bcc_author.txt
```

## 📁 Project Structure

```
triager/
├── download_readable_diffs.js   # Main script (multi-repo support)
├── package.json                 # Dependencies & scripts
├── README.md                    # This file
├── MULTI_REPO_GUIDE.md         # Multi-repository guide
├── FOLDER_STRUCTURE.txt        # Visual folder structure guide
└── readable_diffs/             # Output (created automatically)
    ├── 00_MASTER_INDEX.txt     # Master overview
    ├── acc-backend/            # Repository 1 folder
    │   ├── 00_INDEX.txt
    │   └── commit_files.txt
    └── acc-frontend/           # Repository 2 folder
        └── 00_INDEX.txt
```

## 🔧 Customization

Edit `download_diffs.js` to modify:

### Change Repository
```javascript
const OWNER = 'your-username';
const REPO = 'your-repo';
```

### Change Date Range
```javascript
// For a different date in IST, convert to UTC (subtract 5:30)
const START_DATE = '2025-10-29T18:30:00Z'; // Your start time in UTC
const END_DATE = '2025-10-30T18:29:59Z';   // Your end time in UTC
```

### Quick IST to UTC Conversion

```
IST Time          →  UTC Time
12:00 AM (00:00)  →  Previous day 6:30 PM (18:30)
11:59 PM (23:59)  →  Same day 6:29 PM (18:29)
```

## 🛠️ Troubleshooting

### No commits found
- Verify the date range is correct
- Check the repository name and owner
- Ensure there were commits in that time period

### Authentication errors
- Verify your GitHub PAT is valid
- Ensure the PAT has `repo` scope
- Check if the repository is accessible with your token

### Rate limiting
- GitHub API has rate limits (5000 requests/hour for authenticated users)
- The script fetches commits in batches of 100
- Each commit requires one additional API call to download the diff

## 📝 Notes

- The script downloads the diff of each commit against its parent
- Merge commits will show the combined diff
- Large repositories with many commits may take time to process
- Diff files are saved as plain text files with `.diff` extension

## 🔐 Security

⚠️ **Important**: Never commit your GitHub Personal Access Token to version control!

- Add `.env` to `.gitignore`
- Use environment variables for sensitive data
- Rotate tokens regularly
- Use tokens with minimal required permissions

## 📊 Use Cases

- Code review analysis
- Change tracking
- Audit trails
- Automated code analysis
- Testing and validation
- Documentation generation

---

**Version**: 1.0.0  
**Last Updated**: October 29, 2025

