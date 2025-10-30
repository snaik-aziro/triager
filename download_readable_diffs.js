const axios = require('axios');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// --- Configuration ---
const OWNER = 'snaik-aziro';               // Repository owner
const REPOS = ['acc-backend', 'acc-frontend']; // Array of repository names
// October 30, 2025: 12:00 AM IST to 11:59 PM IST
// IST is UTC+5:30, so we need to subtract 5:30 from IST times
const START_DATE = '2025-10-29T18:30:00Z'; // Oct 30, 12:00 AM IST (Oct 29, 6:30 PM UTC)
const END_DATE = '2025-10-30T18:29:59Z';   // Oct 30, 11:59 PM IST (Oct 30, 6:29 PM UTC)

const GITHUB_PAT = process.env.GITHUB_PAT;
if (!GITHUB_PAT) {
    console.error('❌ Error: GITHUB_PAT environment variable is not set.');
    console.error('   Please create a .env file with your GitHub Personal Access Token.');
    console.error('   Example: GITHUB_PAT=ghp_your_token_here');
    process.exit(1);
}

const BASE_OUTPUT_DIR = path.join(__dirname, 'readable_diffs'); // Base output directory

/**
 * Fetch all commit SHAs within the date range for a specific repo
 */
async function fetchCommits(repo) {
    const baseUrl = `https://api.github.com/repos/${OWNER}/${repo}`;
    console.log(`\n📅 Fetching commits for ${OWNER}/${repo}`);
    console.log(`   From: ${START_DATE} (Oct 30, 12:00 AM IST)`);
    console.log(`   To:   ${END_DATE} (Oct 30, 11:59 PM IST)\n`);
    
    let allCommits = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
        try {
            const url = `${baseUrl}/commits`;
            const response = await axios.get(url, {
                headers: {
                    'Authorization': `token ${GITHUB_PAT}`,
                    'Accept': 'application/vnd.github.v3+json',
                },
                params: {
                    since: START_DATE,
                    until: END_DATE,
                    per_page: 100,
                    page: page,
                }
            });

            const commits = response.data;
            if (commits.length === 0) {
                hasMore = false;
            } else {
                allCommits.push(...commits);
                page++;
            }
        } catch (error) {
            console.error('❌ Error fetching commits:', error.response ? error.response.status : error.message);
            if (error.response && error.response.status === 404) {
                console.error(`   Repository ${OWNER}/${repo} not found or not accessible.`);
                return [];
            }
            throw new Error('Failed to fetch commits.');
        }
    }

    console.log(`✅ Found ${allCommits.length} commits in the date range.\n`);
    return allCommits;
}

/**
 * Parse diff hunks to extract line ranges
 */
function parseDiffHunks(patch) {
    const hunks = [];
    const hunkRegex = /@@ -(\d+),?(\d+)? \+(\d+),?(\d+)? @@/g;
    let match;
    
    while ((match = hunkRegex.exec(patch)) !== null) {
        hunks.push({
            oldStart: parseInt(match[1]),
            oldLines: match[2] ? parseInt(match[2]) : 1,
            newStart: parseInt(match[3]),
            newLines: match[4] ? parseInt(match[4]) : 1,
        });
    }
    
    return hunks;
}

/**
 * Extract before and after code blocks from patch
 */
function extractCodeBlocks(patch) {
    const lines = patch.split('\n');
    let beforeCode = [];
    let afterCode = [];
    
    for (let line of lines) {
        if (line.startsWith('@@')) {
            continue; // Skip hunk headers
        } else if (line.startsWith('-')) {
            beforeCode.push(line.substring(1)); // Remove the '-' prefix
        } else if (line.startsWith('+')) {
            afterCode.push(line.substring(1)); // Remove the '+' prefix
        } else if (line.startsWith(' ')) {
            // Context line (unchanged)
            const contextLine = line.substring(1);
            beforeCode.push(contextLine);
            afterCode.push(contextLine);
        }
    }
    
    return {
        before: beforeCode.join('\n'),
        after: afterCode.join('\n')
    };
}

/**
 * Create a readable diff report for a single commit
 */
