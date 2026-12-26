# Voice-first banking kiosk and talking ATM

Many bank customers in India can't read a withdrawal slip or follow an ATM menu. This kiosk lets them say what they need in their own language, hear the amount read back, and press a green button to get a filled-in slip.

Built for the Sarvam Year-End Hackathon. It is a demo with made-up customers and no connection to any bank.

## What works now

- Withdrawals and deposits by voice, with a printable slip
- Hindi, Tamil, Telugu and English (translations still need checks by native speakers)
- The amount shown as coloured notes, for customers who can't read

Next: passbook QR scan, a live link, and the talking ATM mode.

## Sarvam AI products used

| Product | Job |
| --- | --- |
| Saaras v4 | Turns speech into text |
| Sarvam 105B Conversations | Finds the action and amount, with Sarvam 105B as a fallback |
| Bulbul v4 Flash and v3 | Speaks every reply (Flash for Hindi and English, v3 for Tamil and Telugu) |

## Run it

You need Node.js 22.9 or later and a Sarvam API key. There is nothing to install.

```sh
cp .env.example .env   # then put your key in .env
npm start              # open http://localhost:3000
npm test               # needs no key
```

Browsers only allow the microphone on `localhost` or an `https` address.

## How it stays safe

- The AI only suggests an action and an amount. Plain code in `server/flow.js` checks both.
- Nothing happens until the customer has been played the amount and presses the green button.
- If the speech service fails or the kiosk misunderstands three times, it hands over to staff.
- The kiosk doesn't save voice recordings. Audio is sent to Sarvam AI to be turned into text.
- The API key stays on the server and is never sent to the browser.

See the [demo script](docs/demo-script.md).
