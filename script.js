// ============================================
// BEYOND THE PAGES
// MAIN JAVASCRIPT FILE
// ============================================


// ============================================
// 1. SUPABASE CONNECTION
// ============================================

const SUPABASE_URL = "https://mxepxclouqlpjdlwmbid.supabase.co";

const SUPABASE_KEY = "sb_publishable_3Iom_exbIif-QoPVANqWqg_4B8-02mG";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// ============================================
// 2. MOBILE NAVIGATION
// ============================================

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {

    menuToggle.addEventListener("click", () => {

        const isOpen = mainNav.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", String(isOpen));

        menuToggle.textContent = isOpen ? "×" : "☰";

    });

    mainNav.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            mainNav.classList.remove("open");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.textContent = "☰";

        });

    });

}


// ============================================
// 3. FOOTER YEAR
// ============================================

const yearElement = document.getElementById("year");

if (yearElement) {

    yearElement.textContent = new Date().getFullYear();

}


// ============================================
// 4. WRITING PROMPTS
// ============================================

const fallbackPrompts = [

    "What is one thing you wish someone understood about you right now?",

    "What is a small moment recently that made you smile?",

    "If you could offer your younger self one kind sentence, what would it be?",

    "What is something you are learning to give yourself permission to do?",

    "What does feeling safe and at ease look like for you?",

    "Name one thing you handled recently, even if it felt difficult.",

    "What would you like to make more room for in your life?"

];

let prompts = [...fallbackPrompts];

let lastPrompt = -1;


// Show a random prompt

function showRandomPrompt() {

    if (prompts.length === 0) return;

    let next;

    do {

        next = Math.floor(Math.random() * prompts.length);

    } while (next === lastPrompt && prompts.length > 1);

    lastPrompt = next;

    const promptText = document.getElementById("promptText");

    if (promptText) {

        promptText.textContent = prompts[next];

    }

}


// Load prompts from Supabase

async function loadWritingPrompts() {

    try {

        const { data, error } = await supabaseClient

            .from("site_content")

            .select("body")

            .eq("content_type", "prompt")

            .eq("published", true)

            .order("created_at", { ascending: false });


        if (error) {

            console.error("Unable to load prompts:", error.message);

            return;

        }


        if (data && data.length > 0) {

            prompts = data.map(item => item.body);

            lastPrompt = -1;

            showRandomPrompt();

            console.log("Writing prompts loaded successfully!");

        } else {

            console.log("Using default writing prompts.");

        }

    } catch (error) {

        console.error("Unexpected prompt error:", error);

    }

}


// Writing prompt button

const newPromptButton = document.getElementById("newPrompt");

if (newPromptButton) {

    newPromptButton.addEventListener("click", showRandomPrompt);

}


// Start loading prompts

loadWritingPrompts();


// ============================================
// 5. BREATHING EXERCISE
// ============================================

const orb = document.getElementById("breathingOrb");

const breathLabel = document.getElementById("breathLabel");

const breathButton = document.getElementById("breathButton");

let breathing = false;

let breathTimer;


function runBreathCycle() {

    if (!breathing) return;

    orb.className = "breathing-orb inhale";

    breathLabel.textContent = "Breathe in";


    breathTimer = setTimeout(() => {

        if (!breathing) return;

        orb.className = "breathing-orb";

        breathLabel.textContent = "Breathe out";


        breathTimer = setTimeout(runBreathCycle, 4000);

    }, 4000);

}


if (breathButton && orb && breathLabel) {

    breathButton.addEventListener("click", () => {

        if (breathing) {

            clearTimeout(breathTimer);

            breathing = false;

            orb.className = "breathing-orb";

            breathLabel.textContent = "Ready?";

            breathButton.textContent = "Start a breathing pause";

            return;

        }


        breathing = true;

        breathButton.textContent = "End breathing pause";

        runBreathCycle();

    });

}


// ============================================
// 6. LETTERS FROM MY WORLD
// ============================================

let publishedLetters = [];

let lastLetter = -1;


// Display one random letter

function showRandomLetter() {

    if (publishedLetters.length === 0) return;

    let next;

    do {

        next = Math.floor(Math.random() * publishedLetters.length);

    } while (next === lastLetter && publishedLetters.length > 1);


    lastLetter = next;

    const letter = publishedLetters[next];

    const letterTitle = document.getElementById("letterTitle");

    const letterBody = document.getElementById("letterBody");


    if (letterTitle && letterBody) {

        letterTitle.textContent = letter.title;

        letterBody.textContent = letter.body;

    }

}


// Load published letters from Supabase

async function loadPublishedLetters() {

    const letterTitle = document.getElementById("letterTitle");

    const letterBody = document.getElementById("letterBody");


    if (!letterTitle || !letterBody) return;


    try {

        const { data, error } = await supabaseClient

            .from("site_content")

            .select("title, body")

            .eq("content_type", "letter")

            .eq("published", true)

            .order("created_at", { ascending: false });


        if (error) {

            console.error("Unable to load letters:", error.message);

            letterTitle.textContent = "A little reminder";

            letterBody.textContent = "Letters are temporarily unavailable.";

            return;

        }


        if (!data || data.length === 0) {

            letterTitle.textContent = "Coming soon";

            letterBody.textContent = "New letters of encouragement are on their way.";

            return;

        }


        publishedLetters = data;

        lastLetter = -1;

        showRandomLetter();

        console.log("Letters loaded successfully!");


    } catch (error) {

        console.error("Unexpected letter error:", error);

    }

}


// Generate another letter button

const newLetterButton = document.getElementById("newLetter");

if (newLetterButton) {

    newLetterButton.addEventListener("click", showRandomLetter);

}


// Start loading letters

loadPublishedLetters();


// ============================================
// 7. TEST SUPABASE CONNECTION
// ============================================

