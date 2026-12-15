(function(){
  // Del-knapp på reisesidene: kopier lenken (eller bruk delemenyen på mobil)
  document.querySelectorAll('button[data-dc-onclick]').forEach(function(btn){
    if(!/Del denne turen/.test(btn.textContent)) return;
    btn.addEventListener('click',function(){
      var url=location.href.split('#')[0];
      var done=function(){btn.lastChild.textContent=' Lenke kopiert'};
      if(navigator.share){navigator.share({title:document.title,url:url}).catch(function(){});return;}
      try{navigator.clipboard.writeText(url).then(done,done)}catch(e){done()}
    });
  });
  // Filter på land i bar-, restaurant- og golflistene
  document.querySelectorAll('.n .filter').forEach(function(g){
    var list=g.parentNode.querySelector('[data-filter-list]');
    if(!list) return;
    g.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      var land=b.getAttribute('data-land');
      list.querySelectorAll('li').forEach(function(li){li.hidden=!!land&&li.getAttribute('data-land')!==land});
    });
  });
})();
