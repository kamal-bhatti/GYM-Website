/* ===============================
   MENU TOGGLE
================================ */
let menu = document.querySelector('#menu-icon');
let navbar = document.querySelector('.navbar');

if (menu && navbar) {
    menu.onclick = () => {
        menu.classList.toggle('bx-x');
        navbar.classList.toggle('active');
    };

    window.onscroll = () => {
        menu.classList.remove('bx-x');
        navbar.classList.remove('active');
    };
}

/* ===============================
   TYPED TEXT
================================ */
if (typeof Typed !== 'undefined') {
    new Typed('.multiple-text', {
        strings: [
            'Physical Fitness',
            'Weight Gain',
            'Strength Training',
            'Weight Loss',
            'Running'
        ],
        typeSpeed: 45,
        backSpeed: 60,
        backDelay: 1000,
        loop: true
    });
}

/* ===============================
   USER AVATAR LOGIC (FINAL)
================================ */
function updateHeaderUserDisplay() {
    const topBtn = document.getElementById('top-btn');
    if (!topBtn) return;

    const userId = localStorage.getItem('userId');
    const userName = localStorage.getItem('userName');

    // IF USER LOGGED IN
    if (userId) {
        const source = (userName || userId).trim();
        const parts = source.split(/\s+/);

        let initials = '';
        if (parts.length >= 2) {
            initials = parts[0][0] + parts[parts.length - 1][0];
        } else {
            initials = parts[0][0];
        }
        initials = initials.toUpperCase();

        topBtn.innerHTML = `
            <div class="top-user">
                <button id="user-avatar" class="user-avatar">
                    <span class="avatar-initial">${initials}</span>
                </button>

                <div id="user-menu" class="user-menu">
                    <a class="user-menu-item" href="#home">Home</a>
                    <a class="user-menu-item" href="#about">About</a>
                    <a class="user-menu-item" href="#services">Services</a>
                    <a class="user-menu-item" href="#plans">Plans</a>
                    <a class="user-menu-item" href="#review">Reviews</a>
                    <div class="user-menu-footer">
                        <button id="logout-btn" class="btn-logout">Logout</button>
                    </div>
                </div>
            </div>
        `;

        const avatar = document.getElementById('user-avatar');
        const menu = document.getElementById('user-menu');
        const logoutBtn = document.getElementById('logout-btn');

        avatar.onclick = (e) => {
            e.stopPropagation();
            menu.classList.toggle('show');
        };

        document.addEventListener('click', () => {
            menu.classList.remove('show');
        });

        logoutBtn.onclick = () => {
            localStorage.removeItem('userId');
            localStorage.removeItem('userName');
            location.reload();
        };

    } 
    // IF USER NOT LOGGED IN
    else {
        topBtn.innerHTML = `
            <a href="join.html" class="nav-btn">Join Us</a>
        `;
    }
}

/* ===============================
   RUN AFTER PAGE LOAD
================================ */
document.addEventListener('DOMContentLoaded', () => {
    updateHeaderUserDisplay();
});


/* ===============================
   VS CODE STYLE CHATBOT LOGIC
================================ */

const chatToggle = document.getElementById("chatbot-toggle");
const chatPanel = document.getElementById("chatbot-panel");
const chatClose = document.getElementById("chatbot-close");
const chatInput = document.getElementById("chatbot-input");
const chatMessages = document.getElementById("chatbot-messages");

if (chatToggle && chatPanel) {
    chatToggle.onclick = () => {
        chatPanel.classList.add("open");
    };

    chatClose.onclick = () => {
        chatPanel.classList.remove("open");
    };
}

if (chatInput && chatMessages) {
    chatInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter" && chatInput.value.trim() !== "") {
            const userText = chatInput.value.trim();
            addMessage("You", userText);
            chatInput.value = "";

            setTimeout(() => {
                botReply(userText);
            }, 400);
        }
    });
}

