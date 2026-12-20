// ==================================
// BEYOND THE PAGES
// ADMIN DASHBOARD
// ==================================

const SUPABASE_URL = "https://mxepxclouqlpjdlwmbid.supabase.co";

const SUPABASE_KEY = "sb_publishable_3Iom_exbIif-QoPVANqWqg_4B8-02mG";
const supabaseClient = window.supabase.createClient(
SUPABASE_URL,
SUPABASE_KEY
);

// ==================================
// ELEMENTS
// ==================================

const contentList = document.getElementById("contentList");
const dashboardMessage = document.getElementById("dashboardMessage");

// ==================================
// VERIFY ADMINISTRATOR
// ==================================

async function checkAdmin() {

const { data: { user }, error } =  
    await supabaseClient.auth.getUser();  

if (error || !user) {  
    window.location.href = "admin.html";  
    return false;  
}  

const { data: profile, error: profileError } =  
    await supabaseClient  
        .from("profiles")  
        .select("role")  
        .eq("id", user.id)  
        .single();  

if (profileError || !profile || profile.role !== "admin") {  

    await supabaseClient.auth.signOut();  

    window.location.href = "admin.html";  

    return false;  
}  

return true;

}

// ==================================
// LOAD WRITING PROMPTS
// ==================================

async function loadPrompts() {

const { data, error } = await supabaseClient  
    .from("site_content")  
    .select("*")  
    .eq("content_type", "prompt")  
    .order("created_at", { ascending: false });  

if (error) {  
    dashboardMessage.textContent = error.message;  
    return;  
}  

contentList.innerHTML = "";  

if (!data || data.length === 0) {  
    contentList.textContent = "No writing prompts found.";  
    return;  
}  

data.forEach(prompt => {  

    const card = document.createElement("div");  

    card.className = "dashboard-card";  

    const title = document.createElement("h3");  
    title.textContent = prompt.title;  

    const body = document.createElement("p");  
    body.textContent = prompt.body;  

    const status = document.createElement("p");  
    status.textContent = prompt.published  
        ? "Published"  
        : "Unpublished";  

    const editButton = document.createElement("button");  
    editButton.textContent = "Edit";  

    editButton.addEventListener("click", () => {  
        editPrompt(prompt);  
    });  

    const deleteButton = document.createElement("button");  
    deleteButton.textContent = "Delete";  

    deleteButton.addEventListener("click", () => {  
        deletePrompt(prompt.id);  
    });  

    card.append(title, body, status, editButton, deleteButton);  

    contentList.appendChild(card);  

});

}

// ==================================
// ADD WRITING PROMPT
// ==================================

document.getElementById("showPromptForm")
.addEventListener("click", () => {

const form = document.getElementById("promptForm");  

    form.hidden = !form.hidden;  

});

document.getElementById("savePrompt")
.addEventListener("click", async () => {

const title = document.getElementById("promptTitle").value.trim();  

    const body = document.getElementById("promptBody").value.trim();  

    const published = document.getElementById("promptPublished").checked;  

    if (!title || !body) {  
        dashboardMessage.textContent = "Please enter a title and prompt.";  
        return;  
    }  

    const { error } = await supabaseClient  
        .from("site_content")  
        .insert({  
            content_type: "prompt",  
            title: title,  
            body: body,  
            published: published  
        });  

    if (error) {  
        dashboardMessage.textContent = error.message;  
        return;  
    }  

    dashboardMessage.textContent = "Prompt added successfully!";  

    document.getElementById("promptTitle").value = "";  
    document.getElementById("promptBody").value = "";  
    document.getElementById("promptPublished").checked = false;  

    document.getElementById("promptForm").hidden = true;  

    loadPrompts();  

});

// ==================================
// EDIT WRITING PROMPT
// ==================================

async function editPrompt(prompt) {

const newTitle = window.prompt("Edit prompt title:", prompt.title);  

if (newTitle === null) return;  

const newBody = window.prompt("Edit prompt:", prompt.body);  

if (newBody === null) return;  

if (!newTitle.trim() || !newBody.trim()) {  
    dashboardMessage.textContent = "Title and prompt cannot be empty.";  
    return;  
}  

const { error } = await supabaseClient  
    .from("site_content")  
    .update({  
        title: newTitle.trim(),  
        body: newBody.trim()  
    })  
    .eq("id", prompt.id);  

if (error) {  
    dashboardMessage.textContent = error.message;  
    return;  
}  

dashboardMessage.textContent = "Prompt updated successfully!";  

loadPrompts();

}

