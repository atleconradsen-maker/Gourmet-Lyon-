// Leser innhold.yml og fyller siden. Du trenger normalt ikke røre denne fila.
(function () {
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var $ = function (id) { return document.getElementById(id); };
  var maps = function (q) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); };
  var dir = function (q) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q); };
  var pinIkon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  var navIkon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8z"/></svg>';
  var webIkon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>';
  var trygg = function (u) { return /^https?:\/\//.test(u || '') ? u : ''; };
  var webKnapp = function (u) { return trygg(u) ? '<a class="mapbtn" href="' + esc(u) + '" target="_blank" rel="noopener">' + webIkon + 'Nettside</a>' : ''; };
  var knapper = function (q, url) {
    return '<div class="mapbtns"><a class="mapbtn primary" href="' + dir(q) + '" target="_blank" rel="noopener">' + navIkon + 'Veibeskrivelse</a>' +
      '<a class="mapbtn" href="' + maps(q) + '" target="_blank" rel="noopener">' + pinIkon + 'Vis i kart</a>' + webKnapp(url) + '</div>';
  };
  var chipNavn = { book: 'Book', ipa: 'IPA', sjekk: 'Sjekk åpent' };
  var chipKlasse = { book: 'book', ipa: 'beer', sjekk: 'check' };
  var chip = function (c) { return c ? ' <span class="chip ' + (chipKlasse[c] || 'check') + '">' + esc(chipNavn[c] || c) + '</span>' : ''; };
  var get = function (o, path) { return path.split('.').reduce(function (a, k) { return a ? a[k] : undefined; }, o); };

  // Alle steder i innhold.yml, i samme rekkefølge som kartet bruker.
  function alleSteder(d) {
    var grupper = function (o) { return [].concat.apply([], ((o && o.grupper) || []).map(function (g) { return g.steder || []; })); };
    return [].concat(d.overnatting || [], (d.kart && d.kart.ekstra) || [], (d.parkering && d.parkering.steder) || [], d.steder || [],
      (d.ipa && d.ipa.steder) || [], d.barer || [], (d.speakeasy && d.speakeasy.steder) || [], (d.takbarer && d.takbarer.steder) || [],
      grupper(d.livemusikk), (d.gems && d.gems.steder) || [], grupper(d.hemmelig),
      [].concat.apply([], (d.gutta || []).map(function (g) { return g.steder || []; })),
      (d.sport && d.sport.steder) || [], (d.vidar && d.vidar.steder) || [], cruSteder(d)).filter(function (s) { return s && s.navn; });
  }

  function render(d) {
    var oppslag = {};
    alleSteder(d).forEach(function (s) { if (!oppslag[s.navn]) oppslag[s.navn] = s.sok || s.adresse || s.navn; });
    var finn = function (sted) { return oppslag[sted] || sted; };
    if (d.tur && d.tur.hjem) {
      document.querySelectorAll('[data-hjem]').forEach(function (a) { a.href = dir(d.tur.hjem); });
    }
    document.querySelectorAll('[data-f]').forEach(function (el) { el.textContent = get(d, el.dataset.f) || ''; });
    nedtelling(d.tur || {});
    var t = (d.tur && d.tur.tittel) || '';
    $('tittel').innerHTML = esc(t).replace('&amp;', '<em>&amp;</em>');

    $('fakta').innerHTML = (d.tur.fakta || []).map(function (f) {
      return '<div class="fact"><span>' + esc(f.etikett) + '</span><b class="mono">' + esc(f.verdi) + '</b><span>' + esc(f.tekst) + '</span></div>';
    }).join('');

    $('merknad').innerHTML = d.merknad ? '<div class="note"><span>⚠︎</span><p><b>' + esc(d.merknad.tittel) + ':</b> ' + esc(d.merknad.tekst) + '</p></div>' : '';

    // Dagens dag åpnes automatisk under turen; ellers er alle dagene lukket til man trykker.
    var idag = -1;
    if (d.tur && d.tur.start) {
      var s0 = new Date(d.tur.start), n0 = new Date();
      s0.setHours(0, 0, 0, 0); n0.setHours(0, 0, 0, 0);
      idag = Math.round((n0 - s0) / 86400000);
    }
    $('dager').innerHTML = (d.program || []).map(function (dag, i) {
      var antall = (dag.punkter || []).length;
      return '<details class="day"' + (i === idag ? ' open' : '') + '><summary class="day-head"><h3>' + esc(dag.dag) + '</h3><span class="where">' + esc(dag.hvor) + '</span>' +
        (dag.merke ? '<span class="tag">' + esc(dag.merke) + '</span>' : '') +
        '<span class="day-toggle"><span class="day-count">' + antall + ' punkter</span><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></summary><ol class="tl">' +
        (dag.punkter || []).map(function (p) {
          return '<li><time>' + esc(p.tid) + '</time><div class="what"><strong>' + esc(p.tittel) + chip(p.chip) + '</strong>' + (p.tekst ? '<p>' + esc(p.tekst) + '</p>' : '') + (p.sted ? '<a class="tl-map" href="' + dir(finn(p.sted)) + '" target="_blank" rel="noopener">' + navIkon + 'Veibeskrivelse</a>' : '') + '</div></li>';
        }).join('') + '</ol></details>';
    }).join('');

    var kort = function (s) {
      return '<article class="card"><span class="kind">' + esc(s.type) + '</span><h3>' + esc(s.navn) + chip(s.chip) + '</h3>' +
        (s['når'] ? '<span class="day-ref">' + esc(s['når']) + '</span>' : '') +
        (s.tekst ? '<p>' + esc(s.tekst) + '</p>' : '') +
        (s.apent ? '<div class="order"><b>Åpent:</b> ' + esc(s.apent) + '</div>' : '') +
        (s.pris ? '<div class="order"><b>Pris:</b> ' + esc(s.pris) + '</div>' : '') +
        (s.bestill ? '<div class="order"><b>Tips:</b> ' + esc(s.bestill) + '</div>' : '') +
        (s.adresse ? '<span class="addr">' + esc(s.adresse) + '</span>' : '') +
        knapper(s.sok || s.navn, s.nettside) + lenkeKnapper(s.lenker) + '</article>';
    };
    var lenkeKnapper = function (liste) {
      var ok = (liste || []).filter(function (l) { return l && trygg(l.url); });
      return ok.length ? '<div class="mapbtns">' + ok.map(function (l) {
        return '<a class="mapbtn" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + webIkon + esc(l.tekst || 'Lenke') + '</a>';
      }).join('') + '</div>' : '';
    };
    $('steder').innerHTML = (d.steder || []).map(kort).join('');
    $('barer-liste').innerHTML = (d.barer || []).map(kort).join('');
    if (d.vidar) {
      $('vidar-ingress').textContent = d.vidar.ingress || '';
      $('vidar-steder').innerHTML = (d.vidar.steder || []).map(kort).join('');
    } else if ($('vidar')) { $('vidar').hidden = true; }
    if (d.ipa) {
      $('ipa-ingress').textContent = d.ipa.ingress || '';
      $('ipa-liste').innerHTML = (d.ipa.steder || []).map(kort).join('');
    } else { $('ipa').hidden = true; }
    if (d.taxi) {
      var tel = function (n) { return 'tel:+33' + String(n).replace(/\D/g, '').replace(/^0/, ''); };
      $('taxi-ingress').textContent = d.taxi.ingress || '';
      $('taxi-grupper').innerHTML = (d.taxi.grupper || []).map(function (g) {
        return '<div class="card"><h3>' + esc(g.tittel) + '</h3><div class="taxis">' + (g.nummer || []).map(function (t) {
          return '<a class="taxi-btn" href="' + tel(t.nummer) + '"><span class="taxi-ikon" aria-hidden="true">☎</span><span><b>' + esc(t.navn) + '</b><span class="mono">' + esc(t.nummer) + '</span></span></a>';
        }).join('') + '</div></div>';
      }).join('') +
      '<div class="card"><h3>Vis sjåføren adressen</h3>' + (d.taxi.adresser || []).map(function (a) {
        return '<div class="taxi-addr"><span>' + esc(a.navn) + '</span><b>' + esc(a.adresse) + '</b></div>';
      }).join('') + (d.taxi.apper ? '<p style="color:var(--muted);font-size:.9rem">' + esc(d.taxi.apper) + '</p>' : '') + '</div>';
    } else { $('taxi').hidden = true; }
    if (d.gutta) {
      $('gutta-liste').innerHTML = d.gutta.map(function (g) {
        return '<div class="gutt"><div class="gutt-head"><span class="gutt-navn">' + esc(g.person) + '</span><span class="gutt-rolle">' + esc(g.rolle) + '</span></div>' +
          (g.ingress ? '<p class="lead">' + esc(g.ingress) + '</p>' : '') +
          '<div class="grid">' + (g.steder || []).map(kort).join('') + '</div></div>';
      }).join('');
    } else { $('gutta').hidden = true; }
    var maKort = function (x) {
      return '<article class="card ma"><span class="kind">' + esc(x.type || '') + '</span><h3>' + esc(x.navn) + '</h3><p>' + esc(x.tekst) + '</p>' +
        (x.hvor ? '<div class="order"><b>Hvor:</b> ' + esc(x.hvor) + '</div>' : '') + '</article>';
    };
    $('ma-spise').innerHTML = (d.ma_spise || []).map(maKort).join('');
    $('ma-drikke').innerHTML = (d.ma_drikke || []).map(maKort).join('');
    if (d.lokal) {
      $('lokal').innerHTML = '<h3 class="ma-tittel">Drikk som en lokal</h3><p class="lead">' + esc(d.lokal.ingress || '') + '</p>' +
        '<div class="card lokal-liste">' + (d.lokal.regler || []).map(function (r) {
          return '<div class="lokal-rad"><i>' + esc(r.fransk) + '</i><span>' + esc(r.betyr) + '</span></div>';
        }).join('') + (d.lokal.tips ? '<p class="lokal-tips"><b>Viktigst:</b> ' + esc(d.lokal.tips) + '</p>' : '') + '</div>';
    }
    if (d.gems) {
      $('gems-ingress').textContent = d.gems.ingress || '';
      $('gems-liste').innerHTML = (d.gems.steder || []).map(kort).join('');
    } else { $('gems').hidden = true; }
    if (d.speakeasy) {
      $('speakeasy-ingress').textContent = d.speakeasy.ingress || '';
      $('speakeasy-liste').innerHTML = (d.speakeasy.steder || []).map(kort).join('');
    } else { $('speakeasy').hidden = true; }
    if (d.hemmelig) {
      $('hemmelig-ingress').textContent = d.hemmelig.ingress || '';
      $('hemmelig-liste').innerHTML = (d.hemmelig.grupper || []).map(function (g) {
        return '<h3 class="ma-tittel">' + esc(g.tittel) + '</h3><div class="grid">' + (g.steder || []).map(kort).join('') + '</div>';
      }).join('');
    } else { $('hemmelig').hidden = true; }
    if (d.parkering) {
      $('parkering-ingress').textContent = d.parkering.ingress || '';
      $('parkering-liste').innerHTML = (d.parkering.steder || []).map(kort).join('');
    } else { $('parkering').hidden = true; }
    if (d.takbarer) {
      $('takbarer-ingress').textContent = d.takbarer.ingress || '';
      $('takbarer-liste').innerHTML = (d.takbarer.steder || []).map(kort).join('');
    } else { $('takbarer').hidden = true; }
    if (d.livemusikk) {
      $('livemusikk-ingress').textContent = d.livemusikk.ingress || '';
      $('livemusikk-liste').innerHTML = (d.livemusikk.grupper || []).map(function (g) {
        return '<h3 class="ma-tittel">' + esc(g.tittel) + '</h3><div class="grid">' + (g.steder || []).map(kort).join('') + '</div>';
      }).join('');
    } else { $('livemusikk').hidden = true; }
    if (d.sport) {
      $('sport-ingress').textContent = d.sport.ingress || '';
      $('sport-liste').innerHTML = (d.sport.steder || []).map(kort).join('');
    } else { $('sport').hidden = true; }
    $('moro-liste').innerHTML = (d.moro || []).map(function (m) {
      return '<article class="card idea"><h3>' + esc(m.tittel) + '</h3><p>' + esc(m.tekst) + '</p>' +
        '<div class="mapbtns">' + (m.sted ? '<a class="tl-map" href="' + dir(finn(m.sted)) + '" target="_blank" rel="noopener">' + navIkon + 'Veibeskrivelse</a>' : '') +
        (trygg(m.nettside) ? '<a class="tl-map" href="' + esc(m.nettside) + '" target="_blank" rel="noopener">' + webIkon + 'Nettside</a>' : '') + '</div></article>';
    }).join('');

    $('overnatting').innerHTML = (d.overnatting || []).map(function (o) {
      return '<article class="card"><span class="kind">' + esc(o['når']) + '</span><h3>' + esc(o.navn) + '</h3><p>' + esc(o.tekst) + '</p>' +
        '<ul>' + (o.punkter || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
        knapper(o.sok || o.navn, o.nettside) + '</article>';
    }).join('');

    lagKart(d, dir, esc, trygg);

    $('strekninger').innerHTML = ((d.transport && d.transport.strekninger) || []).map(function (l) {
      return '<div class="leg"><span class="from">' + esc(l.fra) + '</span><span class="how">' + esc(l.hvordan) + '</span><span class="dur">' + esc(l.tid) + '</span></div>';
    }).join('');

    $('retter').innerHTML = (d.retter || []).map(function (r) { return '<dt>' + esc(r.navn) + '</dt><dd>' + esc(r.tekst) + '</dd>'; }).join('');

    $('praktiskgrid').innerHTML = (d.praktisk || []).map(function (p) {
      return '<div class="card"><span class="kind">' + esc(p.etikett) + '</span>' + (p.stor ? '<span class="big mono">' + esc(p.stor) + '</span>' : '<h3>' + esc(p.tittel) + '</h3>') + '<p>' + esc(p.tekst) + '</p></div>';
    }).join('');

    parlor(d.parlor);
    cruGuide(d.cru);

    var saved = {};
    try { saved = JSON.parse(localStorage.getItem('gk-lyon-todo') || '{}'); } catch (e) {}
    $('todo').innerHTML = (d.sjekkliste || []).map(function (t, i) {
      return '<li><label><input type="checkbox" data-k="' + esc(t) + '" id="t' + i + '"><span>' + esc(t) + '</span></label></li>';
    }).join('');
    document.querySelectorAll('.todo input').forEach(function (b) {
      if (saved[b.dataset.k]) b.checked = true;
      b.addEventListener('change', function () {
        saved[b.dataset.k] = b.checked;
        try { localStorage.setItem('gk-lyon-todo', JSON.stringify(saved)); } catch (e) {}
      });
    });
    seksjoner();
  }

  // ─── Sammenleggbare seksjoner og hurtigmeny ───────────────────────
  function seksjoner() {
    // Antall steder i hver seksjon vises i overskriften.
    document.querySelectorAll('details.sek').forEach(function (det) {
      var n = det.querySelectorAll('.card .mapbtn.primary').length;
      var dager = det.querySelectorAll('.day').length;
      det.querySelector('.sek-antall').textContent = det.dataset.antall || (dager ? dager + ' dager' : n ? n + ' steder' : '');
      var lukk = det.querySelector('.sek-lukk');
      if (lukk) lukk.addEventListener('click', function () {
        det.open = false;
        det.querySelector('summary').scrollIntoView({ block: 'start' });
      });
    });

    // Lenker til en seksjon (meny, hurtigmeny, bunnmeny) åpner den først.
    var åpne = function (id) {
      var mål = id && document.getElementById(id);
      if (!mål) return null;
      var det = mål.querySelector('details.sek') || mål.closest('details.sek');
      if (det) det.open = true;
      return mål;
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').length < 2) return;
      var mål = åpne(a.getAttribute('href').slice(1));
      if (!mål) return;
      e.preventDefault();
      mål.scrollIntoView({ block: 'start' });
      history.replaceState(null, '', a.getAttribute('href'));
    });
    if (location.hash.length > 1) {
      var m = åpne(decodeURIComponent(location.hash.slice(1)));
      if (m) setTimeout(function () { m.scrollIntoView({ block: 'start' }); }, 50);
    }

    // Marker seksjonen du er i, i hurtigmenyen.
    var hurtig = document.getElementById('hurtig');
    if (!hurtig || !('IntersectionObserver' in window)) return;
    var lenker = {};
    hurtig.querySelectorAll('a').forEach(function (a) { lenker[a.getAttribute('href').slice(1)] = a; });
    var synlig = {};
    var oppdater = function () {
      var best = null, bestTopp = Infinity;
      Object.keys(synlig).forEach(function (id) {
        var t = document.getElementById(id).getBoundingClientRect().top;
        if (t < bestTopp) { bestTopp = t; best = id; }
      });
      hurtig.querySelectorAll('a.aktiv').forEach(function (a) { a.classList.remove('aktiv'); });
      var a = best && lenker[best];
      if (a) {
        a.classList.add('aktiv');
        var rad = a.parentNode, x = a.offsetLeft - rad.clientWidth / 2 + a.offsetWidth / 2;
        rad.scrollTo({ left: Math.max(0, x), behavior: 'smooth' });
      }
    };
    var obs = new IntersectionObserver(function (inn) {
      inn.forEach(function (e) { if (e.isIntersecting) synlig[e.target.id] = 1; else delete synlig[e.target.id]; });
      oppdater();
    }, { rootMargin: '-120px 0px -55% 0px' });
    Object.keys(lenker).forEach(function (id) { var el = document.getElementById(id); if (el) obs.observe(el); });
  }


  // ─── Nedtelling til avreise (øverst på forsiden) ───────────────────
  var nedtellingTimer;
  function nedtelling(tur) {
    var el = document.getElementById('nedtelling');
    if (!el || !tur.avreise) return;
    var t0 = new Date(tur.avreise).getTime();
    var t1 = tur.hjemkomst ? new Date(tur.hjemkomst).getTime() : t0 + 4 * 86400000;
    if (isNaN(t0)) return;
    var antDager = Math.max(1, Math.round((t1 - t0) / 86400000) + 1);
    var to = function (n) { return (n < 10 ? '0' : '') + n; };
    var boks = function (n, ord) { return '<div><b>' + n + '</b><span>' + ord + '</span></div>'; };
    var tikk = function () {
      var nå = Date.now(), ms = t0 - nå;
      if (ms > 0) {
        var sek = Math.floor(ms / 1000), dg = Math.floor(sek / 86400), t = Math.floor(sek % 86400 / 3600),
          m = Math.floor(sek % 3600 / 60), s = sek % 60;
        el.innerHTML = '<span class="ned-tittel">' + (dg === 0 ? 'Vi drar i dag!' : 'Nedtelling til Lyon') + '</span>' +
          '<div class="ned-tall">' + boks(dg, dg === 1 ? 'dag' : 'dager') + boks(to(t), t === 1 ? 'time' : 'timer') + boks(to(m), 'min') + boks(to(s), 'sek') + '</div>' +
          (tur.nedtelling ? '<span class="ned-under">' + esc(tur.nedtelling) + '</span>' : '');
      } else if (nå < t1) {
        var d0 = new Date(t0); d0.setHours(0, 0, 0, 0);
        var dagNr = Math.min(antDager, Math.floor((nå - d0.getTime()) / 86400000) + 1);
        el.innerHTML = '<span class="ned-tittel">Vi er på tur!</span><div class="ned-tall"><div><b>Dag ' + dagNr + '</b><span>av ' + antDager + '</span></div></div>';
        clearInterval(nedtellingTimer); nedtellingTimer = null;
      } else { el.hidden = true; clearInterval(nedtellingTimer); return; }
      el.hidden = false;
    };
    tikk();
    clearInterval(nedtellingTimer);
    if (t0 > Date.now()) nedtellingTimer = setInterval(tikk, 1000);
  }

  // ─── Fransk parlør med søk ───────────────────────────────────────
  function parlor(p) {
    var liste = document.getElementById('parlor-liste');
    if (!liste) return;
    if (!p) { document.getElementById('parlor').hidden = true; return; }
    document.getElementById('parlor-ingress').textContent = p.ingress || '';
    liste.innerHTML = (p.grupper || []).map(function (g) {
      return '<div class="card parlor-gruppe' + (g.ordbok ? ' ordbok' : '') + '"><h3>' + esc(g.tittel) + '</h3>' + (g.fraser || []).map(function (f) {
        var søk = [f.fransk, f.uttale, f.norsk].join(' ').toLowerCase();
        return '<div class="parlor-rad" data-sok="' + esc(søk) + '"><i lang="fr">' + esc(f.fransk) + '</i>' +
          (f.uttale ? '<small>' + esc(f.uttale) + '</small>' : '') + '<span>' + esc(f.norsk) + '</span></div>';
      }).join('') + '</div>';
    }).join('');
    var ant = (p.grupper || []).reduce(function (a, g) { return a + (g.fraser || []).length; }, 0);
    document.querySelector('#parlor details').dataset.antall = ant + ' ord og fraser';
    var felt = document.getElementById('parlor-sok'), ingen = document.getElementById('parlor-ingen');
    // Søk uten aksenter: «paté» finner «pate» og omvendt.
    var vask = function (t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    liste.querySelectorAll('.parlor-rad').forEach(function (r) { r.dataset.sok = vask(r.dataset.sok); });
    felt.oninput = function () {
      var q = vask(felt.value.trim()), treff = 0;
      liste.querySelectorAll('.parlor-gruppe').forEach(function (g) {
        var n = 0;
        g.querySelectorAll('.parlor-rad').forEach(function (r) { var vis = !q || r.dataset.sok.indexOf(q) >= 0; r.hidden = !vis; if (vis) n++; });
        g.hidden = !n; treff += n;
      });
      ingen.hidden = !!treff;
    };
  }

  // ─── Cru-guide ───────────────────────────────────────────────────
  var KROPP = ['', 'Lett', 'Middels', 'Fyldig'];
  function cruSteder(d) {
    return ((d.cru && d.cru.crus) || []).map(function (c) {
      return { navn: c.navn, type: 'Beaujolais-cru · ' + (KROPP[c.kropp] || '') + (c.landsby ? ' · ' + c.landsby : ''), 'når': c.besok, pos: c.pos, sok: c.sok || c.landsby || c.navn };
    });
  }
  function cruGuide(c) {
    var liste = document.getElementById('cru-liste');
    if (!liste) return;
    if (!c) { document.getElementById('cru').hidden = true; return; }
    document.getElementById('cru-ingress').textContent = c.ingress || '';
    document.getElementById('cru-tips').textContent = c.tips || '';
    document.querySelector('#cru details').dataset.antall = (c.crus || []).length + ' cruer';
    liste.innerHTML = (c.crus || []).map(function (x, i) {
      var k = Math.max(0, Math.min(3, +x.kropp || 0));
      var prikker = [1, 2, 3].map(function (n) { return '<i' + (n <= k ? ' class="på"' : '') + '></i>'; }).join('');
      var q = x.sok || x.landsby || x.navn;
      return '<article class="card cru-kort' + (x.besok ? ' besok' : '') + '">' +
        '<div class="cru-topp"><span class="cru-nr mono">' + (i + 1) + '</span><span class="kind">' + esc(x.landsby || '') + '</span></div>' +
        '<h3>' + esc(x.navn) + (x.besok ? ' <span class="chip cru-vi">Vi er der</span>' : '') + '</h3>' +
        '<div class="cru-kropp" title="Kropp"><span class="prikker">' + prikker + '</span>' + esc(KROPP[k] || '') + '</div>' +
        '<p>' + esc(x.smak || '') + '</p>' +
        '<dl class="cru-fakta">' +
        (x.jord ? '<dt>Jord</dt><dd>' + esc(x.jord) + '</dd>' : '') +
        (x.lagring ? '<dt>Lagring</dt><dd>' + esc(x.lagring) + '</dd>' : '') +
        (x.passer ? '<dt>Passer til</dt><dd>' + esc(x.passer) + '</dd>' : '') + '</dl>' +
        (x.besok ? '<div class="order"><b>Vi besøker:</b> ' + esc(x.besok) + '</div>' : '') +
        (x.fakta ? '<p class="cru-visste">' + esc(x.fakta) + '</p>' : '') +
        '<div class="mapbtns"><a class="mapbtn" href="' + dir(q) + '" target="_blank" rel="noopener">' + navIkon + 'Veibeskrivelse</a></div>' +
        '</article>';
    }).join('');
  }

  // ─── Interaktivt kart (Leaflet + OpenStreetMap) ───────────────────
  // Steder med pos: [lat, lng] i innhold.yml brukes direkte. Andre slås opp
  // på adressen hos den franske adressetjenesten og huskes i nettleseren.
  var KATEGORIER = [
    { k: 'bo', navn: 'Overnatting', farge: '#2d5b4f', på: true },
    { k: 'reise', navn: 'Flyplass', farge: '#3b4a6b', på: true },
    { k: 'parkering', navn: 'Parkering', farge: '#1d5fa8', på: true },
    { k: 'frokost', navn: 'Frokost', farge: '#d0891c', på: true },
    { k: 'bensin', navn: 'Bensin', farge: '#5b5b5b', på: true },
    { k: 'mat', navn: 'Restauranter', farge: '#7a1f3d', på: true },
    { k: 'ipa', navn: 'IPA', farge: '#a66a12', på: true },
    { k: 'cru', navn: 'Cru-landsbyer', farge: '#5b1430', på: true },
    { k: 'bar', navn: 'Barer', farge: '#b5452f', på: true },
    { k: 'speakeasy', navn: 'Skjulte barer', farge: '#4a2f5c', på: false },
    { k: 'tak', navn: 'Takbarer', farge: '#2f6f8f', på: false },
    { k: 'musikk', navn: 'Live musikk', farge: '#8a5a2b', på: false },
    { k: 'gems', navn: 'Hidden gems', farge: '#5e7d2a', på: false },
    { k: 'hemmelig', navn: 'Hemmelige Lyon', farge: '#555049', på: false },
    { k: 'gutta', navn: 'Noe for gutta', farge: '#2a6b6b', på: false },
    { k: 'sport', navn: 'Sport', farge: '#1f5f9e', på: false },
    { k: 'moro', navn: 'Moro', farge: '#8e3fa0', på: false },
    { k: 'vidar', navn: 'Vidars corner', farge: '#c2185b', på: false }
  ];
  var UTSNITT = {
    lyon: [[45.748, 4.815], [45.782, 4.862]],
    beaujolais: [[46.07, 4.55], [46.25, 4.76]]
  };
  var GEO_NØKKEL = 'gk-lyon-geo-v1';

  function lagKart(d, dir, esc, trygg) {
    var el = document.getElementById('lkart');
    if (!el || typeof L === 'undefined') { if (el) el.closest('section').querySelector('.kart-status').textContent = 'Kartet kunne ikke lastes. Sjekk nettforbindelsen.'; return; }

    var katInfo = {}; KATEGORIER.forEach(function (k) { katInfo[k.k] = k; });
    // Samle alle steder, slå sammen duplikater på navn.
    var steder = [], perNavn = {};
    var legg = function (liste, kat0) {
      (liste || []).forEach(function (s) {
        if (!s || !s.navn) return;
        var kat = s.kartlag && katInfo[s.kartlag] ? s.kartlag : kat0;
        var x = perNavn[s.navn];
        if (x) { if (x.kat.indexOf(kat) < 0) x.kat.push(kat); if (!x.pos && s.pos) x.pos = s.pos; return; }
        x = { s: s, kat: [kat], pos: s.pos };
        perNavn[s.navn] = x; steder.push(x);
      });
    };
    var grupper = function (o) { return [].concat.apply([], ((o && o.grupper) || []).map(function (g) { return g.steder || []; })); };
    legg(d.overnatting, 'bo');
    legg(d.kart && d.kart.ekstra, 'reise');
    legg(d.parkering && d.parkering.steder, 'parkering');
    legg(d.steder, 'mat');
    legg(d.ipa && d.ipa.steder, 'ipa');
    legg(cruSteder(d), 'cru');
    legg(d.barer, 'bar');
    legg(d.speakeasy && d.speakeasy.steder, 'speakeasy');
    legg(d.takbarer && d.takbarer.steder, 'tak');
    legg(grupper(d.livemusikk), 'musikk');
    legg(d.gems && d.gems.steder, 'gems');
    legg(grupper(d.hemmelig), 'hemmelig');
    legg([].concat.apply([], (d.gutta || []).map(function (g) { return g.steder || []; })), 'gutta');
    legg(d.sport && d.sport.steder, 'sport');
    legg(d.vidar && d.vidar.steder, 'vidar');
    legg((d.moro || []).filter(function (m) { return m.sted; }).map(function (m) {
      return { navn: m.tittel, type: 'Moro', pos: m.pos, sok: m.sted, nettside: m.nettside };
    }), 'moro');

    var aktiv = {}; KATEGORIER.forEach(function (k) { aktiv[k.k] = k.på; });

    var map = L.map(el, { scrollWheelZoom: false, tap: true, zoomSnap: 0.5 });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);
    map.fitBounds(UTSNITT.lyon);

    // Scrollhjul og (på mobil) én-finger-dra først etter at man har trykket på kartet,
    // så siden fortsatt kan scrolles forbi kartet.
    var berøring = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var hint = document.getElementById('lkart-hint');
    if (berøring) { map.dragging.disable(); hint.hidden = false; }
    var aktiver = function () { map.scrollWheelZoom.enable(); map.dragging.enable(); hint.hidden = true; };
    map.on('click focus', aktiver);
    hint.addEventListener('click', aktiver);
    el.addEventListener('mouseleave', function () { map.scrollWheelZoom.disable(); });

    var ikon = function (x) {
      var k = katInfo[x.kat[0]];
      var hjem = x.kat[0] === 'bo';
      var fly = x.kat[0] === 'reise';
      var park = x.kat[0] === 'parkering';
      var frokost = x.kat[0] === 'frokost';
      var cru = x.kat[0] === 'cru';
      var inn = hjem ? '<svg viewBox="0 0 24 24"><path d="M4 11l8-6 8 6v8h-5v-5H9v5H4z"/></svg>' :
        fly ? '<svg viewBox="0 0 24 24"><path d="M21 15v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5.5z"/></svg>' :
        park ? '<b class="nal-p">P</b>' :
        cru ? '<svg viewBox="0 0 24 24"><path d="M12 2c1 1.5 2.5 2 4 2-1 1-2.5 1.5-4 1z"/><circle cx="8.5" cy="8.5" r="2.6"/><circle cx="14.5" cy="8.5" r="2.6"/><circle cx="11.5" cy="12.5" r="2.6"/><circle cx="6.5" cy="12.5" r="2.4"/><circle cx="16.5" cy="12.5" r="2.4"/><circle cx="9" cy="16.5" r="2.4"/><circle cx="14" cy="16.5" r="2.4"/><circle cx="11.5" cy="20" r="2.2"/></svg>' :
        frokost ? '<svg viewBox="0 0 24 24"><path d="M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 9h1.5a2.5 2.5 0 0 1 0 5H17v-2h1.5a.5.5 0 0 0 0-1H17zM3 20h15v1.5H3z"/></svg>' : '';
      var str = hjem || fly ? 34 : park || frokost || cru ? 28 : 22;
      return L.divIcon({
        className: 'nal' + (hjem || fly ? ' stor' : ''),
        html: '<span style="--c:' + k.farge + '">' + inn + '</span>',
        iconSize: [str, str], iconAnchor: [str / 2, str / 2], popupAnchor: [0, -str / 2]
      });
    };
    var popup = function (x) {
      var s = x.s, q = s.sok || s.adresse || s.navn;
      return '<div class="pop"><span class="pop-kat">' + x.kat.map(function (k) { return esc(katInfo[k].navn); }).join(' · ') + '</span>' +
        '<b>' + esc(s.navn) + '</b>' + (s.type ? '<span class="pop-type">' + esc(s.type) + '</span>' : '') +
        (s['når'] ? '<span class="pop-nar">' + esc(s['når']) + '</span>' : '') +
        (s.pris ? '<span class="pop-nar">' + esc(s.pris) + '</span>' : '') +
        (s.adresse || x.kat[0] === 'bo' ? '<span class="pop-adr">' + esc(String(s.adresse || s.sok).split(' · ')[0]) + '</span>' : '') +
        '<span class="pop-knapper"><a class="mapbtn primary" href="' + dir(q) + '" target="_blank" rel="noopener">Veibeskrivelse</a>' +
        (trygg(s.nettside) ? '<a class="mapbtn" href="' + esc(s.nettside) + '" target="_blank" rel="noopener">Nettside</a>' : '') + '</span></div>';
    };

    var synlig = function (x) { return x.kat.some(function (k) { return aktiv[k]; }); };
    var oppdater = function () {
      steder.forEach(function (x) {
        if (!x.markør) return;
        if (synlig(x)) x.markør.addTo(map); else x.markør.remove();
      });
    };
    var plasser = function (x) {
      if (x.markør || !x.pos) return;
      x.markør = L.marker(x.pos, { icon: ikon(x), title: x.s.navn, riseOnHover: true, zIndexOffset: x.kat[0] === 'bo' ? 1000 : 0 })
        .bindPopup(popup(x), { maxWidth: 280 });
      if (synlig(x)) x.markør.addTo(map);
    };

    // Filterknapper
    var antall = {};
    steder.forEach(function (x) { x.kat.forEach(function (k) { antall[k] = (antall[k] || 0) + 1; }); });
    var filter = document.getElementById('kart-filter');
    filter.innerHTML = KATEGORIER.filter(function (k) { return antall[k.k]; }).map(function (k) {
      return '<button type="button" data-kat="' + k.k + '" aria-pressed="' + k.på + '" style="--c:' + k.farge + '"><i></i>' + esc(k.navn) + ' <small>' + antall[k.k] + '</small></button>';
    }).join('');
    filter.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = b.dataset.kat; aktiv[k] = !aktiv[k];
      b.setAttribute('aria-pressed', aktiv[k]);
      oppdater();
    });

    // Utsnitt-knapper
    var megMarkør;
    document.getElementById('kart-utsnitt').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var u = b.dataset.utsnitt;
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('på', x === b); });
      if (u === 'meg') {
        map.locate({ setView: true, maxZoom: 16 });
        return;
      }
      if (u === 'alt') {
        var p = steder.filter(function (x) { return x.markør && synlig(x); }).map(function (x) { return x.pos; });
        if (p.length) map.fitBounds(p, { padding: [30, 30] });
        return;
      }
      map.fitBounds(UTSNITT[u]);
    });
    map.on('locationfound', function (e) {
      if (megMarkør) megMarkør.remove();
      megMarkør = L.circleMarker(e.latlng, { radius: 9, color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1 }).addTo(map).bindPopup('Du er her');
    });
    map.on('locationerror', function () { status('Fant ikke posisjonen din. Gi nettleseren lov til å bruke posisjon.'); });

    // Dagsruter: trykk på en dag, så tegnes programpunktene i rekkefølge med nummer og piler.
    var dagerEl = document.getElementById('kart-dager');
    var ruteListe = document.getElementById('kart-rute');
    var ruteLag = L.layerGroup().addTo(map);
    var nøkkel = function (t) { return String(t || '').toLowerCase().trim(); };
    var posFor = function (sted) {
      var k = nøkkel(sted), funnet = null;
      steder.forEach(function (x) {
        if (funnet || !x.pos) return;
        var s = x.s;
        if ([s.navn, s.sok, String(s.adresse || '').split(' · ')[0]].some(function (v) { return v && nøkkel(v) === k; })) funnet = x.pos;
      });
      return funnet;
    };
    var vinkel = function (a, b) {
      var dy = b[0] - a[0], dx = (b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180);
      return 90 - Math.atan2(dy, dx) * 180 / Math.PI;
    };
    var visRute = function (i) {
      ruteLag.clearLayers();
      steder.forEach(function (x) { if (x.markør) x.markør.setOpacity(i < 0 ? 1 : 0.35); });
      dagerEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('på', +b.dataset.dag === i); });
      if (i < 0) { ruteListe.innerHTML = ''; ruteListe.hidden = true; return; }
      var dag = d.program[i], stopp = [];
      (dag.punkter || []).forEach(function (p) {
        if (!p.sted && !p.pos) return;
        var pos = p.pos || posFor(p.sted);
        if (!pos) return;
        var forrige = stopp[stopp.length - 1];
        if (forrige && forrige.pos[0] === pos[0] && forrige.pos[1] === pos[1]) { forrige.punkter.push(p); return; }
        stopp.push({ pos: pos, punkter: [p] });
      });
      if (!stopp.length) return;
      var linje = stopp.map(function (s) { return s.pos; });
      L.polyline(linje, { color: '#fff', weight: 7, opacity: 0.9 }).addTo(ruteLag);
      L.polyline(linje, { color: '#7a1f3d', weight: 4, opacity: 0.95, dashArray: '8 7' }).addTo(ruteLag);
      for (var n = 1; n < linje.length; n++) {
        var a = linje[n - 1], b = linje[n];
        L.marker([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], {
          interactive: false, keyboard: false,
          icon: L.divIcon({ className: 'rute-pil', iconSize: [18, 18], iconAnchor: [9, 9],
            html: '<svg viewBox="0 0 24 24" style="transform:rotate(' + vinkel(a, b).toFixed(1) + 'deg)"><path d="M12 3l7 16-7-4-7 4z"/></svg>' })
        }).addTo(ruteLag);
      }
      stopp.forEach(function (s, n) {
        var først = s.punkter[0];
        var html = '<div class="pop">' + s.punkter.map(function (p) {
          return '<span class="pop-nar">' + esc(p.tid) + '</span><b>' + esc(p.tittel) + '</b>';
        }).join('') + (først.sted ? '<span class="pop-knapper"><a class="mapbtn primary" href="' + dir(finnRute(først.sted)) + '" target="_blank" rel="noopener">Veibeskrivelse</a></span>' : '') + '</div>';
        L.marker(s.pos, {
          zIndexOffset: 2000,
          icon: L.divIcon({ className: 'rute-nr', iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -14], html: '<span>' + (n + 1) + '</span>' })
        }).bindPopup(html, { maxWidth: 280 }).addTo(ruteLag);
      });
      ruteListe.innerHTML = stopp.map(function (s, n) {
        return '<li><b>' + (n + 1) + '</b><span>' + s.punkter.map(function (p) { return '<time>' + esc(p.tid) + '</time> ' + esc(p.tittel); }).join('<br>') + '</span></li>';
      }).join('');
      ruteListe.hidden = false;
      if (linje.length > 1) map.fitBounds(linje, { padding: [36, 36] }); else map.setView(linje[0], 15);
    };
    var finnRute = function (sted) {
      var k = nøkkel(sted), q = sted;
      steder.forEach(function (x) { var s = x.s; if (nøkkel(s.navn) === k) q = s.sok || s.adresse || s.navn; });
      return q;
    };
    if (dagerEl && d.program && d.program.length) {
      dagerEl.innerHTML = '<span>Dagens rute:</span>' + d.program.map(function (dag, i) {
        return '<button type="button" data-dag="' + i + '">' + esc(String(dag.dag).split(' ')[0]) + '</button>';
      }).join('') + '<button type="button" data-dag="-1">Skjul</button>';
      dagerEl.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        visRute(+b.dataset.dag);
        document.getElementById('lkart').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    }

    var statusEl = document.getElementById('kart-status');
    var status = function (t) { statusEl.textContent = t || ''; };

    // Plasser de med fast pos, slå opp resten.
    var lager = {};
    try { lager = JSON.parse(localStorage.getItem(GEO_NØKKEL) || '{}'); } catch (e) {}
    var adresseFor = function (s) {
      var a = String(s.adresse || s.sok || '').split(' · ')[0].replace(/^Start ved /i, '');
      return a;
    };
    var kø = [];
    steder.forEach(function (x) {
      if (!x.pos) { var a = adresseFor(x.s); if (a && lager[a]) x.pos = lager[a]; else if (a) kø.push({ x: x, a: a }); }
      plasser(x);
    });
    if (!kø.length) return;
    var igjen = kø.length, feil = [];
    var ferdig = function () {
      if (--igjen > 0) return;
      try { localStorage.setItem(GEO_NØKKEL, JSON.stringify(lager)); } catch (e) {}
      status(feil.length ? 'Fant ikke på kartet: ' + feil.join(', ') + '. Legg til pos: [lat, lng] i innhold.yml.' : '');
    };
    var slåOpp = function (j) {
      // Geoplateforme (IGN) er den nye adressetjenesten, api-adresse er den gamle.
      // lat/lon gir forrang til treff nær Lyon ved like gatenavn.
      var sti = '?limit=1&lat=45.76&lon=4.83&q=' + encodeURIComponent(j.a);
      var hent = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
      return hent('https://data.geopf.fr/geocodage/search' + sti)
        .catch(function () { return hent('https://api-adresse.data.gouv.fr/search/' + sti); })
        .then(function (res) {
          var f = res.features && res.features[0];
          if (f && f.properties.score >= 0.4) {
            var c = f.geometry.coordinates;
            j.x.pos = lager[j.a] = [+c[1].toFixed(5), +c[0].toFixed(5)];
            plasser(j.x);
          } else feil.push(j.x.s.navn);
        })
        .catch(function () { feil.push(j.x.s.navn); })
        .then(ferdig);
    };
    // Fire og fire om gangen for å være snill mot tjenesten.
    var i = 0;
    var neste = function () { if (i < kø.length) slåOpp(kø[i++]).then(neste); };
    for (var n = 0; n < 4; n++) neste();
  }

  // Visningsversjon (lyon-visning/): samme innhold, men uten Vidars corner,
  // venners navn og vertenes navn. Styres av window.GK_VISNING i den sidens HTML.
  function visning(d) {
    delete d.vidar;
    var bort = /Vidar|^Vert er /;
    var vert = /Valérie Stéphane|Valérie|Yvan/g;
    var personer = (d.gutta || []).map(function (g) { return g.person; }).filter(Boolean);
    var vask = function (t, ekstra) {
      return String(t).split(/(?<=[.!?])\s+/).filter(function (setn) {
        return !bort.test(setn) && !(ekstra && ekstra.test(setn));
      }).join(' ').replace(vert, 'verten');
    };
    var gå = function (o, ekstra) {
      if (Array.isArray(o)) return o.map(function (x) { return gå(x, ekstra); });
      if (o && typeof o === 'object') { Object.keys(o).forEach(function (k) { o[k] = gå(o[k], ekstra); }); return o; }
      return typeof o === 'string' ? vask(o, ekstra) : o;
    };
    var navnRe = personer.length ? new RegExp('\\b(' + personer.map(function (n) { return n.split(' ')[0]; }).join('|') + ')\\b|Follo') : null;
    (d.gutta || []).forEach(function (g) { g.person = ''; g.ingress = g.ingress ? vask(g.ingress, navnRe) : g.ingress; });
    return gå(d);
  }

  fetch((window.GK_KILDE || 'innhold.yml') + '?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('Fant ikke innhold.yml'); return r.text(); })
    .then(function (txt) { var d = jsyaml.load(txt); render(window.GK_VISNING ? visning(d) : d); })
    .catch(function (e) {
      document.querySelector('main').insertAdjacentHTML('afterbegin',
        '<div class="wrap" style="padding-block:24px"><div class="note"><span>⚠︎</span><p><b>Klarte ikke å lese innhold.yml:</b> ' + esc(e.message) +
        '. Sjekk at innrykk og kolon er riktige i siste endring.</p></div></div>');
    });
})();
