/* The scroll, as one number s. 0 to 1 is the opening. Then six machines, each held for a while, with a turn of the ring between them. */
import {lin} from './parts.js';
export const S={IN:.86,OUT:.8,STEP:.4,TURN:.28,END:2.98,HASH:.945};
export const COUNT=6;
export const stop=i=>i?.94+S.STEP*i:S.HASH;           // the best place to look at machine i
export const from=i=>i?1+S.STEP*(i-1)+S.TURN:.88;     // its hold starts
export const to=i=>i<COUNT-1?1+S.STEP*i:S.END;        // its hold ends and the ring starts to turn
/* which machine is in front, and how far the turn to the next one has come */
export const at=s=>{let j=0;while(j<COUNT-1&&s>=from(j+1))j++;return{j,t:j<COUNT-1?lin(s,to(j),from(j+1)):0};};