// ==================================
// DELETE WRITING PROMPT
// ==================================

async function deletePrompt(id) {

const confirmed = confirm("Are you sure you want to delete this prompt?");  

if (!confirmed) return;  

const { error } = await supabaseClient  
    .from("site_content")  
    .delete()  
    .eq("id", id);  

if (error) {  
    dashboardMessage.textContent = error.message;  
    return;  
}  

dashboardMessage.textContent = "Prompt deleted successfully!";  

loadPrompts();

}

// ==================================
// LOGOUT
// ==================================

document.getElementById("logoutButton")
.addEventListener("click", async () => {

await supabaseClient.auth.signOut();  

    window.location.href = "admin.html";  

});

// ==================================
// START DASHBOARD
// ==================================

checkAdmin().then(isAdmin => {

if (isAdmin) {  

    loadPrompts();  

    loadLetters();  
      
    loadActivities();  
    
    loadBooks();

}

});
// ==================================
// LETTERS & ENCOURAGEMENT
// ==================================

// Show or hide letter form

document.getElementById("showLetterForm")
.addEventListener("click", () => {

const form = document.getElementById("letterForm");  

    form.hidden = !form.hidden;  

});

// ==================================
// SAVE NEW LETTER
// ==================================

document.getElementById("saveLetter")
.addEventListener("click", async () => {

const title = document.getElementById("letterTitle").value.trim();  

    const body = document.getElementById("letterBody").value.trim();  

    const published = document.getElementById("letterPublished").checked;  

    const message = document.getElementById("letterMessage");  

    if (!title || !body) {  

        message.textContent = "Please enter a title and letter.";  

        return;  

    }  

    const { error } = await supabaseClient  
        .from("site_content")  
        .insert({  
            content_type: "letter",  
            title: title,  
            body: body,  
            published: published  
        });  

    if (error) {  

        message.textContent = error.message;  

        return;  

    }  

    message.textContent = "Letter saved successfully!";  

    document.getElementById("letterTitle").value = "";  
    document.getElementById("letterBody").value = "";  
    document.getElementById("letterPublished").checked = false;  

    document.getElementById("letterForm").hidden = true;  

    loadLetters();  

});

// ==================================
// LOAD EXISTING LETTERS
// ==================================

async function loadLetters() {

const letterList = document.getElementById("letterList");  

const message = document.getElementById("letterMessage");  

const { data, error } = await supabaseClient  
    .from("site_content")  
    .select("*")  
    .eq("content_type", "letter")  
    .order("created_at", { ascending: false });  

if (error) {  

    message.textContent = error.message;  

    return;  

}  

letterList.innerHTML = "";  

if (!data || data.length === 0) {  

    letterList.textContent = "No letters available yet.";  

    return;  

}  

data.forEach(letter => {  

    const card = document.createElement("div");  

    card.className = "dashboard-card";  

    const title = document.createElement("h3");  
    title.textContent = letter.title;  

    const body = document.createElement("p");  
    body.textContent = letter.body;  

    const status = document.createElement("p");  

    status.textContent = letter.published  
        ? "Published"  
        : "Unpublished";  

    const editButton = document.createElement("button");  

    editButton.textContent = "Edit";  

    editButton.addEventListener("click", () => {  

        editLetter(letter);  

    });  

    const deleteButton = document.createElement("button");  

    deleteButton.textContent = "Delete";  

    deleteButton.addEventListener("click", () => {  

        deleteLetter(letter.id);  

    });  

    card.append(title, body, status, editButton, deleteButton);  

    letterList.appendChild(card);  

});

}

// ==================================
// EDIT LETTER
// ==================================

async function editLetter(letter) {

const newTitle = prompt("Edit letter title:", letter.title);  

if (newTitle === null) return;  

const newBody = prompt("Edit letter:", letter.body);  

if (newBody === null) return;  

if (!newTitle.trim() || !newBody.trim()) {  

    alert("Title and letter cannot be empty.");  

    return;  

}  

const { error } = await supabaseClient  
    .from("site_content")  
    .update({  
        title: newTitle.trim(),  
        body: newBody.trim()  
    })  
    .eq("id", letter.id);  

if (error) {  

    alert(error.message);  

    return;  

}  

document.getElementById("letterMessage").textContent =  
    "Letter updated successfully!";  

loadLetters();

}

