# Darby Desk — Public Voice

Review a single local hearing. Find a comment, inspect the response cited for it and record what remains to be checked. The example is a fictional river path hearing with five comments and two staff responses.

Open `index.html` directly in a current browser. Select **No linked response** and the **Light** issue to see comment C2. Add a memo, mark it for follow-up and save your packet. Reopen the JSON to verify the annotations. Changing review status can move a comment out of the current filtered view.

## Packet format

Choose **Save JSON** for a working template, then **Open packet** to replace it with your own UTF-8 JSON. The file limit is 4 MiB. Use references from a redacted record. Avoid personal names, addresses and contact details.

- The packet describes one `proposal`, `place`, `hearing` and `source`. Each is a short text field.
- `comments` holds 1–500 records. Each needs a unique text `ref`, a `topic`, the `statement`, a `record` citation and a `review` value of `unread`, `checked` or `follow-up`. Optional `memo` holds up to 1,000 characters.
- `responses` holds 0–500 records. Each has its own unique `ref`, the response `text`, the source `record` and a nonempty `covers` list of comment references. A single response can address several comments, and each comment can have several responses.
- Required text fields have a limit of 3,000 UTF-16 code units. Annotations count toward the packet size. Unknown fields are rejected.

Filter by issue and review status, or search the comments, response text and citations. The search ignores case and omits your private memo. **Save JSON** downloads the entire packet, including notes outside the current filter. Opening a different packet or leaving the page discards the in-memory version. No server, persistent storage or account is used.

The counts apply to the supplied packet. They cannot establish local sentiment or identify unique speakers. No text matching automatically assigns responses. A missing link may reflect missing evidence.

## Tests

Run `node --test review.test.js` with Node 22 or newer. No packages required.
