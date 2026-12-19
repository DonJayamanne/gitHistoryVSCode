const assert = require('assert');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { firstEdit } = require('../src/commandHandlers/fileCommit/firstEdit');

async function check() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'history comparison '));
    const left = path.join(dir, 'old.txt');
    const right = path.join(dir, 'new.txt');
    try {
        fs.writeFileSync(left, 'same\nold');
        fs.writeFileSync(right, 'same\nnew');
        assert.strictEqual(await firstEdit(left, right), 1);
        fs.writeFileSync(left, 'same\nremoved\n');
        fs.writeFileSync(right, 'same\n');
        assert.strictEqual(await firstEdit(left, right), undefined);
        assert.strictEqual(await firstEdit(left, left), undefined);
    } finally {
        fs.unlinkSync(left);
        fs.unlinkSync(right);
        fs.rmdirSync(dir);
    }
}

check().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