function addMessage(sender, text) {
    const div = document.createElement("div");
    div.classList.add("chat-msg");

    if (sender === "You") {
        div.innerHTML = `<span class="user">You:</span> ${text}`;
    } else {
        div.innerHTML = `<span class="bot">Bot:</span> ${text}`;
    }

    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function botReply(msg) {
    msg = msg.toLowerCase();
    let reply = "I'm not sure about that.";

    if (msg.includes("hi") || msg.includes("hello")) {
        reply = "Hello 👋 How can I help you?";
    }
    else if (msg.includes("price") || msg.includes("fees")) {
        reply = "Our gym plans start from ₹300 per month.";
    }
    else if (msg.includes("timing")) {
        reply = "We are open from 5 AM to 11 PM.";
    }
    else if (msg.includes("trainer")) {
        reply = "Yes, we have certified professional trainers.";
    }
    else if (msg.includes("location")) {
        reply = "We are located near the city center.";
    }

    addMessage("Bot", reply);
}

/* ===============================
   CHATBOT LINE-WISE OPTIONS LOGIC
================================ */

const chatOptions = document.querySelectorAll(".chat-option");
const chatInputBox = document.getElementById("chatbot-input");

chatOptions.forEach(option => {
    option.addEventListener("click", () => {
        const text = option.innerText;

        // If user clicks "Other"
        if (option.classList.contains("other-option")) {
            chatInputBox.focus();
            return;
        }

        addMessage("You", text);

        setTimeout(() => {
            botReply(text);
        }, 400);
    });
});


/* ===============================
   MULTI VIDEO PER SERVICE
================================ */
const trainingData = {
    "Physical Fitness": [
        { title: "Warm-up Exercises", url: "https://www.youtube.com/embed/R0mMyV5OtcM" },
        { title: "Full Body Workout", url: "https://www.youtube.com/embed/UItWltVZZmE" }
    ],

    "Weight Gain": [
        { title: "Bulking Basics", url: "https://www.youtube.com/embed/1cP0L0kX0hQ" },
        { title: "High Calorie Workout", url: "https://www.youtube.com/embed/4Y2ZdHCOXok" }
    ],

    "Strength Training": [
        { title: "Beginner Strength Training", url: "https://www.youtube.com/embed/2tM1LFFxeKg" },
        { title: "Advanced Strength Training", url: "https://www.youtube.com/embed/IODxDxX7oi4" }
    ],

    "Fat Lose": [
        { title: "Fat Burn Cardio", url: "https://www.youtube.com/embed/ml6cT4AZdqI" },
        { title: "HIIT Workout", url: "https://www.youtube.com/embed/UBMk30rjy0o" }
    ],

    "Weight Lifting": [
        { title: "Beginner Weight Lifting", url: "https://www.youtube.com/embed/U0bhE67HuDY" },
        { title: "Advanced Weight Lifting", url: "https://www.youtube.com/embed/EP2g3Sj3qSw" }
    ],

    "Running": [
        { title: "Running Basics", url: "https://www.youtube.com/embed/wCVSvJ9yP2A" },
        { title: "Endurance Training", url: "https://www.youtube.com/embed/6pL7Y5kUq8k" }
    ]
};


function openTraining(service) {
    const userId = localStorage.getItem("userId");

    const modal = document.getElementById("training-modal");
    const title = document.getElementById("training-title");
    const list = document.getElementById("training-list");
    const video = document.getElementById("training-video");
    const warning = document.getElementById("login-warning");

    if (!modal || !title || !list || !video || !warning) {
        console.error("Modal elements missing");
        return;
    }

    // Show modal first
    modal.style.display = "flex";

    title.innerText = service;
    list.innerHTML = "";

    // If user NOT logged in - show login warning
    if (!userId) {
        console.log("User not logged in, showing warning");
        warning.style.display = "block";
        video.style.display = "none";
        return;
    }

    // User IS logged in - show training videos
    console.log("User logged in, showing training videos");
    warning.style.display = "none";
    video.style.display = "block";

    const videos = trainingData[service];
    if (!videos) {
        alert("No videos configured for " + service);
        return;
    }

    videos.forEach((vid, index) => {
        const item = document.createElement("div");
        item.className = "training-item";
        item.innerText = vid.title;

        item.onclick = (e) => {
            e.stopPropagation();
            document.querySelectorAll(".training-item")
                .forEach(i => i.classList.remove("active"));

            item.classList.add("active");
            video.src = vid.url;
        };

        list.appendChild(item);

        // Auto-load first video
        if (index === 0) item.click();
    });
}

window.openTraining = openTraining;

function closeTraining() {
    const modal = document.getElementById("training-modal");
    const video = document.getElementById("training-video");

    if (video) video.src = ""; // stop video
    if (modal) modal.style.display = "none";
}

window.closeTraining = closeTraining;


/* ===============================
   SERVICE CLICK HANDLER (FINAL)
================================ */

function attachServiceClickHandlers() {
    const serviceCards = document.querySelectorAll(".services .row");

    console.log("Service cards found:", serviceCards.length);

    serviceCards.forEach(card => {
        card.addEventListener("click", () => {
            const service = card.dataset.service;
            console.log("Service clicked:", service);
            openTraining(service);
        });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    attachServiceClickHandlers();
});
