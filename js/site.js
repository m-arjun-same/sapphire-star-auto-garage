(function(){
"use strict";
gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ease:"power3.out"});
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Lenis smooth scroll on the GSAP ticker — the reference engine */
var lenis = null;
if(!reduced && typeof Lenis !== "undefined"){
  lenis = new Lenis({lerp:.165, wheelMultiplier:1.25, smoothWheel:true, syncTouch:true, touchMultiplier:1.4});
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(function(t){ lenis.raf(t*1000); });
  gsap.ticker.lagSmoothing(0);
}
function scrollToEl(el){ if(lenis) lenis.scrollTo(el,{duration:1.4,easing:function(t){return 1-Math.pow(1-t,4);}}); else el.scrollIntoView({behavior:"smooth"}); }

/* Dubai clock */
function tickClock(){ try{ document.getElementById("clock").textContent = new Date().toLocaleTimeString("en-GB",{timeZone:"Asia/Dubai",hour:"2-digit",minute:"2-digit"}); }catch(e){} }
tickClock(); setInterval(tickClock, 20000);

/* hero image slots — cycle photos inside the headline */
document.querySelectorAll("[data-slot]").forEach(function(slot, si){
  var imgs = slot.querySelectorAll("img"), cur = 0;
  imgs.forEach(function(im,i){ if(im.classList.contains("is-on")) cur = i; });
  if(!reduced && imgs.length > 1){
    setInterval(function(){ imgs[cur].classList.remove("is-on"); cur = (cur+1)%imgs.length; imgs[cur].classList.add("is-on"); }, 2600 + si*700);
  }
});
/* hello tags cycle */
var tags = document.querySelectorAll(".htag"), ti = 0;
if(tags.length && !reduced){ setInterval(function(){ tags[ti].classList.remove("is-on"); ti=(ti+1)%tags.length; tags[ti].classList.add("is-on"); }, 2400); }

/* intro: ball settles, 12 columns wipe, hero lines rise, then hero scrub-out */
gsap.set(".hero-title .line-in",{yPercent: reduced ? 0 : 115});
if(reduced){ gsap.set(".intro",{display:"none"}); }
else{
  var tl = gsap.timeline();
  tl.from(".intro-ball",{scale:0,duration:.5,ease:"back.out(2)"})
    .to(".intro-ball",{y:90,scale:.35,opacity:0,duration:.5,ease:"power2.in"},"+=.2")
    .to(".intro-cols span",{scaleY:0,duration:.75,stagger:.04,ease:"power2.inOut"},"-=.3")
    .set(".intro",{display:"none"})
    .to(".hero-title .line-in",{yPercent:0,duration:1.1,stagger:.1,ease:"power4.out"},"-=.5")
    .from(".h-slot",{scaleX:0,transformOrigin:"left center",duration:.8,stagger:.12,ease:"power3.inOut"},"-=.7")
    .from(".hero-foot",{y:36,opacity:0,duration:.7},"-=.45")
    .from(".nav",{y:-26,opacity:0,duration:.6},"-=.55")
    .to(".h-mark path",{strokeDashoffset:0,duration:.8,ease:"power2.out"},"-=.3");
  gsap.to(".hero-title",{yPercent:-22,opacity:.25,ease:"none",
    scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:true}});
  gsap.to("[data-hero-cue]",{opacity:.15,ease:"none",
    scrollTrigger:{trigger:".hero",start:"top top",end:"40% top",scrub:true}});
}

/* generic reveals */
document.querySelectorAll(".rv").forEach(function(el){
  gsap.from(el,{y:48,opacity:0,duration:.9,ease:"power3.out",
    scrollTrigger:{trigger:el,start:"top 90%"}});
});
/* statement lines + ink draw */
gsap.from(".big-statement .st-line",{y:56,opacity:0,duration:.95,stagger:.1,ease:"power3.out",
  scrollTrigger:{trigger:".big-statement",start:"top 84%"}});
gsap.to(".ink path",{strokeDashoffset:0,ease:"none",
  scrollTrigger:{trigger:".big-statement",start:"top 78%",end:"top 35%",scrub:true}});
/* hello texts slide */
gsap.from(".hello-text",{y:60,opacity:0,duration:1,stagger:.14,ease:"power3.out",
  scrollTrigger:{trigger:".hello-bottom",start:"top 85%"}});

/* work cards: image scale settles as each sticky card arrives */
document.querySelectorAll(".wcard").forEach(function(card){
  var img = card.querySelector(".wcard-img img");
  gsap.fromTo(img,{scale:1.18},{scale:1.06,ease:"none",
    scrollTrigger:{trigger:card,start:"top bottom",end:"top top",scrub:true}});
  gsap.from(card.querySelector(".wcard-band"),{y:40,opacity:0,duration:.8,ease:"power3.out",
    scrollTrigger:{trigger:card,start:"top 82%"}});
});
/* cursor tag "[ Open the case ]" follows on card hover */
var tag = document.getElementById("cursorTag");
if(window.matchMedia("(hover:hover) and (pointer:fine)").matches){
  window.addEventListener("mousemove",function(e){ gsap.to(tag,{x:e.clientX,y:e.clientY,duration:.4,ease:"power2.out"}); });
  window.addEventListener("scroll",function(){ gsap.to(tag,{opacity:0,duration:.25}); },{passive:true});
  document.querySelectorAll("[data-hover-case]").forEach(function(card){
    card.addEventListener("mouseenter",function(){ tag.textContent="[ Book on WhatsApp ]"; gsap.to(tag,{opacity:1,duration:.3}); });
    card.addEventListener("mouseleave",function(){ gsap.to(tag,{opacity:0,duration:.3}); });
  });
}

