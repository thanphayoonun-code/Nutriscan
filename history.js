import { auth, db } from "./firebase.js";

import { onAuthStateChanged } from
"https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";

import {

    collection,

    getDocs,

    query,

    orderBy

} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

let foodHistory = [];

onAuthStateChanged(auth, async user => {

    if (!user) {

        location.href = "login.html";

        return;

    }

    try {

        const q = query(

            collection(db, "users", user.uid, "scans"),

            orderBy("date", "desc")

        );

        const snapshot = await getDocs(q);

        foodHistory = snapshot.docs.map(item => ({

            ...item.data(),

            id: item.id

        }));

        loadHistory();

    } catch (error) {

        const table = document.getElementById("historyTable");

        table.replaceChildren();

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.textContent = "ไม่สามารถโหลดข้อมูลได้: " + error.message;

        row.append(cell);

        table.append(row);

    }

});


function loadHistory() {

    const filter = document.getElementById("historyFilter").value;

    const now = new Date();

    const filtered = foodHistory.filter(item => {

        const date = new Date(item.date);

        if (filter === "today") {

            return date.toDateString() === now.toDateString();

        }

        if (filter === "7" || filter === "30") {

            const start = new Date();

            start.setHours(0, 0, 0, 0);

            start.setDate(start.getDate() - Number(filter) + 1);

            return date >= start && date <= now;

        }

        return true;

    });

    const meals = filtered.filter(item => item.eaten);

    const calories = meals.reduce(

        (sum, item) => sum + (Number(item.kcal) || 0),

        0

    );

    document.getElementById("totalScans").textContent =
        filtered.length;

    document.getElementById("totalCalories").textContent =
        Math.round(calories).toLocaleString() + " kcal";

    document.getElementById("totalMeals").textContent =
        meals.length;

    const table = document.getElementById("historyTable");

    table.replaceChildren();

    if (!filtered.length) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.textContent = "ยังไม่มีประวัติอาหาร";

        row.append(cell);

        table.append(row);

        return;

    }

    for (const item of filtered) {

        const row = document.createElement("tr");

        const values = [

            item.name,

            item.kcal + " kcal",

            new Date(item.date).toLocaleString("th-TH")

        ];

        for (const value of values) {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.append(cell);

        }

        const state = document.createElement("td");

        const badge = document.createElement("span");

        badge.className = "status";

        badge.textContent = item.eaten
            ? "รับประทานแล้ว"
            : "สแกนแล้ว";

        state.append(badge);

        row.append(state);

        const detail = document.createElement("td");

        const link = document.createElement("a");

        link.href = "result.html?id=" + encodeURIComponent(item.id);

        link.className = "text-link";

        link.textContent = "ดูรายละเอียด";

        detail.append(link);

        row.append(detail);

        table.append(row);

    }

}

window.loadHistory = loadHistory;