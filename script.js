/*
  script.js — what the page does when someone clicks or types.

  index.html is the structure (the nouns).
  styles.css is the look (the paint).
  This file is the behavior (the verbs).

  Read from top to bottom:
  1. The starting products
  2. Saving and loading them in the browser
  3. The low-stock rule
  4. Drawing the list on the page
  5. Adding, changing, and removing products
  6. The shelf assistant (a checklist, a stand-in for real AI)
  7. Connecting the buttons, then starting the page

  The assistant is a rule-based stand-in for real AI. A real model can
  handle sentences it was never handed word for word. This one matches
  keywords we listed below, then fills in numbers from the inventory.
*/

// The name we use when saving the list in this browser.
// localStorage is a small notebook the browser keeps for this site.
var STORAGE_KEY = "shelf-notes-products";

/*
  A function builds a fresh list every time it is called.
  If we reused one shared list, your edits would change the "sample"
  itself, and Reset would bring your edits back.
  Each product is an object: a bundle of named facts.
*/
function sampleProducts() {
  return [
    { id: 1, name: "Apples", stock: 12, reorderAt: 5 },
    { id: 2, name: "Milk", stock: 2, reorderAt: 6 },
    { id: 3, name: "Bread", stock: 8, reorderAt: 4 },
    { id: 4, name: "Eggs", stock: 1, reorderAt: 3 }
  ];
}

// The live list. Everything on screen is drawn from this.
var products = loadProducts();

// ----------------------------------------------------------------
// Saving and loading
// ----------------------------------------------------------------

// True when a saved item has the fields we expect.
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
    // A private window can block storage. The sample list still works
    // for this visit. It just will not be here after a refresh.
    return sampleProducts();
  }

  if (!saved) {
    return sampleProducts();
  }

  try {
    // JSON.parse turns the saved text back into a JavaScript list.
    var parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(productLooksRight)) {
      return sampleProducts();
    }
    return parsed;
  } catch (error) {
    // Broken saved text should not take the page down with it.
    return sampleProducts();
  }
}

function saveProducts() {
  try {
    // localStorage only stores strings. JSON.stringify turns the list
    // into text. loadProducts turns that text back into a list.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (error) {
    // If saving is blocked, the list still works until the page closes.
  }
}

// ----------------------------------------------------------------
// The rule
// ----------------------------------------------------------------

/*
  THE low-stock rule. True means "say something."
  <= means "is at or below."
  Change the numbers in the list, or this comparison, and the alert follows.
*/
function isLow(product) {
  return product.stock <= product.reorderAt;
}

function findById(id) {
  // find walks the list and returns the first match, or undefined.
  return products.find(function (product) {
    return product.id === id;
  });
}

// ----------------------------------------------------------------
// Shortcuts to elements that already exist in index.html
// ----------------------------------------------------------------