// ==================================
// DELETE LETTER
// ==================================

async function deleteLetter(id) {

const confirmed = confirm("Are you sure you want to delete this letter?");  

if (!confirmed) return;  

const { error } = await supabaseClient  
    .from("site_content")  
    .delete()  
    .eq("id", id);  

if (error) {  

    alert(error.message);  

    return;  

}  

document.getElementById("letterMessage").textContent =  
    "Letter deleted successfully!";  

loadLetters();

}
// ==================================
// ACTIVITIES MANAGEMENT
// ==================================

const showActivityForm = document.getElementById("showActivityForm");
const activityForm = document.getElementById("activityForm");
const activityTitle = document.getElementById("activityTitle");
const activityBody = document.getElementById("activityBody");
const activityPublished = document.getElementById("activityPublished");
const saveActivity = document.getElementById("saveActivity");
const activityList = document.getElementById("activityList");
const activityMessage = document.getElementById("activityMessage");

// Show and hide activity form
showActivityForm.addEventListener("click", () => {
activityForm.hidden = !activityForm.hidden;
});

// Save a new activity
saveActivity.addEventListener("click", async () => {
const title = activityTitle.value.trim();
const body = activityBody.value.trim();
const published = activityPublished.checked;

if (!title || !body) {  
    activityMessage.textContent = "Please enter an activity title and description.";  
    return;  
}  

const { error } = await supabaseClient  
    .from("site_content")  
    .insert({  
        content_type: "activity",  
        title: title,  
        body: body,  
        published: published  
    });  

if (error) {  
    activityMessage.textContent = error.message;  
    return;  
}  

activityMessage.textContent = "Activity saved successfully!";  

activityTitle.value = "";  
activityBody.value = "";  
activityPublished.checked = false;  
activityForm.hidden = true;  

loadActivities();

});

// Load activities from Supabase
async function loadActivities() {
const { data, error } = await supabaseClient
.from("site_content")
.select("*")
.eq("content_type", "activity")
.order("created_at", { ascending: false });

if (error) {  
    activityList.textContent = "Could not load activities.";  
    return;  
}  

activityList.innerHTML = "";  

if (!data || data.length === 0) {  
    activityList.textContent = "No activities have been added yet.";  
    return;  
}  

data.forEach(activity => {  
    const card = document.createElement("div");  
    card.className = "content-item";  

    const title = document.createElement("h3");  
    title.textContent = activity.title;  

    const body = document.createElement("p");  
    body.textContent = activity.body;  

    const status = document.createElement("p");  
    status.textContent = activity.published ? "Published" : "Draft";  

    const editButton = document.createElement("button");  
    editButton.textContent = "Edit";  

    editButton.addEventListener("click", () => editActivity(activity));  

    const deleteButton = document.createElement("button");  
    deleteButton.textContent = "Delete";  

    deleteButton.addEventListener("click", () => deleteActivity(activity.id));  

    card.append(title, body, status, editButton, deleteButton);  
    activityList.appendChild(card);  
});

}

// Edit an activity
async function editActivity(activity) {
const newTitle = prompt("Edit activity title:", activity.title);

if (newTitle === null) return;  

const newBody = prompt("Edit activity description:", activity.body);  

if (newBody === null) return;  

if (!newTitle.trim() || !newBody.trim()) {  
    alert("Title and description cannot be empty.");  
    return;  
}  

const { error } = await supabaseClient  
    .from("site_content")  
    .update({  
        title: newTitle.trim(),  
        body: newBody.trim(),  
        updated_at: new Date().toISOString()  
    })  
    .eq("id", activity.id);  

if (error) {  
    alert(error.message);  
    return;  
}  

alert("Activity updated successfully!");  
loadActivities();

}

// Delete an activity
async function deleteActivity(id) {
if (!confirm("Are you sure you want to delete this activity?")) {
return;
}

const { error } = await supabaseClient  
    .from("site_content")  
    .delete()  
    .eq("id", id);  

if (error) {  
    alert(error.message);  
    return;  
}  

alert("Activity deleted successfully!");  
loadActivities();

}
// ==================================
// BEYOND THE PAGES
// BOOKS MANAGEMENT
// ==================================

