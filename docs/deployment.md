# คู่มือ Deploy

ใช้ repo เดียว แยกเป็น 2 Vercel projects และฐานข้อมูล Neon 1 ตัว

```
Browser -> kanbun-web  /api/*  --rewrite-->  kanbun-api  -->  Neon
```

ต้อง deploy API ก่อน เพราะตอน build เว็บต้องรู้ URL ของ API

โปรเจกต์นี้ไม่มี `vercel.json` เพราะค่าในไฟล์จะชนะค่าที่ตั้งในเว็บ Vercel

## 1. สร้างฐานข้อมูล Neon

1. เปิด <https://vercel.com/dashboard> ไปที่ **Storage > Create Database > Neon**
2. ตั้งค่าดังนี้

   | ช่อง | ค่า |
   |---|---|
   | Region | Singapore (Southeast) |
   | Managed Better Auth | ปิด เพราะแอปมีระบบ login เอง |
   | Realtime | ปิด |
   | Installation Plans | Free |

3. ไม่ต้องกด **Connect Project** เพราะเราใส่ตัวแปรเอง
4. ในหน้าฐานข้อมูล แท็บ `.env.local` กด **Show secret** แล้วคัดลอก 2 ค่า ไม่ต้องเอาเครื่องหมาย `"`

   | ชื่อใน Vercel | ใช้เป็น | ใครใช้ |
   |---|---|---|
   | `DATABASE_URL` | `DATABASE_URL` | แอป ต่อผ่าน pooler จึงรับหลาย function พร้อมกันได้ |
   | `DATABASE_URL_UNPOOLED` | `DIRECT_URL` | migration ต้องต่อตรง |

   สังเกตได้จากที่อยู่: `DATABASE_URL` มีคำว่า `-pooler` ส่วน `DIRECT_URL` ไม่มี

ถ้ามีบัญชี Neon แยกจาก Vercel จะสร้างที่ <https://console.neon.tech> แล้วคัดลอกจากปุ่ม **Connect** ก็ได้

## 2. สร้าง project ของ API

1. ไปที่ <https://vercel.com/new> เลือก `dn_w_kanbun` แล้วกด **Import single project** ที่แถว **api**
   อย่าใช้ preset **Services** เพราะจะรวม API กับเว็บเป็น project เดียว
2. ตั้งค่าดังนี้ ช่องอื่นใช้ค่าเริ่มต้น

   | ช่อง | ค่า |
   |---|---|
   | Project Name | `kanbun-api` |
   | Root Directory | `apps/api` |
   | Application Preset | **NestJS** |

   Vercel จะเดาว่าเป็น Vite เพราะ Vitest ใช้ Vite ให้เปลี่ยนเอง แล้วข้ามคำเตือน `Possible configuration mismatch`

3. ที่ **Build and Output Settings** เปิด Override ของ **Build Command** แล้วใส่

   ```
   cd ../.. && pnpm turbo run build --filter=api && pnpm --filter api exec prisma migrate deploy
   ```

   คำสั่งนี้ build `packages/contracts` และ API ก่อน แล้วจึง migrate ฐานข้อมูล

4. เพิ่ม Environment Variables ทั้ง 3 ตัว โดยเปลี่ยน **Environments** จาก Production and Preview
   เป็น **Production** อย่างเดียว ไม่อย่างนั้นการ push branch อื่นจะ migrate ฐานข้อมูลจริง

   | ชื่อ | ค่า |
   |---|---|
   | `DATABASE_URL` | จากข้อ 1 แบบ pooler |
   | `DIRECT_URL` | จากข้อ 1 แบบต่อตรง |
   | `INVITE_CODE` | รหัสเชิญ อย่างน้อย 16 ตัวอักษร สร้างด้วย `openssl rand -hex 16` |

   ส่งรหัสเชิญให้เฉพาะคนที่อยากให้สมัคร เปลี่ยนรหัสได้โดยแก้ค่านี้แล้ว Redeploy
   คนที่สมัครไปแล้วไม่ได้รับผลกระทบ

