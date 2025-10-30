# 📦 Multi-Repository Diff Downloader

## 🎯 Overview

The enhanced script now supports downloading diffs from **multiple repositories** with organized folder structure!

## ⚙️ Configuration

Edit `download_readable_diffs.js` to configure repositories:

```javascript
const OWNER = 'snaik-aziro';  // GitHub organization or user
const REPOS = [
  'acc-backend',   // Repository 1
  'acc-frontend',  // Repository 2
  'acc-database',  // Add more as needed
  'acc-mobile'
];
```

## 📁 Output Structure

```
readable_diffs/
├── 00_MASTER_INDEX.txt          # 📑 Master index (all repos)
│
├── acc-backend/                 # Repository 1
│   ├── 00_INDEX.txt            # Index for this repo
│   ├── 8f05bcc_snaik-aziro.txt # Commit diff
│   └── abc1234_john-doe.txt    # Another commit
│
├── acc-frontend/                # Repository 2
│   ├── 00_INDEX.txt
│   ├── def5678_jane-smith.txt
│   └── ghi9012_bob-wilson.txt
│
└── acc-database/                # Repository 3
    ├── 00_INDEX.txt
    └── jkl3456_alice-brown.txt
```

## 🚀 Usage

### 1. Configure Repositories

```javascript
// In download_readable_diffs.js
const REPOS = ['repo1', 'repo2', 'repo3'];
```

### 2. Run the Script

```bash
npm start
# or
npm run download
```

### 3. View Results

```bash
# Start with master index
cat readable_diffs/00_MASTER_INDEX.txt

# Then navigate to specific repos
cat readable_diffs/acc-backend/00_INDEX.txt
cat readable_diffs/acc-backend/8f05bcc_snaik-aziro.txt
```

## 📊 Master Index Example

```
════════════════════════════════════════════════════════════════════════════════
MASTER INDEX - All Repositories
Date Range: October 30, 2025 (12:00 AM - 11:59 PM IST)
Owner: snaik-aziro
Total Repositories: 3
════════════════════════════════════════════════════════════════════════════════

1. 📦 acc-backend
   Commits: 5
   Folder: acc-backend/
   Index File: acc-backend/00_INDEX.txt

2. 📦 acc-frontend
   Commits: 8
   Folder: acc-frontend/
   Index File: acc-frontend/00_INDEX.txt

3. 📦 acc-database
   Commits: 2
   Folder: acc-database/
   Index File: acc-database/00_INDEX.txt

────────────────────────────────────────────────────────────────────────────────
📊 TOTAL COMMITS ACROSS ALL REPOS: 15
════════════════════════════════════════════════════════════════════════════════

💡 Navigate to each repository folder to see detailed diffs.
```

## 🎨 Features

### ✅ Multi-Repository Support
- Process multiple repositories in one run
- Each repo gets its own folder
- Master index shows all repos at once

### ✅ Organized Structure
- Clear folder hierarchy
- Easy navigation
- No mixed files

### ✅ Error Handling
- Continues processing even if one repo fails
- Shows success/failure for each repo
- Detailed error messages

### ✅ Progress Tracking
- Real-time progress for each repo
- Summary at the end
- Success/failure indicators

## 📖 Workflow

1. **Script runs** → Processes each repository sequentially
2. **For each repo:**
   - Creates dedicated folder
   - Fetches commits from that repo
   - Generates readable diffs
   - Creates repo-specific index
3. **Finally:**
   - Creates master index
   - Shows comprehensive summary

## 🔧 Advanced Configuration

### Add/Remove Repositories

```javascript
// Add more repos
const REPOS = [
  'acc-backend', 
  'acc-frontend',
  'acc-api',        // New repo
  'acc-docs'        // New repo
];

// Or just one repo
const REPOS = ['acc-backend'];
```

### Change Date Range

```javascript
// For a different date
const START_DATE = '2025-10-28T18:30:00Z'; // Oct 29, 12:00 AM IST
const END_DATE = '2025-10-29T18:29:59Z';   // Oct 29, 11:59 PM IST
```

### Change Owner

```javascript
const OWNER = 'your-github-username';
```

## 💡 Pro Tips

### 1. Start with Master Index
```bash
cat readable_diffs/00_MASTER_INDEX.txt
```
This shows you all repositories and commit counts at a glance!