/*
  querySelector finds one element. The # means "the id is..."
  This works because the <script> tag is at the bottom of the HTML,
  so these elements already exist.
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

// ----------------------------------------------------------------
// Drawing
// ----------------------------------------------------------------

function render() {
  renderSummary();
  renderAlert();
  renderList();
}

function renderSummary() {
  var itemCount = products.reduce(function (sum, product) {
    return sum + product.stock;
  }, 0);
  var lowCount = products.filter(isLow).length;

  if (products.length === 0) {
    summaryLine.textContent = "No products yet.";
    return;
  }

  summaryLine.textContent = products.length + " products · " + itemCount + " items on hand · " + lowCount + " running low";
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
    alertBox.textContent = "All clear. Every product is above its reorder point.";
    return;
  }

  var names = low.map(function (product) {
    return product.name + " (" + product.stock + " left)";
  }).join(", ");

  alertBox.classList.add("alert-hot");
  alertBox.textContent = "Low stock: " + names + ". Time to reorder.";
}

function renderList() {
  // Clear the old rows, then build the current ones.
  productList.innerHTML = "";
  emptyMessage.hidden = products.length !== 0;

  products.forEach(function (product) {
    productList.appendChild(renderProduct(product));
  });
}

/*
  Build one row using createElement and textContent.
  textContent treats the name as plain text. A product called
  "<b>hi</b>" shows up as those characters, not as bold text
  and not as code the browser runs.
*/
function renderProduct(product) {
  var item = document.createElement("li");
  item.className = "product" + (isLow(product) ? " product-low" : "");

  // Name and the Low tag stay together, so the + / − buttons
  // don't get pushed onto their own line.
  var identity = document.createElement("div");
  identity.className = "product-id";

  var name = document.createElement("p");
  name.className = "product-name";
  name.textContent = product.name;
  identity.appendChild(name);

  if (isLow(product)) {
    var pill = document.createElement("span");
    pill.className = "low-pill";
    pill.textContent = "Low";
    identity.appendChild(pill);
  }

  item.appendChild(identity);

  var stepper = document.createElement("div");
  stepper.className = "stepper";
  stepper.appendChild(makeIconButton("−", "decrease", product, "Decrease " + product.name + " by one"));

  var count = document.createElement("span");
  count.className = "stock-num";
  count.textContent = String(product.stock);
  stepper.appendChild(count);

  stepper.appendChild(makeIconButton("+", "increase", product, "Increase " + product.name + " by one"));
  item.appendChild(stepper);

  var reorderLabel = document.createElement("label");
  reorderLabel.className = "reorder-field";
  reorderLabel.appendChild(document.createTextNode("Reorder at"));

  var reorderField = document.createElement("input");
  reorderField.className = "reorder-input";
  reorderField.type = "number";
  reorderField.min = "0";
  reorderField.step = "1";
  reorderField.inputMode = "numeric";
  reorderField.value = String(product.reorderAt);
  reorderField.dataset.id = String(product.id);
  reorderField.setAttribute("aria-label", "Reorder point for " + product.name);
  reorderLabel.appendChild(reorderField);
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

function makeIconButton(label, action, product, ariaLabel) {
  var button = document.createElement("button");
  button.type = "button";
  button.className = "icon-button";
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

/*
  Read a whole number from an input.
  Returns an object with ok: true and the value, or ok: false and a message.
*/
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

  if (name.length > 40) {
    showFormError("Use a shorter name (40 characters or fewer).");
    nameInput.focus();
    return;
  }

  // some() is true if any item passes the test.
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

  var reorderAt = readWholeNumber(reorderInput, "Reorder point");
  if (!reorderAt.ok) {
    showFormError(reorderAt.message);
    reorderInput.focus();
    return;
  }

  // The new id is one higher than any id already in the list.
  var id = products.reduce(function (max, product) {
    return Math.max(max, product.id);
  }, 0) + 1;

  // push adds the new object at the end of the list.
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
  // Math.max picks the larger of the two numbers, so stock never goes below 0.
  product.stock = Math.max(0, product.stock + amount);
  saveProducts();
  render();
}

function updateReorder(id, input) {
  var product = findById(id);
  if (!product) {
    return;
  }
  var reading = readWholeNumber(input, "Reorder point");
  if (!reading.ok) {
    // Redraw so the field shows the previous good number again.
    render();
    return;
  }
  product.reorderAt = reading.value;
  saveProducts();
  render();
}

function removeProduct(id) {
  // filter keeps every item that passes the test.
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
  addBubble("assistant", "Sample products are back: Apples, Milk, Bread, and Eggs. Milk and Eggs start low on purpose, so the alert has something to say.");
}

// ----------------------------------------------------------------
// The shelf assistant
// ----------------------------------------------------------------

/*
  normalize makes questions easier to compare:
  lower case, punctuation turned into spaces, extra spaces collapsed.
  "What's running low?" becomes "what s running low"
*/
function normalize(raw) {
  return String(raw)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/*
  Find every product whose name appears as a whole phrase in the question.
  Spaces are added on both sides so "app" does not match inside "apples".
  Longer names are checked first so "green apples" can win over "apples".
*/
function findAllMentions(text) {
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
  var comparison = isLow(product)
    ? " That is at or below the reorder point of " + product.reorderAt + ", so it is in the low-stock alert."
    : " That is above the reorder point of " + product.reorderAt + ".";
  return product.name + ": " + product.stock + " in stock." + comparison;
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

function lowStockSentence(intro) {
  var low = products.filter(isLow);
  if (low.length === 0) {
    return "Nothing is at its reorder point. Every product is above the line you set.";
  }
  var bits = low.map(function (product) {
    return product.name + " (" + product.stock + " left, reorder at " + product.reorderAt + ")";
  });
  return intro + bits.join(", ") + ".";
}

/*
  answerQuestion does not change the page. It only returns a sentence.
  ask() is what places that sentence in the chat.
  To teach the assistant a new phrase, add another if test here.
*/
function answerQuestion(raw) {
  var text = normalize(raw);

  if (text === "") {
    return "Type a short question, such as: How many apples?";
  }

  if (/\b(help|what can you do)\b/.test(text)) {
    return "Try: How many apples?  What's running low?  What should we reorder?  How many items in total? I match those keywords from a checklist in script.js. A real AI assistant can handle many other wordings too.";
  }

  if (/\bhow many products\b/.test(text)) {
    return "There are " + products.length + " products on the list.";
  }

  if (/\b(total|in total|how many items)\b/.test(text)) {
    return totalSentence();
  }

  // "reorder point" is a fact. "reorder milk" is a pretend action.
  var askingToReorder = /\breorder\b/.test(text) && text.indexOf("reorder point") === -1;
  if (askingToReorder) {
    var namedForReorder = findAllMentions(text);
    if (namedForReorder.length > 0) {
      var notes = namedForReorder.map(function (product) {
        return "Pretend reorder noted for " + product.name + " (" + product.stock + " left, reorder at " + product.reorderAt + ").";
      });
      return notes.join(" ") + " Nothing was actually ordered.";
    }
    if (products.filter(isLow).length === 0) {
      return "Nothing is at its reorder point, so there is nothing to reorder. Nothing was actually ordered.";
    }
    return lowStockSentence("Pretend reorder list: ") + " Nothing was actually ordered.";
  }

  if (/\b(how many|do we have|stock of)\b/.test(text)) {
    var named = findAllMentions(text);
    if (named.length === 0) {
      return "Name a product that is on the list. For example: How many apples?";
    }
    return named.map(stockSentence).join(" ");
  }

  if (/\b(low|below|running out|shortage)\b/.test(text)) {
    return lowStockSentence("These are at or below their reorder point: ");
  }

  if (/\b(what do we have|on the list|list products)\b/.test(text)) {
    if (products.length === 0) {
      return "The list is empty. Add a product, then ask again.";
    }
    var bits = products.map(function (product) {
      return product.name + " (" + product.stock + ")";
    });
    return "On the list: " + bits.join(", ") + ".";
  }

  var mentioned = findAllMentions(text);
  if (mentioned.length > 0) {
    return mentioned.map(stockSentence).join(" ");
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

// ----------------------------------------------------------------
// Connecting the buttons, then starting
// ----------------------------------------------------------------

/*
  A form's usual behavior is to reload the page.
  preventDefault stops that, so the list can stay on screen.
*/
form.addEventListener("submit", function (event) {
  event.preventDefault();
  addProductFromForm();
});

/*
  One listener on the whole list, instead of one listener per button.
  closest("button") finds the button that was clicked, even if the
  click landed on the text inside it.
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

// "change" fires when the person leaves the reorder field, not on every keystroke.
productList.addEventListener("change", function (event) {
  var input = event.target;
  if (!input.classList.contains("reorder-input")) {
    return;
  }
  updateReorder(Number(input.dataset.id), input);
});

resetButton.addEventListener("click", function () {
  resetSample();
});

assistantForm.addEventListener("submit", function (event) {
  event.preventDefault();
  ask(assistantInput.value);
  assistantInput.value = "";
  assistantInput.focus();
});

/*
  [data-question] means "any element that has this attribute."
  The suggested questions are those buttons in the HTML.
*/
document.querySelectorAll("[data-question]").forEach(function (button) {
  button.addEventListener("click", function () {
    ask(button.dataset.question);
  });
});

render();
addBubble("assistant", "Hello Jonathan. This box is a rule-based stand-in for real AI. It matches keywords from a checklist in script.js. Try: How many apples?");
