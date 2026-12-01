import { get } from "../../save_version_management";
import { cn, n, tn } from "../../shorthand_functions";

// Remember what we last wrote, so a node we already processed is never
// processed again (otherwise a username containing the real name, e.g.
// "Jan" -> "Jan Jansen", would grow on every page update).
const writtenText = new WeakMap<Text, string>();
const writtenHTML = new WeakMap<Element, string>();

// Escape text the same way innerHTML serializes text nodes
function escapeHTML(str: string) {
    return str
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
}

function escapeRegExp(str: string) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Matches the name only as a whole word ("Eva" must not match "Evaluatie")
function nameRegExp(name: string) {
    return new RegExp(
        `(?<![\\p{L}\\p{N}])${escapeRegExp(name)}(?![\\p{L}\\p{N}])`,
        "gu",
    );
}

// Replace the name in the text nodes below root. Text is never parsed as HTML.
function replaceInTextNodes(root: Node, realname: string, username: string) {
    const regex = nameRegExp(realname);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) {
        nodes.push(walker.currentNode as Text);
    }
    for (const node of nodes) {
        if (writtenText.get(node) === node.data) continue;
        regex.lastIndex = 0;
        if (!regex.test(node.data)) continue;
        regex.lastIndex = 0;
        const replaced = node.data.replace(regex, () => username);
        node.data = replaced;
        writtenText.set(node, replaced);
    }
}

// Change username when enabled
export function userName() {
    const realname: string = get("realname");
    const username: string = get("username");
    if (n(username) || n(realname) || username == realname) {
        return;
    }

    // Name field on Mijn gegevens page
    for (const element of cn("persinfo")) {
        replaceInTextNodes(element, realname, username);
    }
    // Sender field in opened message (can be a teacher name or student name)
    for (const element of cn("van")) {
        if (writtenText.get(element.firstChild as Text) === username) continue;
        if (!nameRegExp(realname).test(element.textContent ?? "")) continue;
        element.textContent = username;
        if (element.firstChild) {
            writtenText.set(element.firstChild as Text, username);
        }
    }
    // Receiver field in opened message (can be a teacher name, student name, group name or "Somtoday (automatisch)")
    // Names are stored as "<span>FirstName&nbsp;</span> <span>Lastname</span>", so the
    // name has to be matched in the HTML instead of in a single text node.
    const search = escapeHTML(realname).replaceAll(" ", "&nbsp;</span> <span>");
    const replacement = escapeHTML(username).replaceAll(
        " ",
        "&nbsp;</span> <span>",
    );
    for (const element of cn("ontvangers")) {
        if (writtenHTML.get(element) === element.innerHTML) continue;
        if (element.innerHTML.indexOf(search) == -1) continue;
        element.innerHTML = element.innerHTML.replaceAll(
            search,
            () => replacement,
        );
        writtenHTML.set(element, element.innerHTML);
    }
    for (const element of tn("hmy-internal-tag")) {
        const span = element.getElementsByTagName("span")[0];
        if (!n(span)) {
            replaceInTextNodes(span, realname, username);
        }
    }
    for (const element of cn("omschrijving")) {
        replaceInTextNodes(element, realname, username);
    }
    for (const element of tn("sl-html-content")) {
        if (!n(element.children[0])) {
            replaceInTextNodes(element.children[0], realname, username);
        }
    }
}
