import { auth } from "./firebase.js";

import {

    createUserWithEmailAndPassword,

    signInWithEmailAndPassword,

    GoogleAuthProvider,

    FacebookAuthProvider,

    signInWithPopup,

    sendPasswordResetEmail,

    updateProfile,

    onAuthStateChanged,

    signOut

} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";


// สมัครสมาชิก

document.getElementById("registerForm")
?.addEventListener("submit", async event => {

    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();

    const email = document.getElementById("registerEmail").value.trim();

    const password = document.getElementById("registerPassword").value;

    const confirm = document.getElementById("confirmPassword").value;

    if (!name || password.length < 8) {

        alert("กรุณาตรวจสอบชื่อและรหัสผ่าน");

        return;

    }

    if (password !== confirm) {

        alert("รหัสผ่านไม่ตรงกัน");

        return;

    }

    const button = event.currentTarget.querySelector('[type="submit"]');

    button.disabled = true;

    try {

        const result = await createUserWithEmailAndPassword(

            auth, email, password

        );

        await updateProfile(result.user, {

            displayName: name

        });

        alert("สมัครสมาชิกสำเร็จ");

        location.href = "index.html";

    } catch (error) {

        alert("สมัครสมาชิกไม่สำเร็จ: " + error.code);

    } finally {

        button.disabled = false;

    }

});


// เข้าสู่ระบบ

document.getElementById("loginForm")
?.addEventListener("submit", async event => {

    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();

    const password = document.getElementById("loginPassword").value;

    const button = event.currentTarget.querySelector('[type="submit"]');

    button.disabled = true;

    try {

        await signInWithEmailAndPassword(auth, email, password);

        location.href = "index.html";

    } catch (error) {

        alert("เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบข้อมูล");

    } finally {

        button.disabled = false;

    }

});


// Google

window.loginGoogle = async function() {

    try {

        await signInWithPopup(auth, new GoogleAuthProvider());

        location.href = "index.html";

    } catch (error) {

        alert("Google Login: " + error.code);

    }

};


// Facebook

window.loginFacebook = async function() {

    try {

        await signInWithPopup(auth, new FacebookAuthProvider());

        location.href = "index.html";

    } catch (error) {

        alert("Facebook Login: " + error.code);

    }

};


// ลืมรหัสผ่าน

window.resetPassword = async function() {

    const email = prompt("กรอกอีเมลที่สมัครสมาชิก");

    if (!email) return;

    try {

        await sendPasswordResetEmail(auth, email.trim());

        alert("หากมีบัญชีที่ตรงกัน กรุณาตรวจสอบอีเมลของคุณ");

    } catch (error) {

        alert("ไม่สามารถดำเนินการได้ กรุณาลองใหม่");

    }

};


// โปรไฟล์

const profileForm = document.getElementById("profileForm");

if (profileForm) {

    onAuthStateChanged(auth, user => {

        if (!user) {

            location.href = "login.html";

            return;

        }

        document.getElementById("displayName").textContent =
            user.displayName || "ผู้ใช้งาน";

        document.getElementById("displayEmail").textContent =
            user.email || "";

        document.getElementById("profileName").value =
            user.displayName || "";

        document.getElementById("profileEmail").value =
            user.email || "";

    });


    profileForm.addEventListener("submit", async event => {

        event.preventDefault();

        const name = document.getElementById("profileName").value.trim();

        if (!auth.currentUser || !name) return;

        try {

            await updateProfile(auth.currentUser, {

                displayName: name

            });

            document.getElementById("displayName").textContent = name;

            alert("บันทึกข้อมูลสำเร็จ");

        } catch (error) {

            alert("ไม่สามารถบันทึกข้อมูลได้");

        }

    });

}


// ออกจากระบบ

window.logout = async function() {

    if (!confirm("ต้องการออกจากระบบหรือไม่?")) return;

    try {

        for (const key of Object.keys(sessionStorage)) {

            if (key.startsWith("foodImage:")) {

                sessionStorage.removeItem(key);

            }

        }

        await signOut(auth);

        location.href = "login.html";

    } catch (error) {

        alert("ไม่สามารถออกจากระบบได้");

    }

};