// Use the same deployed Google Apps Script URL configured in ../affiliator/app.js.
// Product image URLs are created by the Drive upload action described in ../GOOGLE_SHEETS_API.md.
const API_URL = 'https://script.google.com/macros/s/AKfycbyqQNCuIb_HjJ6tpXBLoim2lwmOqMQiNNQetVHn-5CsAAq5IJ4kzPofYzPrWOXA2_k/exec';
const SOCIAL_LINKS = [
  {key:'instagramUrl',usernameKey:'instagramUsername',name:'Instagram',icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="icon-fill" cx="18" cy="6.5" r="1"/></svg>'},
  {key:'youtubeUrl',usernameKey:'youtubeUsername',name:'YouTube',icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path class="icon-fill" d="m10 9 6 3-6 3z"/></svg>'},
  {key:'facebookUrl',usernameKey:'facebookUsername',name:'Facebook',icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-stroke" d="M14.2 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H8v3.1h2.8v8z"/></svg>'},
  {key:'tiktokUrl',usernameKey:'tiktokUsername',name:'TikTok',icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-stroke" d="M14 3v11.2a4.2 4.2 0 1 1-3-4V7.1a7.2 7.2 0 1 0 6.1 7.1V9.5a8.4 8.4 0 0 0 4 1V7.3c-3.1-.1-5.3-1.7-5.7-4.3z"/></svg>'},
  {key:'threadsUrl',usernameKey:'threadsUsername',name:'Threads',icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-stroke" d="M18.2 10.2c-.5-4-2.7-6.2-6.5-6.2-4.1 0-6.8 3-6.8 7.8 0 4.9 2.7 8.2 7 8.2 3.4 0 5.8-1.8 5.8-4.8 0-2.4-1.6-3.9-4.2-3.9-2 0-3.3 1-3.3 2.6 0 1.2.9 2 2.2 2 1.7 0 2.8-1.3 2.8-3.3z"/></svg>'}
];
function safeExternalUrl(value){try{const url=new URL(String(value||''));return ['http:','https:'].includes(url.protocol)?url.href:''}catch(error){return ''}}
function renderSocialLinks(settings={}){const markup=SOCIAL_LINKS.map(link=>{const url=safeExternalUrl(settings[link.key]);if(!url)return '';const rawUsername=String(settings[link.usernameKey]||'').trim(),username=rawUsername?(rawUsername.startsWith('@')?rawUsername:'@'+rawUsername):'';return `<a class="social-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" aria-label="${link.name}${username?': '+escapeHtml(username):''}" title="${link.name}${username?' - '+escapeHtml(username):''}">${link.icon}${username?`<span class="social-username">${escapeHtml(username)}</span>`:''}</a>`}).join('');const header=document.querySelector('#headerSocialLinks'),footer=document.querySelector('#footerSocialLinks');header.innerHTML=footer.innerHTML=markup;header.hidden=footer.hidden=!markup}
const samples=[
  {id:'sample-1',name:'The everyday carry-all',category:'Accessories',price:'Rp 340.000',description:'A sturdy, easy-going tote that goes everywhere with me.',imageUrl:'',productUrl:'https://example.com',featured:true},
  {id:'sample-2',name:'Soft morning ritual',category:'Home',price:'Rp 220.000',description:'A little upgrade for slower starts and better coffee.',imageUrl:'',productUrl:'https://example.com',featured:false},
  {id:'sample-3',name:'Weekend layers',category:'Style',price:'Rp 580.000',description:'A comfortable layer I keep reaching for, season after season.',imageUrl:'',productUrl:'https://example.com',featured:false}
];
const $=s=>document.querySelector(s);let products=[],categories=[];function formatRupiah(value=''){const digits=String(value).replace(/\D/g,'');return digits?'Rp '+new Intl.NumberFormat('id-ID',{maximumFractionDigits:0}).format(Number(digits)):''}
function escapeHtml(value=''){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function driveFileId(url=''){const value=String(url).trim();return (value.match(/\/file\/d\/([\w-]+)/)||value.match(/\/d\/([\w-]+)/)||value.match(/[?&]id=([\w-]+)/)||[])[1]||''}
function driveImage(url=''){const id=driveFileId(url);return id?`https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1200`:url}
let companyBrandSettings={companyName:'',logoUrl:''};
function applyCompanyBranding(){if(companyBrandSettings.companyName)document.querySelectorAll('.brand-name').forEach(el=>el.textContent=companyBrandSettings.companyName);const address=String(companyBrandSettings.address||'').trim();document.querySelectorAll('.brand-address').forEach(el=>{el.textContent=address;el.hidden=!address});document.body.classList.toggle('has-company-address',Boolean(address));if(companyBrandSettings.logoUrl)document.querySelectorAll('.brand-mark').forEach(el=>el.innerHTML=`<img src="${escapeHtml(driveImage(companyBrandSettings.logoUrl))}" alt="">`);const website=safeExternalUrl(companyBrandSettings.companyWebsite);document.querySelectorAll('.site-header .brand,footer .brand').forEach(link=>link.href=website||(link.closest('footer')?'#':'index.html'));if(companyBrandSettings.companyName){document.title=companyBrandSettings.companyName;const copyright=document.querySelector('footer>span');if(copyright)copyright.textContent=`\u00A9 ${new Date().getFullYear()} ${companyBrandSettings.companyName.toUpperCase()}`}renderSocialLinks(companyBrandSettings)}
async function loadCompanyBranding(){if(!API_URL){document.body.classList.remove('brand-pending');return}try{const response=await fetch(`${API_URL}?action=settings`);const result=await response.json();if(result.settings){companyBrandSettings=result.settings;applyCompanyBranding()}}catch(error){}finally{document.body.classList.remove('brand-pending')}}
window.addEventListener('languagechange',applyCompanyBranding);
function statusOf(product){return ['available','soldout','restock'].includes(product.status)?product.status:'available'}
function productCategoryList(product){if(Array.isArray(product.categories)&&product.categories.length)return [...new Set(product.categories.map(value=>String(value||'').trim()).filter(Boolean))];return product.category?[String(product.category).trim()]:[]}
function render(){
  const query=$('#searchInput').value.trim().toLowerCase(),category=document.querySelector('input[name=categoryFilter]:checked')?.value||'',status=document.querySelector('input[name=statusFilter]:checked')?.value||'';
  const orderedProducts=products;
  const numberById=new Map(products.filter(p=>p.visible!==false||p.numbered!==false).map((p,index)=>[p.id,index+1]));
  const visible=orderedProducts.filter(p=>p.visible!==false&&(!category||productCategoryList(p).includes(category))&&(!status||statusOf(p)===status)&&`${p.name} ${productCategoryList(p).join(' ')} ${p.description}`.toLowerCase().includes(query));
  $('#productGrid').innerHTML=visible.map(p=>{
    const state=statusOf(p),soldout=state==='soldout';
    const statusMarkup=(soldout||state==='restock')?'':`<span class="status-badge status-${state}">${state==='available'?'<svg class="status-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-8"/></svg>'+t('status_available'):state==='restock'?'<svg class="status-icon truck-icon" viewBox="0 0 24 20" aria-hidden="true"><path d="M1.5 3.5h12v11h-12zM13.5 7h5l4 4v3.5h-9z"/><circle cx="6" cy="16" r="2"/><circle cx="18" cy="16" r="2"/></svg>Restock':t('status_soldout')}</span>`;
    const categoryMarkup=`<div class="product-category"><svg class="category-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 9V3.5h5.6L17.5 13l-4.5 4.5L3.5 8"/><circle cx="6" cy="6.5" r=".8"/></svg><span>${escapeHtml(productCategoryList(p).join(' · ')||'THE EDIT')}</span></div>`;
    const actionMarkup=state==='restock'?`<span class="shop-link"><svg class="status-icon truck-icon" viewBox="0 0 24 20" aria-hidden="true"><path d="M1.5 3.5h12v11h-12zM13.5 7h5l4 4v3.5h-9z"/><circle cx="6" cy="16" r="2"/><circle cx="18" cy="16" r="2"/></svg>Restock</span>`:p.showPrice?`<span class="shop-link product-price-action">${formatRupiah(p.price)}</span>`:soldout?`<span class="shop-link soldout-action">Habis</span>`:`<span class="shop-link">${t('viewProduct')} <span>&#8599;</span></span>`;
    const numberMarkup=numberById.has(p.id)?`<span class="product-number">#${numberById.get(p.id)}</span>`:'';
    const inner=`<div class="image-wrap">${numberMarkup}${p.featured?`<span class="featured-tag" aria-label="${t('popularProduct')}" title="${t('popularProduct')}"><span aria-hidden="true">✦</span>${t('popularProduct')}</span>`:''}${soldout?`<span class="soldout-stamp" aria-label="${t('status_soldout')}">${t('status_soldout')}</span>`:''}${p.imageUrl?`<img class="product-image" src="${escapeHtml(driveImage(p.imageUrl))}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.outerHTML='<div class=&quot;image-placeholder&quot;>&#10033;</div>'">`:'<div class="image-placeholder">&#10033;</div>'}</div><div class="product-body"><div class="product-top">${statusMarkup}</div><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||'A thoughtful find, picked for everyday living.')}</p>${categoryMarkup}<div class="product-footer">${actionMarkup}</div></div>`;
    const cardLink=soldout?`<div class="product-card-link product-card-disabled" aria-disabled="true">${inner}</div>`:`<a class="product-card-link" href="${escapeHtml(p.productUrl||'#')}" target="_blank" rel="noopener noreferrer sponsored">${inner}</a>`;
    return `<article class="product-card ${p.featured?'product-featured ':''}${soldout?'product-soldout':state==='restock'?'product-restock':''}" data-product-id="${escapeHtml(p.id)}">${cardLink}</article>`;
  }).join('');
  $('#emptyState').hidden=visible.length>0;$('#productGrid').hidden=visible.length===0
}

function renderFilterOptions(){
  const categoryValue=document.querySelector('input[name="categoryFilter"]:checked')?.value||'';
  const statusValue=document.querySelector('input[name="statusFilter"]:checked')?.value||'';
  const values=[...new Set([...(categories||[]),...products.flatMap(productCategoryList)])].sort();
  const categoryOptions=[['',t('allCategories')],...values.map(value=>[value,value])];
  $('#categoryRadioOptions').innerHTML=categoryOptions.map(([value,label],index)=>`<label class="filter-radio"><input type="radio" name="categoryFilter" value="${escapeHtml(value)}" ${value===categoryValue||(!categoryValue&&index===0)?'checked':''}><span>${escapeHtml(label)}</span></label>`).join('');
  const statusOptions=[['',t('allStatuses')],['available',t('status_available')],['soldout',t('status_soldout')],['restock',t('status_restock')]];
  $('#statusRadioOptions').innerHTML=statusOptions.map(([value,label],index)=>`<label class="filter-radio"><input type="radio" name="statusFilter" value="${value}" ${value===statusValue||(!statusValue&&index===0)?'checked':''}><span>${escapeHtml(label)}</span></label>`).join('');
  updateFilterButton();
}
function fillCategories(){renderFilterOptions()}
function updateFilterButton(){const active=Boolean(document.querySelector('input[name="categoryFilter"]:checked')?.value||document.querySelector('input[name="statusFilter"]:checked')?.value);$('#openFilter').classList.toggle('has-active-filter',active);$('#openFilter').setAttribute('aria-label',active?`${t('filterButton')} - ${t('filterActive')}`:t('filterButton'))}
async function load(){const status=$('#status');status.hidden=false;status.textContent='Gathering the edit…';try{if(API_URL){const res=await fetch(`${API_URL}?action=list`);if(!res.ok)throw new Error('Unable to load products right now.');const data=await res.json();products=data.products||[];categories=data.categories||[]}else{products=JSON.parse(localStorage.getItem('fieldnoteProducts')||'null')||samples;categories=[...new Set(products.map(p=>p.category).filter(Boolean))]}fillCategories();render();status.hidden=true}catch(error){products=JSON.parse(localStorage.getItem('fieldnoteProducts')||'null')||[];categories=[...new Set(products.map(p=>p.category).filter(Boolean))];fillCategories();render();status.textContent='The edit could not load. Please try again in a little while.'}}
$('#searchInput').addEventListener('input',render);
$('#openFilter').addEventListener('click',()=>$('#filterDialog').showModal());
$('#closeFilter').addEventListener('click',()=>$('#filterDialog').close());
$('#doneFilter').addEventListener('click',()=>$('#filterDialog').close());
$('#resetFilter').addEventListener('click',()=>{document.querySelector('input[name=categoryFilter][value=""]').checked=true;document.querySelector('input[name=statusFilter][value=""]').checked=true;updateFilterButton();render()});
$('#filterDialog').addEventListener('change',event=>{if(event.target.matches('input[type=radio]')){updateFilterButton();render()}});
load();
loadCompanyBranding();

window.addEventListener('languagechange',render);
window.addEventListener('languagechange',renderFilterOptions);
