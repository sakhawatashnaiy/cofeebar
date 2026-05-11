/* Premium Coffee Shop — interactions (no libraries) */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function formatMoney(value) {
	return `$${value.toFixed(2)}`;
}

function encodeWhatsAppText(text) {
	return encodeURIComponent(text.replace(/\s+$/g, ""));
}

function showToast(message) {
	const el = document.querySelector("[data-toast]");
	if (!el) return;
	el.textContent = message;
	el.classList.add("is-show");
	window.clearTimeout(showToast._t);
	showToast._t = window.setTimeout(() => el.classList.remove("is-show"), 2600);
}

function getHeaderOffset() {
	const header = document.querySelector("[data-header]");
	return header ? header.getBoundingClientRect().height + 10 : 0;
}

function scrollToId(id) {
	const target = document.getElementById(id);
	if (!target) return;
	const top = window.scrollY + target.getBoundingClientRect().top - getHeaderOffset();
	window.scrollTo({ top, behavior: "smooth" });
}

function initYear() {
	const yearEl = document.querySelector("[data-year]");
	if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function initNav() {
	const toggle = document.querySelector("[data-nav-toggle]");
	const panel = document.querySelector("[data-nav-panel]");
	const links = document.querySelector("[data-nav-links]");
	const header = document.querySelector("[data-header]");
	if (!toggle || !panel || !header) return;

	const setOpen = (open) => {
		header.dataset.navOpen = open ? "true" : "false";
		toggle.setAttribute("aria-expanded", open ? "true" : "false");
	};

	setOpen(false);

	toggle.addEventListener("click", () => {
		const open = header.dataset.navOpen === "true";
		setOpen(!open);
	});

	document.addEventListener("click", (e) => {
		if (window.matchMedia("(max-width: 720px)").matches) {
			const inside = header.contains(e.target);
			if (!inside) setOpen(false);
		}
	});

	if (links) {
		links.addEventListener("click", (e) => {
			const a = e.target.closest("a[href^='#']");
			if (!a) return;
			const id = a.getAttribute("href").slice(1);
			if (!id) return;
			e.preventDefault();
			setOpen(false);
			scrollToId(id);
		});
	}

	// Smooth scroll for any in-page anchors (hero buttons etc.)
	document.addEventListener("click", (e) => {
		if (e.defaultPrevented) return;
		const a = e.target.closest("a[href^='#']");
		if (!a) return;
		const href = a.getAttribute("href");
		if (!href || href === "#") return;
		const id = href.slice(1);
		if (!document.getElementById(id)) return;
		e.preventDefault();
		scrollToId(id);
	});
}

function initScrollSpy() {
	const navLinks = $$('a.nav__link[href^="#"]');
	if (navLinks.length === 0) return;

	const sectionIds = navLinks
		.map((a) => a.getAttribute("href").slice(1))
		.filter(Boolean);

	const sections = sectionIds
		.map((id) => document.getElementById(id))
		.filter(Boolean);

	const setActive = (id) => {
		navLinks.forEach((a) => {
			const match = a.getAttribute("href") === `#${id}`;
			a.classList.toggle("is-active", match);
		});
	};

	const obs = new IntersectionObserver(
		(entries) => {
			// pick the most visible intersecting section
			const visible = entries
				.filter((x) => x.isIntersecting)
				.sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0));
			if (visible[0]?.target?.id) setActive(visible[0].target.id);
		},
		{
			root: null,
			threshold: [0.22, 0.4, 0.55],
			rootMargin: `-${getHeaderOffset()}px 0px -55% 0px`,
		}
	);

	sections.forEach((s) => obs.observe(s));
}

function initReveal() {
	const nodes = $$(".reveal");
	if (nodes.length === 0) return;

	const obs = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					entry.target.classList.add("is-in");
					obs.unobserve(entry.target);
				}
			}
		},
		{ threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
	);

	nodes.forEach((n) => obs.observe(n));
}

function initSlider() {
	const root = document.querySelector("[data-slider]");
	if (!root) return;

	const track = root.querySelector("[data-slider-track]");
	const dots = root.querySelector("[data-dots]");
	const prev = root.querySelector("[data-prev]");
	const next = root.querySelector("[data-next]");
	if (!track || !dots || !prev || !next) return;

	const slides = $$(".slide", track);
	let index = 0;
	let timer;

	const set = (i) => {
		index = (i + slides.length) % slides.length;
		track.style.transform = `translateX(${-index * 100}%)`;
		$$(".dot", dots).forEach((d, di) => d.classList.toggle("is-active", di === index));
	};

	const start = () => {
		stop();
		timer = window.setInterval(() => set(index + 1), 5200);
	};

	const stop = () => {
		if (timer) window.clearInterval(timer);
	};

	dots.innerHTML = slides
		.map((_, i) => `<button class="dot" type="button" aria-label="Go to slide ${i + 1}"></button>`)
		.join("");

	dots.addEventListener("click", (e) => {
		const btn = e.target.closest(".dot");
		if (!btn) return;
		const i = $$(".dot", dots).indexOf(btn);
		set(i);
		start();
	});

	prev.addEventListener("click", () => {
		set(index - 1);
		start();
	});

	next.addEventListener("click", () => {
		set(index + 1);
		start();
	});

	root.addEventListener("mouseenter", stop);
	root.addEventListener("mouseleave", start);

	set(0);
	start();
}

