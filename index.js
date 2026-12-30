const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000; // Render uses a dynamic port

// CONFIGURATION: Use relative paths so it works on any server
const rootDir = path.join(__dirname, 'uploads');
const dataFilePath = path.join(__dirname, 'data.json');

// Ensure the uploads directory exists
if (!fs.existsSync(rootDir)) {
    fs.mkdirSync(rootDir, { recursive: true });
}

// 1. Utility: Scan folder and update data.json
function refreshDatabase() {
    const results = [];

    function scan(dir) {
        if (!fs.existsSync(dir)) return;
        const files = fs.readdirSync(dir, { withFileTypes: true });
        for (const file of files) {
            const fullPath = path.join(dir, file.name);
            if (file.isDirectory()) {
                scan(fullPath);
            } else if (file.name.toLowerCase().endsWith('.png')) {
                results.push({
                    name: file.name.replace('.png', '').replace('.PNG', ''),
                    // Store path relative to the uploads folder
                    image: path.relative(rootDir, fullPath),
                    type: 'file'
                });
            }
        }
    }

    scan(rootDir);
    fs.writeFileSync(dataFilePath, JSON.stringify(results, null, 2));
    console.log(`Database refreshed. Found ${results.length} images.`);
}

// Initialize database on start
refreshDatabase();

// 2. Multer Storage Config
const storage = multer.diskStorage({
    destination: rootDir,
    filename: (req, file, cb) => {
        let name = (req.body.customName || file.originalname).replace(/[^a-z0-9.\\-_]/gi, '_');
        const uniqueName = Date.now() + '-' + name;
        cb(null, uniqueName);
    }
});
const upload = multer({ storage: storage });

// 3. Routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));
app.use('/images', express.static(rootDir));

app.get('/data.json', (req, res) => {
    res.sendFile(path.join(__dirname, 'data.json'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

app.post('/admin/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }
    refreshDatabase();
    res.send(`
        <script>
            alert('Upload successful!');
            window.location.href = '/';
        </script>
    `);
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});