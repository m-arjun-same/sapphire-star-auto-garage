(function(){
"use strict";
gsap.registerPlugin(ScrollTrigger);
gsap.registerEase ? null : null;
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var lenis = null;
if(!reduced && typeof Lenis !== "undefined"){
  lenis = new Lenis({lerp:.165, wheelMultiplier:1.25});
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(function(t){ lenis.raf(t*1000); });
  gsap.ticker.lagSmoothing(0);
}
/* Dubai clock */
function tickClock(){
  try{
    var t = new Date().toLocaleTimeString("en-GB",{timeZone:"Asia/Dubai",hour:"2-digit",minute:"2-digit"});
    document.getElementById("clock").textContent = "Dubai " + t + " GMT+4";
  }catch(e){}
}
tickClock(); setInterval(tickClock, 20000);
/* intro: ball drops, 12 columns wipe up, hero lines rise */
gsap.set(".hero-title .line-in",{yPercent: reduced ? 0 : 112});
if(reduced){
  gsap.set(".intro",{display:"none"});
}else{
  var tl = gsap.timeline();
  tl.from(".intro-ball",{scale:0,duration:.45,ease:"power2.out"})
    .to(".intro-ball",{y:120,scale:.4,opacity:0,duration:.5,ease:"power2.in"},"+=.15")
    .to(".intro-cols span",{scaleY:0,duration:.7,stagger:.035,ease:"power2.inOut"},"-=.25")
    .set(".intro",{display:"none"})
    .to(".hero-title .line-in",{yPercent:0,duration:1.05,stagger:.09,ease:"power4.out"},"-=.45")
    .from(".rv-hero",{y:44,opacity:0,duration:.8,stagger:.1,ease:"power3.out"},"-=.55");
}
/* generic reveals */
document.querySelectorAll(".rv").forEach(function(el){
  gsap.from(el,{y:46,opacity:0,duration:.85,ease:"power3.out",
    scrollTrigger:{trigger:el,start:"top 90%"}});
});
/* ink draw + statement */
gsap.to(".ink path",{strokeDashoffset:0,ease:"none",
  scrollTrigger:{trigger:".big-statement",start:"top 78%",end:"top 35%",scrub:true}});
gsap.from(".big-statement .st-line",{y:54,opacity:0,duration:.9,stagger:.09,ease:"power3.out",
  scrollTrigger:{trigger:".big-statement",start:"top 84%"}});
/* hello cycle words */
var words = document.querySelectorAll(".cycle-word"), wi = 0;
if(words.length){ setInterval(function(){ words[wi].classList.remove("is-on"); wi=(wi+1)%words.length; words[wi].classList.add("is-on"); }, 2400); }
/* service cards slide in alternating */
gsap.utils.toArray(".rv-card").forEach(function(card,i){
  gsap.from(card,{x:(i%2? 90 : -90),opacity:0,duration:1,ease:"power3.out",
    scrollTrigger:{trigger:card,start:"top 88%"}});
});
/* cursor tag follows on card hover (fine pointers only) */
var tag = document.getElementById("cursorTag");
if(window.matchMedia("(hover:hover) and (pointer:fine)").matches){
  window.addEventListener("mousemove",function(e){ gsap.to(tag,{x:e.clientX,y:e.clientY,duration:.35,ease:"power2.out"}); });
  window.addEventListener("scroll",function(){ gsap.to(tag,{opacity:0,scale:.6,duration:.25}); },{passive:true});
  document.querySelectorAll(".card").forEach(function(card){
    card.addEventListener("mouseenter",function(){ tag.textContent = card.getAttribute("data-tag") || "Book this →"; gsap.to(tag,{opacity:1,scale:1,duration:.3}); });
    card.addEventListener("mouseleave",function(){ gsap.to(tag,{opacity:0,scale:.6,duration:.3}); });
  });
}
/* parallax images */
document.querySelectorAll("[data-parallax]").forEach(function(img){
  gsap.fromTo(img,{yPercent:-7},{yPercent:7,ease:"none",
    scrollTrigger:{trigger:img.parentElement,start:"top bottom",end:"bottom top",scrub:true}});
});
/* kern game: drag the L */
var drag = document.getElementById("kernDrag"), stage = document.getElementById("kernStage"),
    msg = document.getElementById("kernMsg"), guides = document.getElementById("kernGuides"),
    dragging=false, startX=0, curX=0, baseX=0;
function setDrag(x){ curX=x; drag.style.transform="translateX("+x+"px)"; }
drag.addEventListener("pointerdown",function(e){ dragging=true; startX=e.clientX-baseX; drag.setPointerCapture(e.pointerId); });
drag.addEventListener("pointermove",function(e){ if(!dragging) return; var x=e.clientX-startX; baseX=x; setDrag(x);
  msg.textContent = Math.abs(x)<4 ? "Perfect. Dead on the guide." : (x>0 ? "Too far right — the eye trips there." : "Too far left — give it air."); });
drag.addEventListener("pointerup",function(){ dragging=false; });
document.getElementById("kernMess").addEventListener("click",function(){ baseX=34; gsap.to({v:curX},{v:34,duration:.6,ease:"power3.out",onUpdate:function(){ setDrag(this.targets()[0].v); }}); msg.textContent="See it? One letter out and the whole word wobbles."; });
document.getElementById("kernBack").addEventListener("click",function(){ baseX=0; gsap.to({v:curX},{v:0,duration:.6,ease:"power3.out",onUpdate:function(){ setDrag(this.targets()[0].v); }}); msg.textContent="Back on the guide. That's the job."; });
document.getElementById("kernShow").addEventListener("click",function(){ guides.classList.toggle("on"); msg.textContent = guides.classList.contains("on") ? "Nine equal bays. Every letter earns its space." : "A finish is millimetres. So is trust."; });
/* footer parallax + lines */
gsap.fromTo("[data-footer-in]",{y:-60},{y:0,ease:"none",
  scrollTrigger:{trigger:".footer-wrap",start:"top bottom",end:"top 30%",scrub:true}});
gsap.from(".footer-big .f-line-in",{yPercent:112,duration:.9,stagger:.08,ease:"power4.out",
  scrollTrigger:{trigger:".footer-big",start:"top 90%"}});
document.getElementById("toTop").addEventListener("click",function(){
  if(lenis) lenis.scrollTo(0,{duration:1.25}); else window.scrollTo({top:0,behavior:"smooth"});
});
/* menu overlay: 8-panel wipe */
var menuTl = gsap.timeline({paused:true})
  .set("#menu",{visibility:"visible"})
  .to(".menu-cols span",{scaleY:1,duration:.5,stagger:.045,ease:"power2.inOut"})
  .from(".menu-links a",{y:54,opacity:0,duration:.55,stagger:.055,ease:"power3.out"},"-=.18")
  .from(".menu-foot",{opacity:0,duration:.35},"-=.25");
function setMenu(o){ document.getElementById("menu").setAttribute("aria-hidden",String(!o));
  if(o){ menuTl.timeScale(1).play(); if(lenis) lenis.stop(); } else { menuTl.timeScale(1.5).reverse(); if(lenis) lenis.start(); } }
document.getElementById("menuBtn").addEventListener("click",function(){ setMenu(true); });
document.getElementById("menuClose").addEventListener("click",function(){ setMenu(false); });
document.querySelectorAll(".menu-links a").forEach(function(a){
  a.addEventListener("click",function(e){
    var id=a.getAttribute("href"); e.preventDefault(); setMenu(false);
    setTimeout(function(){ var el=document.querySelector(id); if(el){ if(lenis) lenis.scrollTo(el,{duration:1.1}); else el.scrollIntoView({behavior:"smooth"}); } },350);
  });
});
window.addEventListener("load",function(){ ScrollTrigger.refresh(); });
})();
