import { copyFileSync } from 'node:fs';
copyFileSync('node_modules/sql.js/dist/sql-wasm.wasm', 'src/assets/sql-wasm.wasm');
