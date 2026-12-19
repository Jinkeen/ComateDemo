// Streams short buffers in memory only. The main thread discards silence.
class MicBuffer extends AudioWorkletProcessor {
  constructor(){
    super();
    this.block=new Float32Array(2048);
    this.offset=0;
  }
  process(inputs){
    const channel=inputs[0]?.[0];
    if(!channel)return true;
    for(const sample of channel){
      this.block[this.offset++]=sample;
      if(this.offset===this.block.length){
        this.port.postMessage(this.block);
        this.offset=0;
      }
    }
    return true;
  }
}
registerProcessor('mic-buffer',MicBuffer);
