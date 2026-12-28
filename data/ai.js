/* ============================================================
   أدوات ذكاء اصطناعي — قايمة مختارة، مش دليل
   ------------------------------------------------------------
   كل لينك هنا اتفتح واتأكد منه بتاريخ ٢٧ ديسمبر ٢٠٢٦.
   price: free = مجاني، freemium = فيه مجاني ومدفوع، paid = مدفوع
   ============================================================ */

window.AI = {
  checked: "٢٧ ديسمبر ٢٠٢٦",
  tools: [
    { name: "ChatGPT", url: "https://chatgpt.com/", price: "freemium",
      line: "بتكتب له أي حاجة بالعربي ويرد عليك: سيرة ذاتية، خطاب، تلخيص، أو ترجمة." },
    { name: "Gemini", url: "https://gemini.google.com/", price: "freemium",
      line: "مساعد جوجل: بيرد على أسئلتك، وبيقرأ الصور، وبيشتغل مع حسابك في جوجل." },
    { name: "Claude", url: "https://claude.ai/", price: "freemium",
      line: "قوي في الكتابة الطويلة وتنظيم المستندات، وبيتعامل مع الملفات اللي ترفعها." },
    { name: "DeepSeek", url: "https://www.deepseek.com/", price: "free",
      line: "بديل مجاني للأسئلة والبرمجة والتحليل، وردوده قريبة من الأدوات المدفوعة." },
    { name: "Perplexity", url: "https://www.perplexity.ai/", price: "freemium",
      line: "بيدوّر في النت ويرد عليك بالمصادر جنب الإجابة، مفيد للتأكد من معلومة." },
    { name: "Gemini Notebook", url: "https://notebooklm.google.com/", price: "free",
      line: "بترفع له ملفات أو مذكرات، ويلخّصها ويجاوب من جواها بس، من غير تأليف." },
    { name: "Canva", url: "https://www.canva.com/", price: "freemium",
      line: "تصميم البوستات والبروشورات والبرزنتيشن، وفيه قوالب جاهزة وأدوات ذكاء اصطناعي." },
    { name: "CapCut", url: "https://www.capcut.com/", price: "freemium",
      line: "مونتاج الفيديوهات والريلز على الموبايل والكمبيوتر، وفيه ترجمة تلقائية." },
    { name: "ElevenLabs", url: "https://elevenlabs.io/", price: "freemium",
      line: "بيحوّل الكلام المكتوب لصوت طبيعي بالعربي، مفيد للفيديوهات التعليمية." },
    { name: "iLovePDF", url: "https://www.ilovepdf.com/", price: "freemium",
      line: "بتدمج وتقسّم وتضغط ملفات PDF، وبتحوّلها من وإلى Word وصور." },
    { name: "DeepL", url: "https://www.deepl.com/translator", price: "freemium",
      line: "ترجمة دقيقة، وخصوصًا من وإلى الإنجليزي والألماني، أحسن من الترجمة الحرفية." },
    { name: "QuillBot", url: "https://quillbot.com/", price: "freemium",
      line: "بيعيد صياغة الكلام ويصحّح الإنجليزي، مفيد في السيرة الذاتية والخطابات." },
    { name: "Gamma", url: "https://gamma.app/", price: "freemium",
      line: "بيعمل برزنتيشن كامل من كام سطر بتكتبهم، للشغل أو للدراسة." },
    { name: "Le Chat — Mistral", url: "https://chat.mistral.ai/", price: "freemium",
      line: "مساعد ذكاء اصطناعي أوروبي، سريع في الردود والترجمة والتلخيص." },
    { name: "إزالة خلفية الصورة", url: "https://www.canva.com/features/background-remover/", price: "free",
      line: "بتشيل خلفية أي صورة في ثانية، مفيدة لصور المنتجات والبروفايل." },
    { name: "Microsoft Copilot", url: "https://copilot.microsoft.com/", price: "freemium",
      line: "مساعد مايكروسوفت: أسئلة وأجوبة، كتابة وتلخيص، وفيه نسخة مجانية على الويب وجوّه في الموبايل." },
    { name: "Microsoft Designer", url: "https://designer.microsoft.com/", price: "freemium",
      line: "تصميم بوستات ودعوات وصور بالذكاء الاصطناعي، بقوالب جاهزة تنفع للطباعة وللشغل." },
    { name: "Photomath", url: "https://photomath.com/", price: "freemium",
      line: "بتصوّر مسألة الرياضة، وهو يحلّها خطوة خطوة. مفيد لطلبة الإعدادي والثانوي ووليهم." },
    { name: "Grok", url: "https://grok.com/", price: "freemium",
      line: "مساعد ذكاء اصطناعي من xAI، بيرد على أسئلتك وبيتابع اللي نزل جديد، وفيه نسخة مجانية." },
    { name: "Napkin AI", url: "https://www.napkin.ai/", price: "freemium",
      line: "بيحوّل الكلام المكتوب لرسومات ومخططات جاهزة، مفيد في الأبحاث والبرزنتيشن." },
    { name: "Google AI Studio", url: "https://aistudio.google.com/", price: "free",
      line: "منصة جوجل المجانية للتجربة مع Gemini: تسأل، وترفع ملفات وصور، وتجرّب إعدادات الموديل." },
    { name: "ChatPDF", url: "https://www.chatpdf.com/", price: "freemium",
      line: "بترفع ملف PDF وتسأله عليه، ويرد عليك من جوه الملف نفسه. مفيد في الأبحاث والكتب الطويلة." },
    { name: "Wolfram Alpha", url: "https://www.wolframalpha.com/", price: "freemium",
      line: "بيحل مسائل الرياضة والفيزياء ويعرض خطوات الحل، مفيد لطلبة الإعدادي والثانوي وأولياء الأمور." },
    { name: "Suno", url: "https://suno.com/", price: "freemium",
      line: "بيعمل موسيقى وأغاني من وصف بالكلام، تنفع موسيقى للريلز والفيديوهات اللي بتعملها." }
  ]
};
