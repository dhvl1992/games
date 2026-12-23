"use strict";
// ---------- shots off the back foot ----------  (columns as in front-foot.js)
// back: both feet go where the ball needs them
Object.assign(shotBook,{
 punch:{name:'Back-foot punch',back:true,short:.045},
 block:{name:'Back-foot push',back:true,hold:true,like:()=>'punch'},
 cut:{name:'Cut',back:true,short:.09,low:[[.16,.90,.34],[.30,-.48,.82]]},
 late:{name:'Late cut',back:true},
 pull:{name:'Pull',back:true},
 hook:{name:'Pull',back:true,quick:1.15,like:()=>'pull'}
});
