// Turns a user keyword into a search query that matches the EXACT phrase.
// Without quotes, "closed on our house" matches any post containing those words
// anywhere, which in testing was almost always unrelated. Single words stay as-is.
export function phraseQuery(keyword: string): string {
  const words = keyword.replace(/^#/, "").replace(/"/g, "").trim();
  return words.includes(" ") ? `"${words}"` : words;
}
