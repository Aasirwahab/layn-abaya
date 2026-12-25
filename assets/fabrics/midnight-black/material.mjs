// Original periodic material data. No image inputs or external dependencies.
import { crc32, deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

function uint(n) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data])
  return Buffer.concat([uint(data.length), body, uint(crc32(body))])
}
function texture(name, w, h, sample) {
  // Compensate for floating point drift at half-integer quantization boundaries.
  const rgb = (u,v) => sample(u,v).map(c => Math.min(255,Math.max(0,Math.round(c+1e-8))))
  const pixels = Buffer.alloc((3*w+1)*h)
  for (let y=0; y<h; y++) {
    assert.deepEqual(rgb(0,y/h),rgb(1,y/h))
    for (let x=0; x<w; x++) pixels.set(rgb(x/w,y/h),y*(3*w+1)+1+3*x)
  }
  for (let x=0; x<w; x++) assert.deepEqual(rgb(x/w,0),rgb(x/w,1))
  const header = Buffer.concat([uint(w),uint(h),Buffer.from([8,2,0,0,0])])
  const png = Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))])
  writeFileSync(new URL(name+'.png',import.meta.url),png)
  console.log(name,w,h,'periodic edges passed')
}
const wave = t => Math.sin(2*Math.PI*t)
function yarn(u,v) {
  const x=96*u+.035*wave(5*v+2*u)+.012*wave(21*v)
  const y=96*v+.03*wave(3*u-4*v)+.012*wave(17*u)
  const over=.5+.5*wave((x+y)/3)
  return .5+.21*wave((x+y)/3)+.22*(over*wave(x)+(1-over)*wave(y))
}
function folds(u,v) {
  const x=u+.014*wave(v+2*u)+.009*wave(v-3*u)
  return .5+.235*wave(8*x)+.12*wave(5*x+.2)+.075*wave(13*x+.04*wave(v))+.045*wave(16*x+.38)
}
function relief(name,w,h,fn,strength) {
  texture(name+'-height',w,h,(u,v)=>Array(3).fill(255*fn(u,v)))
  texture(name+'-normal',w,h,(u,v)=>{
    const x=strength*(fn(u-1/w,v)-fn(u+1/w,v))
    const y=strength*(fn(u,v+1/h)-fn(u,v-1/h))
    const s=127/Math.hypot(x,y,1)
    return [128+x*s,128+y*s,128+s]
  })
}
texture('twill-color',768,768,(u,v)=>{
  const f=.66+.68*yarn(u,v)+.025*wave(19*u+13*v)
  return [24*f,26*f,30*f]
})
relief('twill',768,768,yarn,.85)
relief('fold',1024,576,folds,22)

