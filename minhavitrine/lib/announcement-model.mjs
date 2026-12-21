export const ANNOUNCEMENT_DEFAULT={background:'',text:'',seconds:4,effect:'fade',arrows:false};
export const ANNOUNCEMENT_TEMPLATES=['Descubra sua próxima fragrância','Confira as novidades do nosso catálogo','Encontre o presente perfeito','Fragrâncias que marcam momentos','Atendimento personalizado','O melhor da perfumaria em um só lugar'];
const color=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v:'';
export function announcementStyle(value={}){const s=value&&typeof value==='object'?value:{};return {background:color(s.background),text:color(s.text),seconds:[3,4,5,7,10].includes(Number(s.seconds))?Number(s.seconds):4,effect:['fade','slide','none'].includes(s.effect)?s.effect:'fade',arrows:s.arrows===true};}
