const bookAppointment = document.getElementById("bookAppointment");
const bookingModal = document.getElementById("bookingModal");
const closeModal = document.getElementById("closeModal");
const bookingFormView = document.getElementById("bookingFormView");
const bookingForm = document.getElementById("bookingForm");
const customerName = document.getElementById("customerName");
const customerPhone = document.getElementById("customerPhone");
const selectedService = document.getElementById("service");
const bookingDate = document.getElementById("bookingDate");
const bookingTime = document.getElementById("bookingTime");
const serviceButtons = document.querySelectorAll(".service-card button");
const confirmation = document.getElementById("bookingConfirmation");
const networkDisplay = document.getElementById("networkDisplay");
const backToTop = document.getElementById("backToTop");
const header = document.querySelector(".header");
const navLinks = document.querySelectorAll(".header nav a");
const sections = document.querySelectorAll("main section");

const WHATSAPP_NUMBER = "256740415503";
let lastFocused = null;

/* ---------- Helpers ---------- */

function todayString() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + month + "-" + day;
}

function networkIdentify(phone) {
    if (/^07[678]/.test(phone)) return "MTN";
    if (/^07[045]/.test(phone)) return "Airtel";
    if (/^079/.test(phone)) return "Africell";
    return "";
}

bookingDate.min = todayString();

/* ---------- Modal ---------- */

function openModal(service) {
    lastFocused = document.activeElement;
    if (service) selectedService.value = service;
    confirmation.classList.add("hidden");
    bookingFormView.classList.remove("hidden");
    bookingModal.style.display = "flex";
    customerName.focus();
}

function closeBooking() {
    bookingModal.style.display = "none";
    bookingForm.reset();
    networkDisplay.textContent = "";
    confirmation.textContent = "";
    confirmation.classList.add("hidden");
    bookingFormView.classList.remove("hidden");
    if (lastFocused) lastFocused.focus();
}

bookAppointment.addEventListener("click", function () {
    openModal();
});

serviceButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        openModal(button.dataset.service);
    });
});

closeModal.addEventListener("click", closeBooking);

bookingModal.addEventListener("click", function (event) {
    if (event.target === bookingModal) closeBooking();
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && bookingModal.style.display === "flex") {
        closeBooking();
    }
});

/* ---------- Phone field ---------- */

customerPhone.addEventListener("input", function () {
    const phone = customerPhone.value.replace(/\D/g, "").slice(0, 10);
    customerPhone.value = phone;

    const network = phone.length >= 3 ? networkIdentify(phone) : "";
    networkDisplay.textContent = network ? network + " number" : "";
});

/* ---------- Booking submit ---------- */

// SETUP: get a free access key at https://web3forms.com (use faithlola@gmail.com),
// then paste it below. Every booking will then be emailed to you automatically,
// without the customer having to press send in WhatsApp.
const WEB3FORMS_KEY = "50294735-4092-4a3c-ae9c-79b3662243a7";

function buildWhatsAppURL(booking) {
    const message = `Hello Lola Beauty Salon!

I would like to book an appointment.

Name: ${booking.name}
Phone: ${booking.phone}
Hairstyle: ${booking.service}
Date: ${booking.date}
Time: ${booking.time}`;
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
}


async function sendBooking(booking) {
    try {
        const response = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                access_key: WEB3FORMS_KEY,
                subject: "New booking: " + booking.service + " - " + booking.name,
                from_name: "Lola Beauty Salon Website",
                name: booking.name,
                phone: booking.phone,
                service: booking.service,
                date: booking.date,
                time: booking.time,
                message: "New booking request from the website."
            })
        });

        const data = await response.json();

        console.log("Web3Forms response:", data);

        if (!response.ok || !data.success) {
            alert("Booking error: " + (data.message || "Unknown error"));
            return false;
        }

        return true;

    } catch (error) {
        console.error("Booking submission failed:", error);
        alert("Could not connect. Please try again.");
        return false;
    }
}


function addLine(parent, label, value) {
    const p = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = label + " ";
    p.appendChild(strong);
    p.appendChild(document.createTextNode(value));
    parent.appendChild(p);
}

