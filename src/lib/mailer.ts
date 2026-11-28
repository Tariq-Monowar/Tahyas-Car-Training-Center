import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.NODE_MAILER_USER,
    pass: process.env.NODE_MAILER_PASSWORD,
  },
  tls: { rejectUnauthorized: false },
});

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tahiyas-car-training-center.vercel.app";
/**
 * Email pictures come from the free jsDelivr CDN (straight from the public GitHub repo),
 * so opening an email never touches the Vercel server.
 */
const CDN = "https://cdn.jsdelivr.net/gh/Tariq-Monowar/Tahyas-Car-Training-Center@a865a4b/public/images";
const FROM = `"তাহয়াস কার ট্রেনিং সেন্টার" <${process.env.NODE_MAILER_USER}>`;

export async function sendEnrollmentEmails(data: {
  id: string;
  name: string;
  phone: string;
  email?: string;
  course: string;
  age?: string;
  message?: string;
  createdAt: Date;
}) {
  const confirmUrl = `${BASE}/enroll/confirm/${data.id}`;
  const dateStr = data.createdAt.toLocaleDateString("bn-BD", { dateStyle: "long" });

  /* ── Admin email ── */
  const adminHtml = `<!DOCTYPE html>
<html lang="bn">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:20px;background:#f1f5f9;font-family:Arial,'Noto Sans Bengali',sans-serif">
<div style="max-width:580px;margin:0 auto">

  <!-- Header -->
  <div style="background:linear-gradient(135deg,#0b1324 0%,#192848 100%);border-radius:12px 12px 0 0;padding:28px 32px;text-align:center">
    <div style="display:inline-block;width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#fbbf24,#d97706);font-size:1.6rem;line-height:52px;text-align:center;margin-bottom:12px">🚗</div>
    <h1 style="color:#fbbf24;margin:0;font-size:18px;font-weight:800;letter-spacing:0.05em">তাহয়াস কার ট্রেনিং সেন্টার</h1>
    <p style="color:rgba(255,255,255,0.5);margin:6px 0 0;font-size:13px">নতুন ভর্তির আবেদন এসেছে</p>
  </div>

  <!-- Body -->
  <div style="background:#ffffff;padding:28px 32px;border:1px solid #e2e8f0;border-top:none">

    <p style="margin:0 0 20px;font-size:15px;color:#374151">
      একটি নতুন ভর্তির আবেদন পাওয়া গেছে। নিচে বিবরণ দেওয়া হলো:
    </p>

    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <tr style="border-bottom:1px solid #f1f5f9">
        <td style="padding:10px 0;color:#6b7280;font-weight:600;width:38%">নাম</td>
        <td style="padding:10px 0;font-weight:700;color:#111827">${data.name}</td>
      </tr>
      <tr style="border-bottom:1px solid #f1f5f9">
        <td style="padding:10px 0;color:#6b7280;font-weight:600">ফোন</td>
        <td style="padding:10px 0"><a href="tel:${data.phone}" style="color:#0b1324;font-weight:600">${data.phone}</a></td>
      </tr>
      ${data.email ? `
      <tr style="border-bottom:1px solid #f1f5f9">
        <td style="padding:10px 0;color:#6b7280;font-weight:600">ইমেইল</td>
        <td style="padding:10px 0"><a href="mailto:${data.email}" style="color:#2563eb">${data.email}</a></td>
      </tr>` : ""}
      <tr style="border-bottom:1px solid #f1f5f9">
        <td style="padding:10px 0;color:#6b7280;font-weight:600">কোর্স</td>
        <td style="padding:10px 0;font-weight:700;color:#0b1324">${data.course}</td>
      </tr>
      ${data.age ? `
      <tr style="border-bottom:1px solid #f1f5f9">
        <td style="padding:10px 0;color:#6b7280;font-weight:600">বয়স</td>
        <td style="padding:10px 0">${data.age} বছর</td>
      </tr>` : ""}
      <tr style="border-bottom:1px solid #f1f5f9">
        <td style="padding:10px 0;color:#6b7280;font-weight:600">তারিখ</td>
        <td style="padding:10px 0">${dateStr}</td>
      </tr>
      ${data.message ? `
      <tr>
        <td style="padding:10px 0;color:#6b7280;font-weight:600">মন্তব্য</td>
        <td style="padding:10px 0;color:#374151">${data.message}</td>
      </tr>` : ""}
    </table>

    <div style="margin-top:24px;text-align:center">
      <a href="${BASE}/admin" style="display:inline-block;background:#0b1324;color:#fbbf24;padding:13px 32px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px">
        Admin Panel দেখুন →
      </a>
    </div>

  </div>

  <!-- Footer -->
  <div style="background:#f8fafc;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;padding:16px 32px;text-align:center">
    <p style="margin:0;font-size:12px;color:#94a3b8">তাহয়াস কার ট্রেনিং সেন্টার · দক্ষিণ তেমুনি, লক্ষ্মীপুর সদর · WhatsApp: 01320381356</p>
  </div>

</div>
</body>
</html>`;

  /* ── Student email ── */
  const studentHtml = `<!DOCTYPE html>
<html lang="bn">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:20px;background:#f1f5f9;font-family:Arial,'Noto Sans Bengali',sans-serif">
<div style="max-width:540px;margin:0 auto">

  <!-- Header -->
  <div style="background:linear-gradient(135deg,#0b1324 0%,#192848 100%);border-radius:12px 12px 0 0;padding:28px 32px;text-align:center">
    <div style="display:inline-block;width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#fbbf24,#d97706);font-size:1.6rem;line-height:52px;text-align:center;margin-bottom:12px">🚗</div>
    <h1 style="color:#fbbf24;margin:0;font-size:18px;font-weight:800;letter-spacing:0.05em">তাহয়াস কার ট্রেনিং সেন্টার</h1>
    <p style="color:rgba(255,255,255,0.5);margin:6px 0 0;font-size:13px">ভর্তির আবেদন পাওয়া গেছে ✅</p>
  </div>

  <!-- Body -->
  <div style="background:#ffffff;padding:28px 32px;border:1px solid #e2e8f0;border-top:none">

    <p style="margin:0 0 8px;font-size:16px;color:#111827">
      প্রিয় <strong>${data.name}</strong>,
    </p>
    <p style="margin:0 0 24px;font-size:14px;color:#4b5563;line-height:1.75">
      তাহয়াস কার ট্রেনিং সেন্টারে আপনার ভর্তির আবেদন সফলভাবে পাওয়া গেছে।
      আমাদের প্রতিষ্ঠান থেকে শীঘ্রই যোগাযোগ করা হবে এবং ক্লাসের সময়সূচি নিশ্চিত করা হবে।
    </p>

    <!-- Info box -->
    <div style="background:#faf8f2;border:1px solid #e8e0ce;border-radius:8px;padding:18px 20px;margin-bottom:24px">
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr style="border-bottom:1px solid #ede5d4">
          <td style="padding:8px 0;color:#9c8060;font-weight:600;width:40%">নির্বাচিত কোর্স</td>
          <td style="padding:8px 0;font-weight:700;color:#0b1324">${data.course}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#9c8060;font-weight:600">আবেদনের তারিখ</td>
          <td style="padding:8px 0;color:#1a1008">${dateStr}</td>
        </tr>
      </table>
    </div>

    <!-- CTA -->
    <div style="text-align:center;margin-bottom:8px">
      <a href="${confirmUrl}" style="display:inline-block;background:#0b1324;color:#fbbf24;padding:14px 36px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px">
        📄 আবেদনের বিবরণ দেখুন
      </a>
    </div>
    <p style="text-align:center;margin:10px 0 0;font-size:12px;color:#94a3b8">
      এই বোতামে ক্লিক করলে আপনার পূর্ণ আবেদনের তথ্য ও প্রমাণপত্র দেখতে পাবেন।
    </p>

  </div>

  <!-- Footer -->
  <div style="background:#f8fafc;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;padding:16px 32px;text-align:center">
    <p style="margin:0;font-size:12px;color:#94a3b8">WhatsApp: 01320381356 · দক্ষিণ তেমুনি, লক্ষ্মীপুর সদর</p>
  </div>

</div>
</body>
</html>`;

  await Promise.all([
    transporter.sendMail({
      from: FROM,
      // The admin inbox (tahsantahsin123@gmail.com via ADMIN_EMAIL); the sending Gmail is only the fallback
      to: process.env.ADMIN_EMAIL || process.env.NODE_MAILER_USER,
      ...(data.email ? { replyTo: data.email } : {}),
      subject: `🆕 নতুন আবেদন — ${data.name} · ${data.course}`,
      html: adminHtml,
    }),
    ...(data.email
      ? [transporter.sendMail({
          from: FROM,
          to: data.email,
          subject: `আবেদন নিশ্চিত হয়েছে — ${data.name} | তাহয়াস কার ট্রেনিং সেন্টার`,
          html: studentHtml,
        })]
      : []),
  ]);
}