const bookForm = document.getElementById("bookForm");
const showBookForm = document.getElementById("showBookForm");

const bookTitle = document.getElementById("bookTitle");
const bookDescription = document.getElementById("bookDescription");
const bookPrice = document.getElementById("bookPrice");
const bookCover = document.getElementById("bookCover");

const bookAvailability = document.getElementById("bookAvailability");
const bookPublished = document.getElementById("bookPublished");

const bookWhatsApp = document.getElementById("bookWhatsApp");
const bookPaystack = document.getElementById("bookPaystack");

const saveBook = document.getElementById("saveBook");
const cancelBook = document.getElementById("cancelBook");

const bookList = document.getElementById("bookList");
const bookMessage = document.getElementById("bookMessage");


// ==================================
// SHOW AND HIDE BOOK FORM
// ==================================

showBookForm.addEventListener("click", () => {

    bookForm.hidden = !bookForm.hidden;

});

cancelBook.addEventListener("click", () => {

    resetBookForm();

});


// ==================================
// RESET BOOK FORM
// ==================================

function resetBookForm() {

    bookTitle.value = "";
    bookDescription.value = "";
    bookPrice.value = "";
    bookCover.value = "";

    bookAvailability.value = "available";

    bookPublished.checked = false;
    bookWhatsApp.checked = true;
    bookPaystack.checked = true;

    bookForm.hidden = true;

}


// ==================================
// SAVE NEW BOOK
// ==================================

saveBook.addEventListener("click", async () => {

    const title = bookTitle.value.trim();

    const description = bookDescription.value.trim();

    const price = Number(bookPrice.value);

    const availability = bookAvailability.value;

    const published = bookPublished.checked;

    const whatsappEnabled = bookWhatsApp.checked;

    const paystackEnabled = bookPaystack.checked;

    const imageFile = bookCover.files[0];

    if (!title || !description || bookPrice.value === "") {

        bookMessage.textContent =
            "Please enter the book title, description and price.";

        return;

    }

    if (!Number.isFinite(price) || price <= 0) {

        bookMessage.textContent =
            "Please enter a valid price greater than zero.";

        return;

    }

    if (!imageFile) {

        bookMessage.textContent =
            "Please select a book cover image.";

        return;

    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(imageFile.type)) {

        bookMessage.textContent =
            "Only JPG, PNG and WEBP images are allowed.";

        return;

    }

    if (imageFile.size > 5 * 1024 * 1024) {

        bookMessage.textContent =
            "Image must not exceed 5MB.";

        return;

    }

    if (!whatsappEnabled && !paystackEnabled) {

        bookMessage.textContent =
            "Enable at least one ordering method.";

        return;

    }

    saveBook.disabled = true;

    bookMessage.textContent = "Uploading book cover...";

    try {

        const extension = imageFile.name
            .split(".")
            .pop()
            .toLowerCase();

        const fileName =
            Date.now() + "-" +
            Math.random().toString(36).slice(2) +
            "." + extension;

        const filePath = "covers/" + fileName;


        // UPLOAD COVER IMAGE

        const { error: uploadError } = await supabaseClient
            .storage
            .from("books-covers")
            .upload(filePath, imageFile, {
                contentType: imageFile.type,
                cacheControl: "3600",
                upsert: false
            });

        if (uploadError) {

            throw uploadError;

        }


        // GET PUBLIC IMAGE URL

        const { data: imageData } = supabaseClient
            .storage
            .from("books-covers")
            .getPublicUrl(filePath);

        const coverImageUrl = imageData.publicUrl;


        // SAVE BOOK DETAILS

        const { error } = await supabaseClient
            .from("books")
            .insert({

                title: title,

                description: description,

                price: price,

                cover_image_url: coverImageUrl,

                availability: availability,

                published: published,

                whatsapp_enabled: whatsappEnabled,

                paystack_enabled: paystackEnabled

            });

        if (error) {

            // Remove uploaded image if database insertion fails

            await supabaseClient
                .storage
                .from("books-covers")
                .remove([filePath]);

            throw error;

        }

        bookMessage.textContent =
            "Book added successfully!";

        resetBookForm();

        loadBooks();

    } catch (error) {

        console.error(error);

        bookMessage.textContent =
            "Error: " + error.message;

    } finally {

        saveBook.disabled = false;

    }

});


