/* Old public bookmarks now lead to local planning. Shared links and private
 * sessions still go through the existing access checks. */
(function(){
 const hash=new URLSearchParams(location.hash.slice(1)),params=new URLSearchParams(location.search);
 if(['trip','beta','key','join','book','journal','workspace'].some(k=>hash.has(k))||params.has('prive')||params.has('admin'))return;
 try{if(localStorage.getItem('aracne-beta-profile-v1'))return}catch{}
 const lang=location.pathname.match(/index\.(en|it|es)\.html$/)?.[1];
 location.replace('../visiter/'+(lang?'index.'+lang+'.html':''));
})();