async function testSupabaseConnection() {

    try {

        const { error } = await supabaseClient

            .from("site_content")

            .select("id")

            .limit(1);


        if (error) {

            console.error("Supabase connection failed:", error.message);

        } else {

            console.log("Beyond the Pages connected successfully!");

        }

    } catch (error) {

        console.error("Connection error:", error);

    }

}


testSupabaseConnection();

// ==================================
// PUBLIC ACTIVITIES
// ==================================

async function loadPublicActivities() {
    const activitiesContainer = document.getElementById("publicActivities");

    if (!activitiesContainer) return;

    const { data, error } = await supabaseClient
        .from("site_content")
        .select("id, title, body")
        .eq("content_type", "activity")
        .eq("published", true)
        .order("created_at", { ascending: false });

    if (error) {
        activitiesContainer.textContent =
            "Activities are temporarily unavailable. Please try again later.";
        console.error("Activities error:", error.message);
        return;
    }

    activitiesContainer.innerHTML = "";

    if (!data || data.length === 0) {
        activitiesContainer.textContent =
            "New activities are coming soon. Please check back later.";
        return;
    }

    data.forEach(activity => {
        const card = document.createElement("article");
        card.className = "activity-card";

        const title = document.createElement("h3");
        title.textContent = activity.title;

        const body = document.createElement("p");
        body.textContent = activity.body;

        card.appendChild(title);
        card.appendChild(body);

        activitiesContainer.appendChild(card);
    });
}

// Load activities when the page opens
loadPublicActivities();
// ============================================
// 8. PUBLIC BOOKS & PUBLICATIONS
// ============================================

// Add the author's WhatsApp number here later.
// Format: country code + phone number, without + or spaces.
const AUTHOR_WHATSAPP_NUMBER = "2349161375236";

// Format book price in Nigerian Naira
function formatBookPrice(price) {
    return new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 2
    }).format(price);
}


// Load published books from Supabase
async function loadPublicBooks() {

    const booksContainer = document.getElementById("publicBooks");

    if (!booksContainer) return;

    try {

        const { data, error } = await supabaseClient
            .from("books")
            .select("*")
            .eq("published", true)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Books loading error:", error.message);

            booksContainer.textContent =
                "Books are temporarily unavailable. Please try again later.";

            return;
        }

        booksContainer.replaceChildren();

        if (!data || data.length === 0) {

            booksContainer.textContent =
                "More books are coming soon. Please check back later.";

            return;
        }


        data.forEach(book => {

            // Book card
            const card = document.createElement("article");
            card.className = "public-book-card";


            // Book cover
            if (book.cover_image_url) {

                const image = document.createElement("img");

                image.src = book.cover_image_url;
                image.alt = book.title + " book cover";
                image.loading = "lazy";

                card.appendChild(image);
            }


            // Book information container
            const info = document.createElement("div");
            info.className = "public-book-info";


            // Title
            const title = document.createElement("h3");
            title.textContent = book.title;


            // Description
            const description = document.createElement("p");
            description.textContent = book.description || "";


            // Price
            const price = document.createElement("p");
            price.className = "public-book-price";
            price.textContent = formatBookPrice(book.price);


            // Action buttons
            const actions = document.createElement("div");
            actions.className = "public-book-actions";


            // Sold out message
            if (book.availability === "sold_out") {

                const soldOut = document.createElement("span");

                soldOut.className = "book-sold-out";
                soldOut.textContent = "Currently Sold Out";

                actions.appendChild(soldOut);

            } else {

                // WhatsApp ordering
                if (book.whatsapp_enabled && AUTHOR_WHATSAPP_NUMBER) {

                    const whatsapp = document.createElement("a");

                    const message = encodeURIComponent(
                        `Hello, I would like to order "${book.title}".`
                    );

                    whatsapp.href =
                        `https://wa.me/${AUTHOR_WHATSAPP_NUMBER}?text=${message}`;

                    whatsapp.target = "_blank";
                    whatsapp.rel = "noopener noreferrer";
                    whatsapp.className = "book-whatsapp";
                    whatsapp.textContent = "Order on WhatsApp";

                    actions.appendChild(whatsapp);
                }


                // Paystack placeholder
                if (book.paystack_enabled) {
    const payment = document.createElement("button");

    payment.type = "button";
    payment.className = "book-paystack";
    payment.textContent = "Buy Now";
    
    payment.addEventListener("click", async () => {
        const email = prompt(
            "Enter your email address to continue with payment:"
        );

        if (!email) return;

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            alert("Please enter a valid email address.");
            return;
        }

        payment.disabled = true;
        payment.textContent = "Preparing payment...";

        try {
            const response = await fetch(
                `${SUPABASE_URL}/functions/v1/initialize-book-payment`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "apikey": SUPABASE_KEY
                    },
                    body: JSON.stringify({
                        bookId: book.id,
                        email: email.trim()
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.error || "Unable to initialize payment."
                );
            }

            window.location.href = result.authorization_url;

        } catch (error) {
            alert(error.message);
            payment.disabled = false;
            payment.textContent = "Buy Now";
        }
    });

    actions.appendChild(payment);
}

            }


            // Assemble card
            info.appendChild(title);
            info.appendChild(description);
            info.appendChild(price);
            info.appendChild(actions);

            card.appendChild(info);

            booksContainer.appendChild(card);

        });

        console.log("Public books loaded successfully!");

    } catch (error) {

        console.error("Unexpected books error:", error);

        booksContainer.textContent =
            "Unable to display books at the moment.";

    }

}


// Load books when the page opens
loadPublicBooks();


// ============================================
// END OF PUBLIC BOOKS SECTION
// ============================================
// ============================================
// END OF BEYOND THE PAGES JAVASCRIPT
// ============================================