/* kern game: every letter of "finish" drags sideways */
var word = document.getElementById("kernWord"), msg = document.getElementById("kernMsg"),
    guides = document.getElementById("kernGuides"), backBtn = document.getElementById("kernBack"),
    letters = Array.prototype.slice.call(word.querySelectorAll("span")), offs = letters.map(function(){return 0;});
letters.forEach(function(letter, idx){
  var dragging=false, startX=0, base=0;
  letter.addEventListener("pointerdown",function(e){ dragging=true; base=offs[idx]; startX=e.clientX; letter.setPointerCapture(e.pointerId); });
  letter.addEventListener("pointermove",function(e){ if(!dragging) return; offs[idx]=base+(e.clientX-startX);
    gsap.set(letter,{x:offs[idx]}); letter.style.color="var(--main)";
    msg.textContent = Math.abs(offs[idx])<4 ? "Perfect. Dead on the guide." : "See it? One letter out and the whole word wobbles."; backBtn.hidden=false; });
  letter.addEventListener("pointerup",function(){ dragging=false; });
});
document.getElementById("kernMess").addEventListener("click",function(){
  letters.forEach(function(letter,i){ offs[i]=(i%2? -1:1)*(14+i*7); letter.style.color="var(--main)"; gsap.to(letter,{x:offs[i],duration:.7,ease:"elastic.out(1,.6)"}); });
  msg.textContent="See it? One letter out and the whole word wobbles."; backBtn.hidden=false;
});
backBtn.addEventListener("click",function(){
  letters.forEach(function(letter,i){ offs[i]=0; gsap.to(letter,{x:0,duration:.7,ease:"power3.out"}); letter.style.color=""; });
  msg.textContent="Back on the guides. That's the job."; backBtn.hidden=true;
});
document.getElementById("kernShow").addEventListener("click",function(){
  guides.classList.toggle("on");
  msg.textContent = guides.classList.contains("on") ? "Six equal bays. Every letter earns its space." : "Your turn. Drag a letter.";
});
/* spec rows reveal */
gsap.from(".d-row",{y:44,opacity:0,duration:.85,stagger:.1,ease:"power3.out",
  scrollTrigger:{trigger:".details-rows",start:"top 88%"}});

/* footer parallax + giant lines */
gsap.fromTo("[data-footer-in]",{y:-70},{y:0,ease:"none",
  scrollTrigger:{trigger:".footer-wrap",start:"top bottom",end:"top 25%",scrub:true}});
gsap.from(".footer-big .f-line-in",{yPercent:112,duration:.95,stagger:.09,ease:"power4.out",
  scrollTrigger:{trigger:".footer-big",start:"top 92%"}});
document.getElementById("toTop").addEventListener("click",function(){
  if(lenis) lenis.scrollTo(0,{duration:1.5}); else window.scrollTo({top:0,behavior:"smooth"});
});

/* menu overlay: 8-panel wipe + link transitions */
var menuTl = gsap.timeline({paused:true})
  .set("#menu",{visibility:"visible"})
  .to(".menu-cols span",{scaleY:1,duration:.55,stagger:.045,ease:"power2.inOut"})
  .from(".menu-links a",{y:56,opacity:0,duration:.55,stagger:.055,ease:"power3.out"},"-=.18")
  .from(".menu-foot",{opacity:0,duration:.35},"-=.25");
function setMenu(o){ document.getElementById("menu").setAttribute("aria-hidden",String(!o));
  if(o){ menuTl.timeScale(1).play(); if(lenis) lenis.stop(); } else { menuTl.timeScale(1.6).reverse(); if(lenis) lenis.start(); } }
document.getElementById("menuBtn").addEventListener("click",function(){ setMenu(true); });
document.getElementById("menuClose").addEventListener("click",function(){ setMenu(false); });
document.querySelectorAll(".menu-links a").forEach(function(a){
  a.addEventListener("click",function(e){
    var id=a.getAttribute("href"); e.preventDefault(); setMenu(false);
    setTimeout(function(){ var el=document.querySelector(id); if(el) scrollToEl(el); },380);
  });
});
document.querySelectorAll(".nav-logo").forEach(function(a){
  a.addEventListener("click",function(e){ e.preventDefault(); if(lenis) lenis.scrollTo(0,{duration:1.4}); else window.scrollTo({top:0,behavior:"smooth"}); });
});
window.addEventListener("load",function(){ ScrollTrigger.refresh(); });
})();