function showConfirmation(booking, sent) {
    confirmation.textContent = "";

    const title = document.createElement("h2");
    title.textContent = sent ? "Booking received!" : "One last step";
    confirmation.appendChild(title);

    const intro = document.createElement("p");
    intro.textContent = sent
        ? "Thank you, " + booking.name + ". We will contact you on " + booking.phone + " to confirm your appointment."
        : "Thank you, " + booking.name + ". Please tap the button below and press send in WhatsApp to complete your booking.";
    confirmation.appendChild(intro);

    addLine(confirmation, "Hairstyle:", booking.service);
    addLine(confirmation, "Date:", booking.date);
    addLine(confirmation, "Time:", booking.time);

    const whatsapp = document.createElement("button");
    whatsapp.type = "button";
    whatsapp.textContent = sent ? "Also message us on WhatsApp" : "Send on WhatsApp";
    whatsapp.addEventListener("click", function () {
        window.open(buildWhatsAppURL(booking), "_blank", "noopener");
    });
    confirmation.appendChild(whatsapp);

    const done = document.createElement("button");
    done.type = "button";
    done.textContent = "Done";
    done.addEventListener("click", closeBooking);
    confirmation.appendChild(done);

    bookingFormView.classList.add("hidden");
    confirmation.classList.remove("hidden");
    (sent ? done : whatsapp).focus();
}

bookingForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const booking = {
        name: customerName.value.trim(),
        phone: customerPhone.value.trim(),
        service: selectedService.value,
        date: bookingDate.value,
        time: bookingTime.value
    };

    if (!booking.name || !booking.phone || !booking.service || !booking.date || !booking.time) {
        alert("Please fill in all fields");
        return;
    }
    if (!/^07\d{8}$/.test(booking.phone)) {
        alert("Enter a valid Ugandan phone number, e.g. 0771234567");
        return;
    }
    if (booking.date < todayString()) {
        alert("Please choose today's date or a future date");
        return;
    }

    const submitButton = bookingForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    const sent = await sendBooking(booking);

    submitButton.disabled = false;
    submitButton.textContent = "Confirm Booking";

    showConfirmation(booking, sent);
    bookingForm.reset();
    networkDisplay.textContent = "";
});

/* ---------- Scroll behaviour ---------- */

function updateActiveNav() {
    let currentSection = "";
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 50;

    if (atBottom) {
        currentSection = "contact";
    } else {
        sections.forEach(function (section) {
            if (window.scrollY >= section.offsetTop - 150) {
                currentSection = section.id;
            }
        });
    }

    navLinks.forEach(function (link) {
        link.classList.toggle("active", link.getAttribute("href") === "#" + currentSection);
    });
}

window.addEventListener("scroll", function () {
    header.classList.toggle("scrolled", window.scrollY > 50);
    backToTop.style.display = window.scrollY > 300 ? "block" : "none";
    updateActiveNav();
});

backToTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- Loader ---------- */

window.addEventListener("load", function () {
    const loader = document.getElementById("loader");
    setTimeout(function () {
        loader.classList.add("hide");
    }, 1800);
});

// const form = document.getElementById('form');
// const submitBtn = form.querySelector('button[type="submit"]');

// form.addEventListener('submit', async (e) => {
//     e.preventDefault();

//     const formData = new FormData(form);
//     formData.append("access_key", "a6be0283-dfc7-4000-989d-53f4e6af20c8");

//     const originalText = submitBtn.textContent;

//     submitBtn.textContent = "Sending...";
//     submitBtn.disabled = true;

//     try {
//         const response = await fetch("https://api.web3forms.com/submit", {
//             method: "POST",
//             body: formData
//         });

//         const data = await response.json();

//         if (response.ok) {
//             alert("Success! Your message has been sent.");
//             form.reset();
//         } else {
//             alert("Error: " + data.message);
//         }

//     } catch (error) {
//         alert("Something went wrong. Please try again.");
//     } finally {
//         submitBtn.textContent = originalText;
//         submitBtn.disabled = false;
//     }
// });