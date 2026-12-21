import {normalizeSettings} from './vitrine-config.mjs';
export function editorDraftBase(settings){const {onboarding,...visual}=normalizeSettings(settings||{});return visual;}
const key=id=>'kf246-visual-draft:'+id;
export function loadEditorDraft(store,storage){const base=editorDraftBase(store.settings);try{const d=JSON.parse(storage?.getItem(key(store.id))||'null');if(d&&d.base===JSON.stringify(base)&&d.draft&&typeof d.draft==='object'&&!Array.isArray(d.draft))return editorDraftBase(d.draft);}catch{}return base;}
export function saveEditorDraft(id,saved,draft,storage){try{const base=JSON.stringify(saved);if(base===JSON.stringify(draft))storage.removeItem(key(id));else storage.setItem(key(id),JSON.stringify({base,draft}));return true;}catch{return false;}}
