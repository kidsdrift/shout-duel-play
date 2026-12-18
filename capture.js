// Mobile browsers choose the device clock. Integrate input samples across
// each 16 kHz interval so neither 44.1 nor 48 kHz devices change pitch.
class Capture extends AudioWorkletProcessor {
  constructor(){
    super()
    this.packet=new Float32Array(256)
    this.index=0
    this.width=sampleRate/16000
    this.remaining=this.width
    this.sum=0
  }
  process(inputs){
    const data=inputs[0][0]
    if(!data)return true
    for(const x of data){
      let portion=1
      while(portion>=this.remaining){
        this.sum+=x*this.remaining
        this.packet[this.index++]=this.sum/this.width
        if(this.index===256){
          this.port.postMessage(this.packet)
          this.index=0
        }
        portion-=this.remaining
        this.remaining=this.width
        this.sum=0
      }
      this.sum+=x*portion
      this.remaining-=portion
    }
    return true
  }
}
registerProcessor('capture',Capture)
