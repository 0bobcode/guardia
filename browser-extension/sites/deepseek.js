// Site adapter for chat.deepseek.com — real selectors confirmed by
// inspecting a live, signed-in conversation's DOM directly (not guessed;
// DeepSeek requires sign-in for any chat, so this couldn't be checked
// anonymously):
//
//   <div data-virtual-list-item-key="-2">...<div class="ds-message">the typed text</div>...</div>
//   <div data-virtual-list-item-key="2">...<div class="ds-message">the reply text</div>...</div>
//
// The virtual-list item key's sign is the reliable role signal — negative
// for the user's own turn, positive for DeepSeek's reply — confirmed
// consistent across multiple turns (-2/-4 vs 2/4). The surrounding
// wrapper classes are hashed CSS-module names that reshuffle on every
// DeepSeek deploy, so this avoids anchoring on those.
window.__guardiaSiteAdapter = {
  packageId: "chat.deepseek.com",

  getContainer() {
    return document.querySelector(".ds-virtual-list-items") || document.querySelector("main") || document.body;
  },

  isUserMessage(node) {
    const key = node.getAttribute?.("data-virtual-list-item-key");
    return key != null && Number(key) < 0;
  },

  isAssistantMessage(node) {
    const key = node.getAttribute?.("data-virtual-list-item-key");
    return key != null && Number(key) > 0;
  },

  extractUserText(node) {
    return node.querySelector(".ds-message")?.innerText?.trim() ?? node.innerText?.trim() ?? "";
  },

  extractAssistantText(node) {
    return node.querySelector(".ds-message")?.innerText?.trim() ?? node.innerText?.trim() ?? "";
  },
};