/* ── Gentle fee reminder ─────────────────────────────────────────────── */
const tkBn = (n: number) => "৳" + Math.round(n).toLocaleString("bn-BD");
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export type DueReminder = {
  name: string; course: string;
  fee: number; discount: number; paid: number; due: number;
  trainingEnd?: Date | null;
  /** Optional personal line from the admin. */
  note?: string;
};

/**
 * Polite Bangla reminder about the remaining course fee.
 * Warm and respectful on purpose: thanks first, explains why fees matter (fuel, upkeep,
 * instructor time), offers help if paying is hard, and says "ignore if already paid".
 */
export function dueReminderEmail(d: DueReminder) {
  const name = esc(d.name);
  const net = Math.max(0, d.fee - d.discount);
  const pct = net ? Math.min(100, Math.round((d.paid / net) * 100)) : 0;
  const wa = `https://wa.me/8801320381356?text=${encodeURIComponent(`আসসালামু আলাইকুম, আমি ${d.name}। আমার প্রশিক্ষণ ফি পরিশোধের বিষয়ে কথা বলতে চাই।`)}`;
  const endsAt = d.trainingEnd && d.trainingEnd.getTime() > Date.now()
    ? d.trainingEnd.toLocaleDateString("bn-BD", { day: "numeric", month: "long" }) : "";
  const row = (k: string, v: string, strong = false) => `
      <tr>
        <td style="padding:9px 0;color:#7a6a55;font-size:14px">${k}</td>
        <td style="padding:9px 0;text-align:right;font-size:${strong ? 20 : 15}px;font-weight:${strong ? 800 : 600};color:${strong ? "#b45309" : "#1f2937"}">${v}</td>
      </tr>`;

  const subject = `${d.name}, আপনার প্রশিক্ষণ ফি সম্পর্কে একটি বিনীত অনুরোধ`;
  const html = `<!DOCTYPE html>
<html lang="bn"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f3efe6;font-family:'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">আপনার প্রশিক্ষণ যাত্রা সুন্দরভাবে এগিয়ে চলছে — ফি-র বাকি অংশ সম্পর্কে একটি ছোট্ট অনুরোধ।</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3efe6;padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;box-shadow:0 6px 24px rgba(60,40,10,0.08)">

  <!-- brand -->
  <tr><td style="background:#0b1324;padding:18px 24px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="44"><img src="${CDN}/brand/icon-192.png" width="40" height="40" alt="" style="display:block;border-radius:10px"></td>
      <td style="padding-left:12px;color:#fbbf24;font-size:16px;font-weight:800">তাহয়াস কার ট্রেনিং সেন্টার<br><span style="color:rgba(255,255,255,0.55);font-size:12px;font-weight:500">নিরাপদ ড্রাইভিং, সুরক্ষিত জীবন</span></td>
    </tr></table>
  </td></tr>

  <!-- picture: the road ahead -->
  <tr><td><img src="${CDN}/email/journey.jpg" width="560" alt="গ্রামের পথে আমাদের প্রশিক্ষণের গাড়ি" style="display:block;width:100%;height:auto"></td></tr>

  <!-- message -->
  <tr><td style="padding:28px 28px 8px">
    <p style="margin:0 0 6px;font-size:18px;color:#111827;font-weight:700">প্রিয় ${name},</p>
    <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.8">আসসালামু আলাইকুম। আশা করি আপনি ভালো আছেন। আপনার ড্রাইভিং প্রশিক্ষণের যাত্রা সুন্দরভাবে এগিয়ে চলছে — আপনাকে আমাদের সাথে পেয়ে আমরা সত্যিই আনন্দিত।</p>
    <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.8">প্রতিটি ক্লাস নিয়মিত চালু রাখতে গাড়ির জ্বালানি, রক্ষণাবেক্ষণ ও প্রশিক্ষকের সময়ের খরচ বহন করতে হয়। তাই আপনার সুবিধামতো সময়ে, <b>যত দ্রুত সম্ভব</b> প্রশিক্ষণ ফি-র বাকি অংশটুকু পরিশোধ করলে আমরা আন্তরিকভাবে কৃতজ্ঞ থাকব।</p>
  </td></tr>

  <!-- fee summary -->
  <tr><td style="padding:4px 28px 8px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf6ec;border:1px solid #ecdfc3;border-radius:14px">
    <tr><td style="padding:16px 20px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${row("কোর্স", esc(d.course))}
        ${row("মোট ফি", tkBn(d.fee))}
        ${d.discount ? row("ছাড়", "− " + tkBn(d.discount)) : ""}
        ${row("পরিশোধিত", tkBn(d.paid))}
        <tr><td colspan="2" style="padding:6px 0"><div style="border-top:1px dashed #e2d3b0"></div></td></tr>
        ${row("বাকি আছে", tkBn(d.due), true)}
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;border-radius:99px;overflow:hidden;background:#efe4cc"><tr>
        ${pct > 0 ? `<td width="${pct}%" style="background:#16a34a;height:8px;font-size:0;line-height:0">&nbsp;</td>` : ""}
        <td style="height:8px;font-size:0;line-height:0">&nbsp;</td>
      </tr></table>
      <p style="margin:8px 0 0;font-size:12px;color:#7a6a55">আপনি ইতিমধ্যে ${pct.toLocaleString("bn-BD")}% পরিশোধ করেছেন — ধন্যবাদ!</p>
    </td></tr></table>
  </td></tr>

  ${endsAt ? `<tr><td style="padding:8px 28px 0;font-size:14px;color:#4b5563">🚗 আপনার প্রশিক্ষণ চলবে <b>${endsAt}</b> পর্যন্ত।</td></tr>` : ""}
  ${d.note ? `<tr><td style="padding:14px 28px 0"><div style="border-left:3px solid #fbbf24;background:#fffbeb;padding:12px 14px;border-radius:8px;font-size:14px;color:#374151;line-height:1.7">${esc(d.note)}</div></td></tr>` : ""}

  <!-- help + button -->
  <tr><td style="padding:20px 28px 6px">
    <p style="margin:0 0 18px;font-size:14px;color:#4b5563;line-height:1.8">পরিশোধে কোনো অসুবিধা থাকলে নির্দ্বিধায় আমাদের জানান — আমরা একসাথে একটা সুবিধাজনক উপায় খুঁজে নেব। 🤝</p>
    <table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr><td style="background:#16a34a;border-radius:12px">
      <a href="${wa}" style="display:inline-block;padding:14px 28px;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none">WhatsApp-এ যোগাযোগ করুন</a>
    </td></tr></table>
    <p style="margin:18px 0 0;font-size:13px;color:#9ca3af;text-align:center">ইতিমধ্যে পরিশোধ করে থাকলে এই ইমেইলটি উপেক্ষা করুন — এবং অনেক ধন্যবাদ!</p>
  </td></tr>

  <!-- sign-off -->
  <tr><td style="padding:22px 28px 28px">
    <p style="margin:0;font-size:15px;color:#374151;line-height:1.7">শুভকামনায়,<br><b>তাহয়াস কার ট্রেনিং সেন্টার পরিবার</b></p>
  </td></tr>

  <tr><td style="background:#f8f5ee;padding:14px 24px;text-align:center;font-size:12px;color:#9a8b74">দক্ষিণ তেমুনি, লক্ষ্মীপুর সদর · WhatsApp: ০১৩২০৩৮১৩৫৬</td></tr>
</table>
</td></tr></table>
</body></html>`;

  const text = [
    `প্রিয় ${d.name},`, "",
    "আসসালামু আলাইকুম। আশা করি ভালো আছেন। আপনার ড্রাইভিং প্রশিক্ষণ সুন্দরভাবে এগিয়ে চলছে।",
    "প্রতিটি ক্লাসে গাড়ির জ্বালানি, রক্ষণাবেক্ষণ ও প্রশিক্ষকের সময়ের খরচ থাকে — তাই সুবিধামতো সময়ে যত দ্রুত সম্ভব বাকি ফি পরিশোধ করলে আমরা কৃতজ্ঞ থাকব।", "",
    `কোর্স: ${d.course}`, `মোট ফি: ${tkBn(d.fee)}`, ...(d.discount ? [`ছাড়: ${tkBn(d.discount)}`] : []), `পরিশোধিত: ${tkBn(d.paid)}`, `বাকি: ${tkBn(d.due)}`, "",
    ...(d.note ? [d.note, ""] : []),
    "কোনো অসুবিধা থাকলে জানান, একসাথে সমাধান খুঁজে নেব। WhatsApp: 01320381356",
    "ইতিমধ্যে পরিশোধ করে থাকলে এই ইমেইলটি উপেক্ষা করুন — ধন্যবাদ!", "",
    "শুভকামনায়,", "তাহয়াস কার ট্রেনিং সেন্টার পরিবার",
  ].join("\n");

  return { subject, html, text };
}

export async function sendDueReminder(to: string, d: DueReminder) {
  const { subject, html, text } = dueReminderEmail(d);
  await transporter.sendMail({ from: FROM, to, subject, html, text, replyTo: process.env.ADMIN_EMAIL || process.env.NODE_MAILER_USER });
}
