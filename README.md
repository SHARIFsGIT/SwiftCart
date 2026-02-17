# JavaScript প্রশ্নের উত্তর

## What is the difference between null and undefined?

null এবং undefined দুটোই JavaScript এ “কোনো মান নেই” বোঝায়, কিন্তু ব্যবহারে পার্থক্য আছে।
- undefined – কোনো ভেরিয়েবল ডিফাইন করা হয়েছে কিন্তু মান দেওয়া হয়নি।
- null – “মান intentionally খালি” বোঝাতে ব্যবহার করা হয়।
---

## What is the use of the map() function in JavaScript? How is it different from forEach()?

map() দিয়ে আমরা একটা array থেকে নতুন arry বানাই। Suppose, সব প্রোডাক্টের দাম ২০% বাড়াতে চাই — map() দিয়ে সহজেই নতুন অ্যারে পাওয়া যাবে। forEach() শুধু লুপ করে, কিছু return করে না। তাই যখন নতুন array দরকার map() ব্যবহার করি, আর শুধু কোনো কাজ করানো দরকার তখন forEach()।

---

## What is the difference between == and ===?

`==` শুধু ভ্যালু চেক করে, টাইপ চেক করে না। তাই `5 == "5"` true হবে কারণ JavaScript নিজে থেকেই টাইপ কনভার্ট করে ফেলে। আর `===` ভ্যালু আর টাইপ দুটোই চেক করে, তাই `5 === "5"` false হবে।

---

## What is the significance of async/await in fetching API data?

API থেকে data আনতে সময় লাগে, এটা asynchronous কাজ। async/await ছাড়া `.then()` চেইন করতে হয়। async/await দিয়ে কোড লিখলে synchronous কোডের মতো সোজা আর পরিষ্কার লাগে। আর try-catch দিয়ে এরর হ্যান্ডলিংও সহজ হয়।

---

## Explain the concept of Scope in JavaScript (Global, Function, Block).

Scope মানে হলো কোন ভ্যারিয়েবল কোথায় অ্যাক্সেস করা যাবে। তিন ধরনের স্কোপ আছে।

**Global Scope:** ফাংশন বা ব্লকের বাইরে লেখা ভ্যারিয়েবল যেটা কোডের যেকোনো জায়গায় পাওয়া যায়।

**Function Scope:** ফাংশনের ভেতর `var` দিয়ে ডিক্লেয়ার করলে সেটা শুধু ওই ফাংশনের ভেতরই থাকে, বাইরে থেকে ধরা যায় না।

**Block Scope:** `let` আর `const` দিয়ে যদি কোনো if-else বা loop এর ভেতর ভ্যারিয়েবল বানাই, সেটা শুধু ওই ব্লকের ভেতরই থাকে। `var` ব্লক স্কোপ ফলো করে না, তাই এখন আর `var` এত ব্যবহার করা হয় না।