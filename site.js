(function(){
'use strict';
var KEY='461f0ba0-441f-448d-a5b8-a2887b7c7203',EP='https://api.web3forms.com/submit';
var SV={"gardens":{"short":"landscape","options":["Landscape design","Retaining walls","Paving and paths","Turf and lawn","Garden beds and planting","Full backyard makeover","Garden care"],"size":true,"extra":{"legend":"How often?","name":"frequency","items":["Fortnightly","Monthly","One-off"],"when":["Garden care"]}},"excavation":{"short":"Excavation","options":["Dig-out","Levelling","Trenching","Site preparation","Driveway base","Not sure"],"size":true,"extra":null},"rubbish":{"short":"Rubbish Removal","options":["Household junk","Green waste","Mattress","Garage clear-out","Renovation waste","Commercial clear-out"],"size":false,"extra":{"legend":"When do you need it gone?","name":"timing","items":["Next day","This week","Flexible"]}},"pressure":{"short":"Pressure Washing","options":["Driveway","Walkways","Patio","Roof","Other outdoor area"],"size":false,"extra":null}};
var NAMES={gardens:'Landscape Design & Garden Care',excavation:'Excavation Hire',rubbish:'Rubbish Removal',pressure:'Pressure Washing'};
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var nav=document.getElementById('nav'),burger=document.getElementById('burger'),hd=document.querySelector('.hd');

var yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();

/* header shrinks on scroll */
if(hd){var sc=function(){hd.classList.toggle('scrolled',(window.scrollY||0)>24)};window.addEventListener('scroll',sc,{passive:true});sc()}

/* phone menu */
function closeNav(){if(nav&&burger){nav.classList.remove('open');burger.setAttribute('aria-expanded','false')}}
if(burger)burger.addEventListener('click',function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o?'true':'false')});

/* rotating service name in the home headline */
setInterval(function(){document.querySelectorAll('.rot').forEach(function(r){var k=[].slice.call(r.children),i=0;k.forEach(function(e,j){if(e.classList.contains('on'))i=j;e.classList.remove('out')});k[i].classList.remove('on');k[i].classList.add('out');k[(i+1)%k.length].classList.add('on')})},2800);

/* quote form */
function subopts(k){
  var s=SV[k],h='<fieldset><legend>What needs doing?</legend><div class="chips">';
  s.options.forEach(function(o){h+='<label><input type="checkbox" name="job" value="'+o+'">'+o+'</label>'});
  h+='</div></fieldset>';
  if(s.size){h+='<fieldset><legend>Job size</legend><div class="chips"><label><input type="radio" name="size" value="Small">Small</label><label><input type="radio" name="size" value="Medium">Medium</label><label><input type="radio" name="size" value="Large project">Large project</label></div></fieldset>'}
  if(s.extra){
    h+='<fieldset'+(s.extra.when?' id="freq" hidden':'')+'><legend>'+s.extra.legend+'</legend><div class="chips">';
    s.extra.items.forEach(function(o){h+='<label><input type="radio" name="'+s.extra.name+'" value="'+o+'">'+o+'</label>'});
    h+='</div></fieldset>';
  }
  return h;
}
function update(k){
  var so=document.getElementById('subopts'),b=document.getElementById('q-btn');
  if(so)so.innerHTML=subopts(k);
  if(b)b.textContent='Get my free '+SV[k].short+' quote';
}
function setSvc(f,k){var rb=f.querySelector('input[name=svc][value="'+k+'"]');if(rb&&!rb.checked){rb.checked=true;update(k)}}
function focusForm(f){
  f.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
  var i=f.querySelector('#q-name');if(i)setTimeout(function(){i.focus({preventScroll:true})},reduce?0:500);
}

document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-form]');if(!b)return;
  var f=document.getElementById('quote'),k=b.getAttribute('data-form');
  if(!f){location.href='/contact.html'+(k?'?svc='+k:'')+'#quote';return}
  if(k)setSvc(f,k);
  closeNav();focusForm(f);
});

document.addEventListener('change',function(e){
  var t=e.target,f=t.closest&&t.closest('form.qcard');if(!f)return;
  if(t.name==='svc')update(t.value);
  var fr=document.getElementById('freq');
  if(fr){var on=[].some.call(f.querySelectorAll('#subopts input[name=job]:checked'),function(i){return SV.gardens.extra.when.indexOf(i.value)>-1});fr.hidden=!on}
});

var f0=document.getElementById('quote');
if(f0){
  var m=/[?&]svc=([a-z]+)/.exec(location.search);
  if(m&&SV[m[1]])setSvc(f0,m[1]);
  if(location.hash==='#quote')setTimeout(function(){focusForm(f0)},60);
}

document.addEventListener('submit',function(e){
  var f=e.target.closest&&e.target.closest('form.qcard');if(!f)return;
  e.preventDefault();
  var bot=f.querySelector('[name=botcheck]');if(bot&&bot.checked)return;
  var msg=f.querySelector('.qmsg'),btn=f.querySelector('#q-btn');
  var k=(f.querySelector('input[name=svc]:checked')||{}).value||'gardens';
  function val(n){var x=f.querySelector('[name='+n+']');return x?x.value.trim():''}
  function picked(n){return [].map.call(f.querySelectorAll('input[name='+n+']:checked'),function(i){return i.value}).join(', ')}
  var d=new FormData();
  d.append('access_key',KEY);
  d.append('subject','New quote request: '+NAMES[k]+(val('suburb')?' in '+val('suburb'):''));
  d.append('from_name','OzTeen website');
  d.append('Service',NAMES[k]);
  if(picked('job'))d.append('What needs doing',picked('job'));
  if(picked('size'))d.append('Job size',picked('size'));
  if(picked('frequency'))d.append('How often',picked('frequency'));
  if(picked('timing'))d.append('When',picked('timing'));
  d.append('Name',val('name'));
  d.append('Phone',val('phone'));
  d.append('Suburb',val('suburb'));
  if(val('details'))d.append('Details',val('details'));
  d.append('Sent from',location.href);
  var old=btn.textContent;btn.disabled=true;btn.textContent='Sending...';if(msg)msg.textContent='';
  fetch(EP,{method:'POST',body:d,headers:{Accept:'application/json'}})
    .then(function(r){return r.json().then(function(j){return r.ok&&j.success})})
    .then(function(ok){
      if(ok){f.querySelector('.fields').hidden=true;f.querySelector('.done').hidden=false;f.scrollIntoView({block:'center'})}
      else if(msg){msg.textContent='Something went wrong. Please try again, or call 0438 619 660.'}
    })
    .catch(function(){if(msg)msg.textContent='Could not send. Check your connection, or call 0438 619 660.'})
    .then(function(){btn.disabled=false;btn.textContent=old});
});
})();
