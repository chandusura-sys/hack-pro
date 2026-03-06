import fs from 'fs';
import path from 'path';

function addJsExtensions(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            addJsExtensions(fullPath);
        } else if (fullPath.endsWith('.js')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            content = content.replace(/import\s+(.*?)\s+from\s+['"](\..*?)(?<!\.js)['"]/g, "import $1 from '$2.js'");
            fs.writeFileSync(fullPath, content);
        }
    }
}

addJsExtensions('./src');
console.log('Fixed imports in backend/src');