// ==================================
// LOAD BOOKS
// ==================================

async function loadBooks() {

    bookList.innerHTML = "Loading books...";

    const { data, error } = await supabaseClient
        .from("books")
        .select("*")
        .order("created_at", {
            ascending: false
        });

    if (error) {

        bookList.textContent = error.message;

        return;

    }

    bookList.innerHTML = "";

    if (!data || data.length === 0) {

        bookList.textContent =
            "No books have been added yet.";

        return;

    }

    data.forEach(book => {

        const card = document.createElement("div");

        card.className = "book-admin-item";


        // BOOK COVER

        if (book.cover_image_url) {

            const image = document.createElement("img");

            image.src = book.cover_image_url;

            image.alt = book.title + " cover";

            card.appendChild(image);

        }


        // BOOK TITLE

        const title = document.createElement("h3");

        title.textContent = book.title;


        // DESCRIPTION

        const description = document.createElement("p");

        description.textContent = book.description;


        // PRICE

        const price = document.createElement("p");

        price.textContent =
            "Price: ₦" + Number(book.price).toLocaleString("en-NG");


        // AVAILABILITY

        const availability = document.createElement("p");

        availability.textContent =
            book.availability === "available"
                ? "Available"
                : "Sold Out";


        // PUBLISH STATUS

        const status = document.createElement("p");

        status.textContent =
            book.published ? "Published" : "Unpublished";


        // EDIT BUTTON

        const editButton = document.createElement("button");

        editButton.textContent = "Edit Book";

        editButton.addEventListener("click", () => {

            editBook(book);

        });


        // PUBLISH BUTTON

        const publishButton = document.createElement("button");

        publishButton.textContent =
            book.published ? "Unpublish" : "Publish";

        publishButton.addEventListener("click", () => {

            toggleBookPublish(book);

        });


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete Book";

        deleteButton.addEventListener("click", () => {

            deleteBook(book);

        });


        card.append(
            title,
            description,
            price,
            availability,
            status,
            editButton,
            publishButton,
            deleteButton
        );

        bookList.appendChild(card);

    });

}


// ==================================
// EDIT BOOK
// ==================================

async function editBook(book) {

    const newTitle = prompt(
        "Edit book title:",
        book.title
    );

    if (newTitle === null) return;

    const newDescription = prompt(
        "Edit book description:",
        book.description
    );

    if (newDescription === null) return;

    const newPrice = prompt(
        "Edit book price:",
        book.price
    );

    if (newPrice === null) return;

    const price = Number(newPrice);

    if (
        !newTitle.trim() ||
        !newDescription.trim() ||
        newPrice.trim() === "" ||
        !Number.isFinite(price) ||
        price <= 0
    ) {

        bookMessage.textContent =
            "Please enter valid book details and price.";

        return;

    }

    const { error } = await supabaseClient
        .from("books")
        .update({

            title: newTitle.trim(),

            description: newDescription.trim(),

            price: price,

            updated_at: new Date().toISOString()

        })
        .eq("id", book.id);

    if (error) {

        bookMessage.textContent = error.message;

        return;

    }

    bookMessage.textContent =
        "Book updated successfully!";

    loadBooks();

}


// ==================================
// PUBLISH / UNPUBLISH BOOK
// ==================================

async function toggleBookPublish(book) {

    const { error } = await supabaseClient
        .from("books")
        .update({

            published: !book.published,

            updated_at: new Date().toISOString()

        })
        .eq("id", book.id);

    if (error) {

        bookMessage.textContent = error.message;

        return;

    }

    bookMessage.textContent =
        book.published
            ? "Book unpublished successfully!"
            : "Book published successfully!";

    loadBooks();

}


// ==================================
// DELETE BOOK
// ==================================

async function deleteBook(book) {

    const confirmed = confirm(
        "Are you sure you want to delete " +
        book.title + "?"
    );

    if (!confirmed) return;

    const { error } = await supabaseClient
        .from("books")
        .delete()
        .eq("id", book.id);

    if (error) {

        bookMessage.textContent = error.message;

        return;

    }

    bookMessage.textContent =
        "Book deleted successfully!";

    loadBooks();

}