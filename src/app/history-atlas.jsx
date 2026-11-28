import React, {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {historyEras} from '../data/history-map.js';
import {historyEnglish} from '../data/history-en.js';
import '../styles/global.css';
import '../styles/history-map.css';

const initialLocale=()=>{try{return JSON.parse(localStorage.getItem('art-atlas:preferences:v1'))?.locale==='ru'?'ru':'en'}catch{return 'en'}};
const pageCopy={
  ru:{nav:'Навигация',learn:'Шпаргалки XIII–XVIII вв.',detailNav:'Живопись XIII–XVIII веков',jump:'Перейти к эпохе',kicker:'АТЛАС ИЗОБРАЖЕНИЙ · ДО 2026 ГОДА',heading:<>История искусства<br/>по временным слоям</>,lead:'От древнейших изображений до современных практик. Традиции разных регионов развивались одновременно, поэтому линии внутри каждой эпохи идут параллельно.',search:'Найти течение или мастера',placeholder:'Например, кубизм',note:'Шкала разделена на эпохи с собственным масштабом. Даты условны. Для доисторического искусства авторы часто неизвестны, поэтому указаны памятники и места.',source:'Источник ↗',examples:'Примеры и мастера',sourceDetail:'Посмотреть источник ↗',openDetail:'Открыть подробную карту →',empty:'Совпадений нет. Попробуй другое название.',end:'Это обзорная карта. Подробные карточки живописи XIII–XVIII веков, художников и произведений доступны в',atlas:'интерактивном атласе →'},
  en:{nav:'Navigation',learn:'Guides: 13th–18th c.',detailNav:'13th–18th century painting',jump:'Jump to an era',kicker:'VISUAL ART ATLAS · THROUGH 2026',heading:<>Art history<br/>in time layers</>,lead:'From the earliest images to contemporary practices. Traditions in different regions developed at the same time, so each era shows parallel lines.',search:'Find a movement or artist',placeholder:'For example, Cubism',note:'Each era has its own time scale. Dates are approximate. Prehistoric makers are often unknown, so sites and works stand in for artist names.',source:'Source ↗',examples:'Examples and artists',sourceDetail:'View source ↗',openDetail:'Open detailed map →',empty:'No matches. Try another name.',end:'This is an overview. Detailed guides to 13th–18th century painting, artists and works are in the',atlas:'interactive atlas →'}
};
const year=(value,locale)=>value<0?`${Math.abs(value).toLocaleString(locale)} ${locale==='ru'?'до н. э.':'BCE'}`:`${value}`;

function HistoryAtlas() {
  const [locale,setLocale]=useState(initialLocale);
  const [selected,setSelected] = useState(null);
  const [query,setQuery] = useState('');
  const t=pageCopy[locale];
  useEffect(()=>{document.documentElement.lang=locale;document.title=locale==='ru'?'Атлас истории искусства до 2026 года — Lines of Arts':'Art history atlas through 2026 — Lines of Arts'},[locale]);
  function chooseLocale(next){setLocale(next);try{const saved=JSON.parse(localStorage.getItem('art-atlas:preferences:v1'))||{};localStorage.setItem('art-atlas:preferences:v1',JSON.stringify({...saved,locale:next}))}catch{}}
  const eras=historyEras.map(era=>({
    ...era,
    items:era.items.filter(item=>`${item[0]} ${item[3]} ${item[4]} ${(historyEnglish.items[item[0]]||[]).join(' ')}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  })).filter(era=>era.items.length);
  return <div className="history-atlas">
    <header className="history-header"><a className="history-brand" href="/">lines-of-arts</a><nav aria-label={t.nav}><a href="/movements/">{t.learn}</a><a href="/atlas/?view=painting">{t.detailNav}</a><div className="history-languages" role="group" aria-label="Language / Язык"><button aria-pressed={locale==='en'} onClick={()=>chooseLocale('en')}>EN</button><button aria-pressed={locale==='ru'} onClick={()=>chooseLocale('ru')}>RU</button></div></nav></header>
    <nav className="history-jump" aria-label={t.jump}>{historyEras.map(era=><a key={era.id} href={`#era-${era.id}`}><i style={{background:era.color}}/>{locale==='ru'?era.title:historyEnglish.eras[era.id][0]}</a>)}</nav>
    <main className="history-main">
      <div className="history-intro"><div><span className="history-kicker">{t.kicker}</span><h1>{t.heading}</h1><p>{t.lead}</p></div><label className="history-search">{t.search}<input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.placeholder} type="search"/></label></div>
      <div className="history-note">{t.note}</div>
      {eras.length ? eras.map(era=><section className="history-era" key={era.id} style={{'--era':era.color}} aria-labelledby={`era-${era.id}`}><div className="history-era-title"><span>{locale==='ru'?era.span:historyEnglish.eras[era.id][1]}</span><h2 id={`era-${era.id}`}>{locale==='ru'?era.title:historyEnglish.eras[era.id][0]}</h2><a href={era.source} target="_blank" rel="noreferrer">{t.source}</a></div><div className="history-rows">{era.items.map((item,index)=>{
        const id=`${era.id}-${index}`;
        const active=selected===id;
        const left=Math.max(0,(item[1]-era.start)/(era.end-era.start)*100);
        const right=Math.min(100,(item[2]-era.start)/(era.end-era.start)*100);
        const label=locale==='ru'?[item[0],item[3],item[4]]:historyEnglish.items[item[0]];
        return <div className={`history-row ${active?'active':''}`} key={id}><button aria-expanded={active} onClick={()=>setSelected(active?null:id)}><span className="history-row-name">{label[0]}</span><span className="history-row-dates">{year(item[1],locale)}–{year(item[2],locale)}</span><span className="history-line" aria-hidden="true"><i style={{left:`${left}%`,width:`${Math.max(1,right-left)}%`}}/></span><span className="history-row-toggle">{active?'−':'+'}</span></button>{active&&<div className="history-detail"><p>{label[2]}</p><p><strong>{t.examples}</strong> {label[1]}</p><div><a href={item[5]} target="_blank" rel="noreferrer">{t.sourceDetail}</a>{item[6]&&<a href={item[6]}>{t.openDetail}</a>}</div></div>}</div>;
      })}</div></section>) : <p className="history-empty">{t.empty}</p>}
      <p className="history-end">{t.end} <a href="/atlas/?view=painting">{t.atlas}</a></p>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<HistoryAtlas/>);
