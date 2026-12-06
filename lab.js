/* Interactive Learning Lab: before/after, workflow tabs and the interaction samples. */
(function(){
  function L(el,en){return '<span lang="el">'+el+'</span><span lang="en">'+en+'</span>';}
  function $(s,r){return (r||document).querySelector(s);}
  function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
  function say(box,html,cls){box.className='fb'+(cls?' '+cls:''); box.innerHTML=html;}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}

  /* ---------- Before / after ---------- */
  $$('.ba').forEach(function(ba){
    var r=$('input[type=range]',ba);
    function set(){ba.style.setProperty('--pos',r.value+'%'); r.setAttribute('aria-valuetext',r.value<35?'Περισσότερο «πριν» / mostly before':r.value>65?'Περισσότερο «μετά» / mostly after':'Μισό-μισό / half and half');}
    r.addEventListener('input',set); set();
  });

  /* ---------- Workflow tabs ---------- */
  $$('.wf').forEach(function(wf){
    var tabs=$$('[role=tab]',wf), panels=$$('[role=tabpanel]',wf);
    function show(i,focus){
      tabs.forEach(function(t,k){var on=k===i; t.setAttribute('aria-selected',String(on)); t.tabIndex=on?0:-1; t.classList.toggle('done',k<i);});
      panels.forEach(function(p,k){p.hidden=k!==i;});
      if(focus){tabs[i].focus();}
      wf.style.setProperty('--wfp',((i)/(tabs.length-1)*100)+'%');
    }
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){show(i);});
      t.addEventListener('keydown',function(e){
        var n=null;
        if(e.key==='ArrowRight'||e.key==='ArrowDown'){n=(i+1)%tabs.length;}
        else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){n=(i-1+tabs.length)%tabs.length;}
        else if(e.key==='Home'){n=0;} else if(e.key==='End'){n=tabs.length-1;}
        if(n!==null){e.preventDefault(); show(n,true);}
      });
    });
    $$('[data-wf]',wf).forEach(function(b){b.addEventListener('click',function(){
      var cur=tabs.findIndex(function(t){return t.getAttribute('aria-selected')==='true';});
      var n=cur+(b.getAttribute('data-wf')==='next'?1:-1); if(n>=0&&n<tabs.length){show(n,true);}
    });});
    show(0);
  });

  /* ---------- Place items (drag & drop and sorting) ---------- */
  $$('.dnd').forEach(function(w){
    var single=w.getAttribute('data-mode')==='match';
    var ans=JSON.parse(w.getAttribute('data-answer'));
    var bank=$('.dnd-bank',w), fb=$('.fb',w), sel=null;
    var chips=$$('.chip',w);
    shuffle(chips).forEach(function(c){bank.appendChild(c);});
    function select(c){
      chips.forEach(function(x){x.setAttribute('aria-pressed','false');});
      sel=c; if(c){c.setAttribute('aria-pressed','true');}
    }
    function place(c,zone){
      var slot=zone?$('.zone-items',zone):bank;
      if(zone&&single){$$('.chip',slot).forEach(function(o){bank.appendChild(o);});}
      slot.appendChild(c); c.classList.remove('ok','bad'); select(null);
      var name=zone?$('.zone-l',zone).innerHTML:L('στις κάρτες','to the cards');
      say(fb,L('Τοποθετήθηκε: ','Placed: ')+c.innerHTML+' → '+name);
    }
    chips.forEach(function(c){
      c.addEventListener('click',function(){
        if(c.parentNode!==bank){place(c,null); return;}
        select(sel===c?null:c);
        if(sel){say(fb,L('Τώρα πατήστε «Εδώ» στη σωστή θέση.','Now press “Here” in the right place.'));}
      });
      c.addEventListener('dragstart',function(e){e.dataTransfer.setData('text/plain',c.getAttribute('data-id')); select(c);});
    });
    $$('.zone',w).forEach(function(z){
      $('.zone-drop',z).addEventListener('click',function(){
        if(!sel){say(fb,L('Επιλέξτε πρώτα μια κάρτα.','Choose a card first.'),'warn'); return;}
        var c=sel; place(c,z); c.focus();
      });
      z.addEventListener('dragover',function(e){e.preventDefault(); z.classList.add('over');});
      z.addEventListener('dragleave',function(){z.classList.remove('over');});
      z.addEventListener('drop',function(e){e.preventDefault(); z.classList.remove('over'); var c=$('.chip[data-id="'+e.dataTransfer.getData('text/plain')+'"]',w); if(c){place(c,z);}});
    });
    bank.addEventListener('dragover',function(e){e.preventDefault();});
    bank.addEventListener('drop',function(e){e.preventDefault(); var c=$('.chip[data-id="'+e.dataTransfer.getData('text/plain')+'"]',w); if(c){place(c,null);}});
    $('[data-act=check]',w).addEventListener('click',function(){
      var ok=0,placed=0;
      chips.forEach(function(c){var z=c.closest('.zone'); c.classList.remove('ok','bad'); if(!z) return; placed++;
        var right=ans[c.getAttribute('data-id')]===z.getAttribute('data-zone'); c.classList.add(right?'ok':'bad'); if(right) ok++;});
      if(placed<chips.length){say(fb,L('Τοποθετήστε πρώτα όλες τις κάρτες ('+placed+'/'+chips.length+').','Place all the cards first ('+placed+'/'+chips.length+').'),'warn'); return;}
      say(fb, ok===chips.length?L('Μπράβο! Όλα σωστά.','Well done! All correct.'):L(ok+' από '+chips.length+' σωστά. Πατήστε όσες έχουν λάθος για να τις μετακινήσετε.',ok+' of '+chips.length+' correct. Press the wrong ones to move them.'), ok===chips.length?'good':'warn');
    });
    $('[data-act=reset]',w).addEventListener('click',function(){shuffle(chips).forEach(function(c){c.classList.remove('ok','bad'); bank.appendChild(c);}); select(null); say(fb,'');});
  });

  /* ---------- Flashcards ---------- */
  $$('.fc').forEach(function(w){
    var cards=JSON.parse(w.getAttribute('data-cards')), i=0, card=$('.fc-card',w), n=$('.fc-n',w);
    function draw(){
      card.classList.remove('flip');
      $('.fc-front',card).innerHTML=cards[i][0]; $('.fc-back',card).innerHTML=L(cards[i][1],cards[i][2]);
      $('.fc-front',card).removeAttribute('aria-hidden'); $('.fc-back',card).setAttribute('aria-hidden','true');
      n.textContent=(i+1)+' / '+cards.length;
    }
    card.addEventListener('click',function(){
      var f=card.classList.toggle('flip');
      $('.fc-front',card).setAttribute('aria-hidden',String(f)); $('.fc-back',card).setAttribute('aria-hidden',String(!f));
      if(!f){$('.fc-front',card).removeAttribute('aria-hidden');}
    });
    $('[data-act=prev]',w).addEventListener('click',function(){i=(i-1+cards.length)%cards.length; draw();});
    $('[data-act=next]',w).addEventListener('click',function(){i=(i+1)%cards.length; draw();});
    draw();
  });

  /* ---------- Branching scenario ---------- */
  var tree={
    s:{t:['Λαμβάνετε email με αποστολέα «Η Τράπεζά σας»: «Ο λογαριασμός σας κλειδώθηκε. Πατήστε εδώ μέσα σε 24 ώρες για να τον ξεκλειδώσετε.» Τι κάνετε;','You get an email from “Your Bank”: “Your account has been locked. Click here within 24 hours to unlock it.” What do you do?'],
       c:[['Πατάω τον σύνδεσμο','I click the link','link'],['Ελέγχω πρώτα τη διεύθυνση του αποστολέα','I check the sender’s address first','sender'],['Τηλεφωνώ στην τράπεζα, στον αριθμό της κάρτας μου','I call the bank on the number on my card','call']]},
    link:{t:['Ανοίγει μια σελίδα που μοιάζει με της τράπεζας και ζητά τον κωδικό σας.','A page that looks like the bank’s opens and asks for your password.'],
       c:[['Βάζω τον κωδικό μου','I enter my password','bad'],['Κλείνω τη σελίδα και ενημερώνω την τράπεζα','I close the page and tell the bank','close']]},
    sender:{t:['Η διεύθυνση είναι support@trapeza-asfaleia.co, όχι η επίσημη της τράπεζας.','The address is support@bank-security.co, not the bank’s official one.'],
       c:[['Το αναφέρω ως phishing και το διαγράφω','I report it as phishing and delete it','best'],['Απαντώ και ζητώ εξηγήσεις','I reply and ask for an explanation','reply']]},
    call:{e:2,t:['Η τράπεζα σας λέει ότι ο λογαριασμός είναι εντάξει και ότι το email ήταν απάτη. Επιλέξατε έναν ασφαλή τρόπο ελέγχου.','The bank tells you your account is fine and the email was a scam. You picked a safe way to check.']},
    bad:{e:0,t:['Ο κωδικός σας στάλθηκε σε απατεώνες. Στην πραγματικότητα θα έπρεπε να τον αλλάξετε αμέσως και να ενημερώσετε την τράπεζα. Το σημάδι ήταν η πίεση χρόνου («μέσα σε 24 ώρες»).','Your password went to scammers. In real life you should change it at once and tell the bank. The warning sign was the time pressure (“within 24 hours”).']},
    close:{e:1,t:['Καλή αντίδραση, αν και ήταν ρίσκο να ανοίξετε τον σύνδεσμο. Την επόμενη φορά ελέγξτε τον αποστολέα πριν πατήσετε οτιδήποτε.','Good reaction, although opening the link was a risk. Next time check the sender before clicking anything.']},
    reply:{e:1,t:['Δεν δώσατε στοιχεία, αλλά η απάντηση δείχνει στους απατεώνες ότι η διεύθυνσή σας είναι ενεργή. Καλύτερα να το αναφέρετε και να το διαγράψετε.','You gave nothing away, but replying shows the scammers your address is active. Better to report and delete it.']},
    best:{e:2,t:['Τέλεια! Εντοπίσατε την ψεύτικη διεύθυνση και προστατέψατε και τους άλλους με την αναφορά.','Excellent! You spotted the fake address and protected others by reporting it.']}
  };
  $$('.br').forEach(function(w){
    var box=$('.br-box',w), path=$('.br-path',w.closest('.x')), steps=[];
    function go(k){
      if(k==='s'){steps=[];}
      var n=tree[k]; steps.push(k);
      var h='<p class="br-t" tabindex="-1">'+L(n.t[0],n.t[1])+'</p>';
      if(n.c){h+='<div class="br-c">'+n.c.map(function(c){return '<button type="button" class="opt" data-go="'+c[2]+'">'+L(c[0],c[1])+'</button>';}).join('')+'</div>';}
      else{var lab=[['Κακή έκβαση','Poor outcome','bad'],['Μέτρια έκβαση','Okay outcome','mid'],['Καλή έκβαση','Good outcome','good']][n.e];
        h='<p class="end '+lab[2]+'">'+L(lab[0],lab[1])+'</p>'+h+'<button type="button" class="btn-s" data-go="s">'+L('Ξεκινήστε ξανά','Start again')+'</button>';}
      box.innerHTML=h;
      path.innerHTML=steps.length>1?L('Βήμα '+steps.length,'Step '+steps.length):L('Βήμα 1','Step 1');
      if(focus){$('.br-t',box).focus();}
    }
    var focus=false;
    box.addEventListener('click',function(e){var b=e.target.closest('[data-go]'); if(!b) return; focus=true; go(b.getAttribute('data-go'));});
    go('s');
  });

  /* ---------- Software simulation (Excel AutoSum) ---------- */
  $$('.sim').forEach(function(w){
    var step=0, ins=$('.sim-task',w), fx=$('.sim-fx',w), cell=$('[data-cell=B6]',w), nb=$('.sim-nb',w);
    var tasks=[
      L('Βήμα 1 από 3: Επιλέξτε το κελί <b>B6</b>, κάτω από τα ποσά.','Step 1 of 3: Select cell <b>B6</b>, below the amounts.'),
      L('Βήμα 2 από 3: Πατήστε <b>Αυτόματη Άθροιση (Σ)</b> στην κορδέλα.','Step 2 of 3: Press <b>AutoSum (Σ)</b> on the ribbon.'),
      L('Βήμα 3 από 3: Το Excel πρότεινε την περιοχή B2:B5. Πατήστε <b>Enter</b> για να επιβεβαιώσετε.','Step 3 of 3: Excel suggested the range B2:B5. Press <b>Enter</b> to confirm.'),
      L('Ολοκληρώθηκε! Το σύνολο είναι 895. Στο πραγματικό Excel θα κάνατε ακριβώς τα ίδια κλικ.','Done! The total is 895. In real Excel you would make exactly the same clicks.')
    ];
    function upd(msg,cls){ins.className='sim-task fb'+(cls?' '+cls:''); ins.innerHTML=msg||tasks[step];}
    function reset(){step=0; fx.textContent=''; nb.textContent='B2'; cell.textContent=''; cell.classList.remove('sel','range'); $$('.sim-grid .num',w).forEach(function(c){c.classList.remove('range');}); $$('.sim-grid button',w).forEach(function(c){c.classList.remove('sel');}); upd();}
    $$('.sim-grid button',w).forEach(function(b){b.addEventListener('click',function(){
      $$('.sim-grid button',w).forEach(function(c){c.classList.remove('sel');}); b.classList.add('sel'); nb.textContent=b.getAttribute('data-cell');
      if(step===0){ if(b===cell){step=1; upd();} else upd(L('Αυτό είναι το '+b.getAttribute('data-cell')+'. Το σύνολο μπαίνει κάτω από τα ποσά, στο <b>B6</b>.','That’s '+b.getAttribute('data-cell')+'. The total goes below the amounts, in <b>B6</b>.'),'warn'); }
      else if(step<3&&b!==cell){ upd(L('Μείνετε στο B6. ','Stay on B6. ')+tasks[step],'warn'); }
    });});
    $('[data-act=sum]',w).addEventListener('click',function(){
      if(step===1){step=2; fx.textContent='=SUM(B2:B5)'; cell.textContent='=SUM(B2:B5)'; $$('.sim-grid .num',w).forEach(function(c){c.classList.add('range');}); upd();}
      else if(step===0){upd(L('Πρώτα επιλέξτε το κελί όπου θα μπει το αποτέλεσμα.','First select the cell where the result will go.'),'warn');}
    });
    $('[data-act=enter]',w).addEventListener('click',function(){
      if(step===2){step=3; cell.textContent='895'; $$('.sim-grid .num',w).forEach(function(c){c.classList.remove('range');}); upd(null,'good');}
      else if(step<2){upd(L('Δεν υπάρχει ακόμη τύπος για επιβεβαίωση. ','There is no formula to confirm yet. ')+tasks[step],'warn');}
    });
    $('[data-act=reset]',w).addEventListener('click',reset);
    reset();
  });

  /* ---------- Hotspots ---------- */
  $$('.hs').forEach(function(w){
    var spots=$$('.hs-dot',w), info=$('.hs-info',w), cnt=$('.hs-count',w), seen={};
    spots.forEach(function(s){s.addEventListener('click',function(){
      spots.forEach(function(x){x.setAttribute('aria-pressed','false');}); s.setAttribute('aria-pressed','true');
      seen[s.getAttribute('data-k')]=1; s.classList.add('seen');
      info.innerHTML='<b>'+$('.hs-h',s).innerHTML+'</b> '+$('.hs-d',s).innerHTML;
      var n=Object.keys(seen).length;
      cnt.innerHTML=n===spots.length?L('Εξερευνήσατε όλα τα σημεία!','You explored every spot!'):L('Εξερευνήσατε '+n+' από '+spots.length,'Explored '+n+' of '+spots.length);
    });});
  });

  /* ---------- Gamification quiz ---------- */
  var quiz=[
    {q:['Το AI μπορεί να δώσει λάθος απάντηση με μεγάλη σιγουριά.','AI can give a wrong answer with great confidence.'],o:[['Σωστό','True'],['Λάθος','False']],a:0,
     f:['Ναι. Γι’ αυτό ελέγχουμε πάντα τα σημαντικά στοιχεία.','Yes. That’s why we always check important facts.']},
    {q:['Το AI σάς έδωσε έναν αριθμό για μια αναφορά. Τι κάνετε;','AI gave you a figure for a report. What do you do?'],o:[['Τον ελέγχω σε αξιόπιστη πηγή','I check it against a reliable source'],['Τον χρησιμοποιώ, αφού το AI το ξέρει','I use it, the AI knows'],['Κάνω ξανά την ίδια ερώτηση','I ask the same question again']],a:0,
     f:['Η επαλήθευση σε αξιόπιστη πηγή είναι ο μόνος ασφαλής δρόμος.','Checking a reliable source is the only safe way.']},
    {q:['Το AI έγραψε ένα κείμενο για τη δουλειά σας. Ποιος ευθύνεται για το τελικό αποτέλεσμα;','AI wrote a text for your work. Who is responsible for the final result?'],o:[['Το AI','The AI'],['Εσείς','You'],['Η εταιρεία που το έφτιαξε','The company that made it']],a:1,
     f:['Εσείς υπογράφετε το κείμενο, άρα εσείς το ελέγχετε.','You sign off the text, so you check it.']},
    {q:['Ποιο από αυτά δεν πρέπει να γράψετε σε δημόσιο chatbot;','Which of these should you not type into a public chatbot?'],o:[['Μια ερώτηση για συνταγή','A question about a recipe'],['Τον ΑΦΜ και το τηλέφωνο ενός πελάτη','A client’s tax number and phone'],['Ιδέες για τίτλο παρουσίασης','Ideas for a presentation title']],a:1,
     f:['Προσωπικά δεδομένα πελατών δεν μπαίνουν σε δημόσια εργαλεία.','Clients’ personal data doesn’t go into public tools.']}
  ];
  $$('.gm').forEach(function(w){
    var i,pts,streak,best,box=$('.gm-box',w),bar=$('.gm-bar i',w),ptsEl=$('.gm-pts',w),stEl=$('.gm-streak',w);
    function hud(){ptsEl.textContent=pts; stEl.textContent=streak; bar.style.width=(i/quiz.length*100)+'%';}
    function q(){
      var Q=quiz[i];
      box.innerHTML='<p class="gm-q" tabindex="-1">'+L('Ερώτηση '+(i+1)+' από '+quiz.length+': ','Question '+(i+1)+' of '+quiz.length+': ')+L(Q.q[0],Q.q[1])+'</p><div class="br-c">'+
        Q.o.map(function(o,k){return '<button type="button" class="opt" data-k="'+k+'">'+L(o[0],o[1])+'</button>';}).join('')+'</div><div class="fb" aria-live="polite"></div>';
      hud(); if(i>0){$('.gm-q',box).focus();}
    }
    function end(){
      bar.style.width='100%';
      var lvl=pts>=50?['Εξερευνητής AI','AI Explorer']:pts>=25?['Δόκιμος χρήστης AI','AI Apprentice']:['Αρχάριος AI','AI Beginner'];
      box.innerHTML='<div class="badge-x" aria-hidden="true">★</div><p class="gm-q" tabindex="-1">'+L('Κερδίσατε το σήμα «'+lvl[0]+'» με '+pts+' πόντους.','You earned the “'+lvl[1]+'” badge with '+pts+' points.')+'</p><p class="muted" style="font-size:14px">'+L('Μέγιστο σερί σωστών: '+best,'Longest correct streak: '+best)+'</p><button type="button" class="btn-s" data-act="again">'+L('Παίξτε ξανά','Play again')+'</button>';
      $('.gm-q',box).focus();
    }
    function start(){i=0;pts=0;streak=0;best=0;q();}
    box.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      if(b.getAttribute('data-act')==='again'){start(); return;}
      if(b.getAttribute('data-act')==='next'){i++; if(i<quiz.length){q();}else{end();} return;}
      if(b.hasAttribute('data-k')){
        var Q=quiz[i], k=+b.getAttribute('data-k'), ok=k===Q.a, fb=$('.fb',box);
        $$('.opt',box).forEach(function(o,n){o.disabled=true; if(n===Q.a){o.classList.add('ok');}});
        if(ok){streak++; best=Math.max(best,streak); var gain=10+(streak>=2?5:0); pts+=gain;
          say(fb,L('Σωστό! +'+gain+' πόντοι'+(streak>=2?' (μπόνους σερί)':'')+'. ','Correct! +'+gain+' points'+(streak>=2?' (streak bonus)':'')+'. ')+L(Q.f[0],Q.f[1]),'good');}
        else{streak=0; b.classList.add('bad'); say(fb,L('Όχι ακριβώς. ','Not quite. ')+L(Q.f[0],Q.f[1]),'warn');}
        fb.insertAdjacentHTML('afterend','<button type="button" class="btn-s" data-act="next">'+(i<quiz.length-1?L('Επόμενη ερώτηση','Next question'):L('Δείτε το σήμα σας','See your badge'))+'</button>');
        hud(); bar.style.width=((i+1)/quiz.length*100)+'%';
        $('[data-act=next]',box).focus();
      }
    });
    start();
  });

  /* ---------- Sequencing ---------- */
  $$('.seq').forEach(function(w){
    var list=$('ol',w), fb=$('.fb',w);
    var items=$$('li',list); var order=items.map(function(li){return li.getAttribute('data-o');});
    function mix(){var s; do{s=shuffle(items.slice());}while(s.every(function(li,k){return li.getAttribute('data-o')===String(k+1);})); s.forEach(function(li){li.classList.remove('ok','bad'); list.appendChild(li);}); say(fb,'');}
    list.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return; var li=b.closest('li');
      if(b.getAttribute('data-m')==='up'&&li.previousElementSibling){list.insertBefore(li,li.previousElementSibling);}
      else if(b.getAttribute('data-m')==='down'&&li.nextElementSibling){list.insertBefore(li.nextElementSibling,li);}
      else return;
      $$('li',list).forEach(function(x){x.classList.remove('ok','bad');});
      b.focus(); var pos=$$('li',list).indexOf(li)+1;
      say(fb,L('Θέση '+pos+': ','Position '+pos+': ')+$('.seq-t',li).innerHTML);
    });
    $('[data-act=check]',w).addEventListener('click',function(){
      var ok=0; $$('li',list).forEach(function(li,k){var r=li.getAttribute('data-o')===String(k+1); li.classList.toggle('ok',r); li.classList.toggle('bad',!r); if(r) ok++;});
      say(fb,ok===items.length?L('Σωστή σειρά!','Correct order!'):L(ok+' από '+items.length+' στη σωστή θέση.',ok+' of '+items.length+' in the right place.'),ok===items.length?'good':'warn');
    });
    $('[data-act=reset]',w).addEventListener('click',mix);
    mix();
  });

  /* ---------- Fill in the blank ---------- */
  $$('.fill').forEach(function(w){
    var inp=$('input',w), fb=$('.fb',w), tries=0;
    $('form',w).addEventListener('submit',function(e){
      e.preventDefault(); var v=inp.value.trim().toUpperCase().replace(/[=(].*$/,'');
      if(!v){say(fb,L('Γράψτε πρώτα μια συνάρτηση.','Type a function first.'),'warn'); inp.focus(); return;}
      if(v==='AVERAGE'){say(fb,L('Σωστό! Ο τύπος =AVERAGE(B2:B5) δίνει τον μέσο όρο.','Correct! =AVERAGE(B2:B5) gives the average.'),'good'); inp.setAttribute('aria-invalid','false'); return;}
      tries++; inp.setAttribute('aria-invalid','true');
      var msg=v==='SUM'?L('Η SUM δίνει το άθροισμα, όχι τον μέσο όρο. ','SUM gives the total, not the average. '):L('Όχι ακόμη. ','Not yet. ');
      msg+=tries>=2?L('Η απάντηση είναι <b>AVERAGE</b>.','The answer is <b>AVERAGE</b>.'):L('Υπόδειξη: στα αγγλικά «μέσος όρος» λέγεται average.','Hint: think of the English word for the mean.');
      say(fb,msg,'warn'); inp.focus();
    });
  });

  /* ---------- Multiple response ---------- */
  $$('.mr').forEach(function(w){
    var fb=$('.fb',w);
    $('[data-act=check]',w).addEventListener('click',function(){
      var ok=0, boxes=$$('input',w);
      boxes.forEach(function(c){var right=(c.getAttribute('data-right')==='1')===c.checked; var lab=c.closest('label'); lab.classList.toggle('ok',right); lab.classList.toggle('bad',!right); $('.why',lab).hidden=false; if(right) ok++;});
      say(fb,ok===boxes.length?L('Τέλεια, όλες οι επιλογές σωστές.','Perfect, every choice is right.'):L(ok+' από '+boxes.length+' επιλογές σωστές. Διαβάστε τις εξηγήσεις.',ok+' of '+boxes.length+' choices right. Read the explanations.'),ok===boxes.length?'good':'warn');
    });
    $('[data-act=reset]',w).addEventListener('click',function(){$$('input',w).forEach(function(c){c.checked=false; var lab=c.closest('label'); lab.classList.remove('ok','bad'); $('.why',lab).hidden=true;}); say(fb,'');});
  });

  /* ---------- Slider ---------- */
  var lv=[
    ['Γράψε ένα email.','Write an email.','Ένα γενικό email χωρίς παραλήπτη και θέμα. Θα χρειαστεί να το ξαναγράψετε σχεδόν όλο.','A generic email with no recipient or subject. You’ll have to rewrite almost all of it.'],
    ['Γράψε ένα email για άδεια.','Write an email asking for leave.','Ξέρει το θέμα, αλλά όχι σε ποιον πάει, πότε και με τι ύφος.','It knows the topic, but not who it’s for, when, or in what tone.'],
    ['Γράψε σύντομο email στον προϊστάμενό μου για άδεια την Παρασκευή.','Write a short email to my manager asking for leave on Friday.','Σωστός παραλήπτης και ημερομηνία. Ίσως χρειαστεί να αλλάξετε το ύφος.','Right recipient and date. You may need to adjust the tone.'],
    ['Γράψε σύντομο, ευγενικό email στον προϊστάμενό μου για άδεια την Παρασκευή. Έως 5 γραμμές, και πρότεινε ποιος θα καλύψει τις εκκρεμότητές μου.','Write a short, polite email to my manager asking for leave on Friday. Up to 5 lines, and suggest who will cover my pending work.','Σχεδόν έτοιμο για αποστολή: σωστό μήκος, ύφος και μια χρήσιμη πρόταση. Το ελέγχετε και το στέλνετε.','Almost ready to send: right length, tone and a useful suggestion. You check it and send it.']
  ];
  $$('.sl').forEach(function(w){
    var r=$('input',w), p=$('.sl-p',w), o=$('.sl-o',w), m=$('.sl-m i',w);
    function set(){var k=+r.value-1; p.innerHTML=L(lv[k][0],lv[k][1]); o.innerHTML=L(lv[k][2],lv[k][3]); m.style.width=((k+1)/4*100)+'%'; r.setAttribute('aria-valuetext',['1/4','2/4','3/4','4/4'][k]);}
    r.addEventListener('input',set); set();
  });

  /* ---------- Reflection ---------- */
  $$('.rf').forEach(function(w){
    var b=$('[data-act=show]',w), m=$('.rf-model',w);
    b.addEventListener('click',function(){var open=m.hidden; m.hidden=!open; b.setAttribute('aria-expanded',String(open)); if(open){m.focus();}});
  });
})();
