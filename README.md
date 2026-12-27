# Writer’s Block

[Open the studio](https://jacklesser.me/writersblock/)

A browser-based typewriter for getting a first draft down. Press Backspace on a word you’re second-guessing. The ink flashes red and the word goes into **Second draft** for later. If it looks like a typo, spelling suggestions come first. Switch on **Flow** in settings for normal editing.

Use **Dictate** to talk through an idea. The light text changes as you speak. The darker text is the saved transcript. Open **Notebook** to title a draft, flip through earlier pages or start another one.

## Run locally

Clone this repository, then run the following from its root.

    python3 -m http.server 8000 --bind 127.0.0.1 --directory site

Open http://127.0.0.1:8000/ in a modern browser. No build, account or API key is required. For deployment, serve the contents of site/ over HTTPS with JavaScript MIME types for .js and .mjs and application/wasm for .wasm.

## How dictation works

```mermaid
flowchart TD
    Mic[Microphone after permission] --> Audio[AudioWorklet]
    Audio --> Vosk[Vosk streaming recognition]
    Vosk --> Live[Temporary text on the page]
    Audio --> Buffer[Rolling audio buffer]
    Buffer --> Whisper[Whisper tiny.en]
    Whisper --> Sentences[Punctuation and sentence boundaries]
    Sentences --> MiniLM[MiniLM sentence embeddings]
    MiniLM --> Layout[Topic-based paragraph breaks]
    Layout --> Draft[Replace unchanged provisional text]
    Draft --> Notebook[Browser localStorage]
```

* **app.js** handles writing, review, spelling and notebook controls. **capture.js** passes mono samples from the audio thread.
* **speech-format.js** combines adjacent phrases for context, resamples audio to 16 kHz and only replaces text the writer hasn’t edited. A pause can close an audio batch without starting a new paragraph.
* **language-worker.js** runs quantized Whisper and MiniLM with Transformers.js and ONNX Runtime Web. **topics.js** compares each sentence with up to three preceding sentences using cosine similarity. Explicit topic changes and low similarity suggest a break. Short or dependent sentences get extra protection against unnecessary splits. No fixed sentence limit.
* Recognition is English only. Names, noise and subtle topic changes can cause mistakes. On a slow or unsupported device the live transcript may be used without refinement. The first dictation downloads about 130 MB of model and runtime files from the host.

## Privacy and storage

Audio is processed in the browser and is not uploaded. The site host receives ordinary requests for static files. Drafts are stored as unencrypted browser data for the current origin, without cloud sync. Other scripts on that origin have the same storage access. Clearing browser data can remove drafts. Export text for a separate copy. A different device, browser or port has its own notebook.

## Development

The static assets are checked in for reproducible self-hosting. Run **sh models.sh** to refresh the pinned ONNX files. To rebuild the English spelling bundles run:

    npm ci
    npx esbuild correct.js --bundle --minify --loader:.aff=text --loader:.dic=text --outfile=site/correct.js
    npx esbuild worker.js --bundle --minify --loader:.aff=text --loader:.dic=text --outfile=site/spelling-worker.js

Run **node --test topics.test.cjs** for paragraph logic tests. For a browser smoke test, dictate several related sentences, then switch subjects. Check that the opening sentences stay together, the new topic starts a paragraph, and reopening the page restores the transcript.

Original application code is MIT licensed. Bundled third-party models, fonts, libraries and dictionaries retain their own licenses. See [notices](site/NOTICE.txt).
