require('./stubs.js');
class N{constructor(t){this.tag=t;this.children=[];this.attrs={};this.listeners={};this.style={};this.value='';this.checked=false;this.disabled=false;this.selected=false;}
 append(...k){for(const x of k)this.children.push(x);} replaceChildren(...k){this.children=[...k];} setAttribute(k,v){this.attrs[k]=v;} addEventListener(e,f){(this.listeners[e]??=[]).push(f);}
 querySelectorAll(sel){const out=[];const walk=n=>{if(!(n instanceof N))return;if(n.tag==='input'&&n.checked)out.push(n);n.children.forEach(walk)};walk(this);return out;}
 querySelector(){return null} remove(){} close(){} showModal(){} focus(){} get textContent(){return this.children.map(c=>c instanceof N?c.textContent:String(c.text??'')).join(' ')}}
globalThis.Node=N;
globalThis.document={createElement:t=>new N(t),createTextNode:t=>({text:t}),createElementNS:(n,t)=>new N(t),addEventListener(){},removeEventListener(){},activeElement:null,body:new N("body"),querySelector:()=>null,documentElement:new N('html'),getElementById:()=>null};
globalThis.history={replaceState(){}};globalThis.requestAnimationFrame=()=>0;
globalThis.window.dispatchEvent=()=>{};globalThis.Event=class{};globalThis.EventTarget=class{addEventListener(){}dispatchEvent(){}};
globalThis.HTMLElement=N;globalThis.ResizeObserver=class{observe(){}};
globalThis.N=N;
