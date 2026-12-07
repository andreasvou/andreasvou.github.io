/* Scroll reveal and contact form. Works without JavaScript too: content is visible and the form falls back to email. */
(function(){
  var root=document.documentElement;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if('IntersectionObserver' in window && !reduce && !root.hasAttribute('data-motion')){
    root.classList.add('js');
    var sel='.course,.course .shot,.card,.svc>li,.steps>li,.flow>li,.who-grid>div,.who-card,.who-main,.side,.tech-teaser,.facts .fact,.tl-item,.skills-col,.about-bio,.cform';
    var els=document.querySelectorAll(sel);
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{rootMargin:'0px 0px -8% 0px',threshold:0.08});
    els.forEach(function(el){ el.classList.add('reveal'); io.observe(el); });
  }

  var form=document.getElementById('cform');
  if(!form) return;
  var to='voulgaris.info@gmail.com';
  function lang(){ return document.body.classList.contains('en')?'en':'el'; }
  function show(kind){
    form.querySelectorAll('.status').forEach(function(s){ s.hidden=true; });
    var s=form.querySelector('.status.'+kind+'[data-l="'+lang()+'"]') || form.querySelector('.status.'+kind);
    if(s){ s.hidden=false; }
  }
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    if(!form.reportValidity()) return;
    if(form.querySelector('.hp input').value) return;
    var f=form.elements;
    var first=f['name'].value.trim(), last=f['surname']?f['surname'].value.trim():'';
    var d={name:(first+' '+last).trim(),email:f['email'].value.trim(),subject:f['subject'].value.trim(),message:f['message'].value.trim()};
    var endpoint=form.getAttribute('data-endpoint');
    if(endpoint){
      var btn=form.querySelector('button'); btn.disabled=true;
      var key=form.getAttribute('data-key');
      var payload=key?{access_key:key,subject:'[Portfolio] '+(d.subject||('Νέο μήνυμα από '+d.name)),from_name:'Portfolio Ανδρέα Βούλγαρη',name:d.name,email:d.email,message:d.message,botcheck:false}:{name:d.name,email:d.email,_subject:d.subject||'Portfolio',message:d.message};
      fetch(endpoint,{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify(payload)})
        .then(function(r){ if(r.ok){ return r.json(); } throw new Error('Submission failed'); })
        .then(function(result){ if(result.success === true){ form.reset(); show('ok'); } else { show('err'); } })
        .catch(function(){ show('err'); })
        .then(function(){ btn.disabled=false; });
    } else {
      var subj=d.subject||'Portfolio — '+d.name;
      var body=d.message+'\n\n— '+d.name+' <'+d.email+'>';
      window.location.href='mailto:'+to+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body);
      show('mail');
    }
  });
})();
