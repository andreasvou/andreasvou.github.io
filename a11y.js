/* Display settings (theme by choice or time of day, text size, high contrast, reduced motion) and guided tour.
   Loaded in <head> so the saved settings apply before the page is drawn. */
(function(){
  var KEY='pf-a11y', root=document.documentElement;
  var mq=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
  var s={theme:'auto',font:'m',contrast:false,motion:mq&&mq.matches,reading:false};
  try{var saved=JSON.parse(localStorage.getItem(KEY)||'null'); if(saved){for(var k in saved){s[k]=saved[k];}}}catch(e){}

  function isNight(){var h=new Date().getHours(); return h>=20||h<7;}
  function apply(){
    var dark=s.theme==='dark'||(s.theme==='auto'&&isNight());
    root.setAttribute('data-theme',dark?'dark':'light');
    root.setAttribute('data-font',s.font);
    if(s.contrast){root.setAttribute('data-contrast','high');}else{root.removeAttribute('data-contrast');}
    if(s.motion){root.setAttribute('data-motion','reduce');}else{root.removeAttribute('data-motion');}
    if(s.reading){root.setAttribute('data-reading','on');}else{root.removeAttribute('data-reading');}
    var mt=document.querySelector('meta[name="theme-color"]'); if(mt){mt.setAttribute('content',dark?'#0f1719':'#0e5a52');}
  }
  function save(){try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
  apply();
  setInterval(function(){if(s.theme==='auto'){apply();}},10*60*1000);

  function L(el,en){return '<span lang="el">'+el+'</span><span lang="en">'+en+'</span>';}
  var isHome=/(^|\/)(index\.html)?$/.test(location.pathname);

  var LOGO="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"10 0 960 630\" class=\"av-logo\" aria-hidden=\"true\" focusable=\"false\"><defs><linearGradient id=\"avl-cap\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" class=\"avl-s0\"/><stop offset=\".45\" class=\"avl-s1\"/><stop offset=\"1\" stop-color=\"#1f7fe0\"/></linearGradient><linearGradient id=\"avl-dia\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5fb3ff\"/><stop offset=\"1\" stop-color=\"#0b4fb3\"/></linearGradient><linearGradient id=\"avl-tri\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6cc0ff\"/><stop offset=\"1\" stop-color=\"#0a4db0\"/></linearGradient><linearGradient id=\"avl-wire\" x1=\"0\" y1=\"1\" x2=\"1\" y2=\"0\"><stop offset=\"0\" class=\"avl-s0\"/><stop offset=\".5\" stop-color=\"#4fb6ff\"/><stop offset=\"1\" stop-color=\"#22c3f0\"/></linearGradient></defs><g class=\"avl-cap\"><path d=\"M380,196 L510,150 L668,182 L668,206 L510,262 Z\" fill=\"url(#avl-dia)\"/><path d=\"M668,206 L510,256 L200,155 L510,34 L776,131 L740,144\" fill=\"none\" stroke=\"url(#avl-cap)\" stroke-width=\"22\"/><path d=\"M712,140 V266\" stroke=\"#1d6fd6\" stroke-width=\"13\"/><circle cx=\"706\" cy=\"289\" r=\"22\" fill=\"none\" stroke=\"#1d6fd6\" stroke-width=\"13\"/></g><g class=\"avl-ink\"><path d=\"M28,592 L228,262 Q262,212 296,262 L490,592 L414,592 L268,338 L118,592 Z\"/><path d=\"M364,252 L444,264 L594,496 L684,352 Q700,330 724,336 L744,334 L626,566 Q596,610 564,566 Z\"/></g><path class=\"avl-tri\" d=\"M190,572 L270,436 L350,572 Z\" fill=\"url(#avl-tri)\"/><path class=\"avl-wire\" pathLength=\"1\" d=\"M738,334 L796,248 Q802,240 812,240 L888,236\" fill=\"none\" stroke=\"url(#avl-wire)\" stroke-width=\"16\" stroke-linecap=\"round\"/><circle class=\"avl-node\" cx=\"930\" cy=\"232\" r=\"27\" fill=\"none\" stroke=\"#22c3f0\" stroke-width=\"13\"/></svg>";
  function addLogo(header){
    var brand=header.querySelector('.brand'), holder=document.createElement('span');
    holder.innerHTML=LOGO; var svg=holder.firstChild;
    var first=false; try{first=!sessionStorage.getItem('pf-logo');sessionStorage.setItem('pf-logo','1');}catch(e){}
    if(first&&!root.hasAttribute('data-motion')){svg.classList.add('intro');}
    if(brand){brand.insertBefore(svg,brand.firstChild); brand.classList.add('has-logo');}
    else{var a=document.createElement('a'); a.href='index.html'; a.className='logo-home'; a.setAttribute('aria-label','Ανδρέας Βούλγαρης — αρχική / home'); a.appendChild(svg); header.insertBefore(a,header.firstChild);}
  }
  function build(){
    var header=document.querySelector('header.top .wrap'); if(!header) return;
    addLogo(header);
    var btn=document.createElement('button');
    btn.type='button'; btn.className='a11y-btn'; btn.setAttribute('aria-label','Εμφάνιση / Display'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls','a11y-panel');
    btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><span class="a11y-txt">'+L('Εμφάνιση','Display')+'</span>';
    var lang=header.querySelector('.lang'); header.insertBefore(btn,lang||null);

    var p=document.createElement('div');
    p.id='a11y-panel'; p.className='a11y-panel'; p.hidden=true; p.setAttribute('role','dialog'); p.setAttribute('aria-labelledby','a11y-title');
    p.innerHTML=
      '<h2 id="a11y-title">'+L('Εμφάνιση και προσβασιμότητα','Display and accessibility')+'</h2>'+
      '<button type="button" class="a11y-close" aria-label="Κλείσιμο / Close">×</button>'+
      '<fieldset class="a11y-group"><legend>'+L('Θέμα','Theme')+'</legend><div class="a11y-seg" data-k="theme">'+
        '<button type="button" data-v="auto">'+L('Αυτόματο','Auto')+'</button>'+
        '<button type="button" data-v="light">'+L('Φωτεινό','Light')+'</button>'+
        '<button type="button" data-v="dark">'+L('Σκούρο','Dark')+'</button></div>'+
        '<p class="a11y-hint">'+L('Αυτόματο: σκούρο από τις 20:00 ως τις 07:00, φωτεινό την υπόλοιπη μέρα.','Auto: dark from 8 pm to 7 am, light the rest of the day.')+'</p></fieldset>'+
      '<fieldset class="a11y-group"><legend>'+L('Μέγεθος γραμμάτων','Text size')+'</legend><div class="a11y-seg" data-k="font">'+
        '<button type="button" data-v="m" aria-label="Κανονικό / Normal">A</button>'+
        '<button type="button" data-v="l" aria-label="Μεγάλο / Large" style="font-size:17px">A+</button>'+
        '<button type="button" data-v="xl" aria-label="Πολύ μεγάλο / Extra large" style="font-size:19px">A++</button></div></fieldset>'+
      '<div class="a11y-group"><button type="button" class="a11y-toggle" data-k="contrast">'+L('Υψηλή αντίθεση','High contrast')+'<span class="sw" aria-hidden="true"></span></button></div>'+
      '<div class="a11y-group"><button type="button" class="a11y-toggle" data-k="motion">'+L('Λιγότερη κίνηση','Reduced motion')+'<span class="sw" aria-hidden="true"></span></button></div>'+
      '<div class="a11y-group"><button type="button" class="a11y-toggle" data-k="reading">'+L('Λειτουργία ανάγνωσης','Reading mode')+'<span class="sw" aria-hidden="true"></span></button><p class="a11y-hint">'+L('Μεγαλύτερες αποστάσεις, χωρίς διακοσμητικά στοιχεία.','More spacing, no decorative elements.')+'</p></div>'+
      '<div class="a11y-actions">'+
        (isHome?'<button type="button" class="a11y-action main" data-act="tour">'+L('Ξενάγηση στο site','Website tour')+'</button>'
               :'<a class="a11y-action main" href="index.html#tour" style="display:inline-flex;align-items:center;text-decoration:none">'+L('Ξενάγηση στο site','Website tour')+'</a>')+
        '<button type="button" class="a11y-action" data-act="reset">'+L('Επαναφορά','Reset')+'</button></div>'+
      '<p class="a11y-more"><a href="accessibility.html">'+L('Κέντρο προσβασιμότητας →','Accessibility Center →')+'</a></p>';
    document.body.appendChild(p);

    function sync(){
      p.querySelectorAll('.a11y-seg').forEach(function(g){var k=g.getAttribute('data-k'); g.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(s[k]===b.getAttribute('data-v')));});});
      p.querySelectorAll('.a11y-toggle').forEach(function(b){b.setAttribute('aria-pressed',String(!!s[b.getAttribute('data-k')]));});
    }
    sync();
    function open(){p.hidden=false; btn.setAttribute('aria-expanded','true'); var f=p.querySelector('.a11y-seg button[aria-pressed="true"]')||p.querySelector('button'); f.focus();}
    function close(back){p.hidden=true; btn.setAttribute('aria-expanded','false'); if(back){btn.focus();}}
    btn.addEventListener('click',function(){ if(p.hidden){open();}else{close(true);} });
    p.querySelector('.a11y-close').addEventListener('click',function(){close(true);});
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&!p.hidden){close(true);}
      else if(e.altKey&&e.shiftKey&&e.code==='KeyA'){e.preventDefault(); if(p.hidden){open();}else{close(true);}}
    });
    document.addEventListener('click',function(e){
      var o=e.target.closest&&e.target.closest('[data-open-a11y]');
      if(o){e.preventDefault(); open(); return;}
      if(!p.hidden&&!p.contains(e.target)&&!btn.contains(e.target)){close(false);}
    });
    p.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      var g=b.closest('.a11y-seg');
      if(g){s[g.getAttribute('data-k')]=b.getAttribute('data-v');}
      else if(b.classList.contains('a11y-toggle')){var k=b.getAttribute('data-k'); s[k]=!s[k];}
      else if(b.getAttribute('data-act')==='reset'){s={theme:'auto',font:'m',contrast:false,motion:mq&&mq.matches,reading:false};}
      else if(b.getAttribute('data-act')==='tour'){close(false); startTour(); return;}
      else return;
      apply(); save(); sync();
    });

    if(isHome){
      var cta=document.querySelector('.hero .cta');
      if(cta){var t=document.createElement('button'); t.type='button'; t.className='tour-link'; t.innerHTML='▶ '+L('Σύντομη ξενάγηση στο site','Quick tour of the site'); t.addEventListener('click',startTour); cta.parentNode.insertBefore(t,cta.nextSibling);}
      if(location.hash==='#tour'){setTimeout(startTour,400);}
    }
  }

  /* ---------- Guided tour (home page) ---------- */
  var steps=[
    {sel:'.hero h1',el:['Καλώς ήρθατε','Εδώ φαίνεται με μια ματιά τι κάνω: σχεδιάζω ψηφιακά μαθήματα για ενήλικες.'],en:['Welcome','At a glance: I design digital courses for adults.']},
    {sel:'#work .case-actions',el:['Δοκιμάστε τα demos','Τα πράσινα κουμπιά ανοίγουν πραγματικές ασκήσεις από τα μαθήματα. Μπορείτε να τις δοκιμάσετε αμέσως.'],en:['Try the demos','The green buttons open real exercises from the courses. You can try them right away.']},
    {sel:'#work .case-actions .btn.ghost',el:['Πώς φτιάχτηκε','Κάθε μάθημα έχει δική του σελίδα με τους στόχους, τις σχεδιαστικές αποφάσεις και το storyboard.'],en:['How it was made','Each course has its own page with the goals, design decisions and storyboard.']},
    {sel:'.lab-teaser',el:['Interactive Learning Lab','Εδώ δοκιμάζετε διαφορετικούς τύπους αλληλεπίδρασης και βλέπετε πώς ένα PowerPoint γίνεται διαδραστικό μάθημα.'],en:['Interactive Learning Lab','Try different interaction types and see how a PowerPoint becomes an interactive course.']},
    {sel:'#services',el:['Τι μπορώ να αναλάβω','Εδώ είναι οι υπηρεσίες και τα είδη οργανισμών με τους οποίους μπορώ να συνεργαστώ.'],en:['What I can take on','Here are the services and the kinds of organisations I can work with.']},
    {sel:'.tech-teaser',el:['Η πλευρά της τεχνολογίας','Εργαλεία, αυτοματισμοί, LMS και τεχνική υποστήριξη βρίσκονται σε ξεχωριστή σελίδα.'],en:['The technology side','Tools, automations, LMS and technical support are on a separate page.']},
    {sel:'.a11y-btn',el:['Εμφάνιση','Από εδώ αλλάζετε θέμα, μέγεθος γραμμάτων, αντίθεση και κίνηση.'],en:['Display','Change the theme, text size, contrast and motion here.']},
    {sel:'#talk .go,#contact',el:['Επικοινωνία','Όταν είστε έτοιμοι, στείλτε μου μήνυμα από τη φόρμα επικοινωνίας.'],en:['Contact','When you’re ready, send me a message through the contact form.']}
  ];
  var tour=null;
  function startTour(){
    if(tour) return;
    var list=steps.filter(function(st){return document.querySelector(st.sel);});
    if(!list.length) return;
    var prevFocus=document.activeElement, i=0;
    var spot=document.createElement('div'); spot.className='tour-spot'; spot.setAttribute('aria-hidden','true');
    var card=document.createElement('div'); card.className='tour-card'; card.setAttribute('role','dialog'); card.setAttribute('aria-modal','true'); card.setAttribute('aria-labelledby','tour-h');
    root.appendChild(spot); root.appendChild(card);
    tour={spot:spot,card:card};
    function en(){return document.body.classList.contains('en');}
    function place(){
      var t=document.querySelector(list[i].sel); if(!t) return;
      var r=t.getBoundingClientRect(), pad=8;
      spot.style.left=(r.left-pad)+'px'; spot.style.top=(r.top-pad)+'px';
      spot.style.width=(r.width+pad*2)+'px'; spot.style.height=(r.height+pad*2)+'px';
      if(window.innerWidth>600){
        var cw=card.offsetWidth, ch=card.offsetHeight;
        var top=r.bottom+16; if(top+ch>window.innerHeight-12){top=Math.max(12,r.top-ch-16);}
        var left=Math.min(Math.max(12,r.left),window.innerWidth-cw-12);
        card.style.top=top+'px'; card.style.left=left+'px';
      }
    }
    function render(){
      var st=list[i], tx=en()?st.en:st.el, last=i===list.length-1;
      card.innerHTML='<p class="tour-step">'+(en()?'Step ':'Βήμα ')+(i+1)+' / '+list.length+'</p>'+
        '<h2 id="tour-h" tabindex="-1">'+tx[0]+'</h2><p>'+tx[1]+'</p>'+
        '<div class="tour-nav">'+(i>0?'<button type="button" class="prev">'+(en()?'Back':'Πίσω')+'</button>':'')+
        '<button type="button" class="next">'+(last?(en()?'Finish':'Τέλος'):(en()?'Next':'Επόμενο'))+'</button>'+
        '<button type="button" class="tour-end">'+(en()?'Close tour':'Κλείσιμο')+'</button></div>';
      var t=document.querySelector(st.sel);
      var smooth=!root.hasAttribute('data-motion');
      t.scrollIntoView({block:'center',behavior:smooth?'smooth':'auto'});
      setTimeout(place,smooth?450:30);
      card.querySelector('#tour-h').focus();
    }
    function end(){
      window.removeEventListener('resize',place); window.removeEventListener('scroll',place); document.removeEventListener('keydown',key,true);
      spot.remove(); card.remove(); tour=null;
      if(prevFocus&&prevFocus.focus){try{prevFocus.focus();}catch(e){}}
      if(location.hash==='#tour'){history.replaceState(null,'',location.pathname);}
    }
    function key(e){
      if(e.key==='Escape'){e.preventDefault(); end(); return;}
      if(e.key==='Tab'){var f=card.querySelectorAll('button'); if(!f.length) return; var a=f[0], z=f[f.length-1];
        if(e.shiftKey&&(document.activeElement===a||document.activeElement===card.querySelector('#tour-h'))){e.preventDefault(); z.focus();}
        else if(!e.shiftKey&&document.activeElement===z){e.preventDefault(); a.focus();}}
    }
    card.addEventListener('click',function(e){var b=e.target.closest('button'); if(!b) return;
      if(b.classList.contains('next')){ if(i<list.length-1){i++; render();} else {end();} }
      else if(b.classList.contains('prev')){ i--; render(); }
      else if(b.classList.contains('tour-end')){ end(); }
    });
    window.addEventListener('resize',place); window.addEventListener('scroll',place,{passive:true}); document.addEventListener('keydown',key,true);
    render();
  }

  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',build);}else{build();}
})();
