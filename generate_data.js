const fs = require('fs');
const path = require('path');

const rootDir = 'C:/Users/richa/Downloads/Every Single Petalsona/Every Single Petalsona';
const outputFilePath = './data.json';

function scanFolder(dir, results = []) {
    const files = fs.readdirSync(dir, { withFileTypes: true });

    for (const file of files) {
        const fullPath = path.join(dir, file.name);

        if (file.isDirectory()) {
            // Recursively scan subdirectories, but don't add folder entries to results
            scanFolder(fullPath, results);
        } else if (file.name.toLowerCase().endsWith('.png')) {
            results.push({
                name: file.name.replace('.png', '').replace('.PNG', ''),
                image: path.relative(rootDir, fullPath),
                type: 'file'
            });
        }
    }
    return results;
}

try {
    console.log(`Scanning ${rootDir}...`);
    const data = scanFolder(rootDir);
    fs.writeFileSync(outputFilePath, JSON.stringify(data, null, 2));
    console.log(`Success! Found ${data.length} items. Saved to ${outputFilePath}`);
} catch (err) {
    console.error(`Error scanning directory: ${err.message}`);
}