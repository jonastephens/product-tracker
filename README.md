# Ways to track products and communicate

A first website for Jonathan. It explains, in plain language, the ways to keep track of products and how that system can communicate — with people, with other software, and with AI. Near the bottom there is a small inventory tracker you can click.

The page is plain HTML, CSS, and JavaScript. There is nothing to install and nothing to build.

## Open the page

1. Keep these files in the **same folder**: `index.html`, `styles.css`, and `script.js`.
2. Double-click `index.html`. It should open in a web browser (Chrome, Firefox, Safari, or Edge).
3. If a text editor opens instead, right-click the file, choose **Open with**, and pick a browser.

The address bar may show a path that starts with `file:///`. That is expected. You are opening a file on your computer, not a website on the internet.

You should see the full article and, near the bottom, a tracker with sample products. Milk and Eggs start low on purpose, so a low-stock alert is already visible.

## What each file does

| File | What it is for |
| --- | --- |
| `index.html` | The words and structure. Headings, paragraphs, the form, and the buttons. |
| `styles.css` | How the page looks. Colors, spacing, and the layout on a phone versus a wide screen. |
| `script.js` | What happens when you click or type. Adding products, the low-stock rule, and the pretend assistant. |

`index.html` pulls in the other two. Near the top there is a link to `styles.css`. At the bottom there is a link to `script.js`. The script is at the bottom so the buttons exist before the code looks for them.

Comments in the files are notes for you. The browser hides them. To read the HTML notes, right-click the page and choose **View Page Source**. To read the CSS and JavaScript notes, open those files in any text editor.

## The tracker

- **Add product** puts a new row on the list.
- **+** and **−** change how many you have. The count stops at zero.
- **Reorder at** is the line for that product. On that number or below, the row is marked low and the alert message updates.
- **Remove** takes a product off the list.
- **Reset sample data** brings back Apples, Milk, Bread, and Eggs.

The list is saved in this browser with `localStorage`. It stays after a refresh. It is not sent anywhere. Open the page in a different browser and you get the sample list again.

## The assistant is a checklist

The box labeled **Shelf assistant** is a **rule-based stand-in for real AI**. It is not a language model. It only responds to phrases written in `script.js`, such as:

- How many apples?
- What's running low?
- What should we reorder?
- How many items in total?

A real AI assistant could handle many other wordings. This one is here so you can see the shape of “ask a question, get an answer from the stock list” in code you can read all the way through.

## Try a first edit

1. Open `styles.css` in a text editor.
2. Near the top, find the line that sets `--green`.
3. Change the color code, save the file, and refresh the browser.

To change the starting products, open `script.js`, find `sampleProducts`, and edit the numbers. Then click **Reset sample data** on the page. A refresh alone can keep your previous list, because the browser stored it.

The low-stock rule is the function named `isLow`:

```js
function isLow(product) {
  return product.stock <= product.reorderAt;
}
```

`<=` means “is at or below.”

## Where the ideas go next

When these three files feel familiar, the page’s last section points to MDN’s Learn Web Development and freeCodeCamp’s JavaScript lessons. A strong next project is this same tracker with a real database, then a real email when stock is low.
