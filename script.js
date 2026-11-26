let cameraStream = null;

// =====================================
// 1. สร้างแถบเมนูทุกหน้า
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const page = location.pathname.split("/").pop() || "index.html";

    const activePage = page === "result.html"
        ? "scan.html"
        : page;

    const navbar = document.getElementById("navbar");

    const menus = [

        ["index.html", "fa-house", "หน้าหลัก", "หน้าหลัก"],

        ["scan.html", "fa-camera", "สแกนอาหาร", "สแกน"],

        ["history.html", "fa-clock-rotate-left", "ประวัติอาหาร", "ประวัติ"],

        ["recommend.html", "fa-utensils", "อาหารแนะนำ", "อาหาร"],

        ["chat.html", "fa-robot", "ถาม AI", "ถาม AI"],

        ["profile.html", "fa-user", "โปรไฟล์", "บัญชี"]

    ];


    // แถบเมนูด้านบนสำหรับคอมพิวเตอร์

    if (navbar) {

        navbar.className = "navbar nutri-topbar";

        navbar.innerHTML = `

            <a href="index.html" class="logo">

                <i class="fa-solid fa-seedling"></i>

                Nutri<span>Scan</span>

            </a>

            <nav class="desktop-nav">

                ${menus.map(([url, icon, name]) => `

                    <a href="${url}"
                       class="${activePage === url ? "active" : ""}"
                       ${activePage === url ? 'aria-current="page"' : ""}>

                        <i class="fa-solid ${icon}"></i>

                        <span>${name}</span>

                    </a>

                `).join("")}

            </nav>

            <a href="login.html" class="nav-login">

                <i class="fa-solid fa-right-to-bracket"></i>

                <span>เข้าสู่ระบบ</span>

            </a>

        `;

    }


    // แถบเมนูด้านล่างสำหรับโทรศัพท์

    if (navbar && !document.querySelector(".mobile-nav")) {

        const mobileNav = document.createElement("nav");

        mobileNav.className = "mobile-nav";

        mobileNav.setAttribute("aria-label", "เมนูสำหรับโทรศัพท์");

        mobileNav.innerHTML = menus.map(([url, icon, name, shortName]) => `

            <a href="${url}"
               class="${activePage === url ? "active" : ""}"
               ${activePage === url ? 'aria-current="page"' : ""}>

                <i class="fa-solid ${icon}"></i>

                <span>${shortName}</span>

            </a>

        `).join("");

        document.body.appendChild(mobileNav);

    }


    // =====================================
    // 2. ปุ่มกลับหน้าหลักทุกหน้า
    // =====================================

    if (page !== "index.html") {

        const main = document.querySelector("main");

        if (main && !main.querySelector(".back-home-btn")) {

            const backButton = document.createElement("a");

            backButton.href = "index.html";

            backButton.className = "back-home-btn";

            backButton.innerHTML = `

                <i class="fa-solid fa-arrow-left"></i>

                กลับหน้าหลัก

            `;

            main.prepend(backButton);

        }

    }


    // =====================================
    // 3. Footer
    // =====================================

    const footer = document.getElementById("footer");

    if (footer) {

        footer.innerHTML = `

            <div class="footer-content">

                <p>

                    <i class="fa-solid fa-seedling"></i>

                    NutriScan

                </p>

                <p>

                    © ${new Date().getFullYear()}

                    NutriScan | AI Nutrition Assistant

                </p>

                <a href="index.html">

                    <i class="fa-solid fa-house"></i>

                    กลับหน้าหลัก

                </a>

            </div>

        `;

    }

});


// =====================================
// 4. เปิดกล้อง
// =====================================

async function openCamera() {

    try {

        stopCamera();

        if (!navigator.mediaDevices?.getUserMedia) {

            throw new Error("ไม่รองรับการเปิดกล้อง");

        }

        cameraStream = await navigator.mediaDevices.getUserMedia({

            video: {

                facingMode: {

                    ideal: "environment"

                }

            },

            audio: false

        });

        const camera = document.getElementById("camera");

        camera.srcObject = cameraStream;

        camera.hidden = false;

        document.getElementById("captureButton").hidden = false;

        document.getElementById("preview").hidden = true;

    } catch (error) {

        alert("ไม่สามารถเปิดกล้องได้ กรุณาตรวจสอบสิทธิ์และการเชื่อมต่อ HTTPS");

    }

}


// =====================================
// 5. ปิดกล้อง
// =====================================

function stopCamera() {

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => track.stop());

        cameraStream = null;

    }

    const camera = document.getElementById("camera");

    const captureButton = document.getElementById("captureButton");

    if (camera) {

        camera.srcObject = null;

        camera.hidden = true;

    }

    if (captureButton) {

        captureButton.hidden = true;

    }

}


// =====================================
// 6. ย่อขนาดรูปภาพ
// =====================================

function resizeImage(source, width, height) {

    const canvas = document.getElementById("canvas");

    const maxSize = 800;

    const scale = Math.min(

        1,

        maxSize / Math.max(width, height)

    );

    canvas.width = Math.round(width * scale);

    canvas.height = Math.round(height * scale);

    const context = canvas.getContext("2d");

    context.fillStyle = "#ffffff";

    context.fillRect(0, 0, canvas.width, canvas.height);

    context.drawImage(

        source,

        0,

        0,

        canvas.width,

        canvas.height

    );

    return canvas.toDataURL("image/jpeg", 0.8);

}


// =====================================
// 7. ถ่ายภาพ
// =====================================

function capturePhoto() {

    const camera = document.getElementById("camera");

    const preview = document.getElementById("preview");

    if (!camera.videoWidth) {

        alert("กรุณารอให้กล้องพร้อมใช้งาน");

        return;

    }

    preview.src = resizeImage(

        camera,

        camera.videoWidth,

        camera.videoHeight

    );

    preview.hidden = false;

    stopCamera();

}


// =====================================
// 8. เลือกรูปภาพจากเครื่อง
// =====================================

function previewImage(event) {

    const file = event.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {

        alert("กรุณาเลือกไฟล์ JPG หรือ PNG");

        event.target.value = "";

        return;

    }

    if (file.size > 10 * 1024 * 1024) {

        alert("รูปภาพต้องมีขนาดไม่เกิน 10 MB");

        event.target.value = "";

        return;

    }

    const image = new Image();

    const imageURL = URL.createObjectURL(file);

    image.onload = function() {

        stopCamera();

        const preview = document.getElementById("preview");

        preview.src = resizeImage(

            image,

            image.naturalWidth,

            image.naturalHeight

        );

        preview.hidden = false;

        URL.revokeObjectURL(imageURL);

    };

    image.onerror = function() {

        URL.revokeObjectURL(imageURL);

        alert("ไม่สามารถเปิดรูปภาพได้");

    };

    image.src = imageURL;

}


// ปิดกล้องเมื่อออกจากหน้า

window.addEventListener("pagehide", stopCamera);