5. กด Deploy แล้วเปิด `https://<โดเมน API>/api/health` ต้องได้ `{"status":"ok"}`
   ส่วนหน้า `/` ของ API ได้ 404 เป็นปกติ
6. ไปที่ **Settings > Functions > Function Regions** เลือก **Singapore (`sin1`)** อย่างเดียว บันทึก แล้ว Redeploy

   ข้อนี้สำคัญ ค่าเริ่มต้นคือสหรัฐฯ (`iad1`) ซึ่งไกลจากฐานข้อมูล วัดจริงแล้วการบันทึกหนึ่งครั้งใช้ 2-4 วินาที

   ตรวจได้ด้วยคำสั่งนี้ ผลต้องมี `sin1::sin1` ไม่ใช่ `sin1::iad1`

   ```bash
   curl -sI https://<โดเมน API>/api/health | grep -i x-vercel-id
   ```

## 3. สร้าง project ของเว็บ

1. Import repo เดิมอีกครั้ง แล้วกด **Import single project** ที่แถว **web**
2. ตั้งค่าดังนี้

   | ช่อง | ค่า |
   |---|---|
   | Project Name | `kanbun-web` |
   | Root Directory | `apps/web` |
   | Application Preset | Next.js |

3. เปิด Override ของ **Build Command** แล้วใส่

   ```
   cd ../.. && pnpm turbo run build --filter=web
   ```

4. เพิ่ม `API_URL` เป็นโดเมน production ของ API เช่น `https://kanbun-api.vercel.app` เลือก **Production** อย่างเดียว
   ต้องมี `https://` และไม่มี `/` หรือ `/api` ต่อท้าย
5. กด Deploy

`API_URL` ถูกอ่านตอน build ถ้าแก้ค่าต้อง Redeploy เว็บด้วย

### ตรวจหลัง deploy

1. `https://<โดเมนเว็บ>/api/health` ได้ `{"status":"ok"}` แปลว่าเว็บเรียก API ได้ และ API ต่อฐานข้อมูลได้
2. สมัครบัญชีด้วยรหัสเชิญได้ แปลว่าตารางและ `INVITE_CODE` ถูกต้อง
3. สร้างบอร์ด ลากการ์ด แล้วรีเฟรช ข้อมูลต้องยังอยู่
4. สมัครอีกบัญชี ต้องไม่เห็นบอร์ดของบัญชีแรก

### Preview (ไม่จำเป็น)

เมื่อใส่ตัวแปรเฉพาะ Production การ build ของ preview จะล้ม ซึ่งไม่กระทบเว็บจริง ถ้าอยากใช้ preview

1. สร้าง branch ชื่อ `preview` ใน Neon แล้วใส่ `DATABASE_URL` กับ `DIRECT_URL` ของ branch นั้นใน Preview
   ของ `kanbun-api` พร้อม `INVITE_CODE` คนละค่ากับ Production
2. ปิด Deployment Protection ของ preview ใน `kanbun-api` ไม่อย่างนั้นเว็บจะเรียก API ไม่ได้
3. ใส่ `API_URL` ใน Preview ของ `kanbun-web` เป็นโดเมน preview ของ API ห้ามใช้โดเมน production
   เพราะหน้า preview จะแก้ข้อมูลจริง

## 4. Migration

| เมื่อไร | คำสั่ง | ทำอะไร |
|---|---|---|
| แก้ schema ในเครื่อง | `pnpm --filter api exec prisma migrate dev --name <ชื่อ>` | สร้างไฟล์ migration แล้วต้อง commit |
| Vercel deploy API | `prisma migrate deploy` (อยู่ใน Build Command) | รันเฉพาะ migration ที่ยังไม่เคยรัน |

ลำดับเมื่อ push เข้า `main`

```
build -> migrate -> เปิด API เวอร์ชันใหม่
```

ถ้า build หรือ migrate ล้มเหลว deploy จะหยุด และ API เวอร์ชันเดิมยังทำงานต่อ

