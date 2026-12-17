/** Historical viewing time is independent of the physical simulation clock. */
export function minuteLabel(index) {
  if (!Number.isInteger(index) || index < 0 || index > 1440) throw new Error("分钟索引无效");
  return `${String(Math.floor(index/60)).padStart(2,"0")}:${String(index%60).padStart(2,"0")}`;
}

/** Pace saved frames in order. A slow read delays playback; no minute is skipped. */
export class HistoryPlayer {
  constructor({getCursor, seek, onState=()=>{}, totalSteps=1440, durationMs=600000,
    now=()=>performance.now(), schedule=(fn,ms)=>setTimeout(fn,ms), cancel=id=>clearTimeout(id)}) {
    if(typeof getCursor!=="function"||typeof seek!=="function"||!Number.isInteger(totalSteps)||totalSteps<1
      ||!Number.isFinite(durationMs)||durationMs<=0)throw new Error("回放参数无效");
    Object.assign(this,{getCursor,seek,onState,totalSteps,now,schedule,cancel});
    this.interval=durationMs/totalSteps;this.playing=false;this.completed=false;
    this.token=0;this.timer=null;this.inflight=null;this.elapsed=0;this.started=null;
    this.visited=[];this.error=null;this.deadline=null;this.remaining=this.interval;
  }
  state() {
    return {playing:this.playing,completed:this.completed,error:this.error,
      current_index:this.getCursor(),visited_steps:this.visited.length,
      start_index:this.visited[0]??null,
      active_elapsed_ms:this.elapsed+(this.started==null?0:this.now()-this.started)};
  }
  emit(){this.onState(this.state());}
  play() {
    if(this.playing)return;
    const cursor=this.getCursor();
    if(!Number.isInteger(cursor)||cursor<0||cursor>=this.totalSteps)throw new Error("尚无可回放的分钟");
    if(this.completed)return;
    if(!this.visited.length)this.visited.push(cursor);
    this.error=null;this.playing=true;this.started=this.now();
    this.deadline=this.started+this.remaining;this.emit();this.queue(++this.token);
  }
  queue(token){this.timer=this.schedule(()=>this.tick(token),Math.max(0,this.deadline-this.now()));}
  async tick(token) {
    if(!this.playing||token!==this.token)return;
    const cursor=this.getCursor();
    if(cursor===this.totalSteps-1){
      this.elapsed+=this.now()-this.started;this.started=null;this.playing=false;this.completed=true;
      this.emit();return;
    }
    const controller=new AbortController();this.inflight=controller;
    try{
      const success=await this.seek(cursor+1,controller.signal);
      if(token!==this.token||!this.playing)return;
      if(!success||this.getCursor()!==cursor+1)throw new Error("下一分钟没有成功读取，回放已停止");
      this.visited.push(cursor+1);this.remaining=this.interval;
      this.deadline+=this.interval;this.emit();this.queue(token);
    }catch(error){if(token===this.token){this.pause();this.error=error.message;this.emit();}}
    finally{if(this.inflight===controller)this.inflight=null;}
  }
  pause() {
    if(this.playing){
      this.elapsed+=this.now()-this.started;this.started=null;
      this.remaining=Math.max(0,Math.min(this.interval,this.deadline-this.now()));
    }
    this.playing=false;++this.token;
    if(this.timer!=null)this.cancel(this.timer);
    this.timer=null;this.inflight?.abort();this.inflight=null;this.emit();
  }
  reset(){this.pause();this.completed=false;this.visited=[];this.elapsed=0;this.error=null;this.remaining=this.interval;this.emit();}
  destroy(){this.pause();this.onState=()=>{};}
}
