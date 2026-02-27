import * as path from 'node:path';
const selectInputBtn = document.getElementById('select-input');
const selectOutputBtn = document.getElementById('select-output');
const convertBtn = document.getElementById('convert');
const openFileBtn = document.getElementById('open-file');
const statusDiv = document.getElementById('status');
const inputPathSpan = document.getElementById('input-path');
const outputPathSpan = document.getElementById('output-path');
let inputPath = null;
let outputPath = null;
function setStatus(message, isError = false) {
    statusDiv.textContent = message;
    statusDiv.className = isError ? 'status error' : 'status';
}
selectInputBtn?.addEventListener('click', async () => {
    try {
        const result = await window.electronAPI.selectInputFile();
        if (result) {
            inputPath = result;
            inputPathSpan.textContent = result;
            setStatus(`Selected: ${path.basename(result)}`);
        }
        else {
            setStatus('No file selected');
        }
    }
    catch (error) {
        setStatus('Error selecting file: ' + error, true);
    }
});
selectOutputBtn?.addEventListener('click', async () => {
    try {
        const result = await window.electronAPI.selectOutputFile();
        if (result) {
            outputPath = result;
            outputPathSpan.textContent = result;
            setStatus(`Output: ${path.basename(result)}`);
        }
        else {
            setStatus('No output file selected');
        }
    }
    catch (error) {
        setStatus('Error selecting output: ' + error, true);
    }
});
convertBtn?.addEventListener('click', async () => {
    if (!inputPath) {
        setStatus('Please select an input file', true);
        return;
    }
    if (!outputPath) {
        setStatus('Please select an output file', true);
        return;
    }
    setStatus('Converting...', false);
    convertBtn.disabled = true;
    try {
        const result = await window.electronAPI.convertFile(inputPath, outputPath);
        if (result.success) {
            setStatus(result.message, false);
            openFileBtn.style.display = 'inline-block';
        }
        else {
            setStatus(result.message, true);
        }
    }
    catch (error) {
        setStatus('Conversion failed: ' + error, true);
    }
    finally {
        convertBtn.disabled = false;
    }
});
openFileBtn?.addEventListener('click', async () => {
    if (!outputPath) {
        setStatus('No output file to open', true);
        return;
    }
    try {
        await window.electronAPI.openFile(outputPath);
        setStatus('Opening file...', false);
    }
    catch (error) {
        setStatus('Error opening file: ' + error, true);
    }
});