async function createReadableDiff(commit, repo, outputDir) {
    const baseUrl = `https://api.github.com/repos/${OWNER}/${repo}`;
    const commitSha = commit.sha;
    const shortSha = commitSha.substring(0, 7);
    
    console.log(`📝 Processing commit ${shortSha}: ${commit.commit.message.split('\n')[0]}`);
    
    try {
        // Get detailed commit info with file changes
        const response = await axios.get(`${baseUrl}/commits/${commitSha}`, {
            headers: {
                'Authorization': `token ${GITHUB_PAT}`,
                'Accept': 'application/vnd.github.v3+json',
            }
        });
        
        const commitData = response.data;
        const files = commitData.files || [];
        
        if (files.length === 0) {
            console.log(`   ⚠️  No files changed\n`);
            return;
        }
        
        // Build readable report
        let report = [];
        report.push('═'.repeat(100));
        report.push(`COMMIT: ${shortSha}`);
        report.push(`REPOSITORY: ${OWNER}/${repo}`);
        report.push(`DATE: ${new Date(commit.commit.author.date).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`);
        report.push(`AUTHOR: ${commit.commit.author.name} <${commit.commit.author.email}>`);
        report.push(`MESSAGE: ${commit.commit.message}`);
        report.push('═'.repeat(100));
        report.push('');
        
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            report.push('─'.repeat(100));
            report.push(`FILE ${i + 1}/${files.length}: ${file.filename}`);
            report.push(`STATUS: ${file.status.toUpperCase()}`);
            report.push(`CHANGES: +${file.additions} -${file.deletions}`);
            report.push('─'.repeat(100));
            report.push('');
            
            if (file.status === 'removed') {
                report.push('🗑️  FILE DELETED');
                report.push('');
                if (file.patch) {
                    report.push('PREVIOUS CONTENT:');
                    report.push('┌' + '─'.repeat(98) + '┐');
                    const lines = file.patch.split('\n').filter(l => l.startsWith('-')).map(l => l.substring(1));
                    lines.forEach(line => report.push('│ ' + line));
                    report.push('└' + '─'.repeat(98) + '┘');
                }
            } else if (file.status === 'added') {
                report.push('✨ NEW FILE CREATED');
                report.push('');
                if (file.patch) {
                    report.push('NEW CONTENT:');
                    report.push('┌' + '─'.repeat(98) + '┐');
                    const lines = file.patch.split('\n').filter(l => l.startsWith('+')).map(l => l.substring(1));
                    lines.forEach(line => report.push('│ ' + line));
                    report.push('└' + '─'.repeat(98) + '┘');
                }
            } else if (file.status === 'modified' || file.status === 'renamed') {
                if (file.patch) {
                    const blocks = extractCodeBlocks(file.patch);
                    
                    report.push('📋 BEFORE (Old Code):');
                    report.push('┌' + '─'.repeat(98) + '┐');
                    blocks.before.split('\n').forEach(line => {
                        report.push('│ ' + line.padEnd(97) + '│');
                    });
                    report.push('└' + '─'.repeat(98) + '┘');
                    report.push('');
                    
                    report.push('📋 AFTER (New Code):');
                    report.push('┌' + '─'.repeat(98) + '┐');
                    blocks.after.split('\n').forEach(line => {
                        report.push('│ ' + line.padEnd(97) + '│');
                    });
                    report.push('└' + '─'.repeat(98) + '┘');
                    report.push('');
                    
                    // Add diff statistics
                    report.push('📊 CHANGE SUMMARY:');
                    report.push(`   • Lines added: ${file.additions}`);
                    report.push(`   • Lines removed: ${file.deletions}`);
                    report.push(`   • Total changes: ${file.changes}`);
                }
            }
            
            report.push('');
        }
        
        report.push('═'.repeat(100));
        report.push('');
        
        // Save to file
        const filename = `${shortSha}_${commit.commit.author.name.replace(/\s+/g, '_')}.txt`;
        const filepath = path.join(outputDir, filename);
        fs.writeFileSync(filepath, report.join('\n'));
        
        console.log(`   ✅ Saved readable diff to: ${filename}\n`);
        
    } catch (error) {
        console.error(`   ❌ Error processing commit ${shortSha}:`, error.response ? error.response.status : error.message);
    }
}

/**
 * Create an index file with all commits for a specific repo
 */
function createRepoIndexFile(commits, repo, outputDir) {
    let index = [];
    index.push('═'.repeat(100));
    index.push(`COMMIT INDEX - ${repo}`);
    index.push(`Date Range: October 30, 2025 (IST)`);
    index.push(`Total Commits: ${commits.length}`);
    index.push('═'.repeat(100));
    index.push('');
    
    commits.forEach((commit, i) => {
        const shortSha = commit.sha.substring(0, 7);
        const date = new Date(commit.commit.author.date).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
        const message = commit.commit.message.split('\n')[0];
        const author = commit.commit.author.name;
        
        index.push(`${i + 1}. [${shortSha}] ${date} IST`);
        index.push(`   Author: ${author}`);
        index.push(`   Message: ${message}`);
        index.push(`   File: ${shortSha}_${author.replace(/\s+/g, '_')}.txt`);
        index.push('');
    });
    
    index.push('═'.repeat(100));
    
    const filepath = path.join(outputDir, '00_INDEX.txt');
    fs.writeFileSync(filepath, index.join('\n'));
    console.log(`\n📑 Created index file for ${repo}: 00_INDEX.txt\n`);
}

/**
 * Create a master index file with all repositories
 */