กฎที่ต้องจำ

- ห้ามใช้ `migrate dev` กับ production เพราะอาจขอ reset ฐานข้อมูล
- เพิ่มของใหม่ก่อน แล้วลบของเก่าใน deploy รอบถัดไป เพราะมีช่วงที่ API เวอร์ชันเก่าใช้ตารางใหม่
- Rollback ใน Vercel ย้อนแค่โค้ด ไม่ย้อนฐานข้อมูล

## 5. รีเซ็ตรหัสผ่านให้ผู้ใช้

เว็บไม่มีปุ่มลืมรหัสผ่าน ให้รันจากเครื่องตัวเอง โดยใช้ connection string ของ production

```bash
read -rs DATABASE_URL && export DATABASE_URL
pnpm --filter api reset-password <username>
unset DATABASE_URL
```

บรรทัดแรกจะรอให้วาง connection string แล้วกด Enter ข้อความที่วางจะไม่แสดงและไม่ถูกเก็บใน history
คำสั่งจะแสดงรหัสผ่านใหม่ และทำให้ทุกเครื่องของผู้ใช้คนนั้นต้อง login ใหม่ ถ้าไม่ตั้ง `DATABASE_URL`
คำสั่งจะใช้ฐานข้อมูลในเครื่อง

ผู้ใช้ยังเปลี่ยนรหัสผ่านเองไม่ได้ รหัสใหม่นี้จึงเป็นรหัสถาวรที่คุณรู้ด้วย ส่งให้เจ้าตัวทางช่องทางส่วนตัว
แล้วลบข้อความทิ้ง และบอกให้เก็บไว้ในโปรแกรมจัดการรหัสผ่าน

## แก้ปัญหา

| อาการ | ตรวจที่ |
|---|---|
| Build เว็บขึ้น `API_URL is required` | ยังไม่ได้ใส่ `API_URL` ใน environment นั้น |
| Build preview ล้ม แต่ Production ผ่าน | ปกติ ถ้าไม่ได้ตั้งค่า Preview |
| Build API ล้มที่ `prisma migrate deploy` | `DIRECT_URL` ของ environment นั้น ต้องไม่ใช่แบบ `-pooler` |
| ปุ่ม **Create project** ใน Neon เป็นสีเทา | บัญชี Neon นั้นจัดการโดย Vercel ให้สร้างจาก **Storage** ใน Vercel |
| `FUNCTION_INVOCATION_FAILED` หรือ API ค้างไม่ตอบ | Preset ต้องเป็น NestJS และห้ามใส่ `await` หน้า `bootstrap()` ใน `main.ts` แล้วดู Runtime Logs |
| `/api/health` ของ API ได้ 500 | `DATABASE_URL` แล้วดู Runtime Logs |
| `/api/health` ผ่าน แต่สมัครหรือ login ได้ 500 | migration อาจยังไม่ได้รัน ดูท้าย Build Logs ของ API |
| เว็บช้า กดแล้วรอหลายวินาที | Function Region ของ `kanbun-api` ตามข้อ 2 |
| ทุกหน้าของ API ได้ 500 และ log ขึ้น `Invalid environment variables` | ตัวแปรที่ log ระบุชื่อไว้ แก้แล้ว Redeploy |
| ขึ้น `Too many attempts` | ใส่รหัสผิดครบ 5 ครั้ง รอ 15 นาที ถ้าเป็นหน้า login รีเซ็ตรหัสผ่านตามข้อ 5 แทนได้ แต่หน้าสมัครต้องรออย่างเดียว |
| API ผ่าน แต่ `/api/health` ของเว็บได้ 404 | `API_URL` ต้องไม่ลงท้ายด้วย `/api` |
| `Cannot find module '@kanbun/contracts'` | ยังไม่ได้ Override Build Command หรือพิมพ์ผิด |

ก่อนส่ง log ให้คนอื่นดู ให้ลบรหัสผ่านใน connection string ออกก่อน
