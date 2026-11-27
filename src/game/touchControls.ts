export type StickTouch = {
  identifier:number; pageX:number; pageY:number; locationX:number; locationY:number;
};
export type StickOutput = {x:number;y:number;knobX:number;knobY:number};
export const RESTING_STICK:StickOutput={x:0,y:0,knobX:0,knobY:0};

// Track one finger by identifier. Action-button touches never alter its origin,
// average its coordinates or delay its release.
export function createStickController(size:number,emit:(state:StickOutput)=>void){
  let owner:{id:number;centerX:number;centerY:number}|null=null;
  const radius=size/3,deadzone=6,knobTravel=size*.2;
  const update=(touch:StickTouch)=>{
    if(!owner)return;
    const dx=touch.pageX-owner.centerX,dy=touch.pageY-owner.centerY;
    const distance=Math.hypot(dx,dy);
    if(!Number.isFinite(distance))return;
    if(distance<=deadzone){emit(RESTING_STICK);return;}
    const strength=Math.min(1,(distance-deadzone)/(radius-deadzone));
    const x=dx/distance*strength,y=dy/distance*strength;
    emit({x,y,knobX:x*knobTravel,knobY:y*knobTravel});
  };
  const cancel=()=>{
    if(!owner)return;
    owner=null;
    emit(RESTING_STICK);
  };
  return {
    begin(touch:StickTouch){
      if(owner||![touch.pageX,touch.pageY,touch.locationX,touch.locationY].every(Number.isFinite))return false;
      owner={id:touch.identifier,centerX:touch.pageX-touch.locationX+size/2,centerY:touch.pageY-touch.locationY+size/2};
      update(touch);
      return true;
    },
    move(touches:readonly StickTouch[]){
      if(!owner)return;
      const touch=touches.find(t=>t.identifier===owner!.id);
      if(touch)update(touch);
    },
    release(identifier:number){if(owner?.id===identifier)cancel();},
    end(changed:readonly Pick<StickTouch,"identifier">[],remaining:readonly Pick<StickTouch,"identifier">[]){
      if(owner&&(changed.some(t=>t.identifier===owner!.id)||!remaining.some(t=>t.identifier===owner!.id)))cancel();
    },
    cancel,
  };
}

export type DeviceInsets={left:number;right:number;top:number;bottom:number};
export function controlLayout(insets:DeviceInsets,compact:boolean){
  const stickSize=compact?96:112;
  const bottomPadding=Math.max(12,insets.bottom+12);
  return {stickSize,bottomPadding,height:stickSize+12+bottomPadding,sidePadding:compact?28:36};
}
