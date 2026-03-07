const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'frontend', 'src');

function walkDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            walkDir(fullPath);
        } else if (fullPath.endsWith('.js') || fullPath.endsWith('.jsx')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let originalContent = content;

            if (content.includes('fetch(`${process.env.NEXT_PUBLIC_API_URL}')) {
                // Replace fetch pattern globally
                content = content.replace(/fetch\(`\$\{process\.env\.NEXT_PUBLIC_API_URL\}(\/[^`]*)`/g, "apiFetch(`$1`");

                if (content !== originalContent) {
                    if (!content.includes('import { apiFetch }')) {
                        const lines = content.split('\n');
                        const lastImportIndex = lines.map(line => line.startsWith('import ')).lastIndexOf(true);
                        lines.splice(Math.max(0, lastImportIndex + 1), 0, `import { apiFetch } from '@/lib/api';`);
                        content = lines.join('\n');
                    }

                    fs.writeFileSync(fullPath, content);
                    console.log(`Updated fetch to apiFetch in: ${path.relative(__dirname, fullPath)}`);
                }
            }
        }
    }
}

walkDir(targetDir);
console.log('Migration to apiFetch complete.');
