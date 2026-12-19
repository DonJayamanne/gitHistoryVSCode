const { execFile } = require('child_process');
const path = require('path');

// Keep native import for the ESM module in the packaged extension (webpack 4).
async function firstEdit(left, right) {
    const patch = await new Promise(resolve => {
        execFile(
            'git',
            ['diff', '--no-index', '--no-ext-diff', '--no-textconv', '--no-color', '-U0', '--', left, right],
            { cwd: path.dirname(left), timeout: 1500, maxBuffer: 1024 * 1024, encoding: 'utf8', windowsHide: true },
            (error, stdout) => resolve(error && error.code === 1 ? stdout : ''),
        );
    });
    if (!patch) return undefined;
    const { patchCoordinates } = await import(/* webpackIgnore: true */ '@mattbusel/throng-review/coordinates');
    for (const row of patchCoordinates(patch)) {
        if (row.type === 'added') return row.newLine - 1;
    }
    return undefined;
}

module.exports = { firstEdit };
