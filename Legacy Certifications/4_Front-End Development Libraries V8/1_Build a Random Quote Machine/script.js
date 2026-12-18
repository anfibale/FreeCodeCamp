const tweetLink = document.getElementById('tweet-quote');
const linkedinLink = document.getElementById('linkedin-quote');

function updateShareLinks(quoteText, quoteAuthor) {
  const formatted = `"${quoteText}" — ${quoteAuthor}`;
  if (tweetLink) {
    tweetLink.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(formatted)}`;
  }
  if (linkedinLink) {
    linkedinLink.href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`;
  }
}