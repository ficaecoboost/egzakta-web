/* Lights each lobby door logo once, as its door comes into view, left to right (Filip's door-logos.zip; door-logos.css). */
(function(){
 var logos=document.querySelectorAll('.door .door-logo');
 /* not on the way back through a door (vrata.js leave()): the logos are simply there */
 if(!logos.length||!('IntersectionObserver' in window)||document.documentElement.classList.contains('came-back'))return;
 document.documentElement.classList.add('js-door-logos');
 var io=new IntersectionObserver(function(entries){
  entries.forEach(function(e){if(!e.isIntersecting)return;var i=Array.prototype.indexOf.call(logos,e.target);
   e.target.style.animationDelay=(i*120)+'ms';e.target.classList.add('is-lit');io.unobserve(e.target)});
 },{threshold:.4});
 logos.forEach(function(el){io.observe(el)});
})();