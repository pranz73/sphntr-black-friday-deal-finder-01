// Friday Find: render, search, filter and sort the deals in data.js.
// Discounts and savings are computed from the two prices on each deal,
// so the numbers on a card always add up.
(function () {
  "use strict";

  var searchBox = document.getElementById("search");
  var categoryBox = document.getElementById("category");
  var storeBox = document.getElementById("store");
  var discountBox = document.getElementById("discount");
  var sortBox = document.getElementById("sort");
  var grid = document.getElementById("deals");
  var summary = document.getElementById("summary");
  var empty = document.getElementById("empty");

  function money(n) {
    return "$" + n.toFixed(2).replace(/\.00$/, "");
  }

  function discountOf(deal) {
    return Math.round((1 - deal.sale / deal.usual) * 100);
  }

  function savingOf(deal) {
    return deal.usual - deal.sale;
  }

  function saleLabel(deal) {
    return (deal.id === "ipad-a16" ? "from " : "") + money(deal.sale);
  }

  function readParams() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("q")) searchBox.value = params.get("q");
    if (params.get("category")) categoryBox.value = params.get("category");
    if (params.get("store")) storeBox.value = params.get("store");
    if (params.get("discount")) discountBox.value = params.get("discount");
    if (params.get("sort")) sortBox.value = params.get("sort");
  }

  function visibleDeals() {
    var q = searchBox.value.trim().toLowerCase();
    var cat = categoryBox.value;
    var store = storeBox.value;
    var minDiscount = parseInt(discountBox.value, 10) || 0;
    var list = DEALS.filter(function (deal) {
      if (cat !== "all" && deal.category !== cat) return false;
      if (store !== "all" && deal.store !== store) return false;
      if (discountOf(deal) < minDiscount) return false;
      if (q) {
        var hay = (deal.product + " " + deal.store + " " + deal.category).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var sort = sortBox.value;
    list.sort(function (a, b) {
      if (sort === "saving") return savingOf(b) - savingOf(a);
      if (sort === "price-asc") return a.sale - b.sale;
      if (sort === "price-desc") return b.sale - a.sale;
      if (sort === "name") return a.product.localeCompare(b.product);
      return discountOf(b) - discountOf(a) || savingOf(b) - savingOf(a);
    });
    return list;
  }

  function cardFor(deal) {
    var card = document.createElement("article");
    card.className = "card";

    var top = document.createElement("div");
    top.className = "row";
    var storeEl = document.createElement("span");
    storeEl.className = "store";
    storeEl.textContent = deal.store;
    var catEl = document.createElement("span");
    catEl.className = "cat";
    catEl.textContent = deal.category;
    top.appendChild(storeEl);
    top.appendChild(catEl);
    card.appendChild(top);

    var title = document.createElement("h2");
    title.textContent = deal.product;
    card.appendChild(title);

    var badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = discountOf(deal) + "% off";
    var badgeWrap = document.createElement("div");
    badgeWrap.appendChild(badge);
    card.appendChild(badgeWrap);

    var prices = document.createElement("div");
    prices.className = "price-row";
    var sale = document.createElement("span");
    sale.className = "sale";
    sale.textContent = saleLabel(deal);
    var usual = document.createElement("span");
    usual.className = "usual";
    usual.textContent = "was " + money(deal.usual);
    var saving = document.createElement("span");
    saving.className = "saving";
    saving.textContent = "Save " + money(savingOf(deal));
    prices.appendChild(sale);
    prices.appendChild(usual);
    prices.appendChild(saving);
    card.appendChild(prices);

    var verdict = document.createElement("div");
    var chip = document.createElement("strong");
    chip.className = "chip chip-" + deal.verdict;
    chip.textContent = deal.verdictLabel;
    verdict.appendChild(chip);
    card.appendChild(verdict);

    var evidence = document.createElement("p");
    evidence.className = "evidence";
    evidence.textContent = deal.evidence;
    card.appendChild(evidence);

    if (deal.note) {
      var note = document.createElement("p");
      note.className = "note";
      note.textContent = deal.note;
      card.appendChild(note);
    }

    var checked = document.createElement("p");
    checked.className = "checked";
    checked.textContent = "Checked " + CHECKED_AT + " · " + SOURCE_NAME;
    card.appendChild(checked);

    var link = document.createElement("a");
    link.className = "view";
    link.href = SOURCE_URL;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "View deal at " + deal.store + " \u2197";
    card.appendChild(link);

    var ends = document.createElement("p");
    ends.className = "ends";
    ends.textContent = deal.ends;
    card.appendChild(ends);

    return card;
  }

  function render() {
    var list = visibleDeals();
    grid.textContent = "";
    list.forEach(function (deal) {
      grid.appendChild(cardFor(deal));
    });
    empty.hidden = list.length !== 0;
    var totalSaving = DEALS.reduce(function (sum, deal) {
      return sum + savingOf(deal);
    }, 0);
    summary.textContent = list.length + " of " + DEALS.length + " deals shown" +
      " · total savings across all deals: " + money(totalSaving);
  }

  [searchBox, categoryBox, storeBox, discountBox, sortBox].forEach(function (el) {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  readParams();
  render();
})();
