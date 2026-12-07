/*
  script.js — what happens when you tap or type.

  index.html is the structure. styles.css is the look.
  This file is the behavior.

  Read it from top to bottom:
  1. The starting products
  2. Saving them on this phone
  3. The low-stock rule
  4. Drawing the list
  5. Adding and changing products
  6. The shelf assistant (a checklist, a stand-in for real AI)
  7. Connecting the buttons

  The assistant matches keywords we wrote down. A real AI model can
  handle sentences it was never given word for word. This one cannot.
*/

// The name used when the browser saves the list for this site.
var STORAGE_KEY = "product-tracker";

/*
  A function builds a fresh list each time it is called.
  If we reused one shared list, Reset would bring your edits back.
  Each product is an object: a small bundle of named facts.
*/
function sampleProducts() {
  return [
    { id: 1, name: "Apples", stock: 12, reorderAt: 5 },
    { id: 2, name: "Milk", stock: 2, reorderAt: 6 },
    { id: 3, name: "Bread", stock: 8, reorderAt: 4 },
    { id: 4, name: "Eggs", stock: 1, reorderAt: 3 }
  ];
}

// The live list. The screen is drawn from this.
var products = loadProducts();

// ----------------------------------------------------------------
// Saving and loading
// ----------------------------------------------------------------

function productLooksRight(value) {
  return Boolean(value)
    && typeof value.id === "number"
    && typeof value.name === "string"
    && value.name.length > 0
    && Number.isInteger(value.stock)
    && value.stock >= 0
    && Number.isInteger(value.reorderAt)
    && value.reorderAt >= 0;
}

function loadProducts() {
  var saved = null;

  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    // A private tab can block storage. The sample list still works
    // for this visit. It just will not be here after a refresh.
    return sampleProducts();
  }

  if (!saved) {
    return sampleProducts();
  }

  try {
    // JSON.parse turns the saved text back into a list.
    var parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(productLooksRight)) {
      return sampleProducts();
    }
    return parsed;
  } catch (error) {
    return sampleProducts();
  }
}

function saveProducts() {
  try {
    // localStorage stores strings only. JSON.stringify makes the text.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (error) {
    // If saving is blocked, the list still works until the tab closes.
  }
}

// ----------------------------------------------------------------
// The rule
// ----------------------------------------------------------------

/*
  True means "this product is low."
  <= means "on or below."
  reorderAt is the reorder line.
*/
function isLow(product) {
  return product.stock <= product.reorderAt;
}

function findById(id) {
  return products.find(function (product) {
    return product.id === id;
  });
}

// ----------------------------------------------------------------
// Elements that already exist in index.html
// ----------------------------------------------------------------

/*
  querySelector finds one element. # means "the id is..."
  This works because the script tag is at the bottom of the HTML.
*/
var form = document.querySelector("#product-form");
var nameInput = document.querySelector("#product-name");
var stockInput = document.querySelector("#product-stock");
var reorderInput = document.querySelector("#product-reorder");
var formError = document.querySelector("#form-error");
var summaryLine = document.querySelector("#summary-line");
var alertBox = document.querySelector("#alert");
var emptyMessage = document.querySelector("#empty-message");
var productList = document.querySelector("#product-list");
var resetButton = document.querySelector("#reset-sample");
var assistantForm = document.querySelector("#assistant-form");
var assistantInput = document.querySelector("#assistant-input");
var assistantLog = document.querySelector("#assistant-log");
var menu = document.querySelector(".menu");

// ----------------------------------------------------------------
// Drawing
// ----------------------------------------------------------------

function render() {
  renderSummary();
  renderAlert();
  renderList();
}

function renderSummary() {
  var items = products.reduce(function (sum, product) {
    return sum + product.stock;
  }, 0);
  var lowCount = products.filter(isLow).length;

  if (products.length === 0) {
    summaryLine.textContent = "No products yet.";
    return;
  }

  summaryLine.textContent = products.length + " products · " + items + " items · " + lowCount + " low";
}

