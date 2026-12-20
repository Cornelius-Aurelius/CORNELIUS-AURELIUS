'use strict';
(()=>{
 const link=document.querySelector('.back-top');
 if(!link)return;
 const show=()=>{link.hidden=window.scrollY<560;};
 link.addEventListener('click',e=>{
  e.preventDefault();
  window.scrollTo({top:0,left:0,behavior:'instant'});
  const atTop=document.querySelector('.brand');
  if(atTop)atTop.focus({preventScroll:true});
  show();
 });
 window.addEventListener('scroll',show,{passive:true});
 window.addEventListener('pageshow',show);
 show();
})();
