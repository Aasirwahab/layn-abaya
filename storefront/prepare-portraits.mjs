// Responsive derivatives for the arches and background of the look carousel.
import {createRequire} from 'node:module'
import {mkdir,readdir} from 'node:fs/promises'
const require=createRequire(import.meta.url)
const sharp=require(require.resolve('sharp',{paths:[require.resolve('next')]}))
await mkdir('public/portraits',{recursive:true})
const files=(await readdir('public')).filter(name=>/-(black|emerald|plum|navy|mocha|burgundy|champagne|ivory)\.png$/.test(name))
if(files.length!==8)throw Error('Expected eight portraits')
for(const name of files){
 await sharp('public/'+name).resize({width:512}).webp({quality:92,alphaQuality:100}).toFile('public/portraits/'+name.replace('.png','.webp'))
}