function renderAlert() {
  var low = products.filter(isLow);
  alertBox.className = "alert";

  if (products.length === 0) {
    alertBox.classList.add("alert-ok");
    alertBox.textContent = "Add a product to start tracking.";
    return;
  }

  if (low.length === 0) {
    alertBox.classList.add("alert-ok");
    alertBox.textContent = "All clear. Everything is above its reorder line.";
    return;
  }

  var names = low.map(function (product) {
    return product.name + " (" + product.stock + " left)";
  }).join(", ");

  alertBox.classList.add("alert-hot");
  alertBox.textContent = "Low stock: " + names + ". Time to reorder.";
}

function renderList() {
  productList.innerHTML = "";
  emptyMessage.hidden = products.length !== 0;
  products.forEach(function (product) {
    productList.appendChild(renderProduct(product));
  });
}

/*
  textContent treats a name as plain text. A product called "<b>hi</b>"
  shows those characters. It does not become bold, and it does not run.
*/
function renderProduct(product) {
  var item = document.createElement("li");
  item.className = "product" + (isLow(product) ? " product-low" : "");

  var head = document.createElement("div");
  head.className = "item-top";

  var name = document.createElement("p");
  name.className = "product-name";
  name.textContent = product.name;
  head.appendChild(name);

  if (isLow(product)) {
    var pill = document.createElement("span");
    pill.className = "low-pill";
    pill.textContent = "Low";
    head.appendChild(pill);
  }

  item.appendChild(head);

  var stepper = document.createElement("div");
  stepper.className = "stepper";
  stepper.appendChild(makeStep("−", "decrease", product, "Remove one " + product.name));

  var count = document.createElement("span");
  count.className = "count";
  count.textContent = String(product.stock);
  stepper.appendChild(count);

  stepper.appendChild(makeStep("+", "increase", product, "Add one " + product.name));
  item.appendChild(stepper);

  var reorderLabel = document.createElement("label");
  reorderLabel.className = "reorder-line";
  reorderLabel.appendChild(document.createTextNode("Reorder line"));

  var field = document.createElement("input");
  field.className = "reorder-input";
  field.type = "number";
  field.min = "0";
  field.step = "1";
  field.inputMode = "numeric";
  field.value = String(product.reorderAt);
  field.dataset.id = String(product.id);
  field.setAttribute("aria-label", "Reorder line for " + product.name);
  reorderLabel.appendChild(field);
  item.appendChild(reorderLabel);

  var removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-button";
  removeButton.dataset.action = "remove";
  removeButton.dataset.id = String(product.id);
  removeButton.textContent = "Remove";
  item.appendChild(removeButton);

  return item;
}

function makeStep(label, action, product, ariaLabel) {
  var button = document.createElement("button");
  button.type = "button";
  button.className = "step";
  button.dataset.action = action;
  button.dataset.id = String(product.id);
  button.textContent = label;
  button.setAttribute("aria-label", ariaLabel);
  if (action === "decrease" && product.stock === 0) {
    button.disabled = true;
  }
  return button;
}

// ----------------------------------------------------------------
// Changing the list
// ----------------------------------------------------------------

function showFormError(message) {
  formError.textContent = message;
}

function readWholeNumber(input, label) {
  var value = input.value.trim();
  if (!/^\d+$/.test(value) || value.length > 6) {
    return {
      ok: false,
      message: label + " should be a whole number from 0 to 999999."
    };
  }
  return { ok: true, value: Number(value) };
}

function addProductFromForm() {
  var name = nameInput.value.trim();

  if (name === "") {
    showFormError("Give the product a name.");
    nameInput.focus();
    return;
  }

  // some() is true if any row matches.
  // toLowerCase lets "milk" and "Milk" count as the same product.
  var already = products.some(function (product) {
    return product.name.toLowerCase() === name.toLowerCase();
  });
  if (already) {
    showFormError("That product is already on the list. Use + and − to change the count.");
    return;
  }

  var stock = readWholeNumber(stockInput, "Stock");
  if (!stock.ok) {
    showFormError(stock.message);
    stockInput.focus();
    return;
  }

  var reorderAt = readWholeNumber(reorderInput, "Reorder line");
  if (!reorderAt.ok) {
    showFormError(reorderAt.message);
    reorderInput.focus();
    return;
  }

  var id = products.reduce(function (max, product) {
    return Math.max(max, product.id);
  }, 0) + 1;

  // push adds the new product at the end of the list.
  products.push({
    id: id,
    name: name,
    stock: stock.value,
    reorderAt: reorderAt.value
  });

  saveProducts();
  form.reset();
  showFormError("");
  render();
  nameInput.focus();
}

