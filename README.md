# Velvet Roast — Coffee Shop Website

A polished, premium one-page coffee shop site built with plain **HTML + CSS + JavaScript**.

It’s designed to feel like a real café brand: warm visuals, smooth scrolling, modern cards, a review slider, and a simple online ordering UI that can send orders directly to WhatsApp.

## What’s inside

- **Responsive navbar** with mobile menu
- **Hero section** with premium look and CTAs
- **Menu cards** with prices + “Add to order”
- **Featured drinks / offers** section
- **About** section (brand story + highlights)
- **Testimonials slider** (auto-plays, controls, dots)
- **Gallery** with hover effects
- **Online order UI** with subtotal + delivery + total
- **WhatsApp ordering** (generates an order message automatically)
- **Contact form UI** + embedded Google Map
- **Footer** with quick links and social placeholders

## Project structure

- `index.html` — all sections + content
- `style.css` — premium styling + responsive layout
- `script.js` — animations, slider, order system, WhatsApp integration

## Run it locally

### Option 1: Open directly
Just open `index.html` in your browser.

### Option 2: Use a local server (recommended)
If you’re using VS Code, a live server extension (like “Five Server” or “Live Server”) gives the best experience.

- Start the server
- Open the provided local URL

## Customize for your café

### 1) Set your WhatsApp number (important)
There are **two places** to update.

1) **Order button number** (used for the order message)
- In `index.html`, find:

```html
data-whatsapp-number="15551234567"
```

Replace it with your number in international format (digits only), for example:

```html
data-whatsapp-number="201234567890"
```

2) **Contact section WhatsApp link**
- In `index.html`, find the WhatsApp link like:

```html
https://wa.me/15551234567?text=...
```

Replace the number the same way.

### 2) Update the map
The map embed is intentionally generic:

```text
https://www.google.com/maps?q=Coffee%20Shop&output=embed
```

Change the `q=` value to your actual café name or address.

### 3) Change branding text
- Update the name “Velvet Roast” in `index.html`
- Update address/phone/opening hours in the Contact section
- Replace the menu items and prices by editing the menu cards in `index.html`

## Notes

- This is a front-end UI (no database). The “Send Message” button shows a success toast to keep things fast and simple.
- The WhatsApp order flow works by generating a pre-filled WhatsApp message based on the cart contents.

## License

Use it for your café, portfolio, or client projects — and customize it freely.
