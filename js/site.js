(function(){
  // mobil menü: başlığın hemen altından ekranın sonuna kadar açılır, kendi içinde kayar
  var b=document.querySelector('.menu-btn'),n=document.getElementById('menu'),hd=document.querySelector('.top');
  if(b&&n&&hd){
    var setTop=function(){document.documentElement.style.setProperty('--menu-top',Math.round(hd.getBoundingClientRect().bottom)+'px')};
    var setOpen=function(o){setTop();b.setAttribute('aria-expanded',String(o));b.setAttribute('aria-label',o?'Menüyü kapat':'Menüyü aç');n.classList.toggle('open',o);document.body.classList.toggle('menu-open',o)};
    b.addEventListener('click',function(){setOpen(b.getAttribute('aria-expanded')!=='true')});
    n.addEventListener('click',function(e){if(e.target.closest('a'))setOpen(false)});
    window.addEventListener('resize',function(){if(n.classList.contains('open'))setTop()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&n.classList.contains('open')){setOpen(false);b.focus()}});
  }

  // koleksiyon filtresi
  var fb=document.querySelectorAll('.filters button');
  if(fb.length){
    var blocks=document.querySelectorAll('.fam-block');
    var apply=function(f){
      fb.forEach(function(x){x.setAttribute('aria-pressed',String(x.dataset.f===f))});
      blocks.forEach(function(bl){bl.hidden=!(f==='all'||bl.id===f)});
    };
    fb.forEach(function(x){x.addEventListener('click',function(){apply(x.dataset.f);history.replaceState(null,'',x.dataset.f==='all'?location.pathname:'#'+x.dataset.f)})});
    var fromHash=function(){var h=location.hash.slice(1);if(h&&document.getElementById(h)&&document.querySelector('.filters button[data-f="'+h+'"]')){apply(h);document.getElementById(h).scrollIntoView()}};fromHash();window.addEventListener('hashchange',fromHash);
  }

  // video: görünürken oynat
  var v=document.querySelector('.film video');
  if(v){
    var ctl=document.querySelector('.vctl');
    if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){v.play().catch(function(){})}else{v.pause()}})},{threshold:.4}).observe(v);
    }
    if(ctl)ctl.addEventListener('click',function(){if(v.paused){v.play();ctl.textContent='Durdur'}else{v.pause();ctl.textContent='Oynat'}});
    v.addEventListener('play',function(){if(ctl)ctl.textContent='Durdur'});
    v.addEventListener('pause',function(){if(ctl)ctl.textContent='Oynat'});
  }

  // koku rehberi testi: her koku yayılım, kalıcılık, mevsim ve zaman profiline göre puanlanır; aynı cevaplar hep aynı sonucu verir
  var q=document.getElementById('quiz');
  if(q&&window.SAMOURE){
    q.addEventListener('submit',function(e){
      e.preventDefault();
      var w=q.querySelector('.warn');
      if(!q.querySelector('input:checked')){
        if(!w){w=document.createElement('p');w.className='warn';w.setAttribute('role','alert');w.textContent='Önerebilmemiz için en az bir soruyu cevaplayın.';q.insertBefore(w,q.querySelector('button[type=submit]'))}
        return;
      }
      if(w)w.remove();
      var fams=[].map.call(q.querySelectorAll('input[name=fam]:checked'),function(x){return x.value});
      var g=function(n){var x=q.querySelector('input[name='+n+']:checked');return x?x.value:null};
      var mev=g('mevsim'),an=g('an'),yog=g('yogun');
      var seasonOk=function(p){
        if(!mev)return 0;
        if(mev==='yaz')return (p.seasons.indexOf('yaz')>-1?2:0)+(p.seasons.indexOf('ilkbahar')>-1?1:0);
        if(mev==='kis')return (p.seasons.indexOf('kis')>-1?2:0)+(p.seasons.indexOf('sonbahar')>-1?1:0);
        return p.seasons.length>=3?3:(p.seasons.length===2?1:0);
      };
      var score=function(p){
        var s=0;
        if(fams.length)s+=fams.indexOf(p.fam)>-1?10:0;
        s+=seasonOk(p)*2;
        if(an)s+=p.times.indexOf(an)>-1?(p.times.length===1?6:5):0;
        if(yog){var d=Math.abs(p.proj-Number(yog));s+=d===0?6:d===1?3:d===2?0:-4}
        return s;
      };
      var list=window.SAMOURE.map(function(p){return {p:p,s:score(p)}});
      // seçilen ailelerden en az biri varsa önce o aileler; yine de 3 sonuç dolmazsa diğerleri
      list.sort(function(a,b){
        var fa=fams.length&&fams.indexOf(a.p.fam)>-1?1:0, fb=fams.length&&fams.indexOf(b.p.fam)>-1?1:0;
        if(fa!==fb)return fb-fa;
        if(b.s!==a.s)return b.s-a.s;
        if(b.p.lon!==a.p.lon)return b.p.lon-a.p.lon;
        return a.p.order-b.p.order;
      });
      // çeşitlilik: tek aile seçilmediyse aynı aileden en fazla 2 öneri
      var top=[],cnt={};
      list.forEach(function(x){if(top.length<3&&(fams.length===1||(cnt[x.p.fam]||0)<2)){top.push(x.p);cnt[x.p.fam]=(cnt[x.p.fam]||0)+1}});
      var out=document.getElementById('quiz-out'),gr=out.querySelector('.grid');
      gr.innerHTML='';
      top.forEach(function(p){var c=document.getElementById('tpl-'+p.slug);if(c){var n=c.content.cloneNode(true);var wy=n.querySelector('.why');if(wy)wy.textContent=p.why;gr.appendChild(n)}});
      out.hidden=false;out.querySelector('h2').focus();
    });
  }
})();
