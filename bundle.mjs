// Optional single-file edition. The source site runs directly from index.html.
import {readFileSync, writeFileSync} from 'node:fs';
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const html=read('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'</style>')
 .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'</script>');
writeFileSync(process.argv[2]||'Tangent-Space.html',html,{flag:'wx'});