function changeStock(id, amount) {
  var product = findById(id);
  if (!product) {
    return;
  }
  // Math.max keeps the count at 0 or higher. It never goes negative.
  product.stock = Math.max(0, product.stock + amount);
  saveProducts();
  render();
}

function updateReorder(id, input) {
  var product = findById(id);
  if (!product) {
    return;
  }
  var reading = readWholeNumber(input, "Reorder line");
  if (!reading.ok) {
    render();
    return;
  }
  product.reorderAt = reading.value;
  saveProducts();
  render();
}

function removeProduct(id) {
  // filter keeps every product whose id is not the one we removed.
  products = products.filter(function (product) {
    return product.id !== id;
  });
  saveProducts();
  render();
}

function resetSample() {
  products = sampleProducts();
  saveProducts();
  showFormError("");
  render();
  addBubble("assistant", "Sample products are back: Apples, Milk, Bread, and Eggs. Milk and Eggs start low on purpose, so you can see the alert.");
}

// ----------------------------------------------------------------
// The shelf assistant
// ----------------------------------------------------------------

/*
  Lower case, punctuation turned into spaces.
  "What's running low?" becomes "what s running low".
*/
function normalize(raw) {
  return String(raw)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/*
  Find product names that appear as whole words in the question.
  Spaces on both sides stop "app" from matching inside "apples".
*/
function findMentions(text) {
  var sorted = products.slice().sort(function (a, b) {
    return normalize(b.name).length - normalize(a.name).length;
  });

  return sorted.filter(function (product) {
    var name = normalize(product.name);
    if (name === "") {
      return false;
    }
    return (" " + text + " ").indexOf(" " + name + " ") !== -1;
  });
}

function stockSentence(product) {
  if (isLow(product)) {
    return product.name + ": " + product.stock + " in stock. That is on or below the reorder line of " + product.reorderAt + ", so it is in the low-stock alert.";
  }
  return product.name + ": " + product.stock + " in stock. That is above the reorder line of " + product.reorderAt + ".";
}

function totalSentence() {
  if (products.length === 0) {
    return "The list is empty. Add a product, then ask again.";
  }
  var total = products.reduce(function (sum, product) {
    return sum + product.stock;
  }, 0);
  return "There are " + total + " items across " + products.length + " products.";
}

function lowSentence(intro) {
  var low = products.filter(isLow);
  if (low.length === 0) {
    return "Nothing is on or below its reorder line.";
  }
  var bits = low.map(function (product) {
    return product.name + " (" + product.stock + " left, line at " + product.reorderAt + ")";
  });
  return intro + bits.join(", ") + ".";
}

/*
  answerQuestion only returns a sentence. ask() is what puts it on screen.
  To teach a new phrase, add another if test in this function.
*/
function answerQuestion(raw) {
  var text = normalize(raw);

  if (text === "") {
    return "Type a short question, such as: How many apples?";
  }

  if (/\b(help|what can you do)\b/.test(text)) {
    return "Try: How many apples? What's running low? What should we reorder? How many items in total? I match those phrases from a checklist in script.js.";
  }

  if (/\bhow many products\b/.test(text)) {
    return "There are " + products.length + " products on the list.";
  }

  if (/\b(total|in total|how many items)\b/.test(text)) {
    return totalSentence();
  }

  // "reorder line" is a fact. "reorder milk" is a pretend action.
  var askingToReorder = /\breorder\b/.test(text) && text.indexOf("reorder line") === -1 && text.indexOf("reorder point") === -1;
  if (askingToReorder) {
    var named = findMentions(text);
    if (named.length > 0) {
      var notes = named.map(function (product) {
        return "Pretend reorder noted for " + product.name + " (" + product.stock + " left, line at " + product.reorderAt + ").";
      });
      return notes.join(" ") + " Nothing was actually ordered.";
    }
    if (products.filter(isLow).length === 0) {
      return "Nothing is on or below its reorder line, so there is nothing to reorder. Nothing was actually ordered.";
    }
    return lowSentence("Pretend reorder list: ") + " Nothing was actually ordered.";
  }

  if (/\b(how many|do we have|stock of)\b/.test(text)) {
    var mentioned = findMentions(text);
    if (mentioned.length === 0) {
      return "Name a product on the list. For example: How many apples?";
    }
    return mentioned.map(stockSentence).join(" ");
  }

  if (/\b(low|below|running out|shortage)\b/.test(text)) {
    return lowSentence("On or below the reorder line: ");
  }

  if (/\b(what do we have|on the list)\b/.test(text)) {
    if (products.length === 0) {
      return "The list is empty. Add a product, then ask again.";
    }
    var bits = products.map(function (product) {
      return product.name + " (" + product.stock + ")";
    });
    return "On the list: " + bits.join(", ") + ".";
  }

  var any = findMentions(text);
  if (any.length > 0) {
    return any.map(stockSentence).join(" ");
  }

  return "Try “How many apples?”, “What's running low?”, or “How many items in total?”. Those phrases are on the checklist in script.js.";
}

function addBubble(role, text) {
  var bubble = document.createElement("p");
  bubble.className = "bubble bubble-" + role;
  bubble.textContent = text;
  assistantLog.appendChild(bubble);
  assistantLog.scrollTop = assistantLog.scrollHeight;
}

function ask(question) {
  var cleaned = question.trim();
  if (cleaned === "") {
    return;
  }
  addBubble("user", cleaned);
  addBubble("assistant", answerQuestion(cleaned));
}

// Open a section when its jump link is tapped, then close the menu.
function followJump(event) {
  var link = event.target.closest("a");
  if (!link) {
    return;
  }
  var id = (link.getAttribute("href") || "").replace("#", "");
  var panel = document.getElementById(id);
  if (panel && panel.tagName === "DETAILS") {
    panel.open = true;
  }
  menu.open = false;
}

// ----------------------------------------------------------------
// Connecting the buttons, then starting
// ----------------------------------------------------------------

/*
  A form's usual behavior is to reload the page.
  preventDefault stops that, so the list stays on screen.
*/
form.addEventListener("submit", function (event) {
  event.preventDefault();
  addProductFromForm();
});

/*
  One listener on the whole list, instead of one per button.
  closest("button") finds the button even if the tap lands on the symbol.
*/
productList.addEventListener("click", function (event) {
  var button = event.target.closest("button");
  if (!button) {
    return;
  }
  var id = Number(button.dataset.id);
  if (button.dataset.action === "increase") {
    changeStock(id, 1);
  }
  if (button.dataset.action === "decrease") {
    changeStock(id, -1);
  }
  if (button.dataset.action === "remove") {
    removeProduct(id);
  }
});

// "change" fires when you leave the reorder field, not on every key.
productList.addEventListener("change", function (event) {
  var input = event.target;
  if (!input.classList.contains("reorder-input")) {
    return;
  }
  updateReorder(Number(input.dataset.id), input);
});

resetButton.addEventListener("click", resetSample);

assistantForm.addEventListener("submit", function (event) {
  event.preventDefault();
  ask(assistantInput.value);
  assistantInput.value = "";
  assistantInput.focus();
});

// [data-question] means "any element that has this attribute."
document.querySelectorAll("[data-question]").forEach(function (button) {
  button.addEventListener("click", function () {
    ask(button.dataset.question);
  });
});

menu.addEventListener("click", followJump);

// If the page opens with a #section already in the address, open it.
var startingId = location.hash.replace("#", "");
var startingPanel = startingId ? document.getElementById(startingId) : null;
if (startingPanel && startingPanel.tagName === "DETAILS") {
  startingPanel.open = true;
}

render();
addBubble("assistant", "Hi Jonathan. This is a rule-based stand-in for real AI. It matches a short checklist in script.js. Try: How many apples?");