function collectMenuItems() {
	const cards = $$('[data-item-name][data-item-price]');
	const items = cards
		.map((c) => {
			const name = c.dataset.itemName?.trim();
			const price = Number(c.dataset.itemPrice);
			if (!name || !Number.isFinite(price)) return null;
			return { name, price };
		})
		.filter(Boolean);

	// Add specials (hero + offers) into order list too
	const specials = [
		{ name: "Brown Sugar Oat Latte", price: 6.9 },
		{ name: "Morning Duo", price: 8.9 },
		{ name: "Honey Cinnamon Flat White", price: 6.4 },
		{ name: "Cold Brew Flight", price: 9.5 },
	];

	const byName = new Map();
	for (const it of [...items, ...specials]) byName.set(it.name, it);
	return Array.from(byName.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function initOrder() {
	const form = document.querySelector("[data-order-form]");
	if (!form) return;

	const select = form.querySelector("[data-order-item]");
	const qty = form.querySelector("[data-order-qty]");
	const note = form.querySelector("[data-order-note]");
	const time = form.querySelector("[data-order-time]");
	const addressRow = form.querySelector("[data-address-row]");
	const address = form.querySelector("[data-order-address]");
	const fulfillmentRadios = $$('[data-fulfillment]', form);
	const clearBtn = form.querySelector("[data-clear-order]");

	const list = document.querySelector("[data-order-list]");
	const count = document.querySelector("[data-order-count]");
	const subtotalEl = document.querySelector("[data-subtotal]");
	const deliveryEl = document.querySelector("[data-delivery]");
	const totalEl = document.querySelector("[data-total]");
	const waBtn = document.querySelector("[data-whatsapp-btn]");

	const items = collectMenuItems();

	if (select) {
		select.innerHTML = items
			.map((it) => `<option value="${it.name}">${it.name} — ${formatMoney(it.price)}</option>`)
			.join("");
	}

	const state = {
		lines: [], // { name, qty, unitPrice, note }
		fulfillment: "Pickup",
	};

	function deliveryFee() {
		return state.fulfillment === "Delivery" && state.lines.length ? 2.5 : 0;
	}

	function computeSubtotal() {
		return state.lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);
	}

	function render() {
		const subtotal = computeSubtotal();
		const delivery = deliveryFee();
		const total = subtotal + delivery;
		const totalQty = state.lines.reduce((s, l) => s + l.qty, 0);

		if (count) count.textContent = `${totalQty} item${totalQty === 1 ? "" : "s"}`;
		if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
		if (deliveryEl) deliveryEl.textContent = formatMoney(delivery);
		if (totalEl) totalEl.textContent = formatMoney(total);

		if (!list) return;
		if (state.lines.length === 0) {
			list.innerHTML = '<li class="fine">No items yet. Add something delicious.</li>';
			if (waBtn) waBtn.disabled = true;
			return;
		}

		if (waBtn) waBtn.disabled = false;

		list.innerHTML = state.lines
			.map((l, idx) => {
				const lineTotal = l.qty * l.unitPrice;
				const noteHtml = l.note ? `<div class="line-item__meta">Note: ${escapeHtml(l.note)}</div>` : "";
				return `
					<li class="line-item">
						<div>
							<div class="line-item__name">${escapeHtml(l.name)}</div>
							<div class="line-item__meta">Qty: ${l.qty} • ${formatMoney(l.unitPrice)} each</div>
							${noteHtml}
						</div>
						<div class="line-item__right">
							<div class="line-item__price">${formatMoney(lineTotal)}</div>
							<button class="icon-btn" type="button" aria-label="Remove ${escapeAttr(l.name)}" data-remove="${idx}">×</button>
						</div>
					</li>
				`;
			})
			.join("");
	}

	function escapeHtml(str) {
		return String(str)
			.replaceAll("&", "&amp;")
			.replaceAll("<", "&lt;")
			.replaceAll(">", "&gt;")
			.replaceAll('"', "&quot;")
			.replaceAll("'", "&#39;");
	}

	function escapeAttr(str) {
		return escapeHtml(str).replaceAll("`", "&#96;");
	}

	function setFulfillment(value) {
		state.fulfillment = value === "Delivery" ? "Delivery" : "Pickup";
		if (addressRow) addressRow.hidden = state.fulfillment !== "Delivery";
		render();
	}

	fulfillmentRadios.forEach((r) => {
		r.addEventListener("change", () => setFulfillment(r.value));
	});
	setFulfillment("Pickup");

	// Add from menu card buttons
	document.addEventListener("click", (e) => {
		const btn = e.target.closest("[data-add-item]");
		if (!btn) return;
		const card = btn.closest("[data-item-name][data-item-price]");
		if (!card) return;
		const name = card.dataset.itemName;
		const price = Number(card.dataset.itemPrice);
		if (!name || !Number.isFinite(price)) return;
		state.lines.push({ name, qty: 1, unitPrice: price, note: "" });
		showToast(`${name} added to order.`);
		scrollToId("order");
		render();
	});

	// Add from “pick item” links
	document.addEventListener("click", (e) => {
		const pick = e.target.closest("[data-pick-item]");
		if (!pick) return;
		const name = pick.getAttribute("data-pick-item");
		if (!name) return;
		const found = items.find((x) => x.name === name);
		const unitPrice = found?.price ?? 0;
		state.lines.push({ name, qty: 1, unitPrice, note: "" });
		showToast(`${name} added to order.`);
		render();
	});

	// Add via order form
	form.addEventListener("submit", (e) => {
		e.preventDefault();
		const name = select?.value;
		const q = Math.max(1, Number(qty?.value ?? 1));
		const n = (note?.value ?? "").trim();
		const found = items.find((x) => x.name === name);
		if (!found) {
			showToast("Please select an item.");
			return;
		}
		state.lines.push({ name: found.name, qty: q, unitPrice: found.price, note: n });
		if (qty) qty.value = "1";
		if (note) note.value = "";
		showToast("Added to order.");
		render();
	});

	// Remove line items
	if (list) {
		list.addEventListener("click", (e) => {
			const rm = e.target.closest("[data-remove]");
			if (!rm) return;
			const idx = Number(rm.getAttribute("data-remove"));
			if (!Number.isInteger(idx)) return;
			state.lines.splice(idx, 1);
			render();
		});
	}

	if (clearBtn) {
		clearBtn.addEventListener("click", () => {
			state.lines = [];
			showToast("Order cleared.");
			render();
		});
	}

	// WhatsApp order
	if (waBtn) {
		waBtn.addEventListener("click", () => {
			if (state.lines.length === 0) {
				showToast("Add at least one item first.");
				return;
			}
			const phone = (waBtn.getAttribute("data-whatsapp-number") ?? "").replace(/\D/g, "");
			if (!phone) {
				showToast("Set your WhatsApp number first.");
				return;
			}

			const subtotal = computeSubtotal();
			const delivery = deliveryFee();
			const total = subtotal + delivery;
			const fulfillment = state.fulfillment;
			const t = (time?.value ?? "").trim();
			const addr = (address?.value ?? "").trim();

			const lines = state.lines
				.map((l) => {
					const notePart = l.note ? ` (note: ${l.note})` : "";
					return `• ${l.qty}x ${l.name}${notePart} — ${formatMoney(l.qty * l.unitPrice)}`;
				})
				.join("\n");

			let msg = `Hello Velvet Roast! I’d like to place an order:\n\n${lines}\n\nFulfillment: ${fulfillment}`;
			if (t) msg += `\nPreferred time: ${t}`;
			if (fulfillment === "Delivery") msg += `\nAddress: ${addr || "(please ask me for address)"}`;
			msg += `\n\nSubtotal: ${formatMoney(subtotal)}\nDelivery: ${formatMoney(delivery)}\nTotal: ${formatMoney(total)}`;

			const url = `https://wa.me/${phone}?text=${encodeWhatsAppText(msg)}`;
			window.open(url, "_blank", "noopener");
		});
	}

	render();
}

function initContactForm() {
	const form = document.querySelector("[data-contact-form]");
	if (!form) return;
	form.addEventListener("submit", (e) => {
		e.preventDefault();
		const fd = new FormData(form);
		const name = String(fd.get("name") ?? "").trim();
		const email = String(fd.get("email") ?? "").trim();
		const msg = String(fd.get("message") ?? "").trim();

		if (!name || !email || !msg) {
			showToast("Please complete the required fields.");
			return;
		}

		form.reset();
		showToast("Message sent! We’ll get back to you soon.");
	});
}

function initReducedMotionFallback() {
	// If reduced motion, instantly show reveals.
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		$$(".reveal").forEach((n) => n.classList.add("is-in"));
	}
}

initYear();
initNav();
initScrollSpy();
initReveal();
initReducedMotionFallback();
initSlider();
initOrder();
initContactForm();
