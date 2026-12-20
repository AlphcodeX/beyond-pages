// ==================================
// ADMIN LOGIN SYSTEM
// BEYOND THE PAGES
// ==================================

// Supabase connection
const SUPABASE_URL = "https://mxepxclouqlpjdlwmbid.supabase.co";

const SUPABASE_KEY = "sb_publishable_3Iom_exbIif-QoPVANqWqg_4B8-02mG";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// ==================================
// ADMIN LOGIN
// ==================================

const loginForm = document.getElementById("adminLoginForm");

const loginMessage = document.getElementById("loginMessage");


loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();

    const password = document.getElementById("adminPassword").value;

    loginMessage.textContent = "Signing in...";


    // Sign in with Supabase
    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });


    if (error) {

        loginMessage.textContent = "Login failed: " + error.message;

        return;

    }


    // Check administrator role
    const { data: profile, error: profileError } = await supabaseClient
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();


    if (profileError || !profile || profile.role !== "admin") {

        await supabaseClient.auth.signOut();

        loginMessage.textContent = "Access denied. Administrators only.";

        return;

    }


    loginMessage.textContent = "Login successful!";


    // Proceed to dashboard
    window.location.href = "admin-dashboard.html";

});
// ==================================
// FORGOT PASSWORD
// ==================================

const forgotPasswordLink = document.getElementById("forgotPassword");

if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener("click", async (event) => {
        event.preventDefault();

        const email = document.getElementById("adminEmail").value.trim();

        if (!email) {
            document.getElementById("loginMessage").textContent =
                "Please enter your administrator email first.";
            return;
        }

        forgotPasswordLink.textContent = "Sending reset email...";

        const { error } = await supabaseClient.auth.resetPasswordForEmail(
            email,
            {
                redirectTo: "http://localhost:7700/reset-password.html"
            }
        );

        if (error) {
            document.getElementById("loginMessage").textContent =
                error.message;

            forgotPasswordLink.textContent = "Forgot your password?";
            return;
        }

        document.getElementById("loginMessage").textContent =
            "Password reset instructions have been sent. Check your email.";

        forgotPasswordLink.textContent = "Email sent!";
    });
}