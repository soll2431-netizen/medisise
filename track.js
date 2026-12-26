/* 메디시세 방문자·메디딜러 클릭 집계 (abacus.jasoncameron.dev 무료 카운터, 서버 없음)
   - 방문: 페이지가 열릴 때 site / site-YYYYMMDD 를 기록한다. 같은 브라우저 세션에서는 1번만(sessionStorage).
   - 메디딜러 클릭: medidealer.co.kr 로 나가는 <a> 를 누를 때마다 medidealer-click / medidealer-click-YYYYMMDD 기록.
   - 메디딜러 이동 인원: 같은 브라우저에서 하루 1번만 medidealer-visit / medidealer-visit-YYYYMMDD 기록(localStorage).
   - 링크 기본 동작은 막지 않는다. 실패는 모두 조용히 무시하고 사이트 동작에는 영향이 없다.
   - admin.html·visitors.html 에서는 이 파일을 불러오지 않는다(읽기 전용, 카운트 안 함). */
(function(){
  'use strict';
  var BASE = 'https://abacus.jasoncameron.dev/hit/medisise/';
  function ymd(){
    var d = new Date();
    return String(d.getFullYear()) + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
  }
  function hit(key){
    try{
      var p = window.fetch(BASE + key, { method: 'GET', mode: 'cors', cache: 'no-store', keepalive: true });
      if (p && p.catch) p.catch(function(){});
    }catch(e){}
  }

  /* ---------- 방문 집계: 같은 세션 1회 ---------- */
  try{
    var day = ymd();
    var counted = false;
    try{ counted = !!window.sessionStorage.getItem('medisise_site_counted'); }catch(e){}
    if (!counted){
      hit('site');
      hit('site-' + day);
      try{ window.sessionStorage.setItem('medisise_site_counted', day); }catch(e){}
    }
  }catch(e){}

  /* ---------- 메디딜러로 나가는 클릭 집계 ---------- */
  function isMedidealer(a){
    try{
      var raw = a.getAttribute('href') || '';
      if (!raw) return false;
      var u = new URL(a.getAttribute('href'), location.href);
      return /(^|\.)medidealer\.co\.kr$/i.test(u.hostname);
    }catch(e){ return false; }
  }
  function onLink(ev){
    try{
      var t = ev.target;
      var a = (t && t.closest) ? t.closest('a[href]') : null;
      if (!a || !isMedidealer(a)) return;
      var d = ymd();
      hit('medidealer-click');
      hit('medidealer-click-' + d);
      var key = 'medidealer-visit-' + d;
      var seen = false;
      try{ seen = !!window.localStorage.getItem(key); }catch(e){}
      if (!seen){
        hit('medidealer-visit');
        hit('medidealer-visit-' + d);
        try{ window.localStorage.setItem(key, '1'); }catch(e){}
      }
    }catch(e){}
  }
  try{
    document.addEventListener('click', onLink, true);
    document.addEventListener('auxclick', onLink, true);
  }catch(e){}
})();
