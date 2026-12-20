(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const input = byId("q"), consoleChoice = byId("console"), grid = byId("grid"), stats=byId("stats");
  const ask=byId("ask"), message=byId("msg"), status=byId("copy-status");
  const cards = [...grid.querySelectorAll(".card")];
  const text = (el, cls) => el.querySelector(cls).textContent.trim();
  const key = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/\bcod\b/g,"call of duty").replace(/\btlou\b/g,"the last of us").replace(/\bpart 2\b/g,"part ii").replace(/\bsports\b/g,"").replace(/\s+/g," ").trim();
  function labelCard(card) {
    const title = text(card, ".game"), video = card.querySelector("a.cta");
    video.setAttribute("aria-label","Snimci za "+title+" — pretraga na YouTube-u");
    if (!video.textContent.trim()) video.append("Snimci");
    const price = card.querySelector(".price");
    if (/^\d+€$/.test(price.textContent.trim())) price.textContent=price.textContent.trim().replace("€",",00 €");
    if (!card.querySelector(".request")) {
      const b=document.createElement("button");
      b.type="button";b.className="request";b.textContent="Pitaj za ovu igru";
      b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-label","Pitaj za ovu igru — "+title);price.after(b);
    }
    if (!card.dataset.console && title==="A Plague Tale: Innocence") {
      card.dataset.console="PS4 PS5";
      const tag=document.createElement("span");tag.className="edition";tag.textContent="PS4 · PS5";price.before(tag);
    }
    return key(title+" "+text(card,".tag")+" "+(card.dataset.key||""));
  }
  const index=cards.map(labelCard);
  function filter() {
    const q=key(input.value), tight=q.replaceAll(" ","");
    let shown=0;
    cards.forEach((card,i)=>{
      const match=(!consoleChoice.value || (card.dataset.console||"").split(" ").includes(consoleChoice.value))
        && (!q || q.split(" ").every(t=>index[i].includes(t)) || index[i].replaceAll(" ","").includes(tight));
      card.classList.toggle("hidden",!match);
      if (match) shown++;
    });
    stats.textContent="Prikazano "+shown+" od "+cards.length+" igara";
    byId("empty").hidden=shown!==0;
    byId("find-main").href="https://deals2.digitalmne.com/?stranica=1&pretraga="+encodeURIComponent(input.value.trim());
  }
  function loadSearch() {
    input.value=(new URLSearchParams(location.hash.slice(1)).get("q")||"").slice(0,100);
    filter();
  }
  input.addEventListener("input",filter);
  consoleChoice.addEventListener("change",filter);
  byId("reset").addEventListener("click",()=>{
    input.value="";consoleChoice.value="";if(location.hash.startsWith("#q="))history.replaceState(null,"",location.pathname+location.search);filter();input.focus();
  });
  window.addEventListener("hashchange",loadSearch);loadSearch();
  let chosen="", title="", price="";
  const choices=[...ask.querySelectorAll("[data-console-choice]")];
  function render() {
    for (const b of choices) b.setAttribute("aria-pressed",String(chosen===b.dataset.consoleChoice));
    message.value="Dobar dan, da li imate "+title+(chosen?" za "+chosen:"")+(price?" po cijeni od "+price:"")+" u ponudi OUTLET? Molim Vas da potvrdite izdanje i dostupnost.";
    status.textContent="Kopirajte tekst pa ga nalijepite u razgovor.";
  }
  function show(card){
    title=card?text(card,".game"):input.value.trim()||"igru koju tražim";
    price=card?text(card,".price"):"";
    if(!/^[0-9]+,[0-9]{2} €$/.test(price))price="";
    const available=card?.dataset.console?.split(" ")||["PS4","PS5"];
    chosen=available.includes(consoleChoice.value)?consoleChoice.value:available.length===1?available[0]:"";
    byId("title-ask").textContent=title;
    for(const b of choices) b.hidden=!available.includes(b.dataset.consoleChoice);
    byId("choices").hidden=available.length<2;
    render();ask.showModal();
  }
  for(const button of choices)button.addEventListener("click",()=>{chosen=button.dataset.consoleChoice;render()});
  grid.addEventListener("click",e=>{const btn=e.target.closest("button.request");if(btn)show(btn.closest(".card"))});
  byId("ask-empty").addEventListener("click",()=>show(null));
  ask.addEventListener("click",e=>{if(e.target===ask)ask.close()});
  byId("copy").addEventListener("click",async()=>{
    try { await navigator.clipboard.writeText(message.value);status.textContent="Kopirano. Otvorite Viber i nalijepite poruku."; }
    catch {message.focus();message.select();status.textContent="Označenu poruku možete kopirati ručno.";}
  });
})();