function createMasterIndex(repoStats) {
    let index = [];
    index.push('═'.repeat(100));
    index.push('MASTER INDEX - All Repositories');
    index.push(`Date Range: October 30, 2025 (12:00 AM - 11:59 PM IST)`);
    index.push(`Owner: ${OWNER}`);
    index.push(`Total Repositories: ${repoStats.length}`);
    index.push('═'.repeat(100));
    index.push('');
    
    let totalCommits = 0;
    repoStats.forEach((stat, i) => {
        totalCommits += stat.commitCount;
        index.push(`${i + 1}. 📦 ${stat.repo}`);
        index.push(`   Commits: ${stat.commitCount}`);
        index.push(`   Folder: ${stat.repo}/`);
        index.push(`   Index File: ${stat.repo}/00_INDEX.txt`);
        index.push('');
    });
    
    index.push('─'.repeat(100));
    index.push(`📊 TOTAL COMMITS ACROSS ALL REPOS: ${totalCommits}`);
    index.push('═'.repeat(100));
    index.push('');
    index.push('💡 Navigate to each repository folder to see detailed diffs.');
    index.push('');
    
    const filepath = path.join(BASE_OUTPUT_DIR, '00_MASTER_INDEX.txt');
    fs.writeFileSync(filepath, index.join('\n'));
    console.log(`\n📑 Created master index file: 00_MASTER_INDEX.txt\n`);
}

/**
 * Process a single repository
 */
async function processRepository(repo) {
    console.log('\n' + '═'.repeat(100));
    console.log(`🔄 PROCESSING REPOSITORY: ${OWNER}/${repo}`);
    console.log('═'.repeat(100));
    
    // Create repository-specific output directory
    const repoOutputDir = path.join(BASE_OUTPUT_DIR, repo);
    if (!fs.existsSync(repoOutputDir)) {
        fs.mkdirSync(repoOutputDir, { recursive: true });
        console.log(`📁 Created directory: ${repoOutputDir}`);
    }
    
    try {
        // Fetch commits for this repo
        const commits = await fetchCommits(repo);
        
        if (commits.length === 0) {
            console.log(`⚠️  No commits found for ${repo} in the specified date range.\n`);
            return { repo, commitCount: 0, success: true };
        }
        
        // Create readable diffs
        console.log('📝 Creating readable diff reports...\n');
        for (const commit of commits) {
            await createReadableDiff(commit, repo, repoOutputDir);
            // Small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        // Create index file for this repo
        createRepoIndexFile(commits, repo, repoOutputDir);
        
        console.log(`✅ Completed processing ${repo}: ${commits.length} commits processed\n`);
        
        return { repo, commitCount: commits.length, success: true };
        
    } catch (error) {
        console.error(`❌ Failed to process repository ${repo}:`, error.message);
        return { repo, commitCount: 0, success: false, error: error.message };
    }
}

/**
 * Main execution function
 */
async function main() {
    try {
        console.log('\n🚀 GitHub Readable Diff Downloader - Multi-Repository Mode\n');
        console.log('═'.repeat(100));
        console.log(`📋 Configuration:`);
        console.log(`   Owner: ${OWNER}`);
        console.log(`   Repositories: ${REPOS.join(', ')}`);
        console.log(`   Date Range: Oct 30, 2025 (12:00 AM - 11:59 PM IST)`);
        console.log('═'.repeat(100));
        
        // Setup base output directory
        if (!fs.existsSync(BASE_OUTPUT_DIR)) {
            fs.mkdirSync(BASE_OUTPUT_DIR, { recursive: true });
            console.log(`\n📁 Created base output directory: ${BASE_OUTPUT_DIR}`);
        }
        
        // Process each repository
        const repoStats = [];
        for (const repo of REPOS) {
            const stats = await processRepository(repo);
            repoStats.push(stats);
        }
        
        // Create master index
        createMasterIndex(repoStats);
        
        // Final summary
        console.log('═'.repeat(100));
        console.log('✅ ALL OPERATIONS COMPLETE!');
        console.log('═'.repeat(100));
        console.log('\n📊 SUMMARY:\n');
        
        let totalCommits = 0;
        let successCount = 0;
        
        repoStats.forEach((stat, i) => {
            const icon = stat.success ? '✅' : '❌';
            console.log(`${i + 1}. ${icon} ${stat.repo}`);
            console.log(`   Commits: ${stat.commitCount}`);
            if (stat.success) {
                console.log(`   Location: readable_diffs/${stat.repo}/`);
                successCount++;
            } else {
                console.log(`   Error: ${stat.error || 'Unknown error'}`);
            }
            console.log('');
            totalCommits += stat.commitCount;
        });
        
        console.log('─'.repeat(100));
        console.log(`📦 Total Repositories: ${REPOS.length}`);
        console.log(`✅ Successfully Processed: ${successCount}`);
        console.log(`❌ Failed: ${REPOS.length - successCount}`);
        console.log(`📝 Total Commits: ${totalCommits}`);
        console.log('═'.repeat(100));
        console.log('\n💡 TIP: Start by reading readable_diffs/00_MASTER_INDEX.txt');
        console.log('         Then navigate to each repository folder for detailed diffs.\n');
        
    } catch (error) {
        console.error('\n❌ Script failed:', error.message);
        console.error(error.stack);
    }
}

main();

