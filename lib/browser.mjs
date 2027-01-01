// open(page): page is a path relative to the studio root, e.g. 'ep01_short/index.html'
import {createRequire} from 'module';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=await import('/opt/npm-tools/node_modules/playwright/index.mjs');
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export async function open(page=process.env.PAGE){const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+ROOT+'/'+page);await p.evaluate(()=>Promise.all([document.fonts.load('50px Anton'),document.fonts.ready]));return{b,p}}
