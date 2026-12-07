/**
 * DiceBear avatars are generated locally (works offline). Add a style by importing it and listing it in STY (and in server/src/lib/avatars.js).
 */
import {createAvatar} from '@dicebear/core';
import {adventurer,avataaars,bigSmile,bottts,croodles,funEmoji,lorelei,micah,notionists,openPeeps,pixelArt,thumbs} from '@dicebear/collection';

export const STY={adventurer,avataaars,bigSmile,bottts,croodles,funEmoji,lorelei,micah,notionists,openPeeps,pixelArt,thumbs},BG=['c4b5fd','ddd6fe','f5d0fe','fbcfe8','bae6fd','fde68a','bbf7d0'],AC=new Map();

export const dice=(st,seed)=>{const k=st+seed;if(!AC.has(k))AC.set(k,createAvatar(STY[st]||adventurer,{seed:seed||'x',backgroundColor:BG}).toDataUri());return AC.get(k)};
