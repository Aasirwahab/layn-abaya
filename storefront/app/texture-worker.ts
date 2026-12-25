export {}

self.onmessage=async ({data:{id,url}})=>{
  try{
    const response=await fetch(url,{cache:'force-cache'})
    if(!response.ok)throw new Error()
    // The braid shader mixes straight RGB with its own alpha.
    const bitmap=await createImageBitmap(await response.blob(),{premultiplyAlpha:'none'})
    try{
      self.postMessage({id,bitmap},{transfer:[bitmap]})
    }catch(error){
      bitmap.close()
      throw error
    }
  }catch{
    self.postMessage({id,bitmap:null})
  }
}
