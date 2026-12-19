(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const element = (tag, className, label) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (label !== undefined) node.textContent = label;
    return node;
  };
  const filters = byId("filters");
  const products = byId("products");
  const query = byId("search");
  const dialog = byId("product-dialog");
  let family = "전체";
  let selection;
  let selectionTrigger;
  function closeDetails() { if (dialog.open) dialog.close(); }
  function showDetails(item, opener) {
    selection = item;
    selectionTrigger = opener;
    byId("spec-title").textContent = item.ko;
    byId("spec-family").textContent = item.family;
    byId("spec-en").textContent = item.en;
    const specs = [["제품 코드", item.id], ["CAS 번호", item.cas], ["주요 용도", item.use], ["포장 옵션", item.pack.join(" · ")]];
    const list = byId("spec-list");
    list.replaceChildren(...specs.map(([name, value]) => {
      const line = element("div");
      line.append(element("dt", "", name), element("dd", "", value));
      return line;
    }));
    dialog.showModal();
  }
  function addItem(item, opener) {
    window.KGCLCart.add(item.id, opener);
  }
  function productRow(item) {
    const row = element("article", "product-row");
    const name = element("button", "product-name");
    name.type = "button";
    name.setAttribute("aria-label", item.ko + " 상세 정보");
    const monogram = element("span", "material-mark", item.alias === "Acetone" ? "AC" : item.alias);
    monogram.dataset.group = item.family;
    monogram.setAttribute("aria-hidden", "true");
    const label = element("span");
    label.append(element("strong", "", item.ko), element("small", "", item.en));
    name.append(monogram, label);
    name.addEventListener("click", () => showDetails(item, name));
    const add = element("button", "add-item", "담기");
    add.type = "button";
    add.setAttribute("aria-label", item.ko + " 요청 목록에 담기");
    add.addEventListener("click", () => addItem(item, add));
    row.append(name, element("span", "cas", item.cas), element("span", "packs", item.pack.join(" · ")), add);
    return row;
  }
  function normalize(value) {return value.toLowerCase().replace(/[\s\-·]/g, "");}
  function render() {
    const term = normalize(query.value.trim());
    const found = CATALOG.filter(item => (family === "전체" || item.family === family) &&
      [item.ko, item.en, item.id, item.alias, item.cas, item.family, item.use].some(field => normalize(field).includes(term)));
    products.replaceChildren(...found.map(productRow));
    byId("result-count").textContent = "총 " + found.length + "개 품목";
    byId("no-results").hidden = found.length > 0;
    filters.querySelectorAll("button").forEach(button => button.setAttribute("aria-pressed", String(button.textContent === family)));
  }
  for (const name of new Set(["전체", ...CATALOG.map(item => item.family)])) {
    const filter = element("button", "", name);
    filter.type = "button";
    filter.addEventListener("click", () => {family = name;render();});
    filters.append(filter);
  }
  query.addEventListener("input", render);
  byId("clear").addEventListener("click", () => {family = "전체";query.value = "";render();query.focus();});
  dialog.querySelector(".close-detail").addEventListener("click", closeDetails);
  dialog.addEventListener("click", event => {if (event.target === dialog) closeDetails();});
  byId("spec-add").addEventListener("click", () => {closeDetails();addItem(selection, selectionTrigger);});
  byId("open-cart").addEventListener("click", event => window.KGCLCart.open(event.currentTarget));
  byId("bag-count").textContent = window.KGCLCart.count();
  window.addEventListener("kgcl:cart", event => {byId("bag-count").textContent = event.detail.count;});
  render();
})();
