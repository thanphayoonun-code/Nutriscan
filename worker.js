export default {

    async fetch(request, env) {

        const origin = request.headers.get("Origin");

        const allowedOrigins = [

            "http://127.0.0.1:5500",

            "http://localhost:5500"

        ];

        if (env.SITE_ORIGIN) {

            allowedOrigins.push(env.SITE_ORIGIN);

        }

        const headers = {

            "Content-Type": "application/json; charset=utf-8",

            "Access-Control-Allow-Methods": "POST, OPTIONS",

            "Access-Control-Allow-Headers": "Content-Type, Authorization",

            "Vary": "Origin"

        };

        if (allowedOrigins.includes(origin)) {

            headers["Access-Control-Allow-Origin"] = origin;

        }

        const reply = (data, status = 200) => {

            return new Response(JSON.stringify(data), {

                status,

                headers

            });

        };

        if (origin && !allowedOrigins.includes(origin)) {

            return reply({ error: "โดเมนไม่ได้รับอนุญาต" }, 403);

        }

        if (request.method === "OPTIONS") {

            return new Response(null, {

                status: 204,

                headers

            });

        }

        if (request.method !== "POST") {

            return reply({ error: "Method not allowed" }, 405);

        }

        try {

            const authorization = request.headers.get("Authorization") || "";

            if (!authorization.startsWith("Bearer ")) {

                return reply({ error: "กรุณาเข้าสู่ระบบ" }, 401);

            }

            const token = authorization.slice(7);

            const verify = await fetch(

                "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
                env.FIREBASE_API_KEY,

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify({

                        idToken: token

                    })

                }

            );

            const account = await verify.json();

            if (!verify.ok || !account.users?.length) {

                return reply({ error: "บัญชีไม่ถูกต้อง" }, 401);

            }

            const reader = request.body?.getReader();

            if (!reader) {

                return reply({ error: "ไม่พบข้อมูล" }, 400);

            }

            const decoder = new TextDecoder();

            let raw = "";

            let size = 0;

            while (true) {

                const { done, value } = await reader.read();

                if (done) break;

                size += value.byteLength;

                if (size > 4500000) {

                    await reader.cancel();

                    return reply({ error: "ข้อมูลมีขนาดใหญ่เกินไป" }, 413);

                }

                raw += decoder.decode(value, { stream: true });

            }

            raw += decoder.decode();

            let body;

            try {

                body = JSON.parse(raw);

            } catch {

                return reply({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);

            }

            if (!body || typeof body !== "object") {

                return reply({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);

            }

            let instructions = "";

            let content = [];


            // วิเคราะห์อาหารจากภาพ

            if (body.action === "analyze") {

                if (

                    typeof body.image !== "string" ||

                    body.image.length > 4000000 ||

                    !/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(body.image)

                ) {

                    return reply({ error: "รูปภาพไม่ถูกต้อง" }, 400);

                }

                instructions = `

                    คุณคือผู้ช่วยด้านโภชนาการ NutriScan

                    วิเคราะห์อาหารจากภาพ ตอบเป็นภาษาไทย

                    ประเมินพลังงานและสารอาหารตามปริมาณที่มองเห็น

                    ห้ามอ้างว่าผลจากภาพมีความแม่นยำแน่นอน

                    ห้ามวินิจฉัยโรคหรือแนะนำการอดอาหารที่เป็นอันตราย

                    ระบุข้อจำกัดของการประเมิน

                    ถ้าไม่พบอาหาร ให้ตอบ isFood เป็น false

                    ตอบเป็น JSON เท่านั้น ตามโครงสร้างนี้

                    {
                        "isFood": true,
                        "name": "ชื่ออาหาร",
                        "portion": "ปริมาณโดยประมาณ",
                        "kcal": 0,
                        "protein": 0,
                        "carbs": 0,
                        "fat": 0,
                        "benefits": "ประโยชน์ของอาหาร",
                        "risks": "ข้อควรระวัง",
                        "advice": "คำแนะนำ",
                        "uncertainty": "ข้อจำกัดของการประเมิน",
                        "recommendations": [
                            {
                                "name": "ชื่อเมนูทางเลือก",
                                "reason": "เหตุผล"
                            }
                        ]
                    }

                    kcal ใช้หน่วยกิโลแคลอรี

                    protein carbs fat ใช้หน่วยกรัม

                    ตัวเลขทั้งหมดต้องไม่ติดลบ

                    แนะนำเมนูทางเลือกประมาณ 6 เมนู

                `;

                content = [

                    {

                        type: "input_text",

                        text: "วิเคราะห์อาหารจากรูปนี้"

                    },

                    {

                        type: "input_image",

                        image_url: body.image

                    }

                ];

            }


            // แนะนำอาหาร

            else if (body.action === "recommend") {

                instructions = `

                    คุณคือผู้ช่วยด้านโภชนาการ NutriScan

                    แนะนำอาหารที่หลากหลายและเหมาะกับความต้องการของผู้ใช้

                    เน้นเมนูที่หาได้ในประเทศไทย

                    แนะนำประมาณ 12 เมนู

                    ระบุพลังงานโดยประมาณต่อหนึ่งมื้อ

                    ห้ามแนะนำการอดอาหารหรือวิธีที่เป็นอันตราย

                    ตอบภาษาไทยในรูปแบบ JSON เท่านั้น

                    {
                        "foods": [
                            {
                                "name": "ชื่ออาหาร",
                                "kcal": 0,
                                "category": "ประเภทอาหาร",
                                "benefits": "ประโยชน์",
                                "reason": "เหตุผลที่แนะนำ"
                            }
                        ]
                    }

                `;

                content = [

                    {

                        type: "input_text",

                        text: String(body.preference || "อาหารทั่วไป").slice(0, 300)

                    }

                ];

            }


            // พูดคุยกับ AI

            else if (body.action === "chat") {

                instructions = `

                    คุณคือ NutriScan AI

                    ผู้ช่วยตอบคำถามเกี่ยวกับอาหารและโภชนาการ

                    ตอบเป็นภาษาไทย เข้าใจง่าย

                    ให้ข้อมูลทั่วไปอย่างเหมาะสม

                    ห้ามวินิจฉัยโรคหรือแนะนำการรักษาแทนแพทย์

                    ห้ามแนะนำการอดอาหารที่เป็นอันตราย

                    ใช้ประวัติสนทนาเพื่อเข้าใจบริบทเท่านั้น

                    ตอบเป็น JSON เท่านั้น

                    {
                        "answer": "คำตอบ"
                    }

                `;

                const history = Array.isArray(body.history)

                    ? body.history.slice(-6).map(item => ({

                        role: item?.role === "assistant" ? "assistant" : "user",

                        text: String(item?.text || "").slice(0, 1000)

                    }))

                    : [];

                content = [

                    {

                        type: "input_text",

                        text: JSON.stringify({

                            history,

                            question: String(body.question || "").slice(0, 1500)

                        })

                    }

                ];

            }

            else {

                return reply({ error: "ไม่พบคำสั่งที่ต้องการ" }, 400);

            }


            const response = await fetch(

                "https://api.openai.com/v1/responses",

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json",

                        "Authorization": "Bearer " + env.OPENAI_API_KEY

                    },

                    body: JSON.stringify({

                        model: "gpt-4.1-mini",

                        store: false,

                        instructions,

                        input: [

                            {

                                role: "user",

                                content

                            }

                        ],

                        text: {

                            format: {

                                type: "json_object"

                            }

                        },

                        max_output_tokens: 3000

                    })

                }

            );

            const data = await response.json();

            if (!response.ok) {

                return reply({

                    error: "บริการ AI ไม่พร้อมใช้งาน"

                }, 502);

            }

            const output = (data.output || [])

                .flatMap(item => item.content || [])

                .filter(item => item.type === "output_text")

                .map(item => item.text)

                .join("");

            return reply(JSON.parse(output));

        } catch (error) {

            return reply({

                error: "เกิดข้อผิดพลาดในการประมวลผล"

            }, 500);

        }

    }

};