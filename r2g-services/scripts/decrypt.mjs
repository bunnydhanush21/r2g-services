import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Module from '../assets/mesh_loader.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function computeSignature(hostname, timestamp) {
  let r = BigInt("14695981039346656037");
  let n = BigInt("1099511628211");
  let a = BigInt("0xFFFFFFFFFFFFFFFF");
  const str1 = "Meshy_Crypto_Key";
  const str2 = hostname + ":" + timestamp;
  for (let i = 0; i < str1.length; i++) {
    r ^= BigInt(str1.charCodeAt(i));
    r = (r * n) & a;
  }
  for (let i = 0; i < str2.length; i++) {
    r ^= BigInt(str2.charCodeAt(i));
    r = (r * n) & a;
  }
  r ^= r >> BigInt(33);
  r = (r * BigInt("0xff51afd7ed558ccd")) & a;
  r ^= r >> BigInt(33);
  r = (r * BigInt("0xc4ceb9fe1a85ec53")) & a;
  r ^= r >> BigInt(33);
  return r.toString(16).padStart(16, "0");
}

async function run() {
  const wasmPath = path.join(__dirname, '../assets/mesh_loader.wasm');
  console.log('Loading WASM module...');
  const wasmBinary = fs.readFileSync(wasmPath);
  const mod = await Module({
    wasmBinary: wasmBinary,
    locateFile: (p) => (p.endsWith('.wasm') ? wasmPath : p)
  });

  const hostname = 'localhost';
  const timestamp = Date.now();
  const signature = computeSignature(hostname, timestamp);
  console.log('Authorizing with:', { hostname, timestamp, signature });

  const authOk = mod.authorize(hostname, timestamp, signature);
  console.log('Authorization result:', authOk);
  if (!authOk) {
    throw new Error('Authorization failed');
  }

  const meshyFilePath = path.join(__dirname, '../assets/model.meshy');
  const buffer = fs.readFileSync(meshyFilePath);
  const uint8 = new Uint8Array(buffer);
  console.log('Processing model.meshy (bytes:', uint8.length, ')...');

  const res = mod.processMeshyFile(uint8);
  console.log('Process success:', res.success);
  if (!res.success) {
    throw new Error('Failed to process meshy file: ' + res.error);
  }

  const glbData = res.data;
  const glbPath = path.join(__dirname, '../assets/r2g-logo.glb');
  fs.writeFileSync(glbPath, Buffer.from(glbData));
  console.log('Successfully wrote GLB model to:', glbPath, 'size:', glbData.length);
}

run().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
