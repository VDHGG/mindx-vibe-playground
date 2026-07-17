# Kế hoạch build "MindX Vibe Playground" — Typing Game

**Tên repo giữ nguyên: `mindx-vibe-playground`** — public dưới tên **"Vibe Playground"**.

**Pivot (đã chốt):** Bỏ hướng AI Roast CV / Gen Game / Gen Website. Chuyển sang **game dạy gõ phím** lấy cảm hứng cơ chế từ *Mario Teaches Typing* (1992), **không dùng IP Nintendo**.

**Mục tiêu:** Ship 1 game typing chơi được trên desktop, deploy Vercel. Mỗi màn ~**2:00**.

**Reference nội bộ (chỉ học cơ chế, không ship asset):** thư mục `Mario-Teaches-Typing-1992/` (gitignored).

---

## 0. Quyết định sản phẩm (đã chốt)

| # | Câu hỏi | Quyết định |
|---|---|---|
| 1 | Public hay demo lớp? | **Public** — visual gốc |
| 2 | Audience | Sinh viên IT + người >18 non-tech |
| 3 | Thời lượng / màn | ~**2 phút**; **10 ERR** (= ship HP) → dừng + stats |
| 4 | Tên repo | Giữ `mindx-vibe-playground` |
| 5 | Số màn | **4 màn** |
| 6 | Nội dung dạy | Home row → full keyboard. Không dạy code symbols |
| 7 | Ngôn ngữ content | **EN** |
| 8 | Khi gõ sai | Đếm ERR + tiếp tục + feedback đỏ |
| 9 | Visual | Space combat original (Vista / aliens / asteroids) |
| 10 | Hero | **Vista** starfighter |
| 11 | Kết thúc màn | WPM + accuracy + certificate PNG |
| 12 | Stack | **Next.js** App Router |
| 13 | Device | **Desktop-only** |
| 14 | Audio | **SFX** only — không BGM |
| 15 | Auth / scores | **LocalStorage** (per browser). Không DB / JSON server |

---

## 1. Mapping 4 chế độ

| # | Nội dung gõ | Vibe Playground | Thời lượng |
|---|---|---|---|
| 1 | Letters (home row) | **Orbit Letters** | ~2:00 |
| 2 | Words | **Nebula Words** | ~2:00 |
| 3 | Sentences | **Void Sentences** | ~2:00 |
| 4 | Drills | **Drill Sector** | ~2:00 |

**Fail rule:** `errors >= 10` (ERR hết) → ship destroyed, hiện stats.

**Auth:** Register/Login username + password trong browser (`lib/auth/localStore.ts`, PBKDF2). High scores theo stage trên cùng máy. Bắt buộc login mới chơi.

**Không làm MVP:** Report Card phức tạp, speech, BGM, WPM gate khóa màn, leaderboard global.

---

## 2. Gameplay loop

```
Chọn màn → prompt → user gõ
  → đúng: SFX + tiến combat
  → sai: SFX + đỏ + ERR −1 + tiếp tục
  → clear prompt sạch: bắn alien / phá asteroid
  → clear prompt tainted: địch bắn lại
→ hết 2:00 / hết ERR / hết prompt → summary + certificate
```

**HUD:** TIME · WPM · ACC · ERR left · finger guide · encounter label.

---

## 3. Bản quyền

**Cấm:** IP Nintendo / asset từ folder reference / BGM copyright.

**Được:** cơ chế typing tutor cổ điển; SFX Web Audio synthetic; visual original.

---

## 4. Tech stack

| Thành phần | Chọn |
|---|---|
| Framework | Next.js App Router + TypeScript |
| Styling | Tailwind CSS |
| Game | Canvas client (`StageCanvas`) |
| Audio | Web Audio SFX + mute |
| Certificate | `html-to-image` (dynamic import on download) |
| Auth / scores | LocalStorage |
| Deploy | Vercel (không cần env) |

---

## 5. Cấu trúc chính

```
app/                 # landing, login, register, play/[stage]
components/          # PlaySession, StageCanvas, TypingHud, FingerGuide, Auth*, CertificateCard
lib/typing/          # engine, stages, fingers
lib/content/         # letters, words, sentences, drills
lib/auth/            # localStore, types, score
lib/audio/sfx.ts
AGENTS.md · Plan.md · README.md
```

---

## 6. Chi tiết màn (hiện tại)

Mỗi màn **2:00**, soft stop ở **10 ERR**. Theme space; content EN theo `lib/content/*`.

---

## 7–9. Timeline / rủi ro / out of scope

Giữ nguyên tinh thần MVP: không VI dấu, không mobile typing đầy đủ, không multiplayer, không AI API.

---

## 10. Definition of Done

- [x] Landing chọn đủ 4 màn
- [x] Mỗi màn ~2:00 trên desktop
- [x] Gõ sai: đếm ERR + tiếp tục + báo đỏ; ERR = ship HP
- [x] HUD: WPM, accuracy/ERR, timer, finger guide
- [x] SFX đúng / sai / finish (mute); không BGM
- [x] Certificate PNG
- [x] Auth + high scores LocalStorage
- [x] Không asset Nintendo
- [ ] Deploy Vercel + smoke desktop (sau push)

---

## 11. Reference MTT (nội bộ)

Dùng để hiểu nhịp drill — không port binary/sprite.
