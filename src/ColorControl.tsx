import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { HexColorPicker } from 'react-colorful';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { clampChannel, parseHexColor, rgbToHex } from './color-values.mjs';
import './color-control.css';

type PickerType='canvasBackground'|'elementBackground'|'elementStroke';
const targetNames:Record<PickerType,string>={canvasBackground:'fondo del lienzo',elementBackground:'relleno',elementStroke:'trazo'};
function visualColor(color:string) {
  const hex = parseHexColor(color);
  if (hex) return hex;
  if (!color || color === 'transparent') return parseHexColor('#ffffff')!;
  // The SDK also accepts CSS names/rgb()/hsl(). Normalize those using the
  // browser's color parser on a detached pixel, never by inserting markup.
  const context=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  if (!context) return parseHexColor('#000000')!;
  context.fillStyle=color;context.fillRect(0,0,1,1);
  const [r,g,b,a]=context.getImageData(0,0,1,1).data;
  return {hex:rgbToHex({r,g,b}),alpha:a<255?a.toString(16).padStart(2,'0'):'',rgb:{r,g,b}};
}

function RgbChannel({label,symbol,value,onPreview,onCommit}:{label:string;symbol:string;value:number;onPreview:(value:number)=>void;onCommit:(value:number)=>void}) {
  const [text,setText]=useState(String(value));
  const editing=useRef(false);
  useEffect(()=>{if(!editing.current)setText(String(value));},[value]);
  const finish=()=>{editing.current=false;const channel=text.trim()===''?value:clampChannel(text);setText(String(channel));onCommit(channel);};
  return <label className="trazo-rgb-channel"><span aria-hidden="true">{symbol}</span><input
    type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3} aria-label={`${label} (0 a 255)`}
    value={text} onFocus={()=>{editing.current=true;}}
    onChange={e=>{const raw=e.currentTarget.value;if(!/^\d{0,3}$/.test(raw))return;setText(raw);if(raw!=='')onPreview(clampChannel(raw));}}
    onBlur={finish} onKeyDown={e=>{
      if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur();}
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();const next=clampChannel((text===''?value:Number(text))+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:1));setText(String(next));onPreview(next);}
    }}/></label>;
}

export function ColorControl({color,onChange,label,colorPickerType,children}:{color:string;onChange:(color:string)=>void;label:string;colorPickerType:PickerType;children:ReactNode}) {
  const initial=useMemo(()=>visualColor(color),[color]);
  const [open,setOpen]=useState(false);
  const [draft,setDraft]=useState(initial.hex);
  const panelId=useId();
  const helpId=useId();
  const target=targetNames[colorPickerType]??label;
  useEffect(()=>{setDraft(initial.hex);},[initial.hex]);
  const rgb=parseHexColor(draft)!.rgb;
  const commit=useCallback((hex:string)=>{
    setDraft(hex);
    const next=hex+initial.alpha;
    if(next!==color.toLowerCase())onChange(next);
  },[color,initial.alpha,onChange]);
  const changeChannel=(channel:'r'|'g'|'b',value:number,apply=false)=>{
    const next=rgbToHex({...rgb,[channel]:value});
    if(apply)commit(next);else setDraft(next);
  };
  return <div className="trazo-color-control" data-color-target={colorPickerType} onKeyDownCapture={e=>{
    // SDK palette navigation knows only its original controls. Let the browser
    // tab through the extended input group without selecting a palette swatch.
    if(e.key==='Tab')e.stopPropagation();
  }}>
    {children}
    <div className="trazo-visual-controls" onKeyDown={e=>{if(e.key!=='Escape')e.stopPropagation();}}>
      <button type="button" className="trazo-color-toggle" aria-label={`Elegir color visual de ${target}`} aria-expanded={open} aria-controls={panelId} onClick={()=>setOpen(!open)}>
        <span className="trazo-color-preview" style={{backgroundColor:color}} aria-hidden="true"/>
        <span>Elegir color</span><ChevronDown size={14} className={open?'is-open':''}/>
      </button>
      {open&&<section className="trazo-color-panel" id={panelId} aria-label={`Color visual de ${target}`}>
        <div className="trazo-color-panel-title"><span>Saturación y brillo</span><span className="trazo-draft-swatch" style={{backgroundColor:draft+initial.alpha}} aria-label={`Vista previa ${draft.toUpperCase()}`}/></div>
        <HexColorPicker color={draft} onChange={setDraft} onChangeEnd={commit} aria-label={`Selector visual de ${target}`} aria-describedby={helpId}/>
        <p className="trazo-color-hint" id={helpId}>Tono en la barra · Se aplica al soltar</p>
        <details className="trazo-rgb-details"><summary><SlidersHorizontal size={12}/>Valores RGB<span>0–255</span></summary>
          <div className="trazo-rgb-fields" role="group" aria-label={`RGB de ${target}`}>
            {(['r','g','b'] as const).map((channel,i)=><RgbChannel key={channel} symbol={['R','G','B'][i]} label={['Rojo','Verde','Azul'][i]} value={rgb[channel]} onPreview={value=>changeChannel(channel,value)} onCommit={value=>changeChannel(channel,value,true)}/>)}
          </div>
          <p className="trazo-rgb-hint">Enter o salir del campo para aplicar.</p>
        </details>
      </section>}
    </div>
  </div>;
}
