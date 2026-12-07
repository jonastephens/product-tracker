# Ways to track products and communicate

A first website for Jonathan, made to be read and tapped on an iPhone. It explains how a shop can keep track of products and tell someone about them, including a small tracker and a pretend assistant.

The page is plain HTML, CSS, and JavaScript. There is nothing to install and nothing to build.

## Open it on a computer

1. Keep `index.html`, `styles.css`, and `script.js` in the **same folder**.
2. Double-click `index.html`. It should open in a browser.
3. If a text editor opens instead, right-click the file, choose **Open with**, and pick a browser.

The address bar may start with `file:///`. That is expected.

To see it the way the iPhone layout was designed, make the window narrow (about 390 pixels wide) or open it on a phone.

## Open it on an iPhone

When these files are published at [https://jonastephens.github.io/product-tracker/](https://jonastephens.github.io/product-tracker/), open that address in Safari.

The page links to `styles.css` and `script.js` with relative paths (not `/styles.css`). Relative paths still work when the site lives in a subfolder like `/product-tracker/`.

## What each file does

| File | Job |
| --- | --- |
| `index.html` | The words, the sections that open and close, and the form. |
| `styles.css` | Colors, type size, and the phone layout. |
| `script.js` | Adding products, the low-stock rule, and the pretend assistant. |

`index.html` pulls in the other two. The script tag is at the bottom so the buttons exist before the code looks for them.

Comments in the files are notes for you. The browser hides them. Read them by opening the files in any text editor.

## The tracker

Milk and Eggs start low on purpose, so the alert is already visible.

- **+** and **−** change the count. It stops at zero.
- **Reorder line** is the number that means “time to reorder.” On that number or below, the row is marked low.
- **Add product** puts a new row on the list.
- **Reset sample data** brings back Apples, Milk, Bread, and Eggs.

The list is saved in the browser with `localStorage`. It stays after a refresh. It is not sent anywhere.

## The assistant is a checklist

**Shelf assistant** is a rule-based stand-in for real AI. It is not a language model. It only answers phrases written in `script.js`, such as:

- How many apples?
- What's running low?
- What should we reorder?
- How many items in total?

Tap a phrase, or type one and tap **Ask**.

## Try a first edit

1. Open `styles.css` in a text editor.
2. Near the top, find `--green`.
3. Change the color, save, and refresh the browser.

To change the starting numbers, open `script.js`, find `sampleProducts`, and edit a number. On the page, tap **Reset sample data**.

The low-stock rule is the function named `isLow`:

```js
function isLow(product) {
  return product.stock <= product.reorderAt;
}
```

`<=` means “on or below.”
