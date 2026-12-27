require("fs").mkdirSync("/tmp/gl5",{recursive:true})
const fs=require("fs")
class WebGL2RenderingContext{}
global.WebGL2RenderingContext=WebGL2RenderingContext
let i=1000,id=0
const g=new Proxy(Object.assign(new WebGL2RenderingContext(),{
 canvas:{animate(){},width:1280,height:720,style:{},setAttribute(){},addEventListener(){}},
 getExtension(x){return null},getParameter(p){
 if(p===g.VERSION)return "WebGL 2.0"
 if([g.SCISSOR_BOX,g.VIEWPORT].includes(p))return [0,0,1000,800]
 if(p===g.ALIASED_LINE_WIDTH_RANGE)return [1,1]
 return 16
 }, getContextAttributes(){return {alpha:true}},getShaderPrecisionFormat(){return {precision:23}},getProgramParameter(p,n){return n===g.LINK_STATUS?true:0},
 createShader(type){return {type}},shaderSource(sh,str){fs.writeFileSync('/tmp/gl5/'+(sh.type===g.VERTEX_SHADER?++id+'.vert':id+'.frag'),str)},getShaderInfoLog(){return ''},getProgramInfoLog(){return ''},getError(){return 0}
}),{get(t,p){if(p in t)return t[p];if(p==="isWebGL2")return true;return t[p]=/^[A-Z0-9_]+$/.test(p)?++i:()=>({})}})
let src=fs.readFileSync('selftest.cjs','utf8').split("vm.runInContext(\x60")[0].replace(/sandbox.THREE.WebGLRenderer=.*/,"sandbox.Float32Array=Float32Array; sandbox.Uint8Array=Uint8Array;els.view=g.canvas;els.view.getContext=()=>g;sandbox.WebGL2RenderingContext=WebGL2RenderingContext;")
src+=';vm.runInContext("ready=true;warp(0,18);frameState(.03);renderer.render(scene,cam);chooseSky(\'rain\');frameState(.05);renderer.render(scene,cam);chooseSky(\'snow\');frameState(.052);renderer.render(scene,cam);low=true;resize();frameState(.05);renderer.render(scene,cam)",sandbox)'
new Function("require","g","WebGL2RenderingContext",src)(require,g,WebGL2RenderingContext)
console.log(id)