### 2. Navigate to Specific Repos
```bash
cd readable_diffs/acc-backend
cat 00_INDEX.txt
```

### 3. Search Across All Repos
```bash
grep -r "bug fix" readable_diffs/
grep -r "refactor" readable_diffs/
```

### 4. Compare Repos
```bash
# See which repo had most commits
ls -la readable_diffs/*/
```

### 5. Open in Editor
```bash
code readable_diffs/
# Navigate folders easily in VS Code
```

## 🎯 Use Cases

### 1. Multi-Service Architecture
Track changes across microservices:
- Backend service
- Frontend service
- API gateway
- Database migrations

### 2. Monorepo with Multiple Projects
Even if all code is in one repo, organize by logical components

### 3. Related Repositories
Track changes across related projects:
- Main application
- SDK/Library
- Documentation
- Examples

### 4. Team Overview
Get a bird's eye view of all team activities across projects

### 5. Code Review
Review changes across entire stack in one place

## 📊 Example Output

### Console Output
```
🚀 GitHub Readable Diff Downloader - Multi-Repository Mode

════════════════════════════════════════════════════════════════════════════════
📋 Configuration:
   Owner: snaik-aziro
   Repositories: acc-backend, acc-frontend
   Date Range: Oct 30, 2025 (12:00 AM - 11:59 PM IST)
════════════════════════════════════════════════════════════════════════════════

📁 Created base output directory: /path/to/readable_diffs

════════════════════════════════════════════════════════════════════════════════
🔄 PROCESSING REPOSITORY: snaik-aziro/acc-backend
════════════════════════════════════════════════════════════════════════════════

📅 Fetching commits for snaik-aziro/acc-backend
   From: 2025-10-29T18:30:00Z (Oct 30, 12:00 AM IST)
   To:   2025-10-30T18:29:59Z (Oct 30, 11:59 PM IST)

✅ Found 1 commits in the date range.

📝 Creating readable diff reports...

📝 Processing commit 8f05bcc: Safety check while VM deletion
   ✅ Saved readable diff to: 8f05bcc_snaik-aziro.txt

📑 Created index file for acc-backend: 00_INDEX.txt

✅ Completed processing acc-backend: 1 commits processed

[... continues for other repos ...]

════════════════════════════════════════════════════════════════════════════════
✅ ALL OPERATIONS COMPLETE!
════════════════════════════════════════════════════════════════════════════════

📊 SUMMARY:

1. ✅ acc-backend
   Commits: 1
   Location: readable_diffs/acc-backend/

2. ✅ acc-frontend
   Commits: 0
   Location: readable_diffs/acc-frontend/

────────────────────────────────────────────────────────────────────────────────
📦 Total Repositories: 2
✅ Successfully Processed: 2
❌ Failed: 0
📝 Total Commits: 1
════════════════════════════════════════════════════════════════════════════════

💡 TIP: Start by reading readable_diffs/00_MASTER_INDEX.txt
         Then navigate to each repository folder for detailed diffs.
```

## ⚠️ Important Notes

1. **GitHub PAT Permissions**: Ensure your token has access to all repositories
2. **Private Repos**: Token must have `repo` scope for private repositories
3. **Rate Limiting**: Script includes delays to avoid GitHub API rate limits
4. **404 Errors**: If a repo is not found, script continues with other repos
5. **Empty Repos**: Repos with no commits show 0 commits (not an error)

## 🛠️ Troubleshooting

### Repository Not Found
```
❌ Error fetching commits: 404
   Repository snaik-aziro/repo-name not found or not accessible.
```
**Solution**: Check repo name and ensure PAT has access

### No Commits Found
```
⚠️ No commits found for repo-name in the specified date range.
```
**Solution**: Normal if no commits in that time period

### Rate Limiting
```
❌ Error: API rate limit exceeded
```
**Solution**: Wait or increase delay between requests (line 329)

## 📚 Related Files

- `download_readable_diffs.js` - Main script
- `package.json` - NPM configuration
- `README.md` - General documentation
- `README_READABLE.md` - Readable format docs
- `QUICK_COMPARISON.md` - Format comparison

---

**Version**: 2.0.0 (Multi-Repository Support)  
**Last Updated**: October 30, 2025  
**New Features**: ✨ Multi-repo support, organized folders, master index

