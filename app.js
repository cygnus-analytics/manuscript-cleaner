const express = require("express");
const app = express();

app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;

const htmlInterface = `
<!DOCTYPE html>
<html>
<head>
    <title>Manuscript Cleaner Pro</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; display: flex; flex-direction: column; height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; background: #f0f2f5; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; background: white; padding: 15px 25px; border-radius: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); }
        .container { display: flex; flex: 1; gap: 20px; min-height: 0; }
        .column { flex: 1; display: flex; flex-direction: column; gap: 10px; }
        .toolbar { display: flex; justify-content: space-between; align-items: center; }
        textarea { flex: 1; padding: 15px; font-size: 18px; border: 1px solid #ddd; border-radius: 8px; resize: none; line-height: 1.6; outline: none; transition: border 0.3s; }
        textarea:focus { border-color: #3498db; }
        
        button { padding: 8px 16px; border: none; border-radius: 5px; cursor: pointer; font-weight: 600; transition: all 0.2s; }
        .btn-action { background: #3498db; color: white; }
        .btn-action:hover { background: #2980b9; }
        .btn-main { background: #2ecc71; color: white; font-size: 18px; padding: 12px 30px; }
        .btn-main:hover { background: #27ae60; transform: translateY(-1px); }
        h3 { margin: 0; color: #2c3e50; }
        label { font-weight: bold; color: #7f8c8d; text-transform: uppercase; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <h3>Manuscript Devanagari Extractor</h3>
        <button class="btn-main" onclick="processText()">Clean Text ➔</button>
    </div>

    <div class="container">
        <div class="column">
            <div class="toolbar">
                <label>Messy OCR Input (Includes Transliteration)</label>
                <button class="btn-action" onclick="pasteInput()">Paste</button>
            </div>
            <textarea id="input" placeholder="Paste text with (transliteration) here..."></textarea>
        </div>

        <div class="column">
            <div class="toolbar">
                <label>Clean Devanagari Only</label>
                <button class="btn-action" id="copyBtn" onclick="copyOutput()">Copy Result</button>
            </div>
            <textarea id="output" placeholder="Pure Devanagari will appear here..." readonly></textarea>
        </div>
    </div>

<script>
    async function pasteInput() {
        try {
            const text = await navigator.clipboard.readText();
            document.getElementById('input').value = text;
        } catch (err) {
            alert("Please allow clipboard permissions.");
        }
    }

    function copyOutput() {
        const outputText = document.getElementById('output');
        if (!outputText.value) return;
        navigator.clipboard.writeText(outputText.value).then(() => {
            const btn = document.getElementById('copyBtn');
            btn.innerText = "✅ Copied!";
            setTimeout(() => { btn.innerText = "Copy Result"; }, 2000);
        });
    }

    function processText() {
        const input = document.getElementById('input').value;
        const lines = input.split('\\n');
        
        // Matches any character in the Devanagari Unicode block
        const devanagariRegex = /[\\u0900-\\u097F]/;
        
        // Matches labels like L1, Line 1, Margin, etc.
        const labelRegex = /^(L\\d+|Line\\s+\\d+|Column\\s+\\d+.*?|Devanagari|IAST|Notes|.*?Margin|.*?Corner|Right Page|Left Page):\\s*/i;

        const cleaned = lines
            .map(line => {
                // Ignore lines that don't have any Devanagari at all
                if (!devanagariRegex.test(line)) return null;

                // 1. Handle separators: Split by '/' or '|' and take the first part (Devanagari side)
                let text = line.split(/[\\/|]/)[0];

                // 2. Remove leading metadata/labels
                text = text.replace(labelRegex, '');

                // 3. Remove content in parentheses (transliteration or notes)
                text = text.replace(/\\(.*?\\)/g, '');

                // 4. REMOVE ALL Latin/English letters (a-z, A-Z)
                text = text.replace(/[a-zA-Z]/g, '');

                // 5. REMOVE ALL Western digits (0-9) 
                // This will remove '48', '55', '68' while keeping '४८', '७०'
                text = text.replace(/[0-9]/g, '');

                // 6. Final Polish: Clean up stray punctuation like dots or colons often left by labels
                text = text.replace(/^[\\s:.]+/, '').trim();

                return text;
            })
            .filter(line => line !== null && line.length > 0);

        document.getElementById('output').value = cleaned.join('\\n');
    }
</script>
</body>
</html>
`;

app.get("/", (req, res) => res.send(htmlInterface));

app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
  });
