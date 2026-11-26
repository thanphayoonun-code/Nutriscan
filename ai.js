import { auth } from "./firebase.js";

const API_URL = "https://YOUR-WORKER.workers.dev";

export async function requestAI(action, data) {

    if (API_URL.includes("YOUR-WORKER")) {

        throw new Error("กรุณาตั้งค่าบริการ AI ก่อนใช้งาน");

    }

    await auth.authStateReady();

    const user = auth.currentUser;

    if (!user) {

        location.href = "login.html";

        throw new Error("กรุณาเข้าสู่ระบบ");

    }

    const token = await user.getIdToken();

    const response = await fetch(API_URL, {

        method: "POST",

        headers: {

            "Content-Type": "application/json",

            "Authorization": "Bearer " + token

        },

        body: JSON.stringify({

            ...data,

            action

        })

    });

    const result = await response.json();

    if (!response.ok) {

        throw new Error(result.error || "ไม่สามารถเชื่อมต่อ AI ได้");

    }

    return result;

}