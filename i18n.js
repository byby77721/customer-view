(() => {
  const text = {
    id:{theEdit:'PILIHAN',personalEdit:'PILIHAN PERSONAL',heroTitle:'Temuan menarik,<br><em>terpilih.</em>',heroDescription:'Kumpulan produk pilihan untuk menemani keseharian Anda. Dipilih dengan cermat dan dibagikan khusus untuk Anda.',exploreEdit:'Lihat pilihan',artCaption:'HAL KECIL, PILIHAN TERBAIK',handpicked:'PILIHAN KHUSUS UNTUK ANDA',theEditHeading:'Pilihan',findSomething:'Cari produk',allCategories:'Semua kategori',emptyTitle:'Belum ada produk',emptyDescription:'Kunjungi kembali nanti untuk melihat pilihan terbaru.',footerNote:'Dipilih dengan cermat. Dibagikan dengan senang hati.',darkMode:'Mode gelap',lightMode:'Mode terang',viewProduct:'Lihat produk',picked:'PILIHAN UNTUK ANDA',loading:'Memuat pilihan…',loadError:'Pilihan tidak dapat dimuat. Silakan coba lagi sebentar.'},
    en:{theEdit:'THE EDIT',personalEdit:'A PERSONAL EDIT',heroTitle:'Good things,<br><em>gathered.</em>',heroDescription:'A considered collection of pieces worth bringing into your everyday. Picked with care, shared with you.',exploreEdit:'Explore the edit',artCaption:'THE LITTLE THINGS, DONE WELL',handpicked:'HANDPICKED FOR YOU',theEditHeading:'The edit',findSomething:'Find something',allCategories:'All categories',emptyTitle:'Nothing here just yet',emptyDescription:'Check back soon for the next edit.',footerNote:'Thoughtfully picked. Happily shared.',darkMode:'Dark mode',lightMode:'Light mode',viewProduct:'View product',picked:'PICKED FOR YOU',loading:'Gathering the edit…',loadError:'The edit could not load. Please try again in a little while.'}
  };
  Object.assign(text.id,{popularProduct:'Banyak diminati',allStatuses:'Semua status',statusFilter:'Filter berdasarkan status',status_available:'Tersedia',status_soldout:'Habis',status_restock:'Dalam proses restock',filterButton:'Filter',filterTitle:'Filter produk',categoryLegend:'Kategori',statusLegend:'Status',resetFilter:'Atur ulang',doneFilter:'Selesai',filterActive:'filter aktif'});
  Object.assign(text.en,{popularProduct:'Popular item',allStatuses:'All statuses',statusFilter:'Filter by status',status_available:'Available',status_soldout:'Sold out',status_restock:'Restocking',filterButton:'Filter',filterTitle:'Filter products',categoryLegend:'Category',statusLegend:'Status',resetFilter:'Reset',doneFilter:'Done',filterActive:'active filters'});
  let language=localStorage.getItem('fieldnoteLanguage')||'id';
  const t=key=>text[language][key]??text.id[key]??key;
  function apply(){
    document.documentElement.lang=language;
    document.title=language==='id'?'Pilihan Terpilih · Fieldnote':'Good things, gathered · Fieldnote';
    document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n)});
    document.querySelectorAll('[data-i18n-html]').forEach(el=>{el.innerHTML=t(el.dataset.i18nHtml)});
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{el.placeholder=t(el.dataset.i18nPlaceholder)});
    document.querySelectorAll('[data-i18n-aria-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nAriaLabel)));
    document.querySelectorAll('[data-lang]').forEach(el=>el.classList.toggle('active',el.dataset.lang===language));
    document.querySelector('#searchInput').setAttribute('aria-label',t('findSomething'));
    document.querySelector('#openFilter').setAttribute('aria-label',t('filterButton'));
    document.querySelector('#filterDialog').setAttribute('aria-label',t('filterTitle'));
    const dark=document.body.classList.contains('dark-mode');
    const themeToggle=document.querySelector('#themeToggle');
    themeToggle.querySelector('.theme-icon').textContent=dark?'☀':'☾';
    themeToggle.querySelector('.theme-label').textContent=t(dark?'lightMode':'darkMode');
    themeToggle.setAttribute('aria-label',t(dark?'lightMode':'darkMode'));
    window.dispatchEvent(new CustomEvent('languagechange'));
  }
  function translateDynamic(){
    const status=document.querySelector('#status');
    if(status){if(['Gathering the edit…','Memuat pilihan…'].includes(status.textContent)){const value=t('loading');if(status.textContent!==value)status.textContent=value}else if(['The edit could not load. Please try again in a little while.','Pilihan tidak dapat dimuat. Silakan coba lagi sebentar.'].includes(status.textContent)){const value=t('loadError');if(status.textContent!==value)status.textContent=value}}
    
    document.querySelectorAll('.product-card').forEach(card=>{
      const featured=card.querySelector('.product-top span:last-child');if(featured&&['✳ PICKED FOR YOU','✳ PILIHAN UNTUK ANDA'].includes(featured.textContent)){const value='✳ '+t('picked');if(featured.textContent!==value)featured.textContent=value}
      const popular=card.querySelector('.featured-tag'),popularLabel=popular?.lastChild;if(popularLabel?.nodeType===Node.TEXT_NODE&&popularLabel.nodeValue!==t('popularProduct'))popularLabel.nodeValue=t('popularProduct');
      const link=card.querySelector('.shop-link');if(link&&link.firstChild&&!link.classList.contains('product-price-action')){const value=card.classList.contains('product-soldout')?'Habis':t('viewProduct')+' ';if(link.firstChild.nodeValue!==value)link.firstChild.nodeValue=value}
    });
  }
  const observer=new MutationObserver(translateDynamic);
  observer.observe(document.querySelector('#productGrid'),{childList:true,subtree:true,characterData:true});
  observer.observe(document.querySelector('#status'),{childList:true,characterData:true});
  observer.observe(document.querySelector('#categoryRadioOptions'),{childList:true,subtree:true});
  observer.observe(document.querySelector('#statusRadioOptions'),{childList:true,subtree:true});
  window.addEventListener('languagechange',translateDynamic);
  window.t=t;
  window.setPageLanguage=next=>{language=next;localStorage.setItem('fieldnoteLanguage',next);apply()};
  document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>window.setPageLanguage(button.dataset.lang)));
  document.querySelector('#themeToggle').addEventListener('click',()=>{const dark=!document.body.classList.contains('dark-mode');document.body.classList.toggle('dark-mode',dark);localStorage.setItem('fieldnoteTheme',dark?'dark':'light');apply()});
  document.body.classList.toggle('dark-mode',localStorage.getItem('fieldnoteTheme')==='dark');
  apply();
})();
