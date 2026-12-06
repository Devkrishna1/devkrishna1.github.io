import {mkdir,copyFile,rm} from 'node:fs/promises';
const files=['index.html','privacy.html','favicon.ico','css/portfolio-v2.css','js/portfolio-v2.js','images/about/1.jpg'];
await rm('dist',{recursive:true,force:true});
for(const file of files){const dest='dist/'+file;await mkdir(dest.slice(0,dest.lastIndexOf('/')),{recursive:true});await copyFile(file,dest);